// "You can't spot the fake smile" (script.md), 21 s: a two-face quiz. The frame is cut down the middle, one
// smile in each half. Don't look at the mouth: a strip hides both. Look at the eyes: the cut turns, and both pairs of eyes lie one
// above the other. What a real smile does, then the answer in stamps: number one is fake. Now do yours, beside him.
// FaceRep only in the last line.
// The explainer guy in 034's pictures: 03-mouth-smile is number one (fake), 04-real-smile is number two (real). His smiles go from one
// real picture to the next (page/kit/posed.js); his brows and eyes never lift. YOU is a line face (page/kit/you.js).
// Unlike 034 (the same topic): two faces at once, a guess first, and no lenses.
// Render on the Mac: node reels/render.mjs reels/041-fake-smile --stills
// Check here: node reels/check.mjs reels/041-fake-smile
// Voice: voice.json (Gemini Puck), in voice/. WORDS are measured by reels/words.mjs; n-1's were set by hand at its two pauses.

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, clamp, endAtCuts, fontsReady, toScreen } from '/page/explain.js';
import { hudTag } from '/page/scanfx/hud.js';
import { INK, WHITE, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { picture, view, vignette } from '/page/kit/camera.js';
import { slamWords } from '/page/kit/titles.js';
import { movedBy } from '/page/kit/bumped.js';
import { MOUTH_SMILE, SMILE, SMILE_TO_REAL, posed } from '/page/kit/posed.js';
import { backdrop, pill } from '/page/kit/cards.js';
import { lineFace } from '/page/kit/you.js';
import { brackets, stamp } from '/page/kit/marks.js';
import { FRONT_SPOTS, PROFILE_SPOTS, faceBoxes } from '/page/kit/spots.js';
import { endCard } from '/page/kit/endcard.js';
import { looped } from '/page/kit/loop.js';

await fontsReady();

// ---- Timing (measured from the voice by reels/words.mjs) --------------------------------------------------------------
const WORDS = {
  'n-1': [["You",0.05,0.17],["can't",0.17,0.42],["spot",0.42,0.67],["the",0.67,0.79],["fake",0.79,1.01],["smile.",1.01,1.24],["One,",1.71,1.91],["or",1.91,2.04],["two?",2.6,2.91]],
  'n-2': [["Don't",0.06,0.18],["look",0.18,0.3],["at",0.3,0.39],["the",0.39,0.49],["mouth.",0.49,0.63],["Look",0.85,1.1],["at",1.1,1.28],["the",1.28,1.49],["eyes.",1.49,1.74]],
  'n-3': [["In",0.06,0.22],["a",0.22,0.35],["real",0.35,0.58],["smile,",0.58,0.94],["the",0.94,1.14],["cheeks",1.14,1.43],["push",1.43,1.66],["up,",1.66,1.82],["and",1.98,2.14],["the",2.14,2.29],["eyes",2.29,2.48],["usually",2.48,2.89],["crinkle.",2.89,3.23]],
  'n-4': [["So",0.06,0.19],["number",0.19,0.49],["one",0.49,0.72],["is",0.72,0.85],["fake.",0.85,1.1],["Only",1.3,1.6],["his",1.6,1.78],["mouth",1.78,2.17],["is",2.17,2.32],["smiling.",2.32,2.71]],
  'n-5': [["Now",0.06,0.24],["do",0.24,0.38],["yours.",0.38,0.62],["Did",1.56,1.71],["your",1.71,1.88],["eyes",1.88,2.05],["move?",2.05,2.29]],
  'n-6': [["Cheek",0.06,0.35],["Lift,",0.35,0.61],["in",0.61,0.8],["FaceRep,",0.8,1.38],["trains",1.38,1.72],["that",1.72,1.97],["push.",1.97,2.23],["Did",2.69,2.82],["you",2.82,2.95],["get",2.95,3.07],["it",3.07,3.18],["right?",3.18,3.35]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-1': 0.6, 'n-2': 0.5, 'n-3': 0.4, 'n-4': 0.45, 'n-5': 0.5 }, hold: 1.3 });
const LOOP = 0.3;

// ---- The two halves ---------------------------------------------------------------------------------------------------
// Each half is 540 wide and full height, so his eyes and mouth fill it. Until the answer both get the same light.
const ONE = { x: 0, sx: 270, art: '03-mouth-smile', n: '1' }, TWO = { x: 540, sx: 810, art: '04-real-smile', n: '2' };
const halfCam = (h, z) => view(864, 1536, 433, 700, z, { sx: h.sx, half: 270 });
function inBox(c, box, draw) {
  c.save();
  c.beginPath();
  c.rect(...box);
  c.clip();
  draw();
  c.restore();
}
const half = (c, h, pic, z, filter) => inBox(c, [h.x, 0, 540, 1920], () => picture(c, pic, halfCam(h, z), filter));
function divider(c) {
  c.fillStyle = WHITE;
  c.fillRect(534, 0, 12, 1920);
}
function split(c, img, z) {
  for (const h of [ONE, TWO]) half(c, h, img[h.art], z);
  vignette(c);
  divider(c);
}
// A big number in a round badge; k scales it.
function badge(c, str, x, y, { r = 96, bg = WHITE, k = 1 } = {}) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  c.shadowColor = 'rgba(0, 0, 0, 0.55)';
  c.shadowBlur = 40;
  c.shadowOffsetY = 10;
  c.fillStyle = bg;
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fill();
  c.shadowColor = 'transparent';
  c.fillStyle = INK;
  c.font = `${r * 1.45}px Anton`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(str, 0, r * 0.13);
  c.restore();
}
function strokes(c, lines, color, width) {
  c.save();
  c.strokeStyle = c.shadowColor = color;
  c.shadowBlur = 16;
  c.lineWidth = width;
  c.lineCap = c.lineJoin = 'round';
  for (const pts of lines) {
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
    c.stroke();
  }
  c.restore();
}
// Where a point of 01-front ends up on each picture.
const onMouth = (p, k = 1) => movedBy(MOUTH_SMILE, p, k), onReal = (p, k = 1) => movedBy(SMILE_TO_REAL, onMouth(p), k);
const EYES_BOX = [240, 540, 626, 616], MOUTH_BOX = [288, 772, 578, 896];

// ---- Shots ------------------------------------------------------------------------------------------------------------
const LOOK = W('n-2', 5);
const SHOTS = [[0, hook], [V['n-2'], strip], [LOOK, eyes], [V['n-3'], real], [V['n-4'], answer], [V['n-5'], yours], [V['n-6'], end]];
const FLASHED = [eyes, real, answer, yours, end]; // the strip slams onto the hook's picture
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;

// 1. The cover and hook: 1 and 2 under the two smiles. On "One" and "two" their badges jump and turn yellow; then, while you
// think, the yellow goes 1, 2, 1.
const SAY1 = W('n-1', 6), SAY2 = W('n-1', 8), THINK = [END('n-1') + 0.1, END('n-1') + 0.32, END('n-1') + 0.54];
const hookZ = (t) => mix(1, 1.05, clamp(t / 4));
function picks(c, t) {
  const now = [[SAY1, 0], [SAY2, 1], [THINK[0], 0], [THINK[1], 1], [THINK[2], 0]].filter(([at]) => t >= at).at(-1);
  [ONE, TWO].forEach((h, i) => {
    const on = now?.[1] === i;
    badge(c, h.n, h.sx, 1388, { bg: on ? YELLOW : WHITE, k: on ? 1 + 0.16 * (1 - eo((t - now[0]) / 0.25)) : 1 });
  });
}
function hook(c, img, t) {
  split(c, img, hookZ(t));
  picks(c, t);
  slamWords(c, "YOU CAN'T SPOT", t, -1, { y: 342, size: 122, box: WHITE });
  slamWords(c, 'THE FAKE SMILE', t, -1, { y: 498, size: 122, box: YELLOW });
}

// 2. A black strip slides across both mouths: NOT HERE.
function strip(c, img, t) {
  const p = eo((t - V['n-2'] - 0.05) / 0.22);
  split(c, img, hookZ(t));
  inBox(c, [0, 1040, 1080 * p, 196], () => {
    c.fillStyle = INK;
    c.fillRect(0, 1040, 1080, 196);
    c.fillStyle = RED_LINE;
    c.fillRect(0, 1040, 1080, 10);
    c.fillRect(0, 1226, 1080, 10);
    c.font = '66px Anton';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (const h of [ONE, TWO]) c.fillText('NOT HERE', h.sx, 1143);
  });
  for (const h of [ONE, TWO]) badge(c, h.n, h.sx, 1388);
  slamWords(c, 'NOT THE MOUTH', t, V['n-2'], { y: 342, size: 122, box: RED_LINE, color: WHITE });
}

// 3. The cut turns: his eyes from both smiles, one above the other, as wide as the frame.
const BANDS = [[ONE, 480], [TWO, 976]], BAND_H = 484;
const bandCam = (y, t) => ({ fx: 433, fy: 588, sx: 540, sy: y + BAND_H / 2, k: mix(1.88, 1.96, clamp((t - LOOK) / 1.6)) });
function eyes(c, img, t) {
  backdrop(c, img['01-front']);
  BANDS.forEach(([h, y], i) => {
    const x = (i ? 1 : -1) * 260 * (1 - eo((t - LOOK) / 0.22)); // they slide in from both sides
    inBox(c, [0, y, 1080, BAND_H], () => picture(c, img[h.art], { ...bandCam(y, t), sx: 540 + x }));
    brackets(c, bandCam(y, t), EYES_BOX, { grow: 22 + 30 * (1 - eo((t - W('n-2', 8)) / 0.25)), len: 54 });
    badge(c, h.n, 92, y + BAND_H - 84, { r: 62 });
  });
  c.fillStyle = WHITE;
  for (const y of [474, 964, 1460]) c.fillRect(0, y, 1080, 12);
  slamWords(c, 'LOOK AT THE EYES', t, LOOK, { y: 336, size: 112 });
}

// 4. A real smile: from the mouth smile his cheeks push up, with arrows beside them; then closer, on his eyes, and yellow lines at
// the corners where they crinkle.
const UP = W('n-3', 5), CRINKLE = W('n-3', 12), CLOSER = W('n-3', 10);
const realCam = (t) => { const k = smooth(t, CLOSER, CLOSER + 0.45); return view(864, 1536, 433, mix(700, 630, k), mix(mix(1.04, 1.1, clamp((t - V['n-3']) / 2.3)), 1.5, k)); };
const liftAt = (t) => smooth(t, UP, UP + 0.65);
const FAN = [[[238, 566], [206, 552]], [[234, 580], [198, 580]], [[238, 594], [208, 610]]];
function real(c, img, t) {
  const cam = realCam(t), k = liftAt(t), P = (p) => toScreen(p, cam);
  picture(c, posed(img['03-mouth-smile'], img['04-real-smile'], SMILE_TO_REAL, k), cam);
  vignette(c);
  const a = clamp((t - UP) / 0.12) * (1 - clamp((t - CLOSER) / 0.2));
  if (a > 0) {
    c.save();
    c.globalAlpha = a;
    for (const x of [236, 630]) for (const j of [0, 1]) {
      const [sx, sy] = P([x, 790 - 34 * k - 34 * j]);
      strokes(c, [[[sx - 44, sy + 26], [sx, sy - 14], [sx + 44, sy + 26]]], CYAN, 15);
    }
    c.restore();
  }
  if (t >= CRINKLE) for (const line of FAN) for (const m of [0, 1]) {
    const [p, q] = line.map(([x, y]) => P([m ? 866 - x : x, y])), g = eo((t - CRINKLE) / 0.18);
    strokes(c, [[p, [mix(p[0], q[0], g), mix(p[1], q[1], g)]]], YELLOW, 10);
  }
  slamWords(c, 'A REAL SMILE', t, V['n-3'], { y: 320, size: 118, box: WHITE });
  if (t < CLOSER) slamWords(c, 'CHEEKS PUSH UP', t, UP, { y: 466, size: 112, box: CYAN });
  else slamWords(c, 'EYES CRINKLE', t, CLOSER, { y: 466, size: 118 });
}

// 5. The answer: the halves again, number one going grey; on "fake" both stamps come down. Then why: his mouth moved, his eyes didn't.
const NAMED = W('n-4', 2), FAKE = W('n-4', 4), MOUTH = W('n-4', 7), STILL = W('n-4', 9);
function answer(c, img, t) {
  const grey = smooth(t, NAMED, NAMED + 0.25);
  half(c, ONE, img[ONE.art], 1, `contrast(1.14) saturate(${mix(1.1, 0.25, grey)}) brightness(${mix(0.86, 0.74, grey)})`);
  half(c, TWO, img[TWO.art], 1);
  vignette(c);
  divider(c);
  if (t < FAKE) for (const h of [ONE, TWO]) badge(c, h.n, h.sx, 1388, h === ONE && t >= NAMED ? { bg: RED_LINE, k: 1 + 0.16 * (1 - eo((t - NAMED) / 0.25)) } : {});
  stamp(c, '1: FAKE', t, FAKE, { x: 270, y: 1384, size: 78, rot: -6 });
  stamp(c, '2: REAL', t, FAKE + 0.14, { x: 802, y: 1384, size: 78, rot: 5, color: '#0B8F9E' });
  const grow = (at) => 18 * (1 - eo((t - at) / 0.25));
  if (t >= MOUTH) brackets(c, halfCam(ONE, 1), MOUTH_BOX, { grow: grow(MOUTH), len: 44 });
  if (t >= STILL) {
    brackets(c, halfCam(ONE, 1), EYES_BOX, { color: RED_LINE, grow: grow(STILL), len: 44 });
    brackets(c, halfCam(TWO, 1), EYES_BOX, { grow: grow(STILL), len: 44 });
    hudTag(c, [270, 898], 'EYES: NO', RED_LINE, 34);
    hudTag(c, [810, 898], 'EYES: YES', CYAN, 34);
  }
  slamWords(c, 'NUMBER ONE', t, V['n-4'], { y: 320, size: 118, box: WHITE });
  if (t < W('n-4', 5)) slamWords(c, 'IS FAKE', t, FAKE, { y: 466, size: 124, box: RED_LINE, color: WHITE });
  else slamWords(c, 'ONLY THE MOUTH', t, W('n-4', 5), { y: 466, size: 112 });
}

// 6. Your turn, beside him: he smiles the real one, and YOU smile too, but only with the mouth. The brackets land on YOUR eyes.
const GO = W('n-5', 2), DID = W('n-5', 3), MOVE = W('n-5', 5);
const YOU = [572, 640, 476, 640], YOUR_EYES = [716, 916, 904, 1022], SCREEN = { fx: 0, fy: 0, sx: 0, sy: 0, k: 1 };
const goAt = (t) => smooth(t, GO, GO + 0.5);
function yours(c, img, t) {
  backdrop(c, img['01-front']);
  half(c, ONE, posed(img['01-front'], img['04-real-smile'], SMILE, goAt(t)), 1);
  lineFace(c, YOU, t - V['n-5'] + 0.2, smooth(t, GO + 0.3, GO + 0.8), { glow: 0.5 });
  divider(c);
  pill(c, 'HIM', 270, 1388, { size: 62, bg: WHITE, fg: INK });
  pill(c, 'YOU', 810, 1388, { size: 62, bg: CYAN, fg: INK });
  if (t >= MOVE) brackets(c, SCREEN, YOUR_EYES, { color: YELLOW, grow: 20 * (1 - eo((t - MOVE) / 0.25)) + 6 * Math.sin((t - MOVE) * 9) ** 2, len: 40 });
  if (t < DID) slamWords(c, 'NOW DO YOURS', t, V['n-5'], { y: 400, size: 132 });
  else {
    slamWords(c, 'DID YOUR EYES', t, DID, { y: 330, size: 118, box: WHITE });
    slamWords(c, 'MOVE?', t, W('n-5', 6), { y: 480, size: 128 });
  }
}

// 7. The App Store card (021's): the first time the app is seen.
function end(c, img, t) {
  endCard(c, t, img.icon, img['02-straight'], { cardAt: W('n-6', 3), wordsAt: V['n-6'] + 0.1 });
  slamWords(c, 'DID YOU GET IT RIGHT?', t, W('n-6', 7), { y: 300, size: 86 });
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ["You *can't* spot", 'the *fake smile.*', '*One,* or', '*two?*'],
  'n-2': ["*Don't* look", 'at the mouth.', 'Look at', 'the *eyes.*'],
  'n-3': ['In a *real*', '*smile,*', 'the *cheeks*', '*push up,*', 'and the eyes', 'usually *crinkle.*'],
  'n-4': ['So *number one*', 'is *fake.*', 'Only his *mouth*', 'is smiling.'],
  'n-5': ['Now do *yours.*', 'Did your *eyes*', '*move?*'],
  'n-6': ['*Cheek Lift,*', 'in *FaceRep,*', 'trains *that push.*', 'Did you', 'get it *right?*'],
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
const spots = (fn) => Object.fromEntries(Object.entries(FRONT_SPOTS).map(([n, [x0, y0, x1, y1]]) => [n, [...fn([x0, y0]), ...fn([x1, y1])]]));
const both = (z) => ({ ...faceBoxes(halfCam(ONE, z), spots(onMouth), ' one'), ...faceBoxes(halfCam(TWO, z), spots(onReal), ' two') });
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i];
  let face;
  if (shot === end) face = faceBoxes({ fx: 0, fy: 0, sx: (1080 - 670) / 2, sy: 230, k: 670 / 720 }, PROFILE_SPOTS); // endCard's picture
  else if (shot === hook) face = both(hookZ(t));
  else if (shot === strip) { const { 'mouth one': a, 'mouth two': b, ...rest } = both(hookZ(t)); face = rest; } // the strip hides the mouths on purpose
  else if (shot === eyes) face = Object.assign({}, ...BANDS.map(([h, y]) => { const { mouth, ...top } = spots(h === ONE ? onMouth : onReal); return faceBoxes(bandCam(y, t), top, ` ${h.n}`); }));
  else if (shot === real) face = faceBoxes(realCam(t), spots((p) => onReal(p, liftAt(t))));
  else if (shot === answer) face = both(1);
  else face = { ...faceBoxes(halfCam(ONE, 1), spots((p) => movedBy(SMILE, p, goAt(t))), ' him'), 'eyes you': YOUR_EYES };
  return { shot: shot.name, start, end: shotEnd(i), face };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['01-front', '02-straight', '03-mouth-smile', '04-real-smile'],
  stills: [0, SAY1 + 0.15, SAY2 + 0.2, V['n-2'] + 0.12, V['n-2'] + 0.5, LOOK + 0.1, LOOK + 1, UP - 0.1, UP + 0.45, CLOSER - 0.05, CLOSER + 0.35, CRINKLE + 0.3,
    NAMED + 0.2, FAKE + 0.35, MOUTH + 0.3, STILL + 0.35, GO + 0.05, GO + 0.9, MOVE + 0.35, W('n-6', 3) + 0.4, W('n-6', 11) + 0.4].map(round2),
  // For page/sound.js: hits on the numbers, the strip, the eyes, the cheeks, the two stamps and the cuts; a clock while you think; a
  // scratch when the strip comes in; dings on the crinkle, your eyes and the card.
  cues: {
    hits: [0, SAY1, SAY2, V['n-2'], LOOK, UP, NAMED, FAKE, FAKE + 0.14, V['n-5'], V['n-6']],
    cuts: SHOTS.filter(([, s]) => FLASHED.includes(s)).map(([at]) => at),
    dings: [CRINKLE, MOVE, W('n-6', 3)],
    ticks: THINK,
    scratches: [V['n-2'] - 0.03],
    end: END('n-6') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
