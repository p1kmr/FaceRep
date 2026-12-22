// "Your face isn't symmetrical" (script.md), about 21.1 s with the voice: nobody's is. The viewer tries each move on
// their own face along with him (left brow only, right brow only, smirk left, smirk right) and learns that one side being
// easier is normal. FaceRep's face scan, which checks how evenly both sides move, only from shot 6.
// Screen left is LEFT (his picture is the viewer's mirror): cyan is always left, yellow always right.
// The explainer guy: 01-front and 02-straight in art/. Nothing new painted: every move is his own pixels moved in code, one
// side at a time. The look, every position, size, colour and camera is target/layout.js (the approved stills in target/);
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
import { bumped, movedBy } from '/page/kit/bumped.js';
import { dial } from '/page/kit/dial.js';
import { FRONT_SPOTS, PROFILE_SPOTS, faceBoxes } from '/page/kit/spots.js';
import { endCard } from '/page/kit/endcard.js';
import { looped } from '/page/kit/loop.js';

await fontsReady();

// ---- Timing (measured from the voice by reels/words.mjs) --------------------------------------------------------------
const WORDS = {
  'n-1': [["Your", 0.06, 0.25], ["face", 0.25, 0.65], ["isn't", 0.65, 1.02], ["symmetrical.", 1.02, 1.74], ["Nobody's", 2.2, 2.71], ["is.", 2.71, 3.02]],
  'n-2': [["Try", 0.08, 0.35], ["it.", 0.35, 0.41], ["Raise", 0.87, 1.31], ["just", 1.31, 1.66], ["your", 1.66, 1.79], ["left", 1.79, 2.67], ["eyebrow.", 2.67, 3.0]],
  'n-3': [["Now", 0.07, 0.33], ["just", 0.33, 0.56], ["your", 0.56, 0.66], ["right.", 0.66, 0.79]],
  'n-4': [["Now", 0.08, 0.42], ["smirk", 0.42, 0.99], ["left.", 0.99, 1.43], ["Smirk", 1.9, 2.56], ["right.", 2.56, 2.77]],
  'n-5': [["One", 0.06, 0.21], ["side's", 0.21, 0.43], ["easier,", 0.43, 0.74], ["right?", 0.74, 0.95], ["That's", 1.37, 1.55], ["normal.", 1.55, 1.86]],
  'n-6': [["FaceRep's", 0.18, 0.73], ["face", 0.73, 1.08], ["scan", 1.08, 1.43], ["checks", 1.43, 1.94], ["that:", 1.94, 2.14], ["how", 2.56, 2.82], ["evenly", 2.82, 3.31], ["both", 3.31, 3.53], ["sides", 3.53, 3.82], ["move.", 3.82, 4.06]],
  'n-7': [["Which", 0.07, 0.25], ["side", 0.25, 0.46], ["won:", 0.46, 0.66], ["left", 1.13, 1.4], ["or", 1.4, 1.48], ["right?", 1.48, 1.69]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-2': 0.7, 'n-3': 0.7 }, hold: 1.3 });
const LOOP = 0.3;

// ---- Pictures, moves, cameras and marks (target/layout.js) -------------------------------------------------------------
// His own pixels move, one side at a time: bumps are [cx, cy, rx, ry, ux, uy] on 01-front (kit/bumped.js). bumped() keeps a
// cache per bump list, so each list is made once, here, and always given img['01-front'].
const flip = (b) => b.map(([x, y, rx, ry, ux, uy]) => [866 - x, y, rx, ry, -ux, uy]);
const BROW_L = [[308, 500, 118, 44, 0, 30], [215, 505, 50, 36, 0, 8]], BROW_R = flip(BROW_L); // screen left = LEFT
const SMIRK_L = [[300, 715, 105, 90, 0, 34], [331, 842, 62, 52, 30, 44], [310, 606, 58, 22, 0, 9]], SMIRK_R = flip(SMIRK_L);
const BOTH_R = [...BROW_R, ...SMIRK_R]; // the cover: his right side higher
// The crease beside the mouth, on one side only (m: 1 screen left, -1 screen right). Passed as bumped's `over`, made once.
const crease = (m) => (v, k) => {
  v.strokeStyle = `rgba(95, 55, 45, ${0.26 * k})`;
  v.lineWidth = 5;
  v.beginPath();
  [[392, 735], [382, 760], [366, 790], [348, 815], [328, 830]].forEach(([x, y], j) => (j ? v.lineTo(433 + m * (x - 433), y) : v.moveTo(433 + m * (x - 433), y)));
  v.stroke();
};
const CREASE_L = crease(1), CREASE_R = crease(-1);
// 01-front is 864 x 1536 (k = 1.25 x zoom). brows() centres on his brows, mouth() on his mouth.
const front = (z) => view(864, 1536, 433, 700, z), brows = (z = 1.5) => view(864, 1536, 433, 640, z), mouth = (z = 1.45) => view(864, 1536, 433, 760, z);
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
// The smirks are two shots: a hard cut with a flash on the second "Smirk".
const SMIRK_R_AT = W('n-4', 3);
const SHOTS = [[0, hook], [V['n-2'], leftBrow], [V['n-3'], rightBrow], [V['n-4'], smirkLeft], [SMIRK_R_AT, smirkRight],
  [V['n-5'], normal], [V['n-6'], scan], [V['n-7'], card]];
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;
const len = (i) => shotEnd(i) - SHOTS[i][0];

// The camera of each shot at t (also for check()). The smirk camera runs over both smirk shots.
const hookCam = (t) => front(pushZ(t, 0, len(0), 1.08, 1.16));
const leftCam = (t) => brows(pushZ(t, V['n-2'], len(1), 1.45, 1.52));
const rightCam = (t) => brows(pushZ(t, V['n-3'], len(2), 1.45, 1.52));
const smirkCam = (t) => mouth(pushZ(t, V['n-4'], V['n-5'] - V['n-4'], 1.42, 1.48));
const normalCam = (t) => front(pushZ(t, V['n-5'], len(5), 1.0, 1.06));
const scanCam = (t) => front(pushZ(t, V['n-6'], len(6), 1.08, 1.14));
// Each move: 0 to 1 with smooth, and then held.
const browL = (t) => smooth(t, W('n-2', 5), W('n-2', 5) + 0.25), browR = (t) => smooth(t, W('n-3', 1), W('n-3', 1) + 0.25);
const smirkL = (t) => smooth(t, W('n-4', 1), W('n-4', 1) + 0.3), smirkR = (t) => smooth(t, SMIRK_R_AT, SMIRK_R_AT + 0.3);

// 1. The cover and hook: his right brow and mouth corner already up; the dashed middle line and the four level lines there
// from frame 1. The lines go at 0.2 s and draw on again from the middle out (brows on "isn't", mouth on "symmetrical.");
// NOBODY'S IS slams a second time on its word, and from then the lines pulse.
const NOBODY = W('n-1', 4);
function hook(c, img, t) {
  const cam = hookCam(t), pic = bumped(img['01-front'], BOTH_R, 1, { over: CREASE_R });
  const on = (at) => (t < 0.2 ? 1 : eo((t - at) / 0.35)), fb = on(W('n-1', 2)), fm = on(W('n-1', 3));
  picture(c, pic, cam);
  vignette(c);
  c.save();
  c.globalAlpha = t >= NOBODY ? 0.8 + 0.2 * Math.cos((t - NOBODY) * 2 * Math.PI * 1.5) : 1;
  stroke(c, [[433, 440], [433, 1010]].map((p) => toScreen(p, cam)), CYAN, 6, [22, 16]);
  level(c, cam, [205, 410], 488, CYAN, fb); level(c, cam, [456, 661], 456, YELLOW, fb);
  level(c, cam, [215, 312], 846, CYAN, fm); level(c, cam, [578, 675], 800, YELLOW, fm);
  c.restore();
  // layout.js has y 300 and 452: 32 px down so the cover passes the 3:4 crop check
  slamWords(c, "YOUR FACE ISN'T", t, -1, { y: 332, size: 104 });
  slamWords(c, 'SYMMETRICAL', t, -1, { y: 484, size: 118, box: WHITE });
  slamWords(c, "NOBODY'S IS", t, t >= NOBODY ? NOBODY : -1, { y: 1410, size: 92, box: CYAN });
}

// The raised brow's line rides on top of the brow (picture y 485 to 461) with the arrow above it, bobbing 10 px; the
// round timer empties from 1 to 0 over the viewer's turn.
function browShot(c, img, t, { cam, bumps, k, x, line, color, timer, from, to, startT }) {
  picture(c, bumped(img['01-front'], bumps, k), cam);
  vignette(c);
  if (t >= startT) {
    const y = mix(485, 461, k), [sx, sy] = toScreen([x, 440 + (y - 461)], cam), bob = 10 * Math.sin((t - startT) * 2 * Math.PI * 1.3);
    c.save();
    c.globalAlpha = clamp((t - startT) / 0.15);
    up(c, sx, sy - 90 + bob, 90, color);
    level(c, cam, line, y, color);
    c.restore();
  }
  if (t >= from) dial(c, t, { x: timer, y: 560, r: 96, big: 'YOU', small: 'NOW', fill: 1 - clamp((t - from) / (to - from)), color, at: from });
}

// 2. Left brow: his face neutral, TRY IT then LEFT BROW ONLY; from "left" his left brow goes up and stays up; the timer
// comes in just before the voice stops and empties through the viewer's turn.
function leftBrow(c, img, t) {
  browShot(c, img, t, { cam: leftCam(t), bumps: BROW_L, k: browL(t), x: 308, line: [205, 410], color: CYAN, timer: 885,
    from: END('n-2') - 0.5, to: V['n-3'], startT: W('n-2', 5) });
  if (t < W('n-2', 2)) slamWords(c, 'TRY IT', t, W('n-2', 0), { y: 300, size: 136 });
  else slamWords(c, 'LEFT BROW ONLY', t, W('n-2', 2), { y: 300, size: 118 });
}

// 3. Right brow: a hard cut, the left brow down; his right brow up on "just", the yellow line and arrow, the timer on the
// left; the chip BOTH MOVE? ALSO NORMAL early, so there is time to read it.
function rightBrow(c, img, t) {
  browShot(c, img, t, { cam: rightCam(t), bumps: BROW_R, k: browR(t), x: 558, line: [456, 661], color: YELLOW, timer: 195,
    from: END('n-3'), to: V['n-4'], startT: W('n-3', 1) });
  slamWords(c, 'RIGHT BROW ONLY', t, W('n-3', 0), { y: 300, size: 118, box: WHITE });
  // layout.js has y 1440: 22 px down, clear of his mouth at the end of the push
  chip(c, t, [[W('n-3', 1), 'BOTH MOVE? ALSO NORMAL']], { x: 500, y: 1462, size: 36 });
}

// 4. The smirks: SMIRK LEFT with his left mouth corner up and the cyan arrow; a hard cut to SMIRK RIGHT, the yellow arrow.
function smirk(c, img, t, { k, bumps, over, x, color }) {
  const cam = smirkCam(t);
  picture(c, bumped(img['01-front'], bumps, k, { over }), cam);
  vignette(c);
  const [sx, sy] = toScreen([x, 812], cam);
  c.save();
  c.globalAlpha = clamp(k * 3);
  up(c, sx, sy - 130 + 20 * (1 - k), 90, color);
  c.restore();
}
function smirkLeft(c, img, t) {
  smirk(c, img, t, { k: smirkL(t), bumps: SMIRK_L, over: CREASE_L, x: 258, color: CYAN });
  slamWords(c, 'SMIRK LEFT', t, W('n-4', 1), { y: 300, size: 124 });
}
function smirkRight(c, img, t) {
  smirk(c, img, t, { k: smirkR(t), bumps: SMIRK_R, over: CREASE_R, x: 608, color: YELLOW });
  slamWords(c, 'SMIRK RIGHT', t, SMIRK_R_AT, { y: 300, size: 124, box: WHITE });
}

// 5. Normal: his face relaxed; LEFT? and RIGHT? come in on their words, then bounce in turn (14 px) like a vote; the safety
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

// 6. The scan, the first time the app is seen: the blurred picture and two rows of the app's real scan result (only these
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

// 7. The App Store card (021's).
function card(c, img, t) {
  endCard(c, t, img.icon, img['02-straight'], { cardAt: W('n-7', 1), wordsAt: V['n-7'] + 0.1 });
  slamWords(c, 'LEFT OR RIGHT?', t, W('n-7', 3), { y: 300, size: 110 });
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ["Your face *isn't*", '*symmetrical.*', "*Nobody's* is."],
  'n-2': ['*Try* it.', 'Raise just your', '*left* eyebrow.'], // build.md's 'your left eyebrow.' ran into the Reels buttons
  'n-3': ['Now just', 'your *right.*'],
  'n-4': ['Now *smirk left.*', '*Smirk right.*'],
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
    hook: () => faceBoxes(hookCam(t), moved(BOTH_R, 1)),
    leftBrow: () => faceBoxes(leftCam(t), moved(BROW_L, browL(t))),
    rightBrow: () => faceBoxes(rightCam(t), moved(BROW_R, browR(t))),
    smirkLeft: () => faceBoxes(smirkCam(t), moved(SMIRK_L, smirkL(t))),
    smirkRight: () => faceBoxes(smirkCam(t), moved(SMIRK_R, smirkR(t))),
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
  art: ['01-front', '02-straight'],
  stills: [0, 1.0, 2.7, 3.7, 6.6, 7.0, 8.7, 10.3, 11.6, 12.4, 13.6, 14.8, 17.6, 20.4].map(round2),
  // For page/sound.js: a hit on the cover and on each cut (the second smirk included), with a whoosh into each cut; dings
  // on "normal." and the App Store card.
  cues: {
    hits: SHOTS.map(([at]) => at),
    cuts: SHOTS.slice(1).map(([at]) => at),
    dings: [W('n-5', 4), W('n-7', 1)],
    end: END('n-7') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
