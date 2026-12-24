// "You're about to copy my face" (script.md), about 26 s with the voice: a staring contest. He says you'll copy him, counts
// down, and then, in silence and with nothing else on screen, he smiles. Did your mouth move? A line face called YOU copies
// him half a second late and says it isn't smiling. That was one rep of Cheek Lift; the full set is twelve.
// FaceRep only in the last line.
// The explainer guy in 034's pictures: 01-front, 02-straight, 03-mouth-smile and 04-real-smile. His smiles go from one real
// picture to the next (page/kit/posed.js); his brows and eyes never lift.
// Render on the Mac: node reels/render.mjs reels/038-copy-my-face --stills
// Check here: node reels/check.mjs reels/038-copy-my-face
// Voice: voice.json (Gemini Puck). WORDS below are a guess until the voice is made: node reels/words.mjs <this folder> --write

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, caption, captions, clamp, endAtCuts, fontsReady, toScreen } from '/page/explain.js';
import { hudTag } from '/page/scanfx/hud.js';
import { lens } from '/page/scanfx/lens.js';
import { muscle } from '/page/scanfx/muscle.js';
import { xrayPicture } from '/page/scanfx/xray.js';
import { INK, WHITE, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { picture, view, vignette } from '/page/kit/camera.js';
import { slamWords } from '/page/kit/titles.js';
import { movedBy } from '/page/kit/bumped.js';
import { MOUTH_SMILE, SMILE, SMILE_TO_REAL, posed } from '/page/kit/posed.js';
import { dial } from '/page/kit/dial.js';
import { backdrop, card, cardCam, pill } from '/page/kit/cards.js';
import { bubble, lineFace } from '/page/kit/you.js';
import { FRONT_SPOTS, PROFILE_SPOTS, ZYGO, faceBoxes, mirror } from '/page/kit/spots.js';
import { endCard } from '/page/kit/endcard.js';
import { looped } from '/page/kit/loop.js';

await fontsReady();

// ---- Timing (measured from the voice by reels/words.mjs) --------------------------------------------------------------
const WORDS = {
  'n-1': [["You're",0.04,0.36],["about",0.36,0.68],["to",0.68,0.82],["copy",0.82,1.11],["my",1.11,1.26],["face.",1.26,1.55]],
  'n-2': [["Don't",0.04,0.24],["move.",0.24,0.53],["Just",0.95,1.16],["watch.",1.16,1.39],["Three...",1.81,2.04],["Two...",2.46,2.63],["One.",3.05,3.32]],
  'n-3': [["Did",0.04,0.21],["your",0.21,0.42],["mouth",0.42,0.65],["move?",0.65,0.94],["Even",1.36,1.65],["a",1.65,1.77],["little?",1.77,2.11]],
  'n-4': [["Your",0.04,0.24],["face",0.24,0.53],["copies",0.53,0.88],["faces.",0.88,1.2],["It",1.62,1.77],["can",1.77,1.94],["happen",1.94,2.29],["in",2.29,2.43],["half",2.43,2.64],["a",2.64,2.75],["second,",2.75,3.1],["before",3.25,3.68],["you",3.68,3.86],["notice.",3.86,4.29]],
  'n-5': [["So",0.04,0.19],["your",0.19,0.39],["smile",0.39,0.71],["muscle",0.71,1.06],["just",1.06,1.26],["did",1.26,1.43],["one",1.43,1.69],["rep.",1.69,1.87]],
  'n-6': [["The",0.04,0.21],["full",0.21,0.42],["set",0.42,0.59],["is",0.59,0.74],["twelve.",0.74,1.08],["Lips",1.5,1.71],["closed,",1.71,2.06],["smile",2.21,2.52],["wide,",2.52,2.81],["cheeks",2.96,3.23],["up.",3.23,3.37]],
  'n-7': [["That's",0.04,0.27],["Cheek",0.27,0.5],["Lift,",0.5,0.71],["in",0.86,1],["FaceRep.",1,1.47],["Be",1.89,2.03],["honest:",2.03,2.38],["did",2.38,2.55],["you",2.55,2.73],["smile?",2.73,3.05]],
};
// The quiet after "one" is the reel: he smiles, and nobody says anything.
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-1': 0.15, 'n-2': 2, 'n-3': 0.35, 'n-4': 0.35, 'n-5': 0.25, 'n-6': 0.35 }, hold: 1.3 });
const LOOP = 0.3;
const COPY = W('n-1', 3), COUNT = [4, 5, 6].map((i) => W('n-2', i)), SMILES = END('n-2') + 0.35;

// ---- His face ---------------------------------------------------------------------------------------------------------
// 01-front is 864 x 1536 (k = 1.25 x zoom).
const front = (z) => view(864, 1536, 433, 700, z);
const pushZ = (t, t0, d, z0, z1) => mix(z0, z1, eo((t - t0) / d));
const real = (img, k) => posed(img['01-front'], img['04-real-smile'], SMILE, k); // serious to the real smile
// The same dark grade as the other reels at 0.86; the count turns the light down, the smile turns it up.
const lit = (b) => `contrast(1.14) saturate(1.1) brightness(${b.toFixed(3)})`;

// ---- Shots ----------------------------------------------------------------------------------------------------------
const SHOTS = [[0, hook], [V['n-2'], count], [SMILES, smiles], [V['n-3'], asked], [V['n-4'], copies], [V['n-5'], rep], [V['n-6'], set], [V['n-7'], end]];
const FLASHED = [copies, rep, end]; // the others go on from the same face
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;
const len = (i) => shotEnd(i) - SHOTS[i][0];

// One camera from the cover to the question: closer on each number, then a slow push while he smiles.
const counted = (t, from, step) => COUNT.reduce((v, at) => v + step * eo((t - at) / 0.25), from);
const stareCam = (t) => front(mix(1, 1.05, clamp(t / COUNT[0])) + counted(t, 0, 0.09) + 0.05 * smooth(t, SMILES, V['n-3']));
const askedCam = (t) => front(mix(1.37, 1.12, eo((t - V['n-3']) / 0.35)) + 0.05 * clamp((t - V['n-3']) / len(3)));
const smileAt = (t) => smooth(t, SMILES, SMILES + 0.55);

// 1. The cover and hook: his serious face, looking at you, both titles there from the first frame. COPY MY FACE slams
// again on "copy". The dial waits at 3.
function hook(c, img, t) {
  picture(c, img['01-front'], stareCam(t));
  vignette(c);
  slamWords(c, "YOU'RE ABOUT TO", t, -1, { y: 338, size: 112, box: WHITE });
  slamWords(c, 'COPY MY FACE', t, t >= COPY ? COPY : -1, { y: 492, size: 132 });
  dial(c, t, { x: 540, y: 1370, r: 116, big: '3', small: 'WATCH', fill: 1 });
}

// 2. DON'T MOVE, JUST WATCH, then the dial counts 3, 2, 1 while the light goes down and the camera comes closer.
function count(c, img, t) {
  const n = COUNT.findLastIndex((at) => t >= at), last = END('n-2');
  picture(c, img['01-front'], stareCam(t), lit(counted(t, 0.86, -0.09)));
  vignette(c, counted(t, 0.55, 0.12));
  if (n < 0) {
    slamWords(c, "DON'T MOVE", t, W('n-2', 0), { y: 330, size: 124, box: RED_LINE, color: WHITE });
    slamWords(c, 'JUST WATCH', t, W('n-2', 2), { y: 484, size: 124, box: WHITE });
  }
  const from = n < 0 ? null : COUNT[n], to = COUNT[n + 1] ?? last;
  if (t < last + 0.12) dial(c, t, { x: 540, y: n < 0 ? 1370 : 1410, r: n < 0 ? 116 : 130, big: String(n < 0 ? 3 : 3 - n), small: 'WATCH', fill: n < 0 ? 1 : 1 - clamp((t - from) / (to - from)), changedAt: from });
}

// 3. The quiet: no words, no dial, no beat. The light comes up and he smiles at you.
function smiles(c, img, t) {
  const k = smileAt(t);
  picture(c, real(img, k), stareCam(t), lit(mix(0.59, 0.96, k)));
  vignette(c, mix(0.91, 0.4, k));
}

// 4. The beat is back: DID YOUR MOUTH MOVE?, the camera drops back, then EVEN A LITTLE?.
function asked(c, img, t) {
  const at = W('n-3', 4);
  picture(c, real(img, 1), askedCam(t), lit(0.92));
  vignette(c);
  if (t < at) {
    slamWords(c, 'DID YOUR', t, W('n-3', 0), { y: 330, size: 112, box: WHITE });
    slamWords(c, 'MOUTH MOVE?', t, W('n-3', 2), { y: 484, size: 132 });
    return;
  }
  slamWords(c, 'MOUTH MOVE?', t, W('n-3', 2), { y: 330, size: 112, box: WHITE });
  slamWords(c, 'EVEN A LITTLE?', t, at, { y: 484, size: 132 });
}

// 5. Him and YOU, a line face, side by side. On "copies" he smiles and YOU follows half a second later. Both relax, and on
// "half" it happens again with a stopwatch that stops at 0.50. On "before" YOU says it isn't smiling.
const MINE = [36, 570, 494, 750], YOURS = [550, 570, 494, 750], MINE_AT = { k: 0.84, fy: 700 };
const DELAY = 0.5, FIRST = W('n-4', 2), REST = W('n-4', 4), HALF = W('n-4', 7), BEFORE = W('n-4', 10);
const twice = (t) => smooth(t, FIRST, FIRST + 0.3) - smooth(t, REST, REST + 0.35) + smooth(t, HALF, HALF + 0.3);
function copies(c, img, t) {
  const at = V['n-4'], rise = (d) => 60 * (1 - eo((t - at - d) / 0.25));
  const l = [MINE[0], MINE[1] + rise(0), MINE[2], MINE[3]], r = [YOURS[0], YOURS[1] + rise(0.08), YOURS[2], YOURS[3]];
  const you = t < REST + 0.2 ? smooth(t, FIRST + DELAY, FIRST + DELAY + 0.25) : 1 - smooth(t, REST + 0.2, REST + 0.5) + smooth(t, HALF + DELAY, HALF + DELAY + 0.25);
  backdrop(c, img['01-front']);
  card(c, real(img, twice(t)), l, MINE_AT, { ring: WHITE });
  lineFace(c, r, t - at, you, { glow: smooth(t, HALF + DELAY, HALF + DELAY + 0.2) });
  pill(c, 'MY FACE', 283, l[1] + 750, { size: 54, bg: WHITE, fg: INK });
  pill(c, 'YOUR FACE', 797, r[1] + 750, { size: 54, bg: CYAN, fg: INK });
  bubble(c, "I'M NOT SMILING", 797, r[1] + 78, (t - BEFORE) / 0.25);
  if (t >= HALF) {
    const s = Math.min(DELAY, t - HALF);
    dial(c, t, { x: 540, y: 1392, r: 100, big: s.toFixed(2), small: 'SEC', fill: s / DELAY, at: HALF - 0.1, doneAt: HALF + DELAY });
  }
  if (t < HALF) {
    slamWords(c, 'YOUR FACE', t, at, { y: 320, size: 112, box: WHITE });
    slamWords(c, 'COPIES FACES', t, FIRST, { y: 462, size: 124 });
  } else {
    slamWords(c, 'HALF A SECOND', t, HALF, { y: 320, size: 124 });
    slamWords(c, 'BEFORE YOU NOTICE', t, BEFORE, { y: 462, size: 96, box: WHITE });
  }
}

// 6. One rep: the lenses on his cheeks; on "smile" he smiles, the muscle tightens, and the dial says 1 REP on "one".
const RIDE = [[300, 705, 105, 80, 0, 34], [566, 705, 105, 80, 0, 34]], SPOTS = [[262, 712], [604, 712]];
const repCam = (t) => front(pushZ(t, V['n-5'], len(5), 1.12, 1.2));
const repAt = (t) => smooth(t, W('n-5', 2), W('n-5', 2) + 0.6), ONE = W('n-5', 6);
function rep(c, img, t) {
  const at = V['n-5'], cam = repCam(t), k = repAt(t), pic = real(img, k);
  const P = (p) => toScreen(p, cam), m = (p) => movedBy(RIDE, p, k), R = 74 * cam.k;
  picture(c, pic, cam);
  [ZYGO[0], mirror(ZYGO[0])].forEach((line, i) => lens(c, P(m(SPOTS[i])), R, clamp((t - at - 0.05) / 0.35), t + i, {
    show: (cc) => xrayPicture(cc, pic, cam),
    inside: (cc) => muscle(cc, line.map((p) => P(m(p))), ZYGO[1].map((w) => w * cam.k), k),
  }));
  vignette(c);
  const [lx, ly] = P(m(SPOTS[0]));
  if (t >= at + 0.15 && t < ONE) hudTag(c, [lx - 28, ly + R + 97], 'SMILE MUSCLE', CYAN, 26);
  slamWords(c, 'YOUR SMILE MUSCLE', t, W('n-5', 1), { y: 320, size: 98, box: WHITE });
  slamWords(c, 'DID ONE REP', t, W('n-5', 5), { y: 462, size: 124 });
  dial(c, t, { x: 540, y: 1370, r: 116, big: '1', small: 'REP', fill: 1 / 12, at: ONE, doneAt: ONE });
}

// 7. The full set: he relaxes while the dial runs from 1 to 12, then does it step by step: lips closed, smile wide (only the
// mouth), cheeks up (the real smile). The steps stay on screen as a list.
const setCam = (t) => front(pushZ(t, V['n-6'], len(6), 1.02, 1.08));
const TWELVE = W('n-6', 4), STEPS = [[W('n-6', 5), 'LIPS CLOSED'], [W('n-6', 7), 'SMILE WIDE'], [W('n-6', 9), 'CHEEKS UP']];
const wideAt = (t) => smooth(t, STEPS[1][0], STEPS[1][0] + 0.35), cheeksAt = (t) => smooth(t, STEPS[2][0], STEPS[2][0] + 0.45);
const relaxed = (t) => 1 - smooth(t, V['n-6'] + 0.1, V['n-6'] + 0.6);
function setFace(img, t) {
  if (t < STEPS[1][0]) return real(img, relaxed(t));
  if (t < STEPS[2][0]) return posed(img['01-front'], img['03-mouth-smile'], MOUTH_SMILE, wideAt(t));
  return posed(img['03-mouth-smile'], img['04-real-smile'], SMILE_TO_REAL, cheeksAt(t));
}
function set(c, img, t) {
  const now = STEPS.findLastIndex(([at]) => t >= at), from = W('n-6', 1);
  picture(c, setFace(img, t), setCam(t));
  vignette(c);
  if (now < 0) {
    slamWords(c, 'THE FULL SET', t, V['n-6'], { y: 330, size: 112, box: WHITE });
    slamWords(c, '12 REPS', t, TWELVE, { y: 484, size: 132 });
  }
  STEPS.forEach(([at, str], i) => { if (now >= 0) slamWords(c, `${i + 1}. ${str}`, t, at, { y: 300 + 122 * i, size: 92, box: i === now ? undefined : WHITE }); });
  const n = 1 + Math.floor(11 * clamp((t - from) / (TWELVE - from)));
  dial(c, t, { x: 540, y: 1370, r: 116, big: String(n), small: n > 1 ? 'REPS' : 'REP', fill: n / 12, changedAt: n > 1 && n < 12 ? from + ((n - 1) / 11) * (TWELVE - from) : n === 12 ? TWELVE : null, doneAt: TWELVE });
}

// 8. The App Store card (021's): the first time the app is seen.
function end(c, img, t) {
  endCard(c, t, img.icon, img['02-straight'], { cardAt: W('n-7', 4), wordsAt: V['n-7'] + 0.1 });
  slamWords(c, 'DID YOU SMILE?', t, W('n-7', 7), { y: 300, size: 112 });
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut. The dial says 3, 2, 1 ----
const CAPS = endAtCuts(captions({
  'n-1': ["You're about", 'to *copy*', '*my face.*'],
  'n-2': ["*Don't move.*", 'Just *watch.*', 'Three... Two... One.'],
  'n-3': ['Did your', '*mouth move?*', 'Even a *little?*'],
  'n-4': ['Your face', '*copies* faces.', 'It can happen', 'in *half a second,*', '*before* you', 'notice.'],
  'n-5': ['So your', '*smile muscle*', 'just did', '*one rep.*'],
  'n-6': ['The full set', 'is *twelve.*', '*Lips* closed,', '*smile* wide,', '*cheeks* up.'],
  'n-7': ["That's *Cheek Lift,*", 'in *FaceRep.*', 'Be *honest:*', 'did you *smile?*'],
}, WORDS, V), SHOTS.map(([at]) => at)).filter((ch) => Math.abs(ch.from - COUNT[0]) > 1e-6);
const CAPTION = { y: 1545, size: 86 };

function frame(c, t, img) {
  const i = shotAt(t), [at, shot] = SHOTS[i];
  c.fillStyle = INK;
  c.fillRect(0, 0, 1080, 1920);
  c.imageSmoothingQuality = 'high';
  shot(c, img, t);
  if (FLASHED.includes(shot)) flash(c, t - at);
  caption(c, CAPS, t, CAPTION);
}

// ---- For reels/check.mjs: the shot and where his eyes, brows and mouth are on screen --------------------------------
const moved = (fn) => Object.fromEntries(Object.entries(FRONT_SPOTS).map(([n, [x0, y0, x1, y1]]) => [n, [...fn([x0, y0]), ...fn([x1, y1])]]));
const smiled = (k) => moved((p) => movedBy(SMILE, p, k));
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i];
  let face;
  if (shot === end) face = faceBoxes({ fx: 0, fy: 0, sx: (1080 - 670) / 2, sy: 230, k: 670 / 720 }, PROFILE_SPOTS); // endCard's picture
  else if (shot === hook || shot === count) face = faceBoxes(stareCam(t), FRONT_SPOTS);
  else if (shot === smiles) face = faceBoxes(stareCam(t), smiled(smileAt(t)));
  else if (shot === asked) face = faceBoxes(askedCam(t), smiled(1));
  else if (shot === copies) face = faceBoxes(cardCam(MINE, MINE_AT), smiled(twice(t)));
  else if (shot === rep) face = faceBoxes(repCam(t), smiled(repAt(t)));
  else face = faceBoxes(setCam(t), smiled(t < STEPS[1][0] ? relaxed(t) : wideAt(t)));
  return { shot: shot.name, start, end: shotEnd(i), face };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['01-front', '02-straight', '03-mouth-smile', '04-real-smile'],
  stills: [0, W('n-2', 2) + 0.25, ...COUNT.map((at) => at + 0.15), SMILES + 0.25, SMILES + 1.2, W('n-3', 2) + 0.4, W('n-3', 4) + 0.4, FIRST + 0.35, FIRST + 0.8,
    HALF + 0.3, BEFORE + 0.5, W('n-5', 2) + 0.2, ONE + 0.35, TWELVE + 0.2, ...STEPS.map(([at]) => at + 0.45), W('n-7', 7) + 0.4].map(round2),
  // For page/sound.js: hits on the cover, "copy", the question, each copy, the rep, twelve and the card; the beat stops from
  // "Just watch" to the question, with a heartbeat on each number and one soft ding when he smiles.
  cues: {
    hits: [0, COPY, V['n-3'], W('n-3', 4), FIRST, HALF, ONE, TWELVE, V['n-7']],
    cuts: [V['n-3'], ...SHOTS.filter(([, s]) => FLASHED.includes(s)).map(([at]) => at)],
    dings: [SMILES + 0.2, HALF + DELAY, W('n-7', 4)],
    hearts: COUNT,
    quiet: [[W('n-2', 2), V['n-3']]],
    end: END('n-7') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
