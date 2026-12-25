// "You're ruining your lips" (script.md): licking feels good for one second, then the spit dries and they get drier. The lips are a desert
// of their own, as a cartoon world: cracked clay, a sun, a camel, and a tiny cactus that moves in on them. It is evicted by plain balm, comes back
// for the kiss, and at the end it catches Cole licking his lips again. Then the app's own exercise, Pout. FaceRep only in the last line.
// Cole, the 2D cartoon guy: 042's, 047's and 048's own pictures. 08-pout is 01-front with the lips of 047's fish face (script.md); no new AI picture.
// Everything else is drawn in code: /page/cole/ (shared) and /page/lips/ (this reel's). His own mouth never cracks.
// Render: node reels/render.mjs reels/050-ruining-your-lips
// Voice: voice.json (Gemini Puck), not recorded yet. WORDS are a guess at his speed, a little slower so the captions can be read; after
// reels/voice.mjs, reels/words.mjs --write puts the real times here and everything moves with them.

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, chip, clamp, endAtCuts, fontsReady } from '/page/explain.js';
import { INK, WHITE, eb, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { slamWords } from '/page/kit/titles.js';
import { dial } from '/page/kit/dial.js';
import { faceBoxes } from '/page/kit/spots.js';
import { endCard } from '/page/kit/endcard.js';
import { looped } from '/page/kit/loop.js';
import { CALM, GRIN, blueSky, camera, cole, facesIn, lens, stand } from '/page/cole/cut.js';
import { at, ink, paint, pen } from '/page/cole/ink.js';
import { right, wrong } from '/page/cole/marks.js';
import { hand } from '/page/cole/hand.js';
import { LIPS, lips, pool, sand, sky, steam } from '/page/lips/land.js';
import { cactus, sprout } from '/page/lips/cactus.js';
import { balm, bounce, camel, hearts, parasol, sign, tumbleweed } from '/page/lips/things.js';
import { bite, push, tongue } from '/page/lips/mouth.js';
import { comicSound } from '/page/comic/mix.js';

await fontsReady();

// ---- Timing -----------------------------------------------------------------------------------------------------------
const WORDS = {
  'n-1': [["You're",0.04,0.34],["ruining",0.34,0.82],["your",0.82,1.04],["lips.",1.04,1.42],["You",1.8,2],["just",2,2.26],["licked",2.26,2.64],["them.",2.64,2.92]],
  'n-2': [["It",0.04,0.2],["feels",0.2,0.48],["good",0.48,0.84],["for",0.92,1.08],["a",1.08,1.2],["second.",1.2,1.66]],
  'n-3': [["Then",0.04,0.26],["the",0.26,0.42],["spit",0.42,0.72],["dries,",0.72,1.14],["and",1.3,1.5],["they",1.5,1.72],["get",1.72,1.94],["even",1.94,2.28],["drier.",2.28,2.76]],
  'n-4': [["Stop",0.04,0.3],["licking.",0.3,0.76],["Stop",1.06,1.32],["biting.",1.32,1.76],["Stop",2.06,2.32],["picking.",2.32,2.82]],
  'n-5': [["Plain",0.04,0.36],["balm,",0.36,0.72],["a",0.84,0.96],["few",0.96,1.2],["times",1.2,1.54],["a",1.54,1.66],["day.",1.66,1.98],["SPF",2.36,2.84],["30",2.84,3.2],["outside.",3.2,3.76]],
  'n-6': [["Now",0.04,0.26],["push",0.26,0.52],["them",0.52,0.74],["forward,",0.74,1.2],["like",1.32,1.56],["a",1.56,1.68],["kiss.",1.68,2.1]],
  'n-7': [["Hold.",0.04,0.5]],
  'n-8': [["That's",0.04,0.32],["Pout,",0.32,0.72],["in",0.86,1.02],["FaceRep.",1.02,1.58],["Did",1.96,2.14],["you",2.14,2.32],["lick",2.32,2.58],["them",2.58,2.8],["just",2.8,3.04],["now?",3.04,3.36]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-3': 0.2, 'n-7': 0.85 }, hold: 1.4 });
const LOOP = 0.3;

// ---- Shots ------------------------------------------------------------------------------------------------------------
const YOU = W('n-1', 4), LICKED = W('n-1', 6), SECOND = W('n-2', 5), DRIES = W('n-3', 3), AND = W('n-3', 4), EVEN = W('n-3', 7);
const LICKING = W('n-4', 1), BITE = W('n-4', 2), BITING = W('n-4', 3), PICK = W('n-4', 4), PICKING = W('n-4', 5);
const FEW = W('n-5', 3), SPF = W('n-5', 7), THIRTY = W('n-5', 8), FORWARD = W('n-6', 3), KISS = W('n-6', 6), HOLD = V['n-7'], ASK = W('n-8', 4);
const SHOTS = [[0, hook], [YOU - 0.05, lick], [V['n-2'], good], [V['n-3'], dry], [V['n-4'], licking], [BITE - 0.04, biting], [PICK - 0.04, picking], [V['n-5'], plain], [SPF - 0.05, shade], [V['n-6'], kissing], [HOLD, holding], [V['n-8'], end]];
const FLASHED = [lick, good, licking, biting, picking, plain, shade, kissing, end];
const shotAt = (t) => SHOTS.findLastIndex(([x]) => t >= x);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;
const jolt = (t, x, px, d = 0.35) => (t < x || t > x + d ? 0 : Math.sin((t - x) * 95) * px * (1 - (t - x) / d));

// In the desert he is a giant behind the sand: his chin is at 1011, so what stands on the lips never touches his face.
const GIANT = stand({ eyes: 642, k: 0.9 }), LAND = 1296, CLOSE = stand({ eyes: 684 });
const HOME = [262, 1246]; // where the cactus lives, on the upper lip
const wide = () => lens(1, 540, 1200);
function desert(c, t, img, him, { hot = 0, sunAt = [932, 700], behind = null } = {}) {
  sky(c, t, { hot, sunAt, sunK: 0.92 });
  cole(c, img[him], GIANT);
  sand(c, LAND);
  behind?.();
}

// 1. The cover and hook: the lips are clay already, and the cactus lives there. More cracks on "ruining".
const RUIN = W('n-1', 1);
const hookCam = (t) => ({ ...lens(mix(1, 1.05, eo(t / YOU)), 540, 1250), sx: 540 + jolt(t, RUIN, 12, 0.4) });
function hook(c, img, t) {
  const roll = clamp((t - 0.1) / (YOU - 0.1));
  camera(c, hookCam(t), () => {
    desert(c, t, img, '01-front-cut', { behind: () => sign(c, 812, 1262, [['HIS LIPS', 54], ['POPULATION:', 33], ['1 CACTUS', 44]], { w: 250, h: 160, rot: 0.03 + jolt(t, RUIN, 0.05, 0.4) }) });
    lips(c, { crack: mix(0.62, 1.1, eo((t - RUIN) / 0.5)) });
    cactus(c, t, ...HOME, { k: 1.02, rot: -0.05 + jolt(t, RUIN, 0.09, 0.4), left: 0.85 + 0.25 * Math.sin(t * 13) * (t > 0.95), right: 0.25, eyes: t > RUIN && t < RUIN + 0.3 ? 'shut' : 'open', look: [t > 0.95 ? 0 : 0.9, -0.2], mouth: 'smile' });
    if (roll > 0 && roll < 1) tumbleweed(c, mix(-80, 1180, roll), 1452 - 70 * Math.abs(Math.sin(roll * Math.PI * 3)), 48, roll * 15);
  });
  slamWords(c, "YOU'RE RUINING", t, -1, { y: 342, size: 114, box: YELLOW });
  slamWords(c, 'YOUR LIPS', t, t < W('n-1', 3) ? -1 : W('n-1', 3), { y: 472, size: 116, box: RED_LINE, color: WHITE });
}

// 2. You just licked them: caught on the lick cam. One lick, from corner to corner.
const lickAt = (t, a, b) => [Math.min(eo((t - a) / 0.1), 1 - smooth(t, b - 0.08, b)), mix(-1, 1, smooth(t, a + 0.06, b - 0.06))];
const NEAR = stand({ eyes: 700, k: 1.24 });
const lickCam = (t) => ({ ...NEAR, k: 1.24 * (1 + 0.06 * eo((t - LICKED) / 0.25)), sy: 700 - 12 * eo((t - LICKED) / 0.25) });
function lick(c, img, t) {
  const cam = lickCam(t);
  blueSky(c);
  cole(c, img['01-front-cut'], cam);
  tongue(c, cam, ...lickAt(t, LICKED - 0.06, LICKED + 0.52));
  const g = 26 * (1 - eo((t - LICKED + 0.05) / 0.2)) * (t > LICKED - 0.05 ? 1 : 0), z = 1 - 0.02 * (t > LICKED ? 1 : 0); // the corners of the camera's picture
  for (const [mx, my] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const x = 540 + mx * (478 * z + g), y = 810 + my * (640 * z + g), d = `M${x},${y - my * 92} L${x},${y} L${x - mx * 92},${y}`;
    pen(c, d, 17, 'rgba(20, 14, 12, 0.55)');
    pen(c, d, 9, WHITE);
  }
  if ((t * 2.2) % 1 < 0.6) { c.fillStyle = RED_LINE; c.beginPath(); c.arc(112, 1398, 17, 0, Math.PI * 2); c.fill(); }
  chip(c, t, [[YOU, 'LICK CAM']], { x: 148, y: 1398, size: 32, align: 'left' });
  slamWords(c, 'YOU JUST', t, YOU, { y: 300, size: 112, box: WHITE });
  slamWords(c, 'LICKED THEM', t, LICKED, { y: 440, size: 122, box: RED_LINE, color: WHITE });
}

// 3. It feels good for a second: an oasis, and the cactus is on holiday. The red cross comes with "second".
const SPLASH = V['n-2'] + 0.12, FLOAT = [500, 1384];
function ring(c, x, y, front) { // a swimming ring round the cactus: the back half, then the front half
  c.save();
  c.beginPath();
  c.rect(x - 200, front ? y : y - 100, 400, 100);
  c.clip();
  at(c, x, y, {}, () => {
    ink(c, 'M-98,0 C-98,-36 98,-36 98,0 C98,36 -98,36 -98,0 Z M-52,-4 C-52,10 52,10 52,-4 C52,-18 -52,-18 -52,-4 Z', { fill: '#FF6B6B', line: 7, inside: () => { for (const a of [-74, 0, 74]) paint(c, `M${a - 16},-50 L${a + 16},-50 L${a + 16},50 L${a - 16},50 Z`, '#FFFFFF'); } });
  });
  c.restore();
}
function swimmer(c, t, y, opts) {
  ring(c, FLOAT[0], y - 26, false);
  c.save();
  c.beginPath();
  c.rect(0, 0, 1080, y - 8);
  c.clip();
  cactus(c, t, FLOAT[0], y + 14, { k: 0.98, ...opts });
  c.restore();
  ring(c, FLOAT[0], y - 26, true);
}
function good(c, img, t) {
  const s = t - SPLASH, k = eb(s / 0.3), bob = 5 * Math.sin(t * 7), drop = clamp((t - V['n-2'] + 0.1) / 0.22);
  camera(c, wide(), () => {
    desert(c, t, img, '03-closed-cut');
    lips(c, { dry: 0.55, crack: 0.5, over: () => pool(c, t, clamp(k, 0, 1.08)) });
    swimmer(c, t, mix(1150, FLOAT[1], drop * drop) + bob, { rot: 0.05 * Math.sin(t * 5), eyes: 'shades', mouth: 'grin', left: 0.5, right: 0.62 + 0.1 * Math.sin(t * 7), item: { drink: true, rot: 0.1 } });
    if (s > 0 && s < 0.5) for (const [dx, h] of [[-170, 110], [-105, 170], [110, 180], [176, 120]]) { // the splash
      const u = s / 0.5, x = FLOAT[0] + dx * (0.6 + 0.6 * u), y = FLOAT[1] - 20 - h * 4 * u * (1 - u);
      at(c, x, y, { k: 1.3 * (1 - 0.5 * u) }, () => ink(c, 'M0,-22 C12,-4 14,14 0,16 C-14,14 -12,-4 0,-22 Z', { fill: '#6FD0F2', line: 5 }));
    }
  });
  wrong(c, 'FEELS GOOD', t, V['n-2'], SECOND + 0.08, { y: 322, size: 134 });
  chip(c, t, [[W('n-2', 3), 'FOR ONE SECOND']], { x: 540, y: 206, size: 32 });
}

// 4. Then the spit dries: the pool hisses away, the beat stops, and a camel with a straw comes too late.
const GONE = DRIES + 0.3;
const dryCam = (t) => ({ ...lens(1 + 0.04 * eo((t - AND) / 1.4), 540, 1200), sx: 540 + jolt(t, EVEN, 7, 0.3) });
function dry(c, img, t) {
  const left = 1 - smooth(t, V['n-3'] + 0.1, GONE), hot = smooth(t, V['n-3'], DRIES), walk = clamp((t - V['n-3'] - 0.15) / (EVEN - V['n-3'] - 0.1)), sad = eo((t - EVEN) / 0.25);
  const fall = eo((t - GONE) / 0.12), looks = t > GONE + 0.1;
  camera(c, dryCam(t), () => {
    desert(c, t, img, t < EVEN ? '01-front-cut' : '04-strain-cut', { hot, behind: () => camel(c, mix(-250, 150, walk), 1330, { k: 0.86, step: walk * 5, sad }) });
    lips(c, { dry: mix(0.55, 1, hot), crack: mix(0.5, 1.25, smooth(t, AND, EVEN + 0.4)), over: () => pool(c, t, left) });
    if (left > 0.02) steam(c, t, 500, 1330, hot);
    swimmer(c, t, FLOAT[1] + 24 * fall + 4 * Math.sin(t * 7) * left, { rot: looks ? 0 : 0.04 * Math.sin(t * 5), eyes: looks ? 'open' : 'shades', look: [looks ? (t < EVEN ? 0 : -0.8) : 0, t < EVEN ? 0.9 : 0], mouth: looks ? 'flat' : 'grin', left: 0.3, right: looks ? 0.2 : 0.6, item: looks ? null : { drink: true, rot: 0.1 } });
  });
  slamWords(c, 'THE SPIT DRIES', t, W('n-3', 0), { y: 316, size: 116, box: WHITE });
  slamWords(c, 'EVEN DRIER', t, EVEN, { y: 462, size: 130, box: RED_LINE, color: WHITE });
}

// 5. Stop, three times: the cactus is the crossing guard now.
const GUARD = [186, 1492];
function guard(c, t, from, on, more = {}) {
  const up = sprout(t - from, 0.22), slam = Math.exp(-Math.max(0, t - on) * 9) * Math.sin(Math.max(0, t - on) * 36);
  cactus(c, t, ...GUARD, { k: 1.18, up, rot: 0.03 * slam, left: 0.1, right: 1, eyes: 'squint', look: [0.9, -0.5], mouth: t < on + 0.28 ? 'whistle' : 'flat', item: { stop: ['STOP'], k: 1 + 0.14 * (t > on ? Math.exp(-(t - on) * 8) : 0), rot: 0.06 + 0.16 * slam }, ...more });
}
function licking(c, img, t) {
  blueSky(c);
  cole(c, img['01-front-cut'], CLOSE);
  if (t < LICKING + 0.12) tongue(c, CLOSE, Math.min(eo((t - V['n-4']) / 0.1), 1 - smooth(t, LICKING, LICKING + 0.1)), 0.9 * Math.sin((t - V['n-4']) * 13));
  guard(c, t, V['n-4'] - 0.12, LICKING);
  wrong(c, 'LICKING', t, V['n-4'], LICKING + 0.06, { y: 330, size: 150 });
}
function biting(c, img, t) {
  blueSky(c);
  cole(c, img['01-front-cut'], CLOSE);
  const k = 1 - smooth(t, BITING + 0.02, BITING + 0.12);
  if (k > 0.02) bite(c, CLOSE, k * (0.86 + 0.14 * Math.cos((t - BITE) * 34)));
  guard(c, t, -9, BITING);
  wrong(c, 'BITING', t, BITE - 0.04, BITING + 0.06, { y: 330, size: 150 });
}
const BONK = PICKING + 0.02;
function picking(c, img, t) {
  blueSky(c);
  cole(c, img['01-front-cut'], CLOSE);
  const come = smooth(t, PICK - 0.06, PICKING - 0.08), go = eo((t - BONK) / 0.22), swing = smooth(t, BONK - 0.1, BONK) * (1 - smooth(t, BONK + 0.3, BONK + 0.5));
  hand(c, 'claw', 640 + 120 * go, mix(1960, 1500, come) + 420 * go, { k: 0.9, rot: -0.12 + 0.5 * go, wiggle: 0.55 * Math.sin(t * 19) });
  guard(c, t, -9, BONK, { item: { stop: ['STOP'], k: 1 + 0.18 * swing, rot: 0.06 + 1.02 * swing }, mouth: t > BONK + 0.24 ? 'smile' : 'whistle' });
  const s = (t - BONK) / 0.35;
  if (s > 0 && s < 1) at(c, 560, 1300, { k: 0.5 + 0.7 * eo(s), rot: 0.2 }, () => { c.globalAlpha = 1 - s * s; ink(c, 'M0,-90 L22,-34 L82,-44 L44,2 L84,48 L24,40 L0,94 L-22,40 L-82,46 L-42,2 L-80,-44 L-20,-34 Z', { fill: '#FFD233', line: 8 }); });
  wrong(c, 'PICKING', t, PICK - 0.04, PICKING + 0.06, { y: 330, size: 150 });
}

// 6. Plain balm: the stick rolls over the desert like a snowplough, and the cactus has to move out. Then twice more.
const B0 = V['n-5'], P1 = [B0 + 0.12, W('n-5', 1) + 0.36], P2 = [FEW - 0.02, W('n-5', 4) + 0.12], P3 = [W('n-5', 4) + 0.16, SPF - 0.12];
const stickAt = (t) => { // from the right to the left, back, and to the left again
  const a = smooth(t, ...P1), b = smooth(t, ...P2), d = smooth(t, ...P3), x = mix(mix(mix(900, 130, a), 860, b), 180, d);
  return [x, LIPS.y + 4 + 62 * Math.sin(x / 46), a];
};
function plain(c, img, t) {
  const [x, y, a] = stickAt(t), run = clamp((t - B0 - 0.3) / 0.62), day = clamp((t - FEW) / (SPF - FEW));
  camera(c, wide(), () => {
    desert(c, t, img, t < FEW ? '01-front-cut' : '05-soft-smile-cut', { sunAt: t < FEW ? [932, 700] : [mix(110, 960, day), 780 - 420 * Math.sin(Math.PI * day)] });
    lips(c, { crack: 1.1, coat: a });
    if (run < 1) {
      const gx = mix(HOME[0], -150, run * run);
      cactus(c, t, gx, run > 0 ? mix(HOME[1], 1340, smooth(run, 0.1, 0.6)) : HOME[1], { k: 1.02, flip: run > 0, rot: run > 0 ? -0.14 : 0, legs: run > 0 ? t * 5 : 0, eyes: 'open', look: run > 0 ? [-0.9, 0] : [1, 0], mouth: 'oh', left: 1, right: run > 0 ? 0 : 0.9, item: run > 0 ? { case: true, k: 0.86 } : null, flower: true });
    }
    balm(c, x, y, { k: 0.86, rot: 1.12 + 0.09 * Math.sin(x / 46) });
  });
  slamWords(c, 'PLAIN BALM', t, B0, { y: 316, size: 126, box: WHITE });
  slamWords(c, 'A FEW TIMES A DAY', t, FEW, { y: 462, size: 100, box: CYAN });
}

// 7. SPF 30 outside: the parasol pops open, and the sun's own rays come back at it.
const OPEN = SPF + 0.1, SUN = [932, 690], RAYS = [[THIRTY - 0.02, [772, 1128], [1010, 960]], [THIRTY + 0.2, [730, 1108], [905, 830]], [THIRTY + 0.42, [790, 1140], [1040, 1010]]];
const HITS = RAYS.map(([x]) => x + 0.42 * 0.45);
function shade(c, img, t) {
  const hit = HITS.reduce((a, x) => a + (t > x ? Math.exp(-(t - x) * 10) * Math.sin((t - x) * 45) : 0), 0), back = t > RAYS[1][0] + 0.42;
  camera(c, wide(), () => {
    desert(c, t, img, '05-soft-smile-cut', { hot: back ? 0 : 0.8, sunAt: [SUN[0] + jolt(t, RAYS[1][0] + 0.42, 16, 0.4), SUN[1]] });
    lips(c, { crack: 1.1, coat: 1 });
    bounce(c, t, [SUN[0] - 60, SUN[1] + 70], RAYS);
    parasol(c, 500, 1414, { k: 0.71 * mix(0.8, 1, eb((t - SPF + 0.05) / 0.2)), rot: 0.03 * hit, open: Math.max(0.02, eb((t - OPEN) / 0.22)) });
  });
  right(c, t, ['SPF 30', SPF], ['OUTSIDE', W('n-5', 9)], { y: 316, color: YELLOW, sizes: [136, 122] });
}

// 8. Now push them forward, like a kiss. The cactus is back with its suitcase, and in love.
const poutAt = (t) => (t < FORWARD ? 0 : eb((t - FORWARD) / 0.22));
const kissCam = (t) => ({ ...CLOSE, k: CLOSE.k * (1 + 0.03 * eo((t - FORWARD) / 0.2) * (t > FORWARD ? 1 : 0)) });
const SPOT = [176, 1492], RIPE = 1.15;
function kissing(c, img, t) {
  const cam = kissCam(t), out = poutAt(t), love = t >= FORWARD + 0.1, come = clamp((t - V['n-6']) / (FORWARD - V['n-6']));
  blueSky(c);
  cole(c, img[out > 0 ? '08-pout-cut' : '01-front-cut'], cam);
  push(c, cam, img['09-pout-lips'], mix(0.9, RIPE, out));
  cactus(c, t, mix(-140, SPOT[0], eo(come)), SPOT[1], { k: 1.18, legs: come < 1 ? t * 5 : 0, eyes: love ? 'hearts' : 'open', look: [1, -0.6], mouth: t >= KISS ? 'kiss' : love ? 'oh' : 'flat', left: love ? 0.9 : 0.4, right: 0, item: love ? null : { case: true, k: 0.86 }, rot: t >= KISS ? 0.06 + 0.05 * Math.sin((t - KISS) * 14) : 0 });
  if (love) at(c, 330, 1420 + 14 * (1 - eo((t - FORWARD - 0.1) / 0.15)), { rot: 0.12 }, () => { ink(c, 'M-46,0 L46,0 L46,66 L-46,66 Z', { fill: '#B8743C', line: 7, inside: () => { paint(c, 'M10,-10 L60,-10 L60,80 L10,80 Z', '#985A2B'); paint(c, 'M-34,-8 L-22,-8 L-22,80 L-34,80 Z M22,-8 L34,-8 L34,80 L22,80 Z', '#F0C98B'); } }); pen(c, 'M-18,-2 C-18,-24 18,-24 18,-2', 10); });
  hearts(c, t, KISS + 0.12, 190, 1230, { n: 5, reach: 170, dirs: [-2.2, -1.5, -2.6, -1.1, -1.8], k: 1.25 });
  slamWords(c, 'PUSH THEM FORWARD', t, W('n-6', 1), { y: 316, size: 104, box: WHITE });
  slamWords(c, 'LIKE A KISS', t, W('n-6', 4), { y: 462, size: 122, box: CYAN });
}
// ... and hold: a real count, and the cactus holds it with him.
const COUNT = (V['n-8'] - HOLD) / 3;
function holding(c, img, t) {
  const s = t - HOLD, n = 1 + Math.floor(s / COUNT), cam = { ...kissCam(t), k: kissCam(t).k * (1 + 0.025 * s) }, shake = Math.sin(t * 60) * 0.02 * smooth(s, 0.4, 1.2);
  blueSky(c);
  cole(c, img['08-pout-cut'], cam);
  push(c, cam, img['09-pout-lips'], RIPE + 0.012 * Math.sin(t * 40) * smooth(s, 0.5, 1.2));
  cactus(c, t, SPOT[0], SPOT[1], { k: 1.18, eyes: 'shut', mouth: 'kiss', left: 0.95, right: 0.95, rot: 0.05 + shake });
  for (const [dx, dy, ph] of [[-86, -196, 0], [92, -206, 0.5]]) { const u = (t * 1.7 + ph) % 1; if (s > 0.35) at(c, SPOT[0] + dx * (1 + 0.3 * u), SPOT[1] + dy - 40 * u, { k: 0.9 * Math.sin(Math.PI * u), rot: dx > 0 ? 0.6 : -0.6 }, () => ink(c, 'M0,-22 C12,-4 14,14 0,16 C-14,14 -12,-4 0,-22 Z', { fill: '#9ADDF5', line: 5 })); }
  dial(c, t, { x: 540, y: 1330, r: 112, big: String(n), small: 'HOLD', fill: s / (V['n-8'] - HOLD), at: HOLD - 1, changedAt: HOLD + (n - 1) * COUNT });
  slamWords(c, 'HOLD', t, HOLD, { y: 392, size: 178, box: YELLOW });
}

// 9. The App Store card (021's), with Cole. Then he licks his lips himself, and the cactus saw it.
const AGAIN = W('n-8', 9) + 0.12, SAW = AGAIN + 0.3, CARD = { fx: 0, fy: 0, sx: 205, sy: 230, k: 670 / 864 };
function end(c, img, t) {
  const asks = t >= ASK - 0.03;
  endCard(c, t, img.icon, img[asks ? '01-front' : '08-pout'], { cardAt: V['n-8'] + 0.08, wordsAt: V['n-8'] + 0.2 });
  if (asks) tongue(c, CARD, ...lickAt(t, AGAIN, AGAIN + 0.6));
  const up = sprout(t - SAW, 0.25);
  if (up > 0) { // it stands on the words, left of his face
    c.save();
    c.beginPath();
    c.rect(0, 0, 1080, 1068);
    c.clip();
    cactus(c, t, 292, 1068, { k: 0.86, up, flip: true, eyes: 'squint', look: [-0.9, -0.5], mouth: 'flat', left: 0.1, right: 1, item: { stop: ['I SAW', 'THAT'], k: 1.12, rot: 0.1 + 0.1 * Math.exp(-(t - SAW) * 5) * Math.sin((t - SAW) * 30) } });
    c.restore();
  }
  if (!asks) slamWords(c, "THAT'S POUT", t, V['n-8'], { y: 290, size: 132, box: CYAN });
  else { slamWords(c, 'DID YOU LICK THEM', t, ASK, { y: 236, size: 92 }); slamWords(c, 'JUST NOW?', t, W('n-8', 8), { y: 362, size: 100, box: WHITE }); }
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ["You're *ruining*", 'your *lips.*', 'You just', '*licked* them.'],
  'n-2': ['It feels *good*', 'for *a second.*'],
  'n-3': ['Then the spit', '*dries,*', 'and they get', '*even drier.*'],
  'n-4': ['Stop *licking.*', 'Stop *biting.*', 'Stop *picking.*'],
  'n-5': ['*Plain balm,*', 'a *few times*', 'a day.', '*SPF 30*', 'outside.'],
  'n-6': ['Now *push them*', '*forward,*', 'like *a kiss.*'],
  'n-7': ['*Hold.*'],
  'n-8': ["That's *Pout,*", 'in *FaceRep.*', 'Did you *lick*', 'them *just now?*'],
}, WORDS, V, 0.7), SHOTS.map(([x]) => x));
const CAPTION = { y: 1545, size: 86 };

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
const LANDS = new Map([[hook, hookCam], [good, wide], [dry, dryCam], [plain, wide], [shade, wide]]);
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i];
  const face = LANDS.has(shot) ? facesIn(LANDS.get(shot)(t), GIANT, CALM) : shot === lick ? faceBoxes(lickCam(t), CALM) : shot === end ? faceBoxes(CARD, GRIN) : faceBoxes(shot === kissing || shot === holding ? kissCam(t) : CLOSE, CALM);
  return { shot: shot.name, start, end: shotEnd(i), face };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['01-front', '08-pout', '01-front-cut', '03-closed-cut', '04-strain-cut', '05-soft-smile-cut', '08-pout-cut', '09-pout-lips'],
  stills: [0, RUIN + 0.35, LICKED + 0.2, LICKED + 0.45, SPLASH + 0.2, SECOND + 0.3, W('n-3', 2) + 0.15, GONE + 0.2, EVEN + 0.4, LICKING - 0.05, LICKING + 0.3, BITE + 0.15, PICKING - 0.05, BONK + 0.08,
    B0 + 0.42, B0 + 0.75, W('n-5', 4), SPF + 0.35, THIRTY + 0.4, FORWARD - 0.2, FORWARD + 0.3, KISS + 0.4, HOLD + 0.8, V['n-8'] + 0.7, ASK + 0.5, SAW + 0.4].map(round2),
  cues: { // for page/sound.js: the beat, the hits, the whooshes. It stops for the desert and comes back with the first STOP.
    hits: [0, W('n-1', 3), LICKED, SECOND + 0.08, EVEN, LICKING + 0.06, BITING + 0.06, BONK, B0 + 0.12, FEW, OPEN, FORWARD, HOLD, V['n-8'], ASK],
    cuts: SHOTS.filter(([, s]) => FLASHED.includes(s)).map(([x]) => x),
    dings: [W('n-8', 3)],
    ticks: [0, 1, 2].map((n) => HOLD + n * COUNT),
    scratches: [GONE],
    quiet: [[GONE, V['n-4']]],
    end: END('n-8') + 0.6,
  },
  comic: { // for page/comic/mix.js: [effect, when, options]
    list: [
      ['crackle', RUIN, { len: 0.5 }], ['lick', LICKED], ['splash', SPLASH], ['buzzer', SECOND + 0.08],
      ['sizzle', V['n-3'] + 0.1, { len: GONE - V['n-3'] - 0.1 }], ['pop', GONE], ['desert', GONE + 0.15, { len: V['n-4'] - GONE - 0.2 }], ['crackle', AND + 0.1, { len: EVEN + 0.3 - AND }],
      ['lick', V['n-4'] + 0.02], ['referee', LICKING, { up: 0 }], ['buzzer', LICKING + 0.06, { low: true }], ['referee', BITING, { up: 1 }], ['buzzer', BITING + 0.06, { low: true }], ['referee', BONK - 0.12, { up: 2 }], ['clang', BONK],
      ['glide', P1[0], { len: P1[1] - P1[0] }], ['feet', B0 + 0.3, { len: 0.6 }], ['glide', P2[0], { len: P2[1] - P2[0], up: false }], ['glide', P3[0], { len: P3[1] - P3[0] }],
      ['slide', SPF - 0.02, { len: 0.12, up: true }], ['pop', OPEN + 0.04], ...HITS.map((x) => ['boing', x]),
      ['feet', V['n-6'], { len: FORWARD - V['n-6'] }], ['slide', FORWARD - 0.02, { len: 0.22, up: true }], ['kiss', KISS + 0.05], ['kiss', KISS + 0.3],
      ['lick', AGAIN + 0.08], ['boing', SAW], ['referee', SAW + 0.12, { up: 2 }],
    ],
  },
  makeSound: comicSound,
  voice: Object.entries(V).map(([id, x]) => ({ id, at: x })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
