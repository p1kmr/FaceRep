// "Your breath is bad" (script.md): he says HI, and his breath comes out as a green cloud who thinks he is charming. A fly drops, a nobleman
// runs out of his painting, a plant faints. Mouthwash only dresses the cloud up. Then what helps, seen from inside the mouth: the brush, floss,
// the tongue; still bad, a dentist. FaceRep only in the last lines, and never as a fix for breath.
// Cole, the 2D cartoon guy: 042's and 047's own pictures; the ones that end in -cut are the same pictures without the blue behind him.
// Everything else is drawn in code: /page/cole/ (the pen, him in a scene, the hand, the crosses) and /page/stink/ (this reel's).
// Render: node reels/render.mjs reels/055-bad-breath
// Voice: voice.json (Gemini Puck), not recorded yet. WORDS are a guess at his speed, a little slower so the captions can be read; after
// reels/voice.mjs, reels/words.mjs --write puts the real times here and everything moves with them.

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, chip, clamp, endAtCuts, fontsReady } from '/page/explain.js';
import { INK, WHITE, eb, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { slamWords } from '/page/kit/titles.js';
import { faceBoxes } from '/page/kit/spots.js';
import { endCard } from '/page/kit/endcard.js';
import { looped } from '/page/kit/loop.js';
import { CALM, GRIN, camera, cole, facesIn, lens, stand } from '/page/cole/cut.js';
import { right, wrong } from '/page/cole/marks.js';
import { grip } from '/page/cole/hand.js';
import { at, ink, letters } from '/page/cole/ink.js';
import { says } from '/page/stink/says.js';
import { plume, shades, stink } from '/page/stink/cloud.js';
import { fly, frame as gold, hearts, noble, note, plant } from '/page/stink/folks.js';
import { TOP, shade, table, wall } from '/page/stink/room.js';
import { brush, cave, cleaner, drink, foam, gum, popcorn, sign, string, tongue, tooth, towel, zzz } from '/page/stink/inmouth.js';
import { beam, lamp, lampArm, mirror, mist, sparkle, wash } from '/page/stink/tools.js';
import { comicSound } from '/page/comic/mix.js';

await fontsReady();

// ---- Timing -----------------------------------------------------------------------------------------------------------
const WORDS = {
  'n-1': [["Your",0.04,0.3],["breath",0.3,0.72],["is",0.72,0.95],["bad.",0.95,1.4]],
  'n-2': [["And",0.04,0.24],["nobody's",0.24,0.8],["going",0.8,1.08],["to",1.08,1.22],["tell",1.22,1.52],["you.",1.52,1.8]],
  'n-3': [["Mouthwash",0.04,0.66],["can",0.66,0.88],["hide",0.88,1.2],["it",1.2,1.36],["for",1.36,1.56],["a",1.56,1.66],["while.",1.66,2.12]],
  'n-4': [["Not",0.04,0.36],["fix",0.36,0.72],["it.",0.72,0.96]],
  'n-5': [["Brush",0.04,0.42],["twice",0.42,0.84],["a",0.84,0.96],["day.",0.96,1.34]],
  'n-6': [["Floss,",0.04,0.5],["because",0.7,1.08],["food",1.08,1.4],["gets",1.4,1.64],["stuck",1.64,1.98],["in",1.98,2.12],["there.",2.12,2.44]],
  'n-7': [["Clean",0.04,0.38],["your",0.38,0.58],["tongue",0.58,0.96],["too.",0.96,1.28]],
  'n-8': [["Still",0.04,0.4],["bad?",0.4,0.82],["See",1.34,1.58],["your",1.58,1.78],["dentist.",1.78,2.34]],
  'n-9': [["FaceRep",0.04,0.62],["trains",0.62,0.98],["the",0.98,1.12],["muscles",1.12,1.6],["around",1.6,2],["that",2,2.24],["mouth.",2.24,2.64]],
  'n-10': [["Would",0.04,0.28],["you",0.28,0.46],["tell",0.46,0.74],["a",0.74,0.86],["friend?",0.86,1.3]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-1': 0.9, 'n-2': 0.22, 'n-3': 0.1, 'n-4': 0.5, 'n-5': 0.45, 'n-6': 0.3, 'n-7': 0.35, 'n-8': 0.2 }, hold: 1.75 });
const LOOP = 0.3;

// ---- Shots ------------------------------------------------------------------------------------------------------------
const BAD = W('n-1', 3), WASH = V['n-3'], NOT = V['n-4'] - 0.02, BRUSH = V['n-5'], FLOSS = V['n-6'], TONGUE = V['n-7'], STILL = V['n-8'], SEE = W('n-8', 2) - 0.08, REPS = V['n-9'], ASK = V['n-10'];
const SHOTS = [[0, hook], [V['n-2'], nobody], [WASH, washed], [NOT, unmasked], [BRUSH, brushed], [FLOSS, flossed], [TONGUE, licked], [STILL, still], [SEE, dentist], [REPS, reps], [ASK, end]];
const FLASHED = [nobody, washed, unmasked, brushed, flossed, licked, still, dentist, reps, end];
const shotAt = (t) => SHOTS.findLastIndex(([from]) => t >= from);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;
const jolt = (t, from, px, d = 0.35) => (t < from || t > from + d ? 0 : Math.sin((t - from) * 95) * px * (1 - (t - from) / d));
const near = (z, x = 540, y = 1486) => lens(z, x, y); // closer; the sideboard's edge stays just above the caption
const push = (t, i, a, b) => mix(a, b, eo((t - i) / 2.4));
const ADA = 'SOURCE: MOUTHHEALTHY.ORG', NHS = 'SOURCE: NHS.UK';

// 1. The cover and hook. From the side, so his breath goes out into the room and never over his face.
const SIDE = { fx: 0, fy: 0, sx: -84, sy: 262, k: 0.86 }, LIPS = [734 * 0.86 - 84, 822 * 0.86 + 262];
const SIDE_SPOTS = { eye: [570, 545, 730, 620], brow: [535, 505, 745, 552], mouth: [635, 780, 745, 850] };
const DROP = BAD + 0.06, LANDS = DROP + 0.34, LEAVES = BAD + 0.52, FAINTS = BAD + 1.0, FLOPS = FAINTS + 0.26;
const hookCam = (t) => { const l = near(mix(1, 1.045, eo(t / 2.4))); return { ...l, sx: l.sx + jolt(t, BAD, 9) + jolt(t, FLOPS, 8), sy: l.sy + jolt(t + 0.02, FLOPS, 9) }; };
function hello(c, x, y) { // his one word, with its tail up at his mouth
  ink(c, `M${x - 56},${y - 52} L${LIPS[0] + 4},${LIPS[1] + 44} L${x - 4},${y - 52} H${x + 48} Q${x + 82},${y - 52} ${x + 82},${y - 18} V${y + 18} Q${x + 82},${y + 52} ${x + 48},${y + 52} H${x - 48} Q${x - 82},${y + 52} ${x - 82},${y + 18} V${y - 18} Q${x - 82},${y - 48} ${x - 56},${y - 52} Z`, { fill: WHITE });
  letters(c, 'HI.', x, y, 78, '#17110F');
}
function hook(c, img, t) {
  const inFrame = t < LEAVES, r = (t - LEAVES) / 0.62, f = clamp((t - DROP) / 0.34), swell = 1 + 0.07 * eb((t - BAD) / 0.25) + 0.012 * Math.sin(t * 9);
  camera(c, hookCam(t), () => {
    wall(c);
    gold(c, 860, 700, { k: 0.74, rot: inFrame ? 0.012 * Math.sin(t * 38) : 0.09 * Math.exp(-(t - LEAVES) * 3) * Math.sin((t - LEAVES) * 16) }, () => (inFrame ? noble(c, t, 0, 24, { k: 1.25, mood: 'gag', pinch: 1 }) : null));
    note(c, 860, 706, (t - LEAVES - 0.5) / 0.2, 0.98);
    camera(c, SIDE, () => c.drawImage(img['06-side-cut'], 0, 0));
    table(c);
    shade(c, 850, TOP - 2, 92);
    if (t < FAINTS) plant(c, t, 850, TOP, { mood: 'gag', droop: mix(0.34, 0.62, smooth(t, 0, FAINTS)), rot: 0.02 * Math.sin(t * 40), look: [-0.5, -0.8] });
    else { const p = clamp((t - FAINTS) / 0.26); plant(c, t, 850 - 54, TOP, { mood: 'out', droop: mix(0.62, 1, p), sick: true, rot: -1.46 * p * p + 0.09 * Math.exp(-(t - FLOPS) * 9) * Math.sin(Math.max(0, t - FLOPS) * 40), over: true }); }
    if (t < DROP) fly(c, t, 606 + 13 * Math.sin(t * 7), 1296 + 10 * Math.sin(t * 11), { k: 0.86, mood: 'dizzy', rot: 0.16 * Math.sin(t * 8) });
    else { shade(c, 606, 1412, 44); fly(c, t, 606, mix(1296, 1384, f * f) - 26 * Math.sin(Math.PI * clamp((t - LANDS) / 0.18)), { k: 0.86, mood: 'out', rot: Math.PI * (1 + 2 * (1 - f)), wings: f < 1 }); }
    plume(c, t, LIPS[0] - 2, LIPS[1], 790, 992, { w1: 96, amp: 15 });
    stink(c, t, 846, 984, { k: 0.88 * swell, mood: 'smug', look: [-0.35, 0], arms: [[-168, -112], [178, 66]], wave: true, tail: 0, fumes: inFrame });
    if (!inFrame && r < 1.2) noble(c, t, 860 + 420 * r * r + 40 * r, 760 - 150 * Math.sin(Math.PI * clamp(r * 1.5)) + 120 * clamp(r * 1.5), { k: 0.94, mood: 'gag', pinch: 1, run: true, rot: 0.16 });
    hello(c, 612, 1150);
  });
  slamWords(c, 'YOUR BREATH', t, -1, { y: 344, size: 118, box: YELLOW });
  slamWords(c, 'IS BAD', t, -1, { y: 482, size: 126, box: RED_LINE, color: WHITE });
}

// 2. Nobody tells him: the plant is being polite, with a peg on its nose.
const HIM = stand({ x: 664, eyes: 790, k: 0.92 });
const front = (t, from) => near(push(t, from, 1.02, 1.07), 600);
function nobody(c, img, t) {
  const s = t - V['n-2'];
  camera(c, front(t, V['n-2']), () => {
    wall(c);
    gold(c, 196, 712, { k: 0.66 }, null);
    note(c, 196, 716, 1, 0.9);
    stink(c, t, 966, 868, { k: 0.56, mood: 'smug', look: [-0.8, 0.2], arms: [[-172, -70], [172, 80]], wave: true });
    cole(c, img['05-soft-smile-cut'], HIM);
    fly(c, t, 948 + 12 * Math.sin(t * 6), 1086 + 9 * Math.sin(t * 9), { k: 0.86, mask: true, look: [-0.6, 0] });
    table(c);
    shade(c, 196, TOP - 2, 96);
    plant(c, t, 196, TOP, { k: 1.06, mood: 'polite', pegged: true, droop: 0.3, look: [t > W('n-2', 4) ? -0.9 : 0.8, 0], rot: 0.012 * Math.sin(t * 44) });
    says(c, 'NICE SHIRT, BRO.', 232, 994, (s - 0.42) / 0.2, { w: 352, h: 100, size: 54, to: [226, 1122] });
  });
  slamWords(c, 'NOBODY', t, W('n-2', 1) - 0.05, { y: 316, size: 134, box: WHITE });
  slamWords(c, 'WILL TELL YOU', t, W('n-2', 4) - 0.06, { y: 460, size: 118, box: RED_LINE, color: WHITE });
}

// 3. Mouthwash dresses him up: hat, monocle, bow tie. The plant falls for it.
const HIDE = W('n-3', 2), WHILE = W('n-3', 4) - 0.04, SPRAY = [WASH + 0.12, WASH + 0.4], CLOUD = [236, 872];
const HIM2 = stand({ x: 690, eyes: 790, k: 0.92 });
const washCam = (t) => near(push(t, WASH, 1.02, 1.07), 600);
const plantAt = [376, TOP];
function washed(c, img, t) {
  const last = SPRAY.findLast((x) => t >= x) ?? -9, p = Math.exp(-(t - last) * 12), dress = clamp((t - SPRAY[0] - 0.16) / 0.62), up = eb((t - WASH + 0.05) / 0.22);
  camera(c, washCam(t), () => {
    wall(c);
    stink(c, t, CLOUD[0], CLOUD[1] + 6 * Math.sin(t * 5), { k: 0.86, mood: dress > 0.3 ? 'charm' : 'smug', dress, look: [0.6, dress > 0.8 ? 0.5 : 0], arms: [[-168, 82], [168, dress > 0.8 ? 40 : 86]], fumes: dress < 0.4 });
    for (const x of SPRAY) mist(c, 176, 1112, (t - x) / 0.55, { len: 280, dy: -190 });
    if (dress > 0.8) sparkle(c, t, [[96, 760, 0.8], [402, 760, 0.7], [398, 960, 0.8], [92, 966, 0.6]]);
    cole(c, img['05-soft-smile-cut'], HIM2);
    table(c);
    shade(c, plantAt[0], TOP - 2, 80);
    const love = dress > 0.9;
    plant(c, t, ...plantAt, { k: 0.86, mood: love ? 'love' : 'polite', pegged: !love, droop: love ? 0 : 0.3, look: [-0.6, -0.9], rot: love ? 0.05 * Math.sin(t * 9) : 0, sy: love ? 1 + 0.05 * Math.sin(t * 18) : 1 });
    if (love) hearts(c, t, plantAt[0] + 6, 1140, 0.72);
    wash(c, 152, TOP + 330 * (1 - up), { k: 0.86, rot: -0.12 - 0.05 * p, press: p });
  });
  if (t < WHILE) wrong(c, 'MOUTHWASH FIXES IT?', t, WASH - 0.04, HIDE, { y: 330, size: 112 });
  else {
    slamWords(c, 'IT CAN HIDE IT', t, WHILE, { y: 316, size: 112, box: WHITE });
    slamWords(c, 'FOR A WHILE', t, W('n-3', 5) + 0.02, { y: 458, size: 124, box: YELLOW });
    chip(c, t, [[WHILE + 0.05, ADA]], { x: 540, y: 212, size: 28 });
  }
}
// 4. And there he is again. The plant had plans.
const POPS = NOT + 0.14, KO = NOT + 0.62;
const notCam = (t) => { const l = near(push(t, NOT, 1.05, 1.1), 600); return { ...l, sx: l.sx + jolt(t, POPS, 14), sy: l.sy + jolt(t, KO + 0.24, 9) }; };
function unmasked(c, img, t) {
  const s = t - POPS, big = 1 + 0.2 * eb(s / 0.22);
  camera(c, notCam(t), () => {
    wall(c);
    stink(c, t, CLOUD[0] + 6, CLOUD[1] + 20 - 10 * Math.sin(t * 4), { k: 0.86 * (s < 0 ? 1 : big), mood: s < 0 ? 'charm' : 'smug', dress: 1, off: s, look: [0.4, 0], arms: s < 0 ? [[-168, 82], [168, 40]] : [[-176, -54], [176, -54]], sx: s < 0 ? 1 - 0.06 * clamp((t - NOT) / 0.1) : 1, sy: s < 0 ? 1 + 0.08 * clamp((t - NOT) / 0.1) : 1 });
    cole(c, img['02-stiff-cut'], HIM2);
    table(c);
    wash(c, 152, TOP, { k: 0.86, rot: -0.12 });
    if (t < KO) { shade(c, plantAt[0], TOP - 2, 80); plant(c, t, ...plantAt, { k: 0.86, mood: t < POPS ? 'love' : 'gag', droop: t < POPS ? 0 : 0.5 * clamp(s / 0.3), look: [-0.6, -0.9] }); }
    else { const p = clamp((t - KO) / 0.24); plant(c, t, plantAt[0] + 40, TOP, { k: 0.86, mood: 'out', sick: true, droop: 1, rot: 1.46 * p * p, over: true }); }
  });
  slamWords(c, 'NOT FIX IT', t, POPS, { y: 372, size: 150, box: RED_LINE, color: WHITE });
}

// 5. Brush twice a day: once with the sun, once with the moon. He doesn't take the hint the first time.
const ROW = [-22, 260, 542, 824, 1106], TEETH = 1096;
const SWEEP = [BRUSH + 0.16, BRUSH + 1.16], SWEEP_LEN = 0.58, HOME = [360, 700];
const sweepX = (t, i) => mix(1330, -330, smooth(t, SWEEP[i], SWEEP[i] + SWEEP_LEN));
const hitAt = (i) => { for (let q = 0; q < 1; q += 0.005) { const x = SWEEP[i] + q * SWEEP_LEN; if (sweepX(x, i) < HOME[i] + 270) return x; } return SWEEP[i]; };
const HITS = [hitAt(0), hitAt(1)];
const mouthCam = (t, from) => lens(push(t, from, 1.0, 1.05), 540, 1486);
function brushed(c, img, t) {
  const i = t < SWEEP[1] - 0.2 ? 0 : 1, x = sweepX(t, i), night = smooth(t, SWEEP[0] + SWEEP_LEN - 0.06, SWEEP[1] - 0.14), hit = t - HITS[i], done = (tx) => (i || x < tx - 20 ? 1 : 0);
  const cam = mouthCam(t, BRUSH);
  camera(c, { ...cam, sx: cam.sx + jolt(t, HITS[0], 9) + jolt(t, HITS[1], 9) }, () => {
    cave(c, t, { night });
    const back = i ? eb((t - SWEEP[1] + 0.2) / 0.2) : eb((t - BRUSH + 0.1) / 0.16);
    if (hit < 0) stink(c, t, HOME[i], TEETH - 88 + 260 * (1 - back), { k: 0.8, mood: Math.abs(x - HOME[i]) < 560 ? 'shock' : 'smug', look: [x < 1250 ? 1 : 0.2, 0], arms: [[-170, 60], [170, 60]] });
    ROW.forEach((tx, n) => { const near2 = Math.abs(x - tx) < 190 && t > SWEEP[i]; tooth(c, t, tx, TEETH + (near2 ? 7 * Math.sin(t * 70) : 0), { mood: near2 ? 'ow' : done(tx) ? 'happy' : hit < 0 && Math.abs(HOME[i] - tx) < 160 ? 'shy' : 'calm', dull: done(tx) ? 0 : 0.5, look: [x < 1250 ? 0.8 : 0, -0.5], shine: ((t - BRUSH) * 1.3 + n * 0.27) % 1 * done(tx) }); });
    gum(c);
    if (t > SWEEP[i] - 0.05 && x > -320) { brush(c, t, x, TEETH + 6 + 6 * Math.sin(t * 62), { k: 1 }); foam(c, t, x + 60, TEETH, { n: 12, w: 210 }); }
    if (hit >= 0 && hit < 0.55) stink(c, t, HOME[i] - 90 - 1500 * hit, TEETH - 130 - 900 * hit + 900 * hit * hit, { k: 0.8 * (1 - 0.7 * hit), mood: 'shock', arms: [[-160, -80], [160, -90]], rot: -7 * hit, sx: 1.12, sy: 0.9, fumes: false });
    for (const tx of ROW) if (x < tx - 160) foam(c, t + tx, tx + 30, TEETH + 4, { n: 3, w: 90, k: 0.62, a: 1 - clamp((tx - 160 - x) / 900) });
  });
  slamWords(c, 'BRUSH', t, BRUSH, { y: 304, size: 128, box: WHITE });
  slamWords(c, 'TWICE A DAY', t, W('n-5', 1) - 0.04, { y: 448, size: 128, box: CYAN });
  chip(c, t, [[BRUSH + 0.1, ADA]], { x: 540, y: 200, size: 28 });
}

// 6. Floss: somebody has moved in between two teeth.
const PING = W('n-6', 6) + 0.06, GAP = 540;
const flossCam = (t) => { const l = lens(push(t, FLOSS, 1.0, 1.06), 540, 1486); return { ...l, sy: l.sy + jolt(t, PING, 13) }; };
function flossed(c, img, t) {
  const s = t - PING, gone = s >= 0, down = smooth(t, FLOSS + 0.3, FLOSS + 0.75), pull = smooth(t, PING - 0.34, PING - 0.02), hy = mix(720, 806, down) + 40 * pull - (gone ? 70 * eo(s / 0.1) : 0);
  camera(c, flossCam(t), () => {
    cave(c, t);
    const sq = gone ? 0 : 10;
    [[GAP - 366 - sq, 1], [GAP + 366 + sq, -1]].forEach(([x, m], n) => tooth(c, t, x + (gone ? 9 * Math.exp(-s * 8) * Math.sin(s * 60) : 0), 962, { w: 520, h: 640, mood: gone ? (s < 0.12 ? 'ow' : 'happy') : 'shy', look: [m * 0.95, -0.1], shine: gone ? (s * 1.7 + n * 0.3) % 1 : 0, lean: gone ? 0 : m * -0.012 }));
    if (!gone) { popcorn(c, t, GAP, 1068 + 5 * Math.sin(t * 3) + 18 * pull, { k: 1.36, rot: 0.04 * Math.sin(t * 2), awake: pull > 0.3 ? 1 : 0 }); if (pull <= 0.1) zzz(c, t, GAP + 66, 960, 1.05); }
    else if (s < 0.6) popcorn(c, t, GAP + 640 * s, 1068 - 1500 * s + 1500 * s * s, { k: 1.36 - 0.9 * s, rot: 9 * s, awake: 1 });
    gum(c);
    sign(c, GAP, 1440, 'HERE SINCE', 'TUESDAY', gone ? 1 : (t - W('n-6', 1)) / 0.2, { k: 1.06 });
    const mid = gone ? hy - 20 : mix(hy, 960 + 22 * pull, down), L = [118, hy], R = [962, hy];
    if (down > 0 || t > FLOSS + 0.05) {
      for (const [h, m] of [[L, 1], [R, -1]]) grip.arm(c, h[0], h[1], { k: 0.92, rot: m * 1.35, arm: 700 });
      string(c, [L, [GAP - 40, mid], [GAP + 40, mid], R], gone ? 26 * Math.exp(-s * 6) : pull * 3, t);
      for (const [h, m] of [[L, 1], [R, -1]]) grip.fist(c, h[0], h[1], { k: 0.92, rot: m * 1.35 });
    }
  });
  slamWords(c, 'FLOSS', t, FLOSS, { y: 304, size: 140, box: CYAN });
  slamWords(c, 'FOOD GETS STUCK', t, W('n-6', 2) - 0.05, { y: 452, size: 112, box: WHITE });
  chip(c, t, [[FLOSS + 0.1, ADA]], { x: 540, y: 196, size: 28 });
}

// 7. The tongue: his beach. The cleaner comes through like a rake.
const RAKE = [W('n-7', 1) + 0.12, W('n-7', 1) + 1.04], rakeX = (t) => mix(-300, 1500, clamp((t - RAKE[0]) / (RAKE[1] - RAKE[0]), 0, 2) ** 1.15);
const LIES = [548, 838];
const tongueCam = (t) => lens(push(t, TONGUE, 1.0, 1.05), 540, 1486);
function licked(c, img, t) {
  const x = rakeX(t), edge = x + 8, shoved = Math.max(0, edge + 150 - LIES[0]), going = shoved > 0, over = x > 330 && x < 1100, after = x >= 1100;
  const cam = tongueCam(t);
  camera(c, { ...cam, sx: cam.sx + (over ? 6 * Math.sin(t * 80) : 0) }, () => {
    cave(c, t, { sunX: 236 });
    for (const tx of [6, 1074]) tooth(c, t, tx, 1190, { mood: going ? 'happy' : 'calm', look: [tx < 500 ? 1 : -1, -0.6] });
    tongue(c, t, 540, 906, { mood: after ? 'happy' : going || over ? 'tickle' : 'ugh', wag: going ? Math.sin(t * 34) * (0.35 + 0.65 * Math.exp(-Math.max(0, x - 1000) / 500)) : 0.2 * Math.sin(t * 3), squash: over ? 1 : 0 });
    gum(c, 1440);
    if (shoved < 900) {
      towel(c, 540 + shoved, 886 - 0.12 * shoved, { kx: going ? 0.9 : 1, rot: going ? 0.12 * Math.sin(t * 40) : 0 });
      stink(c, t, LIES[0] + shoved * 1.06, LIES[1] - 60 * Math.sin(clamp(shoved / 700) * Math.PI) + 4 * Math.sin(t * 4), { k: 0.78, mood: going ? 'shock' : 'charm', cool: !going, look: [-1, 0], arms: going ? [[-150, -100], [170, -90]] : [[-150, -34], [182, 34]], rot: going ? 0.25 : -0.05 });
      at(c, 768 + shoved * 1.2, 878 - shoved * 0.5, { rot: shoved * 0.008 }, () => drink(c, 0, 0, { k: 1.02, rot: 0.12 }));
      if (going) { const g = clamp(shoved / 420); at(c, 540 + shoved * 1.3, 760 - 330 * g + 260 * g * g, { rot: 6 * g, k: 0.78 }, () => shades(c)); }
    }
    if (t > RAKE[0]) cleaner(c, x, 846, { k: 0.74, rot: -Math.PI / 2 });
  });
  slamWords(c, 'CLEAN', t, TONGUE, { y: 304, size: 124, box: WHITE });
  slamWords(c, 'YOUR TONGUE TOO', t, W('n-7', 1), { y: 448, size: 116, box: CYAN });
  chip(c, t, [[TONGUE + 0.1, NHS]], { x: 540, y: 200, size: 28 });
}

// 8. Still bad? He is back, smaller, and just as pleased with himself.
const stillCam = (t) => near(push(t, STILL, 1.03, 1.07), 600), BACK = [216, 960];
function still(c, img, t) {
  const up = eb((t - STILL - 0.08) / 0.24);
  camera(c, stillCam(t), () => {
    wall(c);
    stink(c, t, BACK[0], BACK[1] + 420 * (1 - up), { k: 0.72, mood: 'smug', look: [0.7, 0], arms: [[-172, -64], [172, 70]], wave: true });
    cole(c, img['02-stiff-cut'], HIM2);
    table(c);
    says(c, 'MISS ME?', 214, 770, (t - STILL - 0.36) / 0.18, { w: 268, h: 104, size: 70, to: [214, 872] });
  });
  slamWords(c, 'STILL BAD?', t, STILL, { y: 356, size: 146, box: YELLOW });
}
// 9. The dentist isn't fooled.
const LIGHT = SEE + 0.26, seeCam = (t) => near(push(t, SEE, 1.03, 1.08), 600);
function dentist(c, img, t) {
  const inn = eb((t - SEE + 0.04) / 0.24), on = t < LIGHT ? 0 : t < LIGHT + 0.07 ? 0.4 : 1, lx = mix(-200, 196, inn), up = eo((t - SEE - 0.3) / 0.3), tremble = on ? 3 * Math.sin(t * 70) : 0;
  camera(c, seeCam(t), () => {
    wall(c);
    beam(c, lx, 670, -0.05, on, { len: 740, w: 235 });
    cole(c, img['01-front-cut'], HIM2);
    lampArm(c, lx, 650, lx - 260, 500);
    stink(c, t, BACK[0] + tremble, BACK[1] + 40, { k: 0.72 * (on ? 0.94 : 1), mood: on ? 'sorry' : 'shock', sweat: on > 0, look: [on ? 0.3 : -0.3, -0.7], arms: [[-150, -86], [150, -86]], fumes: false });
    lamp(c, lx, 650, -0.05, on);
    table(c);
    mirror(c, mix(-160, 356, up), mix(1420, 1168, up), { k: 0.84, rot: 0.92 }, () => at(c, 0, 14, { rot: -0.92 }, () => stink(c, t, -30, 24, { k: 1.05, mood: 'sorry', look: [0.4, -0.5], fumes: false, tail: 0 })));
    says(c, 'I CAN EXPLAIN.', 218, 836, (t - LIGHT - 0.12) / 0.18, { w: 330, h: 96, size: 58, to: [232, 920] });
  });
  right(c, t, ['SEE YOUR', SEE], ['DENTIST', W('n-8', 4) - 0.06], { y: 312, sizes: [116, 134] });
  chip(c, t, [[SEE + 0.1, ADA]], { x: 540, y: 208, size: 28 });
}

// 10. Reps: Fish Face, and everybody who can breathe again joins in.
const BEATS = [0.5, 1.02, 1.54, 2.06].map((d) => REPS + d), doing = (t) => BEATS.some((x) => t >= x && t < x + 0.3);
const repsCam = (t) => near(push(t, REPS, 1.02, 1.07), 600);
function reps(c, img, t) {
  const n = BEATS.filter((x) => t >= x).length, last = BEATS[n - 1] ?? -9, hit = Math.exp(-(t - last) * 9), hold = doing(t);
  camera(c, repsCam(t), () => {
    wall(c);
    gold(c, 196, 812, { k: 0.74, rot: 0.02 * hit }, () => noble(c, t, 0, 30, { k: 1.25 * (1 + 0.03 * hit), look: [0.9, 0], fish: hold ? 1 : 0 }));
    cole(c, img[hold ? '05-fish-cut' : '01-front-cut'], { ...HIM2, k: HIM2.k * (1 + 0.012 * hit) });
    table(c);
    shade(c, 152, TOP - 2, 82);
    plant(c, t, 152, TOP, { k: 0.92, mood: hold ? 'fish' : 'happy', look: [0.8, -0.4], sy: 1 - 0.07 * hit });
    if (n) at(c, 372, 1322, { k: 0.92 + 0.22 * hit, rot: -0.07 }, () => { ink(c, 'M-104,-62 H104 V62 H-104 Z', { fill: YELLOW }); letters(c, `REP ${Math.max(1, n)}`, 0, 0, 88, INK); });
  });
  right(c, t, ['TRAINS THE MUSCLES', W('n-9', 1)], ['AROUND THAT MOUTH', W('n-9', 4)], { y: 316, color: YELLOW, sizes: [106, 100] });
}

// 11. The App Store card (021's), with Cole: the first time the app is seen. The plant did try. Then he comes round the corner again: HI.
const BACKIN = REEL_SECONDS - 0.98;
function end(c, img, t) {
  endCard(c, t, img.icon, img['04-smile'], { cardAt: ASK + 0.08, wordsAt: ASK + 0.2 });
  const up = eb((t - ASK - 0.3) / 0.3), inn = eb((t - BACKIN) / 0.26);
  c.save();
  c.beginPath(); // it stands behind the store card
  c.rect(0, 0, 1080, 1243);
  c.clip();
  if (up > 0) plant(c, t, 116, 1243 + 330 * (1 - up), { k: 0.7, mood: t > BACKIN + 0.12 ? 'gag' : 'polite', pegged: true, droop: t > BACKIN + 0.12 ? 0.6 : 0.3, look: [t > BACKIN + 0.12 ? 0.9 : 0, 0] });
  c.restore();
  says(c, 'WE TRIED.', 170, 888, (t - W('n-10', 4) - 0.2) / 0.2, { w: 270, h: 104, size: 68, to: [122, 1016] });
  if (t > BACKIN) { stink(c, t, mix(1290, 930, inn), 960, { k: 0.62, mood: 'smug', look: [-0.8, 0], arms: [[-172, -70], [160, 90]], wave: true }); says(c, 'HI.', 918, 764, (t - BACKIN - 0.24) / 0.16, { w: 158, h: 98, size: 72, to: [924, 862] }); }
  const fall = t - BACKIN - 0.2, fx = 928 + 26 * Math.sin(t * 4.1), fy = 640 + 16 * Math.sin(t * 7.3); // the fly has kept its mask on, for all the good it does
  if (t > ASK + 0.5 && fall < 0.62) fly(c, t, fall < 0 ? mix(1240, fx, eo((t - ASK - 0.5) / 0.4)) : fx + 190 * fall, fall < 0 ? fy : fy + 60 * fall + 2100 * fall * fall, { k: 0.94, mask: fall < 0, mood: fall < 0 ? 'ok' : 'out', look: [-0.8, 0.3], rot: fall < 0 ? 0.1 * Math.sin(t * 6) : Math.min(Math.PI, 12 * fall) });
  slamWords(c, 'WOULD YOU TELL', t, ASK, { y: 236, size: 108 });
  slamWords(c, 'A FRIEND?', t, W('n-10', 3), { y: 372, size: 118, box: WHITE });
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ['Your *breath*', 'is *bad.*'],
  'n-2': ["And *nobody's*", 'going to', '*tell you.*'],
  'n-3': ['*Mouthwash*', 'can *hide it*', 'for a *while.*'],
  'n-4': ['Not *fix it.*'],
  'n-5': ['*Brush*', '*twice* a day.'],
  'n-6': ['*Floss,*', 'because *food*', 'gets *stuck*', 'in there.'],
  'n-7': ['Clean your', '*tongue* too.'],
  'n-8': ['Still *bad?*', 'See your', '*dentist.*'],
  'n-9': ['*FaceRep* trains', 'the *muscles*', 'around that', '*mouth.*'],
  'n-10': ['Would you', 'tell a *friend?*'],
}, WORDS, V, 0.7), SHOTS.map(([from]) => from));
const CAPTION = { y: 1552, size: 86 };

function frame(c, t, img) {
  const i = shotAt(t), [start, shot] = SHOTS[i];
  c.fillStyle = INK;
  c.fillRect(0, 0, 1080, 1920);
  c.imageSmoothingQuality = 'high';
  shot(c, img, t);
  if (FLASHED.includes(shot)) flash(c, t - start);
  caption(c, CAPS, t, CAPTION);
}

// ---- For reels/check.mjs: the shot and where his eyes, brows and mouth are on screen --------------------------------
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i];
  const face = shot === hook ? facesIn(hookCam(t), SIDE, SIDE_SPOTS) : shot === nobody ? facesIn(front(t, V['n-2']), HIM, CALM)
    : shot === washed ? facesIn(washCam(t), HIM2, CALM) : shot === unmasked ? facesIn(notCam(t), HIM2, GRIN)
    : shot === still ? facesIn(stillCam(t), HIM2, GRIN) : shot === dentist ? facesIn(seeCam(t), HIM2, CALM) : shot === reps ? facesIn(repsCam(t), HIM2, CALM)
    : shot === end ? faceBoxes({ fx: 0, fy: 0, sx: 205, sy: 230, k: 670 / 864 }, GRIN) : {}; // inside the mouth there is no face
  return { shot: shot.name, start, end: shotEnd(i), face };
}

const LAST = END('n-10') + 0.6;
export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['04-smile', '01-front-cut', '02-stiff-cut', '05-fish-cut', '05-soft-smile-cut', '06-side-cut'],
  stills: [0, DROP + 0.2, LEAVES + 0.24, FAINTS + 0.12, FLOPS + 0.3, V['n-2'] + 0.35, W('n-2', 5), SPRAY[0] + 0.14, HIDE + 0.25, END('n-3'), POPS + 0.12, KO + 0.5, SWEEP[0] + 0.05, HITS[0] + 0.1, SWEEP[1] - 0.02, HITS[1] + 0.1,
    FLOSS + 0.25, W('n-6', 3), PING - 0.04, PING + 0.14, PING + 0.45, TONGUE + 0.3, RAKE[0] + 0.33, RAKE[1] + 0.2, STILL + 0.7, LIGHT + 0.03, W('n-8', 4) + 0.3, BEATS[0] - 0.1, BEATS[2] + 0.12, W('n-10', 4) + 0.5, REEL_SECONDS - 0.4].map(round2),
  cues: { // for page/sound.js: the beat, the hits, the whooshes
    hits: [0, BAD, W('n-2', 1), HIDE, W('n-3', 5), POPS, ...HITS, W('n-6', 2), PING, W('n-7', 1), STILL, W('n-8', 4), ...BEATS, ASK],
    cuts: SHOTS.filter(([, s]) => FLASHED.includes(s)).map(([from]) => from),
    dings: [],
    ticks: [],
    scratches: [],
    quiet: [[BAD + 0.1, V['n-2'] - 0.06], [PING - 0.36, PING], [LIGHT - 0.02, REPS - 0.08]], // the room goes silent: the fly, the feet, the pot; the string; the lamp
    end: LAST,
  },
  comic: { // for page/comic/mix.js: [effect, when, options]
    list: [
      ['breath', 0.02, { len: 0.8 }], ['flybuzz', 0.3, { len: DROP - 0.3 }], ['flybuzz', DROP, { len: 0.34, dies: true }], ['thud', LANDS, { soft: true }],
      ['feet', LEAVES, { len: 0.62 }], ['slide', FAINTS - 0.04, { len: 0.28 }], ['thud', FLOPS],
      ['eww', V['n-2'] + 0.42], ['pop', V['n-2'] + 0.44], ['flybuzz', V['n-2'] + 0.9, { len: 0.7, pan: 0.5 }],
      ...SPRAY.map((x) => ['spritz', x]), ['pop', SPRAY[0] + 0.34], ['ting', SPRAY[0] + 0.58], ['buzzer', HIDE], ['kiss', WHILE + 0.1],
      ['boing', POPS], ['breath', POPS + 0.04, { len: 0.5 }], ['slide', KO - 0.04, { len: 0.26 }], ['thud', KO + 0.24],
      ...SWEEP.map((x) => ['scrub', x + 0.04, { len: SWEEP_LEN - 0.1 }]), ...HITS.map((x) => ['squeak', x]), ['pop', SWEEP[1] - 0.16], ['ting', SWEEP[0] + SWEEP_LEN], ['ting', SWEEP[1] + SWEEP_LEN],
      ['snore', FLOSS + 0.42, { len: 1.1 }], ['snore', FLOSS + 0.44, { len: 1.06 }], ['stretch', PING - 0.34, { len: 0.32 }], ['twang', PING], ['slide', PING + 0.04, { len: 0.4, up: true }], ['ting', PING + 0.34],
      ['swish', RAKE[0] + 0.04, { len: 0.3 }], ['squeak', RAKE[0] + 0.44], ['giggle', RAKE[0] + 0.5, { len: 0.74 }],
      ['pop', STILL + 0.12], ['uhuh', STILL + 0.4], ['shutter', LIGHT], ['teeth', LIGHT + 0.24, { len: 0.7 }],
      ...BEATS.map((x) => ['smack', x]), ['pop', ASK + 0.34], ['eww', W('n-10', 4) + 0.24], ['flybuzz', ASK + 0.55, { len: 0.5, pan: 0.5 }], ['breath', BACKIN, { len: 0.7 }], ['flybuzz', BACKIN + 0.2, { len: 0.34, dies: true }], ['pop', BACKIN + 0.24],
    ],
  },
  makeSound: comicSound,
  voice: Object.entries(V).map(([id, from]) => ({ id, at: from })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
