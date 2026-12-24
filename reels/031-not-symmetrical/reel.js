// "Your face isn't symmetrical" (script.md), about 17.6 s with the voice: nobody's is. The viewer tries each smirk on
// their own face along with him (left, then right, a second of quiet after each) and learns that one side being easier is
// normal. FaceRep's face scan, which checks how evenly both sides move, only from shot 5. No eyebrow moves (24 Dec).
// Screen left is LEFT (his picture is the viewer's mirror): cyan is always left, yellow always right.
// The explainer guy: in art/: 01-front, 02-straight, and one picture for each smirk (reels/blend.py: one side of 034's
// real smile); the right one is the cover. The look, every position, size, colour and camera is target/layout.js (the approved stills in target/);
// this file adds the motion in build.md.
// Render on the Mac: node reels/render.mjs reels/031-not-symmetrical --stills
// Check here: node reels/check.mjs reels/031-not-symmetrical
// Voice: voice.json (Gemini Puck), already made into voice/. WORDS below are measured by reels/words.mjs on that take.

import { flash } from '/page/draw.js';
import { CYAN, YELLOW, caption, captions, chip, clamp, endAtCuts, fontsReady, toScreen } from '/page/explain.js';
import { GRADE, INK, WHITE, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { picture, view, vignette } from '/page/kit/camera.js';
import { slamWords } from '/page/kit/titles.js';
import { movedBy } from '/page/kit/bumped.js';
import { SMIRK, flip, posed } from '/page/kit/posed.js';
import { dial } from '/page/kit/dial.js';
import { FRONT_SPOTS, PROFILE_SPOTS, faceBoxes } from '/page/kit/spots.js';
import { endCard } from '/page/kit/endcard.js';
import { looped } from '/page/kit/loop.js';

await fontsReady();

// ---- Timing (measured from the voice by reels/words.mjs) --------------------------------------------------------------
const WORDS = {
  'n-1': [["Your", 0.06, 0.25], ["face", 0.25, 0.65], ["isn't", 0.65, 1.02], ["symmetrical.", 1.02, 1.74], ["Nobody's", 2.2, 2.71], ["is.", 2.71, 3.02]],
  'n-2': [["Try", 0.1, 0.27], ["it.", 0.27, 0.43]],
  'n-3': [["Smirk", 0.05, 0.6], ["left.", 0.6, 1.07]],
  'n-4': [["Smirk", 0.05, 0.64], ["right.", 0.64, 0.95]],
  'n-5': [["One", 0.06, 0.21], ["side's", 0.21, 0.43], ["easier,", 0.43, 0.74], ["right?", 0.74, 0.95], ["That's", 1.37, 1.55], ["normal.", 1.55, 1.86]],
  'n-6': [["FaceRep's", 0.18, 0.73], ["face", 0.73, 1.08], ["scan", 1.08, 1.43], ["checks", 1.43, 1.94], ["that:", 1.94, 2.14], ["how", 2.56, 2.82], ["evenly", 2.82, 3.31], ["both", 3.31, 3.53], ["sides", 3.53, 3.82], ["move.", 3.82, 4.06]],
  'n-7': [["Which", 0.07, 0.25], ["side", 0.25, 0.46], ["won:", 0.46, 0.66], ["left", 1.13, 1.4], ["or", 1.4, 1.48], ["right?", 1.48, 1.69]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-2': 0.2, 'n-3': 0.9, 'n-4': 0.9 }, hold: 1.3 });
const LOOP = 0.3;

// ---- Pictures, moves, cameras and marks (target/layout.js) -------------------------------------------------------------
// The expressions are pictures of him (art/, made by reels/blend.py); posed() glides from 01-front to them. The lists say how
// far each side travels and are made once, one per picture (kit/posed.js). Screen left = LEFT.
const SMIRK_L = [...SMIRK], SMIRK_R = flip(SMIRK);
// 01-front is 864 x 1536 (k = 1.25 x zoom). mouth() centres on his mouth.
const front = (z) => view(864, 1536, 433, 700, z), mouth = (z = 1.45) => view(864, 1536, 433, 760, z);
// A push from z0 to z1 over the shot (t0 its start, d its length), easing out.
const pushZ = (t, t0, d, z0, z1) => mix(z0, z1, eo((t - t0) / d));
function stroke(c, pts, color, width, dash = []) {
  c.save();
  c.strokeStyle = c.shadowColor = color;
  c.shadowBlur = 16;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.setLineDash(dash);
  c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
  c.stroke();
  c.restore();
}
// A short level line with a glow (picture px), drawn from its inner end (nearer the middle of his face) outwards: f 0 to 1.
function level(c, cam, [x0, x1], y, color, f = 1) {
  if (f <= 0) return;
  const [inner, outer] = Math.abs(x0 - 433) < Math.abs(x1 - 433) ? [x0, x1] : [x1, x0];
  stroke(c, [[inner, y], [mix(inner, outer, f), y]].map((p) => toScreen(p, cam)), color, 8);
}
// An arrow pointing up at screen (x, y), h px tall.
function up(c, x, y, h, color = CYAN) {
  stroke(c, [[x, y + h], [x, y]], color, 12);
  stroke(c, [[x - 28, y + 30], [x, y], [x + 28, y + 30]], color, 12);
}
// One row lifted out of the app's scan result (screens/scan-result.jpg, 1080 x 2346): sy its top there, y on screen.
function row(c, s, sy, y, k = 1) {
  if (k <= 0) return;
  const x = 70, w = 880, h = 256 * (w / 996);
  c.save();
  c.globalAlpha = clamp(k * 2);
  c.translate(x + w / 2, y + h / 2);
  c.scale(0.9 + 0.1 * k, 0.9 + 0.1 * k);
  c.shadowColor = 'rgba(0, 0, 0, 0.5)';
  c.shadowBlur = 40;
  c.fillStyle = '#FFFFFF';
  c.beginPath();
  c.roundRect(-w / 2, -h / 2, w, h, 36);
  c.fill();
  c.shadowBlur = 0;
  c.clip();
  c.drawImage(s, 42, sy, 996, 256, -w / 2, -h / 2, w, h);
  c.restore();
}

// ---- Shots ----------------------------------------------------------------------------------------------------------
const SHOTS = [[0, hook], [V['n-2'], smirkLeft], [V['n-4'], smirkRight], [V['n-5'], normal], [V['n-6'], scan], [V['n-7'], card]];
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;
const len = (i) => shotEnd(i) - SHOTS[i][0];

// The camera of each shot at t (also for check()). 
const hookCam = (t) => front(pushZ(t, 0, len(0), 1.08, 1.16));
const leftCam = (t) => mouth(pushZ(t, V['n-2'], len(1), 1.34, 1.46)), rightCam = (t) => mouth(pushZ(t, V['n-4'], len(2), 1.4, 1.48));
const normalCam = (t) => front(pushZ(t, V['n-5'], len(3), 1.0, 1.06));
const scanCam = (t) => front(pushZ(t, V['n-6'], len(4), 1.08, 1.14));
// Each smirk: 0 to 1 in 0.3 s from its word, and then held.
const smirkL = (t) => smooth(t, W('n-3', 0), W('n-3', 0) + 0.3), smirkR = (t) => smooth(t, W('n-4', 0), W('n-4', 0) + 0.3);

// 1. The cover and hook: his right mouth corner already up; the dashed middle line and a level line at each mouth corner
// there from frame 1. The lines go at 0.2 s and draw on again from the middle out on "symmetrical."; NOBODY'S IS slams a
// second time on its word, and from then the lines pulse.
const NOBODY = W('n-1', 4);
function hook(c, img, t) {
  const cam = hookCam(t);
  const f = t < 0.2 ? 1 : eo((t - W('n-1', 3)) / 0.35);
  picture(c, img['06-smirk-right'], cam);
  vignette(c);
  c.save();
  c.globalAlpha = t >= NOBODY ? 0.8 + 0.2 * Math.cos((t - NOBODY) * 2 * Math.PI * 1.5) : 1;
  stroke(c, [[433, 440], [433, 1010]].map((p) => toScreen(p, cam)), CYAN, 6, [22, 16]);
  level(c, cam, [195, 318], 840, CYAN, f); level(c, cam, [570, 693], 812, YELLOW, f);
  c.restore();
  // layout.js has y 300 and 452: 32 px down so the cover passes the 3:4 crop check
  slamWords(c, "YOUR FACE ISN'T", t, -1, { y: 332, size: 104 });
  slamWords(c, 'SYMMETRICAL', t, -1, { y: 484, size: 118, box: WHITE });
  slamWords(c, "NOBODY'S IS", t, t >= NOBODY ? NOBODY : -1, { y: 1410, size: 92, box: CYAN });
}

// A smirk: his mouth corner goes up on its word with an arrow beside it, bobbing 10 px; when the voice stops, the round
// timer YOU NOW empties through the viewer's turn (from, until).
function smirk(c, img, t, { cam, to, k, bumps, at, x, color, from, until }) {
  picture(c, posed(img['01-front'], img[to], bumps, k), cam);
  vignette(c);
  if (t >= at) {
    const [sx, sy] = toScreen([x, 812], cam), bob = 10 * Math.sin((t - at) * 2 * Math.PI * 1.3);
    c.save();
    c.globalAlpha = clamp((t - at) / 0.12);
    up(c, sx, sy - 130 + 20 * (1 - k) + bob, 90, color);
    c.restore();
  }
  if (t >= from) dial(c, t, { x: 540, y: 1368, r: 104, big: 'YOU', small: 'NOW', fill: 1 - clamp((t - from) / (until - from)), color, at: from });
}

// 2. TRY IT on his neutral face, then SMIRK LEFT: his left mouth corner up, the cyan arrow, the viewer's turn.
function smirkLeft(c, img, t) {
  const at = W('n-3', 0);
  smirk(c, img, t, { cam: leftCam(t), to: '05-smirk-left', k: smirkL(t), bumps: SMIRK_L, at, x: 230, color: CYAN, from: END('n-3') - 0.15, until: V['n-4'] });
  if (t < at) slamWords(c, 'TRY IT', t, W('n-2', 0), { y: 300, size: 136 });
  else slamWords(c, 'SMIRK LEFT', t, at, { y: 300, size: 124 });
}

// 3. SMIRK RIGHT: a hard cut, his face neutral again, then the right corner up, the yellow arrow, the viewer's turn.
function smirkRight(c, img, t) {
  const at = W('n-4', 0);
  smirk(c, img, t, { cam: rightCam(t), to: '06-smirk-right', k: smirkR(t), bumps: SMIRK_R, at, x: 636, color: YELLOW, from: END('n-4') - 0.15, until: V['n-5'] });
  slamWords(c, 'SMIRK RIGHT', t, at, { y: 300, size: 124, box: WHITE });
}

// 4. Normal: his face relaxed; LEFT? and RIGHT? come in on their words, then bounce in turn (14 px) like a vote; the safety
// chip from the start of the shot; THAT'S NORMAL.
function normal(c, img, t) {
  const vote = t >= W('n-5', 2) ? Math.sin((t - W('n-5', 2)) * 2 * Math.PI * 1.5) : 0;
  picture(c, img['01-front'], normalCam(t));
  vignette(c);
  slamWords(c, 'LEFT?', t, W('n-5', 0), { x: 270, y: 300 - 14 * Math.max(0, vote), size: 110, box: CYAN });
  slamWords(c, 'RIGHT?', t, W('n-5', 2), { x: 790, y: 300 - 14 * Math.max(0, -vote), size: 110 });
  slamWords(c, "THAT'S NORMAL", t, W('n-5', 4), { y: 1290, size: 118, box: WHITE, rot: 4 });
  // layout.js has x 540: 24 px left, so its last letters stay clear of the Reels buttons
  chip(c, t, [[V['n-5'] + 0.2, 'SUDDEN DROOP ON ONE SIDE? GET HELP FAST']], { x: 516, y: 1450, size: 30 });
}

// 5. The scan, the first time the app is seen: the blurred picture and two rows of the app's real scan result (only these
// two, cropped as in layout.js), popping in on "face" and "checks"; the two chips; HOW EVENLY / BOTH SIDES MOVE.
function scan(c, img, t) {
  picture(c, img['01-front'], scanCam(t), `${GRADE} blur(14px)`);
  vignette(c, 0.7);
  slamWords(c, 'HOW EVENLY', t, W('n-6', 5), { y: 310, size: 118 });
  slamWords(c, 'BOTH SIDES MOVE', t, W('n-6', 7), { y: 462, size: 96, box: WHITE });
  row(c, img['scan-result'], 1024, 660, clamp((t - W('n-6', 1)) / 0.25));
  row(c, img['scan-result'], 1549, 930, clamp((t - W('n-6', 3)) / 0.25));
  chip(c, t, [[W('n-6', 2), 'MOVEMENT, NOT FACE SHAPE']], { x: 510, y: 1240, size: 36 });
  chip(c, t, [[W('n-6', 3), 'NOT A MEDICAL TEST']], { x: 510, y: 1330, size: 36 });
}

// 6. The App Store card (021's).
function card(c, img, t) {
  endCard(c, t, img.icon, img['02-straight'], { cardAt: W('n-7', 1), wordsAt: V['n-7'] + 0.1 });
  slamWords(c, 'LEFT OR RIGHT?', t, W('n-7', 3), { y: 300, size: 110 });
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ["Your face *isn't*", '*symmetrical.*', "*Nobody's* is."],
  'n-2': ['*Try* it.'],
  'n-3': ['*Smirk left.*'],
  'n-4': ['*Smirk right.*'],
  'n-5': ["One side's", '*easier,* right?', "That's *normal.*"],
  'n-6': ["FaceRep's", '*face scan*', 'checks that:', 'how *evenly*', 'both sides *move.*'],
  'n-7': ['Which side won:', '*left* or *right?*'],
}, WORDS, V), SHOTS.map(([at]) => at));
const CAPTION = { y: 1545, size: 86 };

function frame(c, t, img) {
  const i = shotAt(t), [at, shot] = SHOTS[i];
  c.fillStyle = INK;
  c.fillRect(0, 0, 1080, 1920);
  c.imageSmoothingQuality = 'high';
  shot(c, img, t);
  if (i > 0) flash(c, t - at); // a white flash on each cut, none on the cover
  caption(c, CAPS, t, CAPTION);
}

// ---- For reels/check.mjs: the shot and where his eyes, brows and mouth are on screen --------------------------------
const moved = (bumps, k) => Object.fromEntries(Object.entries(FRONT_SPOTS).map(([n, [x0, y0, x1, y1]]) =>
  [n, [...movedBy(bumps, [x0, y0], k), ...movedBy(bumps, [x1, y1], k)]]));
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i], end = shotEnd(i);
  const face = {
    hook: () => faceBoxes(hookCam(t), moved(SMIRK_R, 1)),
    smirkLeft: () => faceBoxes(leftCam(t), moved(SMIRK_L, smirkL(t))),
    smirkRight: () => faceBoxes(rightCam(t), moved(SMIRK_R, smirkR(t))),
    normal: () => faceBoxes(normalCam(t), FRONT_SPOTS),
    scan: () => ({}), // a panel shot: his face is blurred behind the rows
    card: () => faceBoxes({ fx: 0, fy: 0, sx: (1080 - 670) / 2, sy: 230, k: 670 / 720 }, PROFILE_SPOTS), // endCard's picture
  }[shot.name]();
  return { shot: shot.name, start, end, face };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: ['scan-result'],
  art: ['01-front', '02-straight', '05-smirk-left', '06-smirk-right'],
  stills: [0, 1.0, 2.7, 3.7, 4.4, 5.6, 6.5, 7.6, 8.9, 10.0, 11.5, 14.0, 16.8].map(round2),
  // For page/sound.js: a hit on the cover and on each cut and on "Smirk left", with a whoosh into each cut; dings
  // on "normal." and the App Store card.
  cues: {
    hits: [...SHOTS.map(([at]) => at), W('n-3', 0)].sort((a, b) => a - b),
    cuts: SHOTS.slice(1).map(([at]) => at),
    dings: [W('n-5', 4), W('n-7', 1)],
    end: END('n-7') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
