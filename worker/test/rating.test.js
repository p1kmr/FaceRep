import assert from 'node:assert/strict';
import { test } from 'node:test';

import { LEGACY_FREE } from '../src/lib/freeLimits.js';
import { handleRating, validateRatingRequest } from '../src/lib/rating.js';
import { cleanRating, parseRatingText } from '../src/lib/ratingAnswer.js';
import { createRatingAccess, createRatingUsage, pruneRatingUsage } from '../src/lib/ratingAccess.js';
import { RATING_FORMAT, ratingPrompt } from '../src/lib/ratingPrompt.js';
import { scanText, validateRatingScan } from '../src/lib/ratingScan.js';

const ID = '0f8fad5b-d9cb-469f-a165-70867728950e';
const PHOTO = `/9j/${'A'.repeat(9000)}`;
const NOW = new Date('2026-12-10T10:00:00Z');
const body = { appUserId: ID, locale: 'en', photo: PHOTO, deviceToken: 'dGVzdC1kZXZpY2UtdG9rZW4=' };
const request = (b) => ({ method: 'POST', rawBody: JSON.stringify(b), ip: '1.2.3.4' });

const PARTS = {
  jawline: { score: 6.4, note: 'Your jawline is soft at the angle.' },
  cheekbones: { score: 7.1, note: 'Your cheekbones catch the light well.' },
  eyes: { score: 7.8, note: 'Your eyes look open and rested.' },
  skin: { score: 6.9, note: 'Your skin looks clear and even.' },
  symmetry: { score: 7.5, note: 'Both sides look very even here.' },
};
const GOOD = { face: 'ok', overall: 7.2, summary: 'Even features and bright eyes. Your jawline is the one to work on.', parts: PARTS, tip: 'Sleep 8 hours.' };

/** Fake Gemini (gemini.js shape) that answers with `reply` (an object becomes JSON text) and records each call. */
function fakeGemini(reply) {
  const calls = [];
  return {
    calls,
    run: async (model, input) => {
      calls.push({ model, input });
      if (reply instanceof Error) throw reply;
      return { choices: [{ message: { content: typeof reply === 'string' ? reply : JSON.stringify(reply) }, finish_reason: 'stop' }] };
    },
  };
}

function deps({ reply = GOOD, premium = false, limit = 'ok', access } = {}) {
  const commits = [];
  return {
    commits,
    gemini: fakeGemini(reply),
    model: 'gemini-3.5-flash-lite',
    appName: 'FaceRep',
    checkRateLimit: async () => limit,
    checkAccess: access ?? (async () => ({ ok: true, premium, commit: async () => commits.push(1) })),
  };
}

/** In-memory stand-in for the rating_usage statements. */
function fakeDb() {
  const rows = new Map();
  const exec = (sql, args) => {
    const key = `${args[0]}|${args[1]}`;
    if (sql.startsWith('SELECT')) return rows.has(key) ? { count: rows.get(key) } : null;
    if (sql.startsWith('INSERT')) return rows.set(key, (rows.get(key) ?? 0) + 1) && null;
    for (const k of [...rows.keys()]) {
      const period = k.split('|')[1];
      if (period !== 'all' && period < args[0]) rows.delete(k);
    }
    return null;
  };
  return {
    rows,
    prepare: (sql) => ({ bind: (...args) => ({ sql, args, first: async () => exec(sql, args), run: async () => exec(sql, args) }) }),
    batch: async (statements) => statements.map((s) => ({ results: [exec(s.sql, s.args)] })),
  };
}

const device = (valid = true) => ({ query: async (token) => (valid && token ? { ok: true } : { ok: false, reason: 'invalid' }) });

test('rate: accepts only the app ID, locale, a JPEG photo and the device token', () => {
  assert.deepEqual(validateRatingRequest(body), body);
  assert.equal(validateRatingRequest({ ...body, extra: 1 }), null);
  assert.equal(validateRatingRequest({ ...body, photo: `iVBOR${'A'.repeat(9000)}` }), null); // a PNG
  assert.equal(validateRatingRequest({ ...body, photo: '/9j/AAAA' }), null); // too small to be a photo
  assert.equal(validateRatingRequest({ ...body, photo: `/9j/${'A'.repeat(9000)}<script>` }), null);
  assert.equal(validateRatingRequest({ ...body, appUserId: 'me' }), null);
  assert.equal(validateRatingRequest({ ...body, locale: 'english' }), null);
});

const SCAN = {
  movement: 56,
  balance: 83,
  moves: [
    { id: 'browRaise', score: 50, left: 50, right: 50, balance: 100 },
    { id: 'smile', score: 75, left: 100, right: 50, balance: 50 },
    { id: 'lipPucker', score: 50, left: null, right: null, balance: null },
  ],
};

test('rate: a full scan\'s numbers are checked strictly; anything off refuses the request', () => {
  assert.deepEqual(validateRatingRequest({ ...body, scan: SCAN }), { ...body, scan: SCAN });
  const move = SCAN.moves[1];
  for (const bad of [
    { ...SCAN, extra: 1 },
    { ...SCAN, movement: 101 },
    { ...SCAN, balance: 7.5 },
    { ...SCAN, moves: [] },
    { ...SCAN, moves: [{ ...move, id: 'wink' }] },
    { ...SCAN, moves: [move, move] },
    { ...SCAN, moves: [{ ...move, score: -1 }] },
    { ...SCAN, moves: [{ ...move, note: 'hi' }] },
    'Movement 56',
  ]) {
    assert.equal(validateRatingScan(bad), null);
    assert.equal(validateRatingRequest({ ...body, scan: bad }), null);
  }
  assert.equal(validateRatingScan({ ...SCAN, movement: null, balance: null }).movement, null);
});

test('rate: the scan\'s numbers go to the model as text with the photo, and the prompt asks for the scan note', async () => {
  const d = deps({ reply: { ...GOOD, scan: 'Your smile moved less on your right side.' } });
  const res = await handleRating(request({ ...body, scan: SCAN }), d);
  const { input } = d.gemini.calls[0];
  const text = input.messages[1].content[0].text;
  assert.match(text, /Movement 56, Balance 83/);
  assert.match(text, /smile: 75 \(my left side 100, my right side 50, balance 50\)/);
  assert.match(text, /lip pucker: 50$/m);
  assert.match(input.messages[0].content, /never change them for the scan's numbers/);
  // Without Premium too: the note on the scan comes with the overall score and summary.
  assert.deepEqual(res.body, { overall: 7.2, summary: GOOD.summary, scan: 'Your smile moved less on your right side.' });
  assert.equal(scanText({ movement: null, balance: null, moves: [SCAN.moves[2]] }), 'My face scan from just now: Movement not read, Balance not read.\nEach move:\n- lip pucker: 50');
});

test('rate: without a scan the prompt asks for no scan note', () => {
  assert.match(ratingPrompt({ locale: 'en' }), /- scan: always ""\./);
  assert.ok(RATING_FORMAT.json_schema.schema.required.includes('scan'));
});

test('rate: without Premium the app gets the overall score and summary only, and the rating is counted', async () => {
  const d = deps();
  const res = await handleRating(request(body), d);
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { overall: 7.2, summary: GOOD.summary });
  assert.equal(d.commits.length, 1);
});

test('rate: Premium gets every part and the tip', async () => {
  const res = await handleRating(request(body), deps({ premium: true }));
  assert.deepEqual(res.body, { overall: 7.2, summary: GOOD.summary, parts: PARTS, tip: 'Sleep 8 hours.' });
  // A diagnosis in the scan note is never shown.
  const d = deps({ premium: true, reply: { ...GOOD, scan: 'This could be Bell\'s palsy.' } });
  assert.equal((await handleRating(request({ ...body, scan: SCAN }), d)).body.scan, undefined);
});

test('rate: the photo goes to Gemini with the JSON shape and the language; never the app ID or the device token', async () => {
  const d = deps();
  await handleRating(request({ ...body, locale: 'es' }), d);
  const { model, input } = d.gemini.calls[0];
  assert.equal(model, 'gemini-3.5-flash-lite');
  assert.equal(input.response_format, RATING_FORMAT);
  assert.match(input.messages[0].content, /Texts, in Spanish/);
  assert.equal(input.messages[1].content[1].image_url.url, `data:image/jpeg;base64,${PHOTO}`);
  const sent = JSON.stringify(input);
  assert.ok(!sent.includes(ID) && !sent.includes(body.deviceToken));
});

test('rate: no single clear face is a 422 and is not counted; a model failure is a 502 and is not counted', async () => {
  for (const face of ['none', 'many', 'unclear']) {
    const d = deps({ reply: { face, overall: 0, summary: '', parts: {}, tip: '' } });
    const res = await handleRating(request(body), d);
    assert.deepEqual([res.status, res.body, d.commits.length], [422, { error: face }, 0]);
  }
  for (const reply of [new Error('gemini 500'), 'Sorry, I cannot help with that.', { ...GOOD, overall: 'high' }]) {
    const d = deps({ reply });
    const res = await handleRating(request(body), d);
    assert.deepEqual([res.status, d.commits.length], [502, 0]);
  }
});

test('rate: refuses before calling the model (method, setup, size, input, rate limit, access)', async () => {
  assert.equal((await handleRating({ method: 'GET', rawBody: '', ip: '' }, deps())).status, 405);
  assert.equal((await handleRating(request(body), { ...deps(), gemini: null })).status, 503);
  // The photo never goes to a non-Gemini model (the consent names Google).
  assert.equal((await handleRating(request(body), { ...deps(), model: '@cf/google/gemma-4-26b-a4b-it' })).status, 503);
  assert.equal((await handleRating({ method: 'POST', rawBody: 'x'.repeat(1_500_000), ip: '' }, deps())).status, 413);
  assert.equal((await handleRating({ method: 'POST', rawBody: '{', ip: '' }, deps())).status, 400);
  assert.equal((await handleRating(request({ ...body, photo: 'x' }), deps())).status, 400);
  assert.equal((await handleRating(request(body), deps({ limit: 'limited' }))).status, 429);
  assert.equal((await handleRating(request(body), deps({ limit: 'unavailable' }))).status, 503);
  const d = deps({ access: async () => ({ ok: false, status: 402, body: { error: 'freeUsed' } }) });
  assert.deepEqual(await handleRating(request(body), d), { status: 402, body: { error: 'freeUsed' } });
  assert.equal(d.gemini.calls.length, 0);
});

test('rating answer: scores within 3.0–10.0 with one decimal, banned words never shown, code fences allowed', () => {
  const rating = cleanRating({
    ...GOOD,
    overall: 2.04,
    summary: 'Great potential!',
    parts: { ...PARTS, jawline: { score: 10.4, note: 'Fillers would help.' }, eyes: { score: 6.66, note: 'Rested.' } },
  });
  assert.equal(rating.overall, 3);
  assert.equal(rating.summary, '');
  assert.deepEqual(rating.parts.jawline, { score: 10, note: '' });
  assert.deepEqual(rating.parts.eyes, { score: 6.7, note: 'Rested.' });
  assert.equal(cleanRating({ ...GOOD, overall: 0 }), null); // "ok" with no real score
  assert.equal(cleanRating({ ...GOOD, parts: { ...PARTS, skin: undefined } }), null);
  assert.equal(cleanRating({ ...GOOD, face: 'maybe' }), null);
  assert.deepEqual(parseRatingText(`\`\`\`json\n${JSON.stringify(GOOD)}\n\`\`\``)?.overall, 7.2);
  assert.match(ratingPrompt({ appName: 'FaceRep', locale: 'de' }), /Texts, in German/);
  assert.match(ratingPrompt({ appName: 'FaceRep', locale: 'ja' }), /Texts, in Japanese/);
  assert.match(ratingPrompt({ appName: 'FaceRep', locale: 'ko' }), /Texts, in Korean/);
  assert.equal(cleanRating({ ...GOOD, summary: '芸能人のような顔です' }).summary, '');
  assert.equal(cleanRating({ ...GOOD, summary: '안면 신경 마비가 의심돼요' }).summary, '');
  assert.equal(cleanRating({ ...GOOD, summary: '자세에 신경 써 보세요.' }).summary, '자세에 신경 써 보세요.');
});

test('rating access: Premium only from 1.0.2, answered before Apple is asked', async () => {
  const check = createRatingAccess({ isPremium: async () => false, usage: createRatingUsage(fakeDb()), deviceCheck: device() });
  assert.deepEqual(await check({ appUserId: ID }, NOW), { ok: false, status: 402, body: { error: 'freeUsed' } });
});

test('rating access, 1.0.1 and earlier: one rating in all without Premium (verified iPhone), one a day with Premium', async () => {
  const db = fakeDb();
  let premium = false;
  const check = createRatingAccess({
    isPremium: async () => premium,
    usage: createRatingUsage(db),
    deviceCheck: device(),
    freeRatings: LEGACY_FREE.ratings,
  });

  assert.deepEqual(await check({ appUserId: ID }, NOW), { ok: false, status: 403, body: { error: 'device' } });
  for (let i = 0; i < LEGACY_FREE.ratings; i++) {
    const access = await check({ appUserId: ID, deviceToken: 't' }, NOW);
    assert.equal(access.ok && access.premium, false);
    await access.commit();
  }
  assert.deepEqual(await check({ appUserId: ID, deviceToken: 't' }, NOW), { ok: false, status: 402, body: { error: 'freeUsed' } });

  // Subscribing right after the free rating: today's full rating is still there.
  premium = true;
  const first = await check({ appUserId: ID }, NOW);
  assert.equal(first.premium, true);
  await first.commit();
  assert.deepEqual(await check({ appUserId: ID }, NOW), { ok: false, status: 429, body: { error: 'today' } });
  assert.equal((await check({ appUserId: ID }, new Date('2026-12-11T10:00:00Z'))).ok, true);

  // A lapsed subscriber who rated with Premium has used the free rating too.
  premium = false;
  assert.equal((await check({ appUserId: ID, deviceToken: 't' }, NOW)).status, 402);
});

test('rating access: closed without RevenueCat or when it is down; old day counts are pruned, "all" stays', async () => {
  const db = fakeDb();
  assert.equal((await createRatingAccess({ isPremium: null, usage: createRatingUsage(db) })({ appUserId: ID }, NOW)).status, 503);
  const down = createRatingAccess({ isPremium: async () => 'unavailable', usage: createRatingUsage(db) });
  assert.equal((await down({ appUserId: ID }, NOW)).status, 503);

  const usage = createRatingUsage(db);
  await usage.add(ID, '2026-12-01');
  await usage.add(ID, '2026-12-10');
  await pruneRatingUsage(db, NOW);
  assert.deepEqual([...db.rows.keys()].sort(), [`${ID}|2026-12-10`, `${ID}|all`]);
});
