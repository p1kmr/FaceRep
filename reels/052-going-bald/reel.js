// "You're going bald" (script.md): he blames his hat, the red cross says no, then the fact: mostly it runs in the family. One last hair
// lives on his head; it waves when the hat comes off, runs through the family portraits, and does its best to grow. FaceRep only at the end.
// Cole, the 2D cartoon guy: 042's and 047's own pictures without the blue. His bald head, the hat, the hair and the rest are drawn in code
// (/page/bald/); from his brows down he is always his own picture.
// Render: node reels/render.mjs reels/052-going-bald
// Voice: voice.json (Gemini Puck), not recorded yet. WORDS are a guess at his speed, a little slower so the captions can be read; after
// reels/voice.mjs, reels/words.mjs --write puts the real times here and everything moves with them.

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, chip, clamp, endAtCuts, fontsReady, popIn, storeCard, toScreen } from '/page/explain.js';
import { APP_NAME, INK, WHITE, eb, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { slamWords } from '/page/kit/titles.js';
import { faceBoxes } from '/page/kit/spots.js';
import { looped } from '/page/kit/loop.js';
import { CALM, GRIN, blueSky, camera, cole, stand } from '/page/cole/cut.js';
import { at } from '/page/cole/ink.js';
import { cross } from '/page/cole/marks.js';
import { grip, hand } from '/page/cole/hand.js';
import { CROWN, bald, shine } from '/page/bald/head.js';
import { CAP, cap, capShade } from '/page/bald/cap.js';
import { handAt, strand } from '/page/bald/strand.js';
import { CROWN_Y, frame as goldFrame, portrait, wall } from '/page/bald/family.js';
import { board, chute, comment, confetti, drink, drops, hankie, holiday, lineup, magnifier, puffs, sleeve, suitcase, tinyBar, xray } from '/page/bald/props.js';
import { comicSound } from '/page/comic/mix.js';

await fontsReady();

// ---- Timing -----------------------------------------------------------------------------------------------------------
const WORDS = {
  'n-1': [["You're",0.05,0.42],["going",0.42,0.69],["bald.",0.69,1.05],["And",1.5,1.71],["you're",1.71,2.05],["blaming",2.05,2.48],["your",2.48,2.73],["hat.",2.73,3]],
  'n-2': [["It's",0.05,0.25],["probably",0.25,0.83],["not",0.83,1.05],["the",1.05,1.24],["hat.",1.24,1.48]],
  'n-3': [["Mostly,",0.05,0.46],["it",0.63,0.8],["runs",0.8,1.08],["in",1.08,1.25],["the",1.25,1.46],["family.",1.46,1.96]],
  'n-4': [["A",0.05,0.19],["really",0.19,0.58],["tight",0.58,0.9],["hat",0.9,1.12],["can",1.12,1.32],["pull",1.32,1.6],["on",1.6,1.76],["your",1.76,2],["hair,",2,2.26],["so",2.44,2.62],["loosen",2.62,3.04],["it.",3.04,3.24]],
  'n-5': [["Losing",0.05,0.46],["a",0.46,0.58],["lot?",0.58,0.86],["See",1.35,1.55],["a",1.55,1.69],["skin",1.69,1.94],["doctor,",1.94,2.36],["not",2.54,2.76],["the",2.76,2.97],["comments.",2.97,3.44]],
  'n-6': [["FaceRep",0.05,0.58],["can't",0.58,0.85],["grow",0.85,1.1],["hair.",1.1,1.36],["It",1.82,2],["trains",2,2.32],["your",2.32,2.55],["face.",2.55,2.9]],
  'n-7': [["Hat",0.05,0.29],["or",0.29,0.46],["no",0.46,0.66],["hat?",0.66,0.92]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-1': 0.05, 'n-2': 0.4, 'n-3': 0.48, 'n-4': 0.45, 'n-5': 0.4, 'n-6': 0.35 }, hold: 1.9 });
const LOOP = 0.3;

// ---- Shots ------------------------------------------------------------------------------------------------------------
const BLAME = W('n-1', 3) - 0.08, SO = W('n-4', 9) - 0.04, SEE = W('n-5', 3) - 0.06, NOTC = W('n-5', 7) - 0.08;
const SHOTS = [[0, hook], [BLAME, blame], [V['n-3'], family], [V['n-4'], tight], [SO, loose], [V['n-5'], losing], [SEE, doctor], [NOTC, comments], [V['n-6'], end]];
const shotAt = (t) => SHOTS.findLastIndex(([from]) => t >= from);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;
const jolt = (t, from, px, d = 0.35) => (t < from || t > from + d ? 0 : Math.sin((t - from) * 95) * px * (1 - (t - from) / d));
const ring = (t, from, f = 34, d = 7) => (t < from ? 0 : Math.sin((t - from) * f) * Math.exp(-(t - from) * d)); // a spring that settles
const HAT_ON = CAP, waveArm = (t) => 2.25 + 0.42 * Math.sin(t * 15);

/** Him, bald, and what is on his head, in his picture's pixels: up(c) goes behind the hat, over(c) after everything. */
function him(c, img, pic, cam, { glint = 0, hat = null, up = null, tip = 0 } = {}) {
  cole(c, bald(img[pic]), cam, { rot: tip });
  camera(c, cam, () => {
    c.fillStyle = '#1F1D1D';
    c.fillRect(-222, 2080, 1308, 700); // his shirt goes on to the bottom of any frame
    if (tip) { c.translate(433, 1240); c.rotate(tip); c.translate(-433, -1240); }
    shine(c, glint);
    up?.();
    if (hat) { if (hat.worn) capShade(c); cap(c, hat.x ?? HAT_ON[0], hat.y ?? HAT_ON[1], hat); }
  });
}
const hair = (c, o = {}) => strand(c, CROWN[0] + 8 + (o.dx ?? 0), CROWN[1] + 7 + (o.dy ?? 0), { k: 1.3, ...o });

// 1. The cover and hook: hat off, and the last hair says hello. It goes back on, and off again on "bald".
const HOOKED = (t) => stand({ x: 446, eyes: 1106, k: 0.8 * mix(1, 1.045, eo(t / BLAME)) });
const ON = 0.36, OFF = W('n-1', 2) - 0.06; // the hat lands; the hat comes off
const hatIs = (t) => (t < OFF ? smooth(t, ON - 0.24, ON) : 1 - smooth(t, OFF, OFF + 0.24)); // 1: on his head
function hook(c, img, t) {
  const cam = HOOKED(t), p = hatIs(t), k = cam.k, [ox, oy] = toScreen(HAT_ON, cam), rot = mix(0.42, 0, p) + (t > ON + 0.16 && t < OFF ? 0.02 * Math.sin((t - ON - 0.16) * 20) : 0), kh = k * mix(0.92, 1, p);
  const x = mix(836, ox, p), y = mix(796, oy, p) - 210 * Math.sin(Math.PI * p) + jolt(t, ON, 14, 0.25) - (t > ON + 0.16 && t < OFF ? 17 * Math.abs(Math.sin((t - ON - 0.16) * 20)) : 0); // somebody under it wants out
  const off = t >= OFF, s = t - OFF - 0.1;
  blueSky(c);
  him(c, img, p > 0.5 ? '01-front-cut' : '02-stiff-cut', cam, {
    glint: off ? clamp((t - OFF - 0.3) / 0.5) : clamp((t + 0.14) / 0.4), up: () => { if (p < 0.9) hair(c, { tall: off ? mix(0.45, 1, eb(s / 0.25)) : mix(1, 0.4, p), rot: 0.22 * ring(t, OFF + 0.1), arms: [0.6 + 0.2 * Math.sin(t * 9), waveArm(t)], look: [0.1, 0.1], blink: off && s > 0.62 && s < 0.72, mood: p > 0.3 && !off ? 'shock' : 'happy' }); },
  });
  // his hand has the brim by its end; the arm comes from the lower right, never past his face
  const along = mix(96, 298, smooth(p, 0.1, 0.6)), low = mix(6, -40, p), gx = along * Math.cos(rot) - low * Math.sin(rot), gy = along * Math.sin(rot) + low * Math.cos(rot), h = [x + gx * kh, y + gy * kh], turn = mix(-0.1, -1.02, p);
  grip.arm(c, h[0], h[1], { rot: turn, k: 0.94, arm: 1500 });
  cap(c, x, y, { k: kh, rot });
  grip.fist(c, h[0], h[1], { rot: turn, k: 0.94 });
  slamWords(c, "YOU'RE GOING", t, -1, { y: 340, size: 122, box: YELLOW });
  slamWords(c, 'BALD', t, t < W('n-1', 2) ? -1 : W('n-1', 2), { y: 488, size: 138, box: RED_LINE, color: WHITE });
}

// 2. The suspect: the hat, on the police wall. The red cross falls on "not", and it is probably innocent.
const HATW = W('n-1', 7), NOT = W('n-2', 2);
const LINEUP = (t) => stand({ eyes: 850, k: 0.68 * mix(1, 1.03, eo((t - BLAME) / 2)) });
function blame(c, img, t) {
  const freed = t >= NOT, s = t - NOT, hop = freed ? Math.abs(Math.sin(s * 9)) * 46 * Math.exp(-s * 0.9) : 0, in_ = eb((t - BLAME - 0.03) / 0.26);
  lineup(c);
  confetti(c, t, NOT + 0.04, 540, 1000, { r: 760, n: 60 }); // behind him
  him(c, img, freed ? '05-soft-smile-cut' : '01-front-cut', LINEUP(t), { up: () => hair(c, freed ? { mood: 'shock', arms: [1.9, 1.9], tall: 1 + 0.08 * ring(t, NOT) } : { mood: 'sad', arms: [0.35, 1.2 + 0.1 * Math.sin(t * 20)], look: [0.3, 1], lean: 62 }) });
  const shake = freed ? 0 : 3 * Math.sin(t * 52);
  cap(c, 620 + shake, mix(1900, 1372, in_) - hop, { k: 0.72, rot: freed ? 0.06 * Math.sin(s * 9) : 0, mood: freed ? 'happy' : 'scared', look: freed ? [0, 0] : [-0.9, -0.5], arms: freed ? [2.3 + 0.3 * Math.sin(t * 16), 2.3 - 0.3 * Math.sin(t * 16)] : [0.28, 0.28] });
  if (freed) board(c, 620, 1452 + 10 * ring(t, NOT), 'PROBABLY', 'INNOCENT', { rot: -0.03 + 0.05 * ring(t, NOT), color: '#1F7A4B' });
  else if (in_ > 0) board(c, 620 + shake, mix(1980, 1452, in_), 'SUSPECT', 'THE HAT', { rot: 0.012 * Math.sin(t * 50) });
  if (!freed) hand(c, 'point', mix(-420, 26, eo((t - BLAME - 0.18) / 0.22)) + 12 * Math.sin(t * 13), 1330, { rot: 1.42, k: 0.82 });
  if (!freed) slamWords(c, "IT'S THE HAT", t, W('n-1', 5), { y: 298, size: 132, box: RED_LINE, color: WHITE });
  else if (s < 0.3) { slamWords(c, "IT'S THE HAT", t, 0, { y: 298, size: 132, box: RED_LINE, color: WHITE }); cross(c, 540, 298, s / 0.18, 96); }
  else slamWords(c, 'PROBABLY NOT', t, NOT + 0.3, { y: 298, size: 132, box: CYAN });
  chip(c, t, [[NOT + 0.4, 'CLEVELAND CLINIC, 2025']], { x: 540, y: 176, size: 32 });
  if (t > HATW) flash(c, t - HATW); // the police photo
}

// 3. It runs in the family: the hair runs, from great-grandpa to grandpa to dad, and down to Cole.
const WALL = 754, HEADS = [[190, 'great'], [540, 'grandpa'], [890, 'dad']], TOPY = WALL + CROWN_Y + 4;
const FAMILY = () => stand({ eyes: 1272, k: 0.47 });
const RUN = V['n-3'] + 0.02, LAND = W('n-3', 5) + 0.22;
// [when, x, y, how high it jumps to get there]
const TRACK = (() => { const d = (LAND - RUN) / 7.8; return [[RUN - 0.3, -150, TOPY + 6, 0], [RUN + d * 0.4, 128, TOPY + 14, 40], [RUN + d * 1.4, 250, TOPY + 12, 0], [RUN + d * 2.4, 482, TOPY + 14, 100], [RUN + d * 3.4, 600, TOPY + 12, 0], [RUN + d * 4.4, 832, TOPY + 14, 100], [RUN + d * 5.4, 948, TOPY + 12, 0], [LAND, 540, 1090, 124]]; })();
const runner = (t) => {
  const i = Math.max(1, TRACK.findIndex(([x]) => t < x)), [a, ax, ay] = TRACK[i - 1], [b, bx, by, up] = TRACK[i], p = clamp((t - a) / (b - a));
  return { x: mix(ax, bx, p), y: mix(ay, by, p * p * (up > 120 ? 1 : 2 - p)) - up * Math.sin(Math.PI * p), air: up > 0, left: bx < ax, p };
};
const STEPPED = [1, 3, 5].map((i) => TRACK[i][0]);
function family(c, img, t) {
  wall(c);
  const down = t >= LAND, cam = FAMILY();
  HEADS.forEach(([x, who], i) => portrait(c, x, WALL, who, { k: 0.98, rot: 0.045 * ring(t, STEPPED[i], 26, 5), up: smooth(t, STEPPED[i] - 0.12, STEPPED[i] - 0.02) * (1 - smooth(t, STEPPED[i] + 0.5, STEPPED[i] + 0.7)) }));
  at(c, 540, 1258, { rot: 0.03 * ring(t, LAND, 26, 5) }, () => goldFrame(c, 520, 430, '#A8D7FC', 'YOU', () => { c.translate(-540, -1258); him(c, img, down ? '02-stiff-cut' : '01-front-cut', cam, { glint: clamp((t - LAND - 0.1) / 0.5) }); }, { size: 34 }));
  if (!down) {
    const r = runner(t);
    if (!r.air) for (let i = 0; i < 3; i++) { c.fillStyle = 'rgba(255, 255, 255, 0.75)'; c.fillRect(r.x - 74 - i * 16, r.y - 30 - i * 30, 40, 7); }
    strand(c, r.x, r.y, { k: 0.8, run: r.air ? 0.5 : t * 9, rot: r.left ? -0.15 : 0.2, lean: r.left ? 50 : -46, arms: r.air ? [2.3, 2.3] : [1 + 0.7 * Math.sin(t * 28), 1 - 0.7 * Math.sin(t * 28)], look: [r.left ? -0.8 : 0.9, r.left ? 0.9 : 0], mood: r.air ? 'shock' : 'happy' });
  } else strand(c, 544, 1088, { k: 0.8, tall: 1 - 0.3 * Math.exp(-(t - LAND) * 6) * Math.cos((t - LAND) * 24), arms: [2.2, 2.2], mood: 'happy' });
  slamWords(c, 'IT RUNS IN', t, W('n-3', 1), { y: 262, size: 118, box: WHITE });
  slamWords(c, 'THE FAMILY', t, W('n-3', 4), { y: 412, size: 128, box: YELLOW });
}

// 4. A hat two sizes too small, and a look inside: the hair holds up the roof, and gets pulled.
const PULL = W('n-4', 5), TIGHT = (t) => stand({ eyes: 1068, k: 0.9 });
const LENS = [784, 566, 186];
function tail(c, from) { c.save(); c.fillStyle = WHITE; c.beginPath(); c.moveTo(from[0] - 70, from[1] + 90); c.lineTo(from[0] + 30, from[1] + 160); c.lineTo(590, 812); c.closePath(); c.fill(); c.restore(); }
function tight(c, img, t) {
  const s = t - V['n-4'], fall = clamp((s + 0.08) / 0.2), cam = TIGHT(t), tug = t > PULL ? 0.5 + 0.5 * Math.sin((t - PULL) * 21 - 1.5) : 0, tr = 2.5 * Math.sin(t * 70);
  blueSky(c);
  him(c, img, '04-strain-cut', { ...cam, sx: cam.sx + tr }, { hat: { worn: false, y: mix(-300, 396, fall * fall) - 16 * tug, kx: 0.8, ky: 0.8 + 0.05 * tug } });
  if (s > 0.16) drops(c, t, 540, 800, { r: 300, n: 8, k: 2 });
  const pop = (s - 0.28) / 0.25;
  if (pop > 0) tail(c, LENS);
  xray(c, ...LENS, { pop, roof: 62 - 30 * tug, squeeze: 34 + 4 * Math.sin(t * 30) }, () => {
    strand(c, 4, 0, { k: 1.05, tall: 0.82 + 0.3 * tug, lean: 34, mood: 'strain', arms: [2.8, 2.8], reach: 98 + 8 * tug, rot: 0.05 * Math.sin(t * 26) });
  });
  slamWords(c, 'WAY TOO TIGHT', t, W('n-4', 1), { y: 262, size: 130, box: RED_LINE, color: WHITE });
}
// 5. So loosen it: the hat lets go, and the hair is on holiday.
const LOOSE = W('n-4', 10);
function loose(c, img, t) {
  const s = t - LOOSE, p = eb(s / 0.3), cam = TIGHT(t), bounce = 0.05 * ring(t, LOOSE, 30, 5);
  blueSky(c);
  puffs(c, t, LOOSE, 290, 850, -1);
  puffs(c, t, LOOSE, 790, 850, 1);
  him(c, img, s < 0.02 ? '04-strain-cut' : '05-soft-smile-cut', cam, { hat: { worn: s > 0.1, y: mix(396, HAT_ON[1], clamp(p)), kx: mix(0.8, 1.02, p) + bounce, ky: mix(0.8, 1, p) - bounce } });
  tail(c, LENS);
  xray(c, ...LENS, { roof: mix(62, -34, clamp(p)), squeeze: mix(34, -30, clamp(p)) }, () => {
    if (s > 0.1) holiday(c, (s - 0.14) / 0.25);
    strand(c, s > 0.1 ? -34 : 4, 0, { k: 1.05, tall: s < 0 ? 0.84 : mix(0.84, 1, p), mood: s > 0.1 ? 'cool' : 'strain', arms: s > 0.1 ? [1.5 + 0.1 * Math.sin(t * 8), 0.5] : [2.75, 2.75], hold: s > 0.2 ? (d, m) => m < 0 && drink(d) : null });
  });
  if (s < 0) slamWords(c, 'WAY TOO TIGHT', t, 0, { y: 262, size: 130, box: RED_LINE, color: WHITE });
  slamWords(c, 'LOOSEN IT', t, LOOSE, { y: 262, size: 140, box: CYAN });
}

// 6. Losing a lot? They leave with their suitcases, and the last one waves a handkerchief.
const LEAVERS = [[120, 0.1, '#FF5A4F'], [930, 0.0, '#FFD233'], [196, 0.55, '#57C288'], [898, 0.42, '#3ED8E4'], [84, 0.86, '#FFD233'], [1000, 0.74, '#FF5A4F'], [222, 0.2, '#3ED8E4']];
const LOSING = () => stand({ eyes: 960, k: 0.8 });
function losing(c, img, t) {
  const s = t - V['n-5'];
  blueSky(c);
  LEAVERS.slice(4).forEach(([x, d, color], i) => leaver(c, x, 330 + 900 * d + 170 * s, color, t + i * 1.7, 0.66));
  him(c, img, '01-front-cut', LOSING(), { up: () => hair(c, { mood: 'sad', look: [-0.8 + 1.6 * smooth(s, 0.5, 0.7), 0.4], arms: [0.4, waveArm(t * 0.8)], hold: (d, m) => m > 0 && hankie(d, Math.sin(t * 15)) }) });
  LEAVERS.slice(0, 4).forEach(([x, d, color], i) => leaver(c, x, 480 + 1000 * d + 210 * s, color, t + i, 0.92));
  slamWords(c, 'LOSING A LOT?', t, V['n-5'], { y: 262, size: 132, box: YELLOW });
}
function leaver(c, x, y, color, t, k) {
  at(c, x + 16 * Math.sin(t * 2.4), y, { k, rot: 0.12 * Math.sin(t * 2.4 + 0.7) }, () => {
    at(c, 0, -132, {}, () => chute(c, color));
    strand(c, 0, 0, { k: 0.9, lean: x < 540 ? 50 : -46, arms: x < 540 ? [2.5, 0.35] : [0.35, 2.5], look: [x < 540 ? 0.9 : -0.9, -0.3], mood: 'calm', hold: (d, m) => m === (x < 540 ? 1 : -1) && suitcase(d) });
  });
}

// 7. The skin doctor has a look at it.
const DOCTOR = () => stand({ eyes: 1068, k: 0.88 });
function doctor(c, img, t) {
  const s = t - SEE, inn = 760 * (1 - eo((s + 0.06) / 0.28)), gx = 548 + inn + 7 * Math.sin(t * 5), gy = 586 + 5 * Math.cos(t * 6), r = 188, aah = t > W('n-5', 6);
  c.fillStyle = '#DDF1F0'; c.fillRect(0, 0, 1080, 1920);
  c.fillStyle = '#C6E4E3'; for (let y = 0; y < 1920; y += 160) c.fillRect(0, y, 1080, 8);
  c.fillStyle = '#C6E4E3'; for (let x = 60; x < 1080; x += 160) c.fillRect(x, 0, 8, 1920);
  him(c, img, '05-soft-smile-cut', DOCTOR(), { up: () => hair(c, { mood: 'calm' }) });
  const hx = gx + r + 176;
  at(c, hx, gy, {}, () => { at(c, 0, 0, { rot: -Math.PI / 2 }, () => grip.arm(c, 0, 0, { arm: 300 })); at(c, 108, 0, {}, () => sleeve(c)); });
  magnifier(c, gx, gy, r, () => {
    c.fillStyle = '#F8BC99'; c.beginPath(); c.ellipse(0, r + 330, 520, 400, 0, 0, Math.PI * 2); c.fill(); c.lineWidth = 9; c.strokeStyle = '#24140D'; c.stroke();
    strand(c, -8, r - 62, { k: 1.72, mood: aah ? 'shock' : 'calm', look: aah ? [0, -0.8] : [Math.sin(t * 6), 0], lean: 34, tall: aah ? 1.05 : 0.95, arms: [0.4, 0.4] });
  });
  at(c, hx, gy, { rot: -Math.PI / 2 }, () => grip.fist(c, 0, 0));
  slamWords(c, 'SEE A', t, SEE, { y: 172, size: 74, box: WHITE });
  slamWords(c, 'SKIN DOCTOR', t, W('n-5', 5), { y: 286, size: 124, box: CYAN });
}

// 8. Not the comments: three of them, and one big red cross.
const XC = W('n-5', 9) + 0.16, SAID = [['big_mike', 'RUB A POTATO ON IT', '#F0A23A'], ['dr_trust_me', 'SLEEP UPSIDE DOWN', '#8E6CC9'], ['your_uncle', "BRO IT'S THE HAT", '#3E9AD6']];
const COMMENTS = () => stand({ eyes: 806, k: 0.7 });
function comments(c, img, t) {
  blueSky(c);
  him(c, img, '01-front-cut', COMMENTS(), { up: () => hair(c, { mood: t < XC ? 'shock' : 'happy', look: t < XC ? [0, 1] : [0, 0], arms: t < XC ? [2.2 + 0.2 * Math.sin(t * 24), 2.2 - 0.2 * Math.sin(t * 24)] : [0.7, 0.7] }) });
  SAID.forEach(([who, words, color], i) => comment(c, 540 + (i - 1) * 14, 1176 + i * 122, who, words, color, (t - NOTC - 0.02 - i * 0.13) / 0.18, (i - 1) * 0.012 + 0.02 * ring(t, XC)));
  cross(c, 800, 1298, (t - XC) / 0.2, 124);
  slamWords(c, 'NOT THE COMMENTS', t, NOTC, { y: 262, size: 122, box: RED_LINE, color: WHITE });
}

// 9. The App Store card (021's) with Cole on it: the hair does its best to grow, then trains with him. Hat or no hat?
const TRIES = W('n-6', 1), GIVES = W('n-6', 3) + 0.14, TRAINS = W('n-6', 4) - 0.04, ASK = V['n-7'], HATTED = W('n-7', 0) + 0.04, NOHAT = W('n-7', 2);
const CARD = () => stand({ x: 540, eyes: 772, k: 0.76 });
const repOf = (t) => clamp(0.5 - 0.62 * Math.cos((t - TRAINS) * 11.5));
function end(c, img, t) {
  const g = c.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, 'rgb(211, 223, 241)'); g.addColorStop(1, 'rgb(180, 198, 227)');
  c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  const cam = CARD(), trying = t >= TRIES && t < GIVES, training = t >= TRAINS && t < ASK, rep = repOf(t);
  const grown = trying ? 1 + 0.42 * eo((t - TRIES) / (GIVES - TRIES)) + 0.02 * Math.sin(t * 60) : 1 + 0.3 * Math.exp(-(t - GIVES) * 5) * Math.cos((t - GIVES) * 26) * (t >= GIVES);
  // the hat drops on "Hat", and flies off on "no"
  const drop = clamp((t - HATTED + 0.2) / 0.2), away = clamp((t - NOHAT) / 0.42), worn = t >= HATTED && t < NOHAT;
  const hat = t > HATTED - 0.2 && away < 1 ? { worn, x: HAT_ON[0] + 760 * away, y: mix(-420, HAT_ON[1], drop * drop) - 620 * Math.sin(Math.PI * 0.62 * away), rot: 3.4 * away, ky: 1 - 0.12 * Math.exp(-Math.max(0, t - HATTED) * 14) * worn } : null;
  const face = t >= NOHAT ? '04-smile-cut' : training ? (rep > 0.5 ? '05-fish-cut' : '05-soft-smile-cut') : t >= HATTED - 0.05 && t < NOHAT ? '01-front-cut' : '05-soft-smile-cut';
  him(c, img, face, cam, { glint: clamp((t - NOHAT - 0.25) / 0.5), hat, up: () => {
    if (worn) return;
    const k = 0.98;
    if (t >= NOHAT) return hair(c, { k, tall: mix(0.4, 1, eb((t - NOHAT) / 0.25)), rot: 0.25 * ring(t, NOHAT), arms: [0.6, waveArm(t)], blink: t > NOHAT + 1.1 && t < NOHAT + 1.2 });
    if (t >= HATTED - 0.2) return hair(c, { k, mood: 'shock', arms: [2.2, 2.2], look: [0, -1], tall: mix(1, 0.4, drop * drop) });
    if (training) { hair(c, { k, mood: rep > 0.5 ? 'strain' : 'happy', arms: [mix(1.35, 2.72, rep), mix(1.35, 2.72, rep)], reach: mix(66, 150, rep) }); return barOf(c, k, rep); }
    hair(c, { k, tall: grown, mood: trying ? 'strain' : t >= GIVES ? 'sad' : 'happy', arms: trying ? [0.9, 0.9] : [0.4, 0.4], look: [0, 0] });
    if (trying) drops(c, t, 441, 60, { r: 80, n: 6 });
  } });
  c.save();
  c.translate(500, 1330); c.scale(0.92, 0.92); c.translate(-540, -1330);
  storeCard(c, img.icon, { y: 1330, pop: popIn(t, V['n-6'] + 0.08, 0.4), name: APP_NAME });
  c.restore();
  slamWords(c, 'ON THE APP STORE', t, V['n-6'] + 0.2, { y: 1160, size: 92, box: INK, color: WHITE });
  if (t < TRAINS) slamWords(c, "CAN'T GROW HAIR", t, W('n-6', 1), { y: 206, size: 104, box: RED_LINE, color: WHITE });
  else if (t < ASK) slamWords(c, 'TRAINS YOUR FACE', t, TRAINS, { y: 206, size: 104, box: CYAN });
  else slamWords(c, 'HAT OR NO HAT?', t, ASK, { y: 206, size: 112, box: YELLOW });
}
/** The hair's barbell, in its two hands. */
const HANDS_Y = (rep) => handAt(mix(1.35, 2.72, rep), mix(66, 150, rep))[1];
function barOf(c, k, rep) { const y = CROWN[1] + 7 + HANDS_Y(rep) * k; at(c, CROWN[0] + 8, y, { k: 1.35 }, () => tinyBar(c)); }

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ["You're going", '*bald.*', "And you're", 'blaming *your hat.*'],
  'n-2': ["It's *probably*", '*not* the hat.'],
  'n-3': ['Mostly, it *runs*', 'in the *family.*'],
  'n-4': ['A really', '*tight hat*', 'can *pull*', 'on your *hair,*', 'so *loosen it.*'],
  'n-5': ['Losing *a lot?*', 'See a', '*skin doctor,*', 'not the *comments.*'],
  'n-6': ["*FaceRep* can't", 'grow *hair.*', 'It *trains*', 'your *face.*'],
  'n-7': ['*Hat* or *no hat?*'],
}, WORDS, V, 1.2), SHOTS.map(([from]) => from));
const CAPTION = { y: 1545, size: 86 };

const FLASHED = [blame, family, tight, losing, doctor, end];
function frame(c, t, img) {
  const i = shotAt(t), [from, shot] = SHOTS[i];
  c.fillStyle = INK;
  c.fillRect(0, 0, 1080, 1920);
  c.imageSmoothingQuality = 'high';
  shot(c, img, t);
  if (FLASHED.includes(shot)) flash(c, t - from);
  caption(c, CAPS, t, CAPTION);
}

// ---- For reels/check.mjs: the shot and where his eyes, brows and mouth are on screen --------------------------------
const CAMS = new Map([[hook, HOOKED], [blame, LINEUP], [family, FAMILY], [tight, TIGHT], [loose, TIGHT], [losing, LOSING], [doctor, DOCTOR], [comments, COMMENTS], [end, CARD]]);
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i];
  return { shot: shot.name, start, end: shotEnd(i), face: faceBoxes(CAMS.get(shot)(t), shot === hook || shot === end ? GRIN : CALM) };
}

const LIFTS = [0, 1, 2].map((i) => TRAINS + ((i + 0.5) * 2 * Math.PI) / 11.5 - 0.08).filter((x) => x < ASK - 0.05);
const LAST = END('n-7') + 1;
export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['01-front-cut', '02-stiff-cut', '04-smile-cut', '04-strain-cut', '05-fish-cut', '05-soft-smile-cut'],
  stills: [0, ON + 0.1, OFF + 0.12, OFF + 0.6, W('n-1', 6), HATW + 0.25, NOT + 0.2, NOT + 0.7, TRACK[2][0] - 0.1, TRACK[4][0] - 0.1, LAND - 0.12, LAND + 0.4, PULL - 0.2, PULL + 0.4, LOOSE + 0.12, LOOSE + 0.6,
    V['n-5'] + 0.3, V['n-5'] + 1, SEE + 0.5, SEE + 0.95, NOTC + 0.45, XC + 0.3, TRIES + 0.3, GIVES + 0.2, TRAINS + 0.3, TRAINS + 0.75, HATTED + 0.1, NOHAT + 0.15, NOHAT + 0.7].map(round2),
  cues: { // for page/sound.js: the beat, the hits, the whooshes. It stops when the hat gets loose, and for the last question.
    hits: [0, ON, W('n-1', 2), W('n-1', 5), NOT, W('n-3', 4), V['n-4'] + 0.12, LOOSE, V['n-5'], W('n-5', 5), XC, W('n-6', 1), TRAINS, HATTED, NOHAT],
    cuts: [BLAME, V['n-3'], V['n-4'], V['n-5'], SEE, V['n-6']],
    dings: [OFF + 0.42, NOT + 0.34, LAND + 0.2, NOHAT + 0.36],
    ticks: [],
    scratches: [SO],
    quiet: [[SO, LOOSE + 0.42]],
    end: LAST,
  },
  comic: { // for page/comic/mix.js: [effect, when, options]
    list: [
      ['thud', ON], ['knock', ON + 0.16], ['pop', OFF + 0.02], ['boing', OFF + 0.1], ['squeal', OFF + 0.32],
      ['chatter', BLAME + 0.3, { len: 0.7 }], ['shutter', HATW], ['buzzer', NOT], ['pop', NOT + 0.3], ['squeal', NOT + 0.36, { mood: 'yay' }],
      ['steps', RUN, { len: TRACK[6][0] - RUN, gap: 0.1 }], ...[1, 3, 5].map((i) => ['thud', TRACK[i][0], { soft: true }]), ['slide', TRACK[6][0], { len: LAND - TRACK[6][0] }], ['boing', LAND],
      ['squeak', V['n-4'] + 0.12], ['pop', V['n-4'] + 0.3], ['stretch', PULL, { len: 0.4 }], ['stretch', PULL + 0.38], ['stretch', PULL + 0.62],
      ['steam', LOOSE], ['pop', LOOSE + 0.2], ['squeal', LOOSE + 0.36, { mood: 'aah' }],
      ['slide', V['n-5'] + 0.1, { len: 0.95 }], ['squeal', V['n-5'] + 0.95, { mood: 'aww' }],
      ['glide', SEE, { len: 0.26 }], ['squeal', W('n-5', 6), { mood: 'aah' }],
      ...[0, 1, 2].map((i) => ['pop', NOTC + 0.02 + i * 0.13]), ['buzzer', XC],
      ['stretch', TRIES, { len: 0.35 }], ['glide', TRIES + 0.05, { len: GIVES - TRIES - 0.05 }], ['slide', GIVES, { len: 0.24 }],
      ...LIFTS.map((x, i) => ['flex', x, { up: i }]),
      ['thud', HATTED], ['pop', NOHAT], ['boing', NOHAT + 0.04], ['squeal', NOHAT + 0.42],
    ],
  },
  makeSound: comicSound,
  voice: Object.entries(V).map(([id, from]) => ({ id, at: from })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
