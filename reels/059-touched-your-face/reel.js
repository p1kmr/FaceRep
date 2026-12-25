// "You just touched your face" (script.md): Cole's own hand is the burglar, with a mask on, in a vault of red beams. The alarm goes off and it pretends
// it isn't there. "I never do that" (red cross): four security cameras say he does. 23 times an hour, with the hands that hold his phone. So: soap.
// Cole, the 2D cartoon guy: 049's pictures without the blue behind him, and four of all of him (13 to 16: page/cole/body.js).
// Everything else is drawn in code: /page/touch/ (this reel's), /page/pan/ (053's sink and soap), /page/cole/.
// Render: node reels/render.mjs reels/059-touched-your-face
// Voice: voice.json (Gemini Puck). WORDS are the real times (reels/words.mjs --write); everything on screen moves with them.

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, chip, clamp, endAtCuts, fontsReady } from '/page/explain.js';
import { INK, WHITE, eb, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { slamWords } from '/page/kit/titles.js';
import { faceBoxes } from '/page/kit/spots.js';
import { looped } from '/page/kit/loop.js';
import { CALM, blueSky, camera, cole, stand } from '/page/cole/cut.js';
import { FACES, body, endBody, whole } from '/page/cole/body.js';
import { at } from '/page/cole/ink.js';
import { right, wrong } from '/page/cole/marks.js';
import { cctv, germ, mask, sirens, vault } from '/page/touch/burglar.js';
import { cell, coat, hour, monitor, plan, stopwatch, tally } from '/page/touch/places.js';
import { board, soap } from '/page/pan/friends.js';
import { talk } from '/page/tape/things.js';
import { bubble, drips, foam, room, sink, tap } from '/page/pan/kitchen.js';
import { comicSound } from '/page/comic/mix.js';

await fontsReady();

// ---- Timing -----------------------------------------------------------------------------------------------------------
const WORDS = {
  'n-1': [["You",0,0.13],["just",0.13,0.28],["touched",0.28,0.57],["your",0.57,0.72],["face.",0.72,0.94],["You",1.39,1.58],["didn't",1.58,1.82],["even",1.82,2.13],["notice.",2.13,2.59]],
  'n-2': [["\"I",0.06,0.17],["never",0.17,0.49],["do",0.49,0.63],["that.\"",0.63,0.83],["You",1.28,1.49],["do.",1.49,1.67]],
  'n-3': [["In",0.06,0.22],["one",0.22,0.5],["study,",0.5,0.84],["medical",0.84,1.34],["students",1.34,1.77],["did",1.77,1.96],["it",1.96,2.12],["23",2.12,2.35],["times",2.35,2.7],["an",2.7,2.85],["hour.",2.85,3.07]],
  'n-4': [["Almost",0.06,0.39],["half",0.39,0.57],["went",0.57,0.77],["to",0.77,0.9],["the",0.9,1.06],["mouth,",1.06,1.28],["nose",1.43,1.77],["or",1.77,1.94],["eyes.",1.94,2.17]],
  'n-5': [["With",0.06,0.31],["those",0.31,0.69],["hands.",0.69,0.97],["The",1.42,1.58],["ones",1.58,1.84],["on",1.84,1.97],["your",1.97,2.16],["phone",2.16,2.44],["all",2.44,2.6],["day.",2.6,2.76]],
  'n-6': [["So",0.06,0.24],["wash",0.24,0.48],["them.",0.48,0.73],["Then",1.18,1.39],["train",1.39,1.62],["your",1.62,1.83],["face,",1.83,2.12],["don't",2.12,2.33],["poke",2.33,2.62],["it.",2.62,2.77]],
  'n-7': [["That's",0.06,0.25],["FaceRep.",0.25,0.63],["Count",1.08,1.22],["for",1.22,1.33],["one",1.33,1.49],["minute.",1.49,1.76],["How",2.21,2.34],["many?",2.34,2.56]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-1': 0.4, 'n-2': 0.85, 'n-3': 0.1, 'n-4': 0.2, 'n-5': 0.1, 'n-6': 0.35 }, hold: 1.9 });
const LOOP = 0.3;

// ---- Shots ------------------------------------------------------------------------------------------------------------
const TOUCH = W('n-1', 2), DIDNT = W('n-1', 5), NOTICE = W('n-1', 8), NEVER = W('n-2', 1) + 0.2, YOUDO = W('n-2', 4);
const MED = W('n-3', 3), N23 = W('n-3', 7), ONES = W('n-5', 3), TRAIN = W('n-6', 3), POKE = W('n-6', 7), COUNT = W('n-7', 2), HOW = W('n-7', 6), AGAIN = END('n-7') + 0.3;
const SHOTS = [[0, hook], [DIDNT - 0.05, innocent], [V['n-2'], never], [YOUDO - 0.03, proof], [V['n-3'], study], [V['n-4'], targets], [V['n-5'], hands], [V['n-6'], wash], [TRAIN - 0.05, train], [POKE - 0.05, locked], [V['n-7'], end]];
const FLASHED = [innocent, never, proof, study, targets, hands, wash, train, locked, end];
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;

// 1. The cover: the break-in, seen by a security camera. The alarm goes off on "touched".
const HOOKED = (t) => whole('caught', { x: 560, eyes: mix(802, 806, eo(t / DIDNT)), k: mix(1.56, 1.64, eo(t / DIDNT)) });
function hook(c, img, t) {
  const on = smooth(t, TOUCH, TOUCH + 0.08), cam = HOOKED(t);
  vault(c, t, { alarm: on });
  sirens(c, t, (t - TOUCH) / 0.2);
  body(c, img['14-caught-cut'], cam);
  mask(c, cam, { mood: on ? 'shock' : 'sly', look: on ? [0, 0] : [0.9, -0.5] });
  cctv(c, t, { clock: '02:14:0', top: 258 });
  slamWords(c, 'YOU JUST TOUCHED', t, -1, { y: 416, size: 118, box: YELLOW });
  slamWords(c, 'YOUR FACE', t, t < W('n-1', 3) ? -1 : W('n-1', 3), { y: 566, size: 132, box: RED_LINE, color: WHITE });
}
// 2. He didn't notice. The hand looks left, looks right, and plays dead.
const CLOSER = (t) => whole('caught', { x: 640, eyes: 800, k: mix(1.86, 1.96, eo((t - DIDNT) / 1.4)) });
function innocent(c, img, t) {
  const cam = CLOSER(t), s = t - DIDNT, dead = t >= NOTICE;
  vault(c, t, { alarm: 0.8 });
  sirens(c, t, 1);
  body(c, img['14-caught-cut'], cam);
  mask(c, cam, { mood: dead ? 'dead' : 'sly', look: [s % 0.36 < 0.18 ? -1 : 1, 0] });
  if (dead) talk(c, ['JUST A HAND'], 560, 1424, (t - NOTICE - 0.1) / 0.2, { w: 450, h: 126, size: 84, to: [430, 1312] });
  slamWords(c, "YOU DIDN'T", t, DIDNT, { y: 300, size: 116, box: WHITE });
  slamWords(c, 'EVEN NOTICE', t, W('n-1', 7), { y: 448, size: 128, box: YELLOW });
}

// 3. "I never do that."
const ARMS = whole('arms', { eyes: 812, k: 1.42 });
function never(c, img, t) {
  blueSky(c);
  body(c, img['13-arms-cut'], ARMS);
  wrong(c, '"I NEVER DO THAT"', t, NEVER, NEVER + 0.45, { y: 340, size: 124 });
}
// 4. You do: four cameras, four times.
const EYE = [['14-caught-cut', 'caught', 1, '9:02', 0.82], ['16-chin-cut', 'chin', 1, '9:05', 0.76], ['14-caught-cut', 'caught', -1, '9:07', 1.02], ['16-chin-cut', 'chin', -1, '9:10', 0.94]];
const SEEN = EYE.map((_, i) => YOUDO + 0.02 + i * 0.17);
function proof(c, img, t) {
  const g = c.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, '#1B2546'); g.addColorStop(1, '#0F152B'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  EYE.forEach(([pic, face, m, clock, k], i) => monitor(c, i % 2 ? 789 : 291, i < 2 ? 760 : 1234, 446, 422, (t - SEEN[i]) / 0.14, () => {
    const z = k * (1 + 0.05 * (t - SEEN[i]));
    at(c, m < 0 ? 446 : 0, 0, { kx: m, ky: 1 }, () => { blueSky(c); const cam = whole(face, { x: 236, eyes: 150, k: z }); body(c, img[pic], cam); if (face === 'caught') mask(c, cam, { mood: 'sly', look: [0.8, -0.4] }); });
    cctv(c, t, { cam: `CAM 0${i + 1}`, clock, w: 446, h: 422, k: 0.62, top: 34 });
  }));
  slamWords(c, 'YOU DO', t, YOUDO, { y: 372, size: 176, box: CYAN });
}

// 5. Medical students did, 23 times in one hour.
const deskCam = stand({ eyes: 684 }), FROM = V['n-3'] + 0.35, count = (t) => Math.round(23 * smooth(t, FROM, N23 + 0.15));
const HITS = Array.from({ length: 23 }, (_, i) => { let x = FROM; while (count(x) < i + 1 && x < N23 + 0.3) x += 0.01; return x; });
function study(c, img, t) {
  blueSky(c);
  cole(c, img['01-front-cut'], deskCam);
  coat(c, deskCam);
  const n = count(t), rise = 760 * (1 - eb((t - V['n-3'] - 0.05) / 0.32));
  hour(c, 218, 1330 + rise, n / 23, { k: 1.12 });
  tally(c, t, 770, 1330 + rise, n, HITS[n - 1] ?? 0, { k: 1.02 });
  right(c, t, ['MEDICAL STUDENTS', MED], ['23 TIMES AN HOUR', N23], { y: 316, sizes: [112, 112] });
  chip(c, t, [[N23 + 0.25, '26 STUDENTS, ON AVERAGE. STUDY, 2015']], { x: 540, y: 1158, size: 27 });
}

// 6. Almost half: the plan of the break-in.
function targets(c, img, t) {
  blueSky(c);
  cole(c, img['01-front-cut'], deskCam);
  const on = [W('n-4', 5), W('n-4', 6), W('n-4', 8)].map((x) => clamp((t - x) / 0.24));
  plan(c, t, 520, 1316, (t - V['n-4']) / 0.32, on);
  right(c, t, ['ALMOST HALF', V['n-4']], ['44 PERCENT', W('n-4', 1) + 0.1], { y: 316, color: YELLOW, sizes: [122, 122] });
}

// 7. With the hands that hold the phone, and everybody who lives on it.
const PHONE = whole('phone', { eyes: 716, k: 1.24 });
const LIFE = [[430, 850, 0], [352, 866, 1], [506, 868, 2], [292, 1004, 3], [588, 1010, 0], [222, 1080, 2], [650, 1084, 1], [372, 1072, 0], [506, 1080, 3]];
function hands(c, img, t) {
  blueSky(c);
  body(c, img['15-phone-cut'], PHONE);
  camera(c, PHONE, () => LIFE.forEach(([x, y, i], n) => { const p = clamp((t - W('n-5', 1) - n * 0.055) / 0.2); if (p > 0) germ(c, t + n, x, y - 14 * Math.abs(Math.sin(t * 7 + n)), { k: 0.62 * eb(p), i, mood: n % 3 === 1 ? 'wave' : 'happy', look: [0, 0.3] }); }));
  if (t < ONES - 0.03) right(c, t, ['WITH', V['n-5']], ['THOSE HANDS', W('n-5', 1)], { y: 316, color: CYAN, sizes: [104, 128] });
  else right(c, t, ['ON YOUR PHONE', ONES], ['ALL DAY', W('n-5', 8)], { y: 316, color: YELLOW, sizes: [116, 136] });
}

// 8. So wash them: his hands are in the foam, the soap does its rounds.
const HIM = stand({ eyes: 676, k: 1.02 });
const FOAM = [[330, 1290, 62], [420, 1250, 74], [520, 1236, 84], [622, 1254, 72], [706, 1292, 60], [470, 1310, 70], [580, 1312, 70]];
function wash(c, img, t) {
  const s = t - V['n-6'], squirt = Math.exp(-(((s - 0.2) % 0.42 + 0.42) % 0.42) / 0.09);
  room(c, t, { air: 10 });
  cole(c, img['05-soft-smile-cut'], HIM);
  FOAM.length && foam(c, FOAM.map(([x, y, r], i) => [x + 13 * Math.sin(t * 13 + i * 1.7), y + 9 * Math.cos(t * 15 + i * 2.1) + 160 * (1 - eb(s / 0.25)), r]));
  [[244, 1130, 0], [832, 1100, 1], [150, 960, 2], [930, 940, 3]].forEach(([x, y, i], n) => { const u = s - 0.12 - n * 0.09; if (u <= 0) return; const Y = y + 120 - 330 * u, X = x + 16 * Math.sin(t * 5 + n); germ(c, t, X, Y, { k: 0.72, i, mood: 'shock' }); bubble(c, X, Y, 62, { fill: 'rgba(190, 230, 252, 0.12)' }); });
  sink(c, t, { suds: 1 });
  drips(c, t);
  soap(c, t, 890, 1372, { k: 0.8, up: s / 0.25, press: squirt, look: [-0.9, -0.2] });
  right(c, t, ['SO WASH', V['n-6']], ['THEM', W('n-6', 2)], { y: 316, sizes: [118, 140] });
}
// 9. Then train it.
const REPS = [0, 1, 2].map((i) => TRAIN + 0.1 + i * 0.3), repOf = (t) => REPS.filter((x) => t >= x).length;
function train(c, img, t) {
  const n = repOf(t);
  blueSky(c);
  cole(c, img[n % 2 ? '05-fish-cut' : '01-front-cut'], deskCam);
  board(c, t, 800, 1360, 'FACE', n, REPS[n - 1] ?? 0, { p: (t - TRAIN + 0.05) / 0.25 });
  right(c, t, ['TRAIN', TRAIN - 0.05], ['YOUR FACE', W('n-6', 5)], { y: 316, sizes: [120, 136] });
}
// 10. Don't poke it: his hands are locked up.
const JAILED = whole('arms', { eyes: 690, k: 1.2 });
function locked(c, img, t) {
  blueSky(c);
  body(c, img['13-arms-cut'], { ...JAILED, sy: JAILED.sy + (t > POKE + 0.14 ? 10 * Math.exp(-(t - POKE - 0.14) * 9) * Math.sin((t - POKE) * 60) : 0) });
  cell(c, 60, 1020, 1196, 1476, (t - POKE + 0.05) / 0.19, 'HANDS OFF');
  right(c, t, ["DON'T", POKE - 0.05], ['POKE IT', W('n-6', 8)], { y: 300, color: YELLOW, sizes: [116, 140] });
}

// 11. The App Store card, one minute on the clock, and there it goes again.
const LAST = whole('caught', { eyes: 676, k: 1.5 }), CALMEND = stand({ eyes: 676, k: 0.6 });
function end(c, img, t) {
  const again = t >= AGAIN;
  endBody(c, t, img.icon, () => {
    if (again) { body(c, img['14-caught-cut'], LAST); mask(c, LAST, { mood: 'sly', look: [(t * 2) % 1 < 0.5 ? 0.9 : -0.9, -0.5] }); }
    else cole(c, img['05-soft-smile-cut'], CALMEND);
  }, { cardAt: V['n-7'] + 0.08, wordsAt: V['n-7'] + 0.2 });
  if (t >= COUNT) { slamWords(c, 'COUNT FOR 1 MINUTE', t, COUNT, { y: 214, size: 92 }); stopwatch(c, t, 884, 560, 60 - Math.max(0, t - COUNT - 0.3) , { k: 0.92 * eb((t - COUNT) / 0.25) }); }
  if (t >= HOW) slamWords(c, again ? 'THAT WAS 1' : 'HOW MANY?', t, again ? AGAIN + 0.12 : HOW, { y: 336, size: 104, box: again ? RED_LINE : WHITE, color: again ? WHITE : INK });
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ['You just *touched*', '*your face.*', "You didn't", '*even notice.*'],
  'n-2': ['"I *never*', 'do that."', 'You *do.*'],
  'n-3': ['In *one study,*', 'medical students', 'did it *23 times*', '*an hour.*'],
  'n-4': ['*Almost half*', 'went to', 'the *mouth,*', '*nose* or *eyes.*'],
  'n-5': ['With *those hands.*', 'The ones on', 'your *phone*', '*all day.*'],
  'n-6': ['So *wash them.*', 'Then *train*', 'your face,', "*don't poke it.*"],
  'n-7': ["That's *FaceRep.*", 'Count for', '*one minute.*', '*How many?*'],
}, WORDS, V, 0.7), SHOTS.map(([at]) => at));
const CAPTION = { y: 1545, size: 86 };

function frame(c, t, img) {
  const i = shotAt(t), [at0, shot] = SHOTS[i];
  c.fillStyle = INK;
  c.fillRect(0, 0, 1080, 1920);
  c.imageSmoothingQuality = 'high';
  shot(c, img, t);
  if (FLASHED.includes(shot)) flash(c, t - at0);
  caption(c, CAPS, t, CAPTION);
}

// ---- For reels/check.mjs: the shot and where his eyes, brows and mouth are on screen --------------------------------
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i];
  const face = shot === hook ? faceBoxes(HOOKED(t), FACES.caught) : shot === innocent ? faceBoxes(CLOSER(t), FACES.caught) : shot === never ? faceBoxes(ARMS, FACES.arms) : shot === proof ? null
    : shot === hands ? faceBoxes(PHONE, FACES.phone) : shot === wash ? faceBoxes(HIM, CALM) : shot === locked ? faceBoxes(JAILED, FACES.arms)
    : shot === end ? (t < AGAIN ? faceBoxes(CALMEND, CALM) : faceBoxes(LAST, FACES.caught)) : faceBoxes(deskCam, CALM);
  return { shot: shot.name, start, end: shotEnd(i), ...(face && { face }) };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['01-front-cut', '05-fish-cut', '05-soft-smile-cut', '13-arms-cut', '14-caught-cut', '15-phone-cut', '16-chin-cut'],
  stills: [0, TOUCH + 0.25, DIDNT + 0.3, NOTICE + 0.4, V['n-2'] + 0.5, YOUDO + 0.12, SEEN[3] + 0.4, MED + 0.2, N23 + 0.6, W('n-4', 6), W('n-4', 8) + 0.35, W('n-5', 2) + 0.2, W('n-5', 8) + 0.2,
    W('n-6', 2) + 0.25, REPS[0] + 0.15, REPS[2] + 0.1, POKE + 0.05, POKE + 0.5, W('n-7', 1) + 0.3, W('n-7', 5) + 0.1, HOW + 0.25, AGAIN + 0.4, REEL_SECONDS - 0.4].map(round2),
  cues: { // for page/sound.js: the beat, the hits, the whooshes. It stops while the hand plays dead.
    hits: [0, TOUCH, W('n-1', 3), YOUDO, MED, N23, W('n-5', 1), W('n-5', 8), W('n-6', 2), W('n-6', 5), POKE, V['n-7'], HOW],
    cuts: [V['n-2'], V['n-3'], V['n-4'], V['n-5'], V['n-6'], TRAIN - 0.05, V['n-7']],
    dings: [N23 + 0.15],
    ticks: [],
    scratches: [DIDNT - 0.05],
    quiet: [[NOTICE - 0.02, V['n-2']]],
    end: END('n-7') + 0.6,
  },
  comic: { // for page/comic/mix.js: [effect, when, options]
    list: [
      ['siren', TOUCH, { len: DIDNT - TOUCH - 0.1, level: 0.55 }], ['tiptoe', DIDNT, { n: 4, gap: 0.18 }], ['thud', NOTICE + 0.02], ['tiptoe', NOTICE + 0.42, { n: 2, gap: 0.2 }],
      ['buzzer', NEVER + 0.45], ...SEEN.map((x) => ['shutter', x]),
      ...HITS.filter((_, i) => i % 2 === 0).map((x, i) => ['tock', x, { up: i }]), ['bell', N23 + 0.15],
      ...[5, 6, 8].map((w, i) => ['marker', W('n-4', w), { up: i * 2 }]),
      ...[0, 1, 2, 3, 4].map((i) => ['pop', W('n-5', 1) + i * 0.11]), ['giggle', W('n-5', 2) + 0.35],
      ['squirt', V['n-6'] + 0.2], ['squeak', V['n-6'] + 0.42], ['foam', V['n-6'] + 0.05], ['pop', V['n-6'] + 0.9],
      ...REPS.map((x, i) => ['ring', x, { up: i }]), ['clang', POKE + 0.12],
      ['ticking', COUNT + 0.3, { len: HOW - COUNT }], ['tiptoe', AGAIN - 0.3, { n: 3, gap: 0.12 }], ['siren', AGAIN + 0.1, { len: 0.7, level: 0.7 }],
    ],
  },
  makeSound: comicSound,
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
