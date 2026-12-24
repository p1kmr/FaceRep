// "You already judged me" (script.md), about 23 s with the voice: his serious face, then the dark, and his face again for exactly
// a tenth of a second. Stamps slam down round him: MAD?, COLD?, DON'T TRUST HIM. You blink, and he's smiling: same guy, same
// bones, one smile. People do that to you too. You can't pick your bones, but you can train the muscles that smile.
// FaceRep only in the last line.
// The explainer guy in 034's pictures: 01-front, 02-straight and 04-real-smile. His smile goes from one real picture to the
// other (page/kit/posed.js); his brows and eyes never lift. The people around YOU are line faces (page/kit/you.js).
// Render on the Mac: node reels/render.mjs reels/039-already-judged --stills
// Check here: node reels/check.mjs reels/039-already-judged
// Voice: voice.json (Gemini Puck). WORDS below are a guess until the voice is made: node reels/words.mjs <this folder> --write

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, chip, clamp, endAtCuts, fontsReady, scanLine, toScreen } from '/page/explain.js';
import { lens } from '/page/scanfx/lens.js';
import { muscle } from '/page/scanfx/muscle.js';
import { xrayOf, xrayPicture } from '/page/scanfx/xray.js';
import { INK, WHITE, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { picture, view, vignette } from '/page/kit/camera.js';
import { slamWords } from '/page/kit/titles.js';
import { movedBy } from '/page/kit/bumped.js';
import { SMILE, posed } from '/page/kit/posed.js';
import { dial } from '/page/kit/dial.js';
import { backdrop, card, cardCam, pill } from '/page/kit/cards.js';
import { bubble, lineFace } from '/page/kit/you.js';
import { brackets, stamp } from '/page/kit/marks.js';
import { lids } from '/page/kit/blink.js';
import { FRONT_SPOTS, PROFILE_SPOTS, ZYGO, faceBoxes, mirror } from '/page/kit/spots.js';
import { endCard } from '/page/kit/endcard.js';
import { looped } from '/page/kit/loop.js';

await fontsReady();

// ---- Timing (measured from the voice by reels/words.mjs) --------------------------------------------------------------
const WORDS = {
  'n-1': [["You",0.04,0.21],["already",0.21,0.68],["judged",0.68,1.03],["me.",1.03,1.17],["It",1.59,1.74],["took",1.74,1.94],["a",1.94,2.06],["tenth",2.06,2.29],["of",2.29,2.43],["a",2.43,2.55],["second.",2.55,2.9]],
  'n-2': [["Mad?",0.04,0.21],["Cold?",0.63,0.84],["Maybe",1.26,1.58],["you",1.58,1.75],["don't",1.75,1.95],["trust",1.95,2.19],["me.",2.19,2.33]],
  'n-3': [["Now",0.04,0.21],["look",0.21,0.42],["again.",0.42,0.74]],
  'n-4': [["Same",0.04,0.33],["guy.",0.33,0.5],["Same",0.92,1.21],["bones.",1.21,1.53],["One",1.95,2.21],["smile.",2.21,2.53]],
  'n-5': [["People",0.04,0.39],["do",0.39,0.53],["that",0.53,0.74],["to",0.74,0.88],["you",0.88,1.06],["too,",1.06,1.23],["before",1.38,1.81],["you",1.81,1.99],["say",1.99,2.16],["a",2.16,2.28],["word.",2.28,2.48]],
  'n-6': [["You",0.04,0.21],["can't",0.21,0.42],["pick",0.42,0.62],["your",0.62,0.82],["bones.",0.82,1.14],["But",1.56,1.74],["the",1.74,1.91],["muscles",1.91,2.29],["that",2.29,2.49],["smile?",2.49,2.81],["You",3.23,3.4],["can",3.4,3.58],["train",3.58,3.81],["those.",3.81,4.13]],
  'n-7': [["That's",0.04,0.27],["FaceRep.",0.27,0.74],["What",1.16,1.36],["did",1.36,1.53],["you",1.53,1.71],["think",1.71,1.94],["of",1.94,2.08],["me",2.08,2.23],["first?",2.23,2.46]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-1': 0.25, 'n-2': 0.45, 'n-3': 0.6, 'n-4': 0.5, 'n-5': 0.45, 'n-6': 0.5 }, hold: 1.3 });
const LOOP = 0.3;

// ---- His face ---------------------------------------------------------------------------------------------------------
// 01-front is 864 x 1536 (k = 1.25 x zoom).
const front = (z) => view(864, 1536, 433, 700, z);
const pushZ = (t, t0, d, z0, z1) => mix(z0, z1, eo((t - t0) / d));
const real = (img, k) => posed(img['01-front'], img['04-real-smile'], SMILE, k); // serious to the real smile
const FACE_BOX = [100, 515, 764, 1050];

// ---- Shots ----------------------------------------------------------------------------------------------------------
const SHOTS = [[0, hook], [V['n-2'], stamps], [V['n-3'], again], [V['n-4'], same], [V['n-5'], people], [V['n-6'], train], [V['n-7'], end]];
const FLASHED = [same, people, train, end]; // the first cuts are blinks
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;
const len = (i) => shotEnd(i) - SHOTS[i][0];

// 1. The cover and hook: him serious, brackets round his face, 0.1 SECONDS. JUDGED ME slams again on "judged". On "It" the
// lids close; in the dark, on "tenth", his face is there for exactly 0.1 s, and the stopwatch stops at 0.10.
const JUDGED = W('n-1', 2), SHUT = W('n-1', 4), TENTH = W('n-1', 7), BLIP = 0.1;
const hookCam = (t) => front(mix(1, 1.07, clamp(t / SHUT)));
const inDark = (t) => t >= SHUT + 0.16, blip = (t) => t >= TENTH && t < TENTH + BLIP;
function hook(c, img, t) {
  if (!inDark(t) || blip(t)) {
    picture(c, img['01-front'], hookCam(Math.min(t, SHUT)));
    vignette(c);
  }
  if (!inDark(t)) {
    brackets(c, hookCam(t), FACE_BOX, { grow: 26 * (1 - eo((t - JUDGED) / 0.25)) * (t >= JUDGED ? 1 : 0) });
    pill(c, '0.1 SECONDS', 540, 1430, { size: 76, bg: RED_LINE });
    slamWords(c, 'YOU ALREADY', t, -1, { y: 338, size: 118, box: WHITE });
    slamWords(c, 'JUDGED ME', t, t >= JUDGED ? JUDGED : -1, { y: 500, size: 140 });
    lids(c, smooth(t, SHUT, SHUT + 0.15));
    return;
  }
  if (blip(t)) return;
  const s = clamp((t - TENTH) / BLIP) * BLIP;
  dial(c, t, { x: 540, y: 960, r: 210, big: s.toFixed(2), small: 'SECONDS', fill: s / BLIP, doneAt: t >= TENTH ? TENTH + BLIP : null, color: RED_LINE });
}

// 2. The lids open on him, and on their words three stamps come down round his face; each one jolts the picture.
const STAMPS = [[W('n-2', 0), 'MAD?', { x: 270, y: 380, size: 150, rot: -10 }], [W('n-2', 1), 'COLD?', { x: 775, y: 470, size: 140, rot: 8 }],
  [W('n-2', 4), "DON'T TRUST HIM", { x: 520, y: 1398, size: 100, rot: -4 }]];
const jolt = (t) => STAMPS.reduce((v, [at]) => v + (t >= at ? 0.035 * (1 - eo((t - at) / 0.2)) : 0), 0);
const stampsCam = (t) => front(pushZ(t, V['n-2'], len(1), 1, 1.05) + jolt(t));
function stamps(c, img, t) {
  picture(c, img['01-front'], stampsCam(t), 'contrast(1.16) saturate(0.9) brightness(0.8)');
  vignette(c, 0.7);
  STAMPS.forEach(([at, str, o]) => stamp(c, str, t, at, o));
  lids(c, 1 - smooth(t, V['n-2'] - 0.05, V['n-2'] + 0.15));
}

// 3. LOOK AGAIN: a blink, and when the lids open he's smiling in warmer light and the stamps are gone.
const LOOK = W('n-3', 1), OPEN = LOOK + 0.3;
const blinkAt = (t) => smooth(t, LOOK, LOOK + 0.16) - smooth(t, OPEN, OPEN + 0.2);
const againCam = (t) => front(t < OPEN ? 1.05 : mix(1.14, 1.08, eo((t - OPEN) / 0.9)));
function again(c, img, t) {
  if (t < OPEN) {
    picture(c, img['01-front'], againCam(t), 'contrast(1.16) saturate(0.9) brightness(0.8)');
    vignette(c, 0.7);
    STAMPS.forEach(([, str, o]) => stamp(c, str, t, -1, o));
  } else {
    picture(c, real(img, 1), againCam(t), 'contrast(1.12) saturate(1.12) brightness(0.95)');
    vignette(c, 0.4);
    slamWords(c, 'LOOK AGAIN', t, OPEN + 0.12, { y: 400, size: 140, box: CYAN });
  }
  lids(c, blinkAt(t));
}

// 4. Both faces side by side: SAME GUY; on "bones" an X-ray runs down both; on "One" it's gone and only the mouths are marked.
const LEFT = [36, 570, 494, 750], RIGHT = [550, 570, 494, 750], SIDE = { k: 0.72, fy: 640 };
const BONES = W('n-4', 2), SMILED = W('n-4', 4), MOUTH_BOX = [300, 770, 566, 905];
function same(c, img, t) {
  const at = V['n-4'], rise = (d) => 60 * (1 - eo((t - at - d) / 0.25));
  const l = [LEFT[0], LEFT[1] + rise(0), LEFT[2], LEFT[3]], r = [RIGHT[0], RIGHT[1] + rise(0.08), RIGHT[2], RIGHT[3]];
  backdrop(c, img['01-front']);
  card(c, img['01-front'], l, SIDE, { ring: RED_LINE });
  card(c, img['04-real-smile'], r, SIDE, { ring: CYAN });
  if (t >= BONES && t < SMILED + 0.25) { // the X-ray, down to the line, then up again
    const y = LEFT[1] + LEFT[3] * (smooth(t, BONES, BONES + 0.45) - smooth(t, SMILED, SMILED + 0.25));
    c.save();
    c.beginPath();
    c.rect(0, 0, 1080, y);
    c.clip();
    card(c, xrayOf(img['01-front']), l, SIDE, { ring: RED_LINE, filter: 'none' });
    card(c, xrayOf(img['04-real-smile']), r, SIDE, { ring: CYAN, filter: 'none' });
    c.restore();
    if (y > LEFT[1] + 4 && y < LEFT[1] + LEFT[3] - 4) scanLine(c, y);
  }
  const grow = 20 * (1 - eo((t - SMILED - 0.1) / 0.25));
  if (t >= SMILED + 0.1) for (const [box, color] of [[l, RED_LINE], [r, CYAN]]) brackets(c, cardCam(box, SIDE), MOUTH_BOX, { color, grow, len: 34, width: 7 });
  pill(c, 'MAD?', 283, l[1] + 750, { size: 58, bg: RED_LINE });
  pill(c, 'FRIENDLY?', 797, r[1] + 750, { size: 58, bg: CYAN, fg: INK });
  chip(c, t, [[SMILED + 0.2, 'ONE SECOND APART']], { x: 540, y: 1432, size: 32 });
  slamWords(c, 'SAME GUY', t, at, { y: 320, size: 118, box: WHITE });
  if (t < SMILED) slamWords(c, 'SAME BONES', t, BONES, { y: 466, size: 118, box: WHITE });
  else slamWords(c, 'ONE SMILE', t, SMILED, { y: 466, size: 128 });
}

// 5. YOU, just sitting there, and three people who already think something about you.
const YOU = [310, 566, 460, 500];
const CROWD = [[80, YELLOW, 'long', 'MAD?', 0], [400, WHITE, 'short', 'SHY?', 4], [720, RED_LINE, 'long', 'BORED?', 5]];
const SAYS = W('n-5', 6);
function people(c, img, t) {
  const at = V['n-5'];
  backdrop(c, img['01-front']);
  lineFace(c, YOU, t - at + 0.4, 0, { glow: 0.5 });
  pill(c, 'YOU', 540, YOU[1] + YOU[3] - 4, { size: 54, bg: CYAN, fg: INK });
  bubble(c, 'I JUST GOT HERE', 540, YOU[1] + 74, (t - SAYS) / 0.25, { size: 50 });
  CROWD.forEach(([x, color, hair, says, word], i) => {
    const up = 90 * (1 - eo((t - at - 0.1 * i) / 0.3));
    lineFace(c, [x, 1206 + up, 280, 268], t - at + i, 0, { color, hair, r: 30, line: 6 });
    bubble(c, says, x + 140, 1160, (t - W('n-5', word) - 0.2) / 0.2, { size: 54 });
  });
  slamWords(c, 'PEOPLE DO IT', t, at, { y: 320, size: 112, box: WHITE });
  if (t < SAYS) slamWords(c, 'TO YOU TOO', t, W('n-5', 3), { y: 462, size: 124 });
  else slamWords(c, 'BEFORE YOU TALK', t, SAYS, { y: 462, size: 108 });
}

// 6. BONES: NO over his X-ray; on "But" the X-ray wipes away, the lenses open on his smile muscles, and on "train" MUSCLES: YES
// and slow smiles, counted.
const RIDE = [[300, 705, 105, 80, 0, 34], [566, 705, 105, 80, 0, 34]], SPOTS = [[262, 712], [604, 712]];
const BUT = W('n-6', 5), MUSCLES = W('n-6', 7), TRAIN = W('n-6', 10), REP = 0.75;
const trainCam = (t) => front(pushZ(t, V['n-6'], len(5), 1.04, 1.14));
const repOf = (t) => clamp((t - TRAIN) / REP, 0, 2.5); // up, down, up, down, up and stay
const repK = (t) => (1 - Math.cos(2 * Math.PI * repOf(t))) / 2;
function train(c, img, t) {
  const at = V['n-6'], cam = trainCam(t), k = repK(t), pic = real(img, k);
  const P = (p) => toScreen(p, cam), m = (p) => movedBy(RIDE, p, k), R = 74 * cam.k;
  picture(c, pic, cam);
  if (t >= BUT) [ZYGO[0], mirror(ZYGO[0])].forEach((line, i) => lens(c, P(m(SPOTS[i])), R, clamp((t - BUT - 0.15) / 0.35), t + i, {
    show: (cc) => xrayPicture(cc, pic, cam),
    inside: (cc) => muscle(cc, line.map((p) => P(m(p))), ZYGO[1].map((w) => w * cam.k), k),
  }));
  const wipe = 1920 * smooth(t, BUT, BUT + 0.4);
  if (wipe < 1920) {
    c.save();
    c.beginPath();
    c.rect(0, wipe, 1080, 1920 - wipe);
    c.clip();
    xrayPicture(c, img['01-front'], cam);
    c.restore();
    if (wipe > 0) scanLine(c, wipe);
  }
  vignette(c);
  slamWords(c, 'BONES: NO', t, W('n-6', 1), { y: 320, size: 118, box: RED_LINE, color: WHITE });
  slamWords(c, 'MUSCLES: YES', t, MUSCLES, { y: 466, size: 124, box: CYAN });
  if (t >= TRAIN) {
    const n = Math.min(3, 1 + Math.floor(repOf(t)));
    dial(c, t, { x: 540, y: 1378, r: 112, big: String(n), small: n > 1 ? 'REPS' : 'REP', fill: n / 12, at: TRAIN, changedAt: TRAIN + (n - 1) * REP });
  }
}

// 7. The App Store card (021's): the first time the app is seen.
function end(c, img, t) {
  endCard(c, t, img.icon, img['02-straight'], { cardAt: W('n-7', 1), wordsAt: V['n-7'] + 0.1 });
  slamWords(c, 'YOUR FIRST THOUGHT?', t, W('n-7', 5), { y: 300, size: 92 });
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ['You *already*', '*judged* me.', 'It took', 'a *tenth*', 'of a second.'],
  'n-2': ['*Mad?*', '*Cold?*', 'Maybe you', "*don't trust* me."],
  'n-3': ['Now', '*look again.*'],
  'n-4': ['Same *guy.*', 'Same *bones.*', '*One smile.*'],
  'n-5': ['People do that', 'to *you* too,', '*before* you', 'say a word.'],
  'n-6': ["You *can't* pick", 'your *bones.*', 'But the *muscles*', 'that smile?', 'You can', '*train* those.'],
  'n-7': ["That's *FaceRep.*", 'What did you', 'think of me', '*first?*'],
}, WORDS, V), SHOTS.map(([at]) => at));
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
const smiled = (k) => Object.fromEntries(Object.entries(FRONT_SPOTS).map(([n, [x0, y0, x1, y1]]) => [n, [...movedBy(SMILE, [x0, y0], k), ...movedBy(SMILE, [x1, y1], k)]]));
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i];
  let face = {};
  if (shot === end) face = faceBoxes({ fx: 0, fy: 0, sx: (1080 - 670) / 2, sy: 230, k: 670 / 720 }, PROFILE_SPOTS); // endCard's picture
  else if (shot === hook && !inDark(t)) face = faceBoxes(hookCam(t), FRONT_SPOTS);
  else if (shot === stamps) face = faceBoxes(stampsCam(t), FRONT_SPOTS);
  else if (shot === again) face = faceBoxes(againCam(t), smiled(t < OPEN ? 0 : 1));
  else if (shot === same) face = { ...faceBoxes(cardCam(LEFT, SIDE), FRONT_SPOTS, ' mad'), ...faceBoxes(cardCam(RIGHT, SIDE), smiled(1), ' friendly') };
  else if (shot === train) face = faceBoxes(trainCam(t), smiled(repK(t)));
  return { shot: shot.name, start, end: shotEnd(i), face };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['01-front', '02-straight', '04-real-smile'],
  stills: [0, SHUT + 0.08, SHUT + 0.3, TENTH + 0.05, TENTH + 0.5, ...STAMPS.map(([at]) => at + 0.25), LOOK + 0.08, OPEN + 0.1, OPEN + 0.7, V['n-4'] + 0.35, BONES + 0.5, SMILED + 0.6,
    W('n-5', 3) + 0.3, SAYS + 0.6, BUT - 0.15, BUT + 0.2, MUSCLES + 0.35, TRAIN + REP / 2, W('n-7', 5) + 0.4].map(round2),
  // For page/sound.js: hits on the cover, "judged", the three stamps, the X-ray, the smile and the card; the beat stops in the dark
  // (a heartbeat before the blip) and for the blink; dings on the new look and "train".
  cues: {
    hits: [0, JUDGED, TENTH, ...STAMPS.map(([at]) => at), BONES, SMILED, MUSCLES, V['n-7']],
    cuts: SHOTS.filter(([, s]) => FLASHED.includes(s)).map(([at]) => at),
    dings: [OPEN + 0.1, TRAIN, W('n-7', 1)],
    hearts: [SHUT + 0.2],
    ticks: CROWD.map(([, , , , word]) => W('n-5', word) + 0.2),
    quiet: [[SHUT, V['n-2']], [LOOK, OPEN]],
    end: END('n-7') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
