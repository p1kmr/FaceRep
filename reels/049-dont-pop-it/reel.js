// "Stop. Don't pop it" (script.md): the pimple on his cheek is a little guy with a big ego, and every squeeze is a rep for him. Pop it and
// it's gone, he thinks: the red cross. Deeper is a gym in the basement; then bigger, redder, angrier, one rep each, until he is a bodybuilder.
// The scar moves in. Ice in a cloth, cream for weeks, and at the end the fingers get an oven mitt and the reps go to Cole.
// Cole, the 2D cartoon guy: 042's and 047's own pictures without the blue behind him. Everything else is drawn in code: /page/pimple/.
// Render: node reels/render.mjs reels/049-dont-pop-it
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
import { CALM, GRIN, blueSky, camera, cole, facesIn, lens, stand } from '/page/cole/cut.js';
import { wrong } from '/page/cole/marks.js';
import { between, brute, pip } from '/page/pimple/pip.js';
import { icePack, pinch } from '/page/pimple/pinch.js';
import { board, flakes, says, scar, sign, skyAt, suitcase, swirl, thinks, throb, tube, weeks } from '/page/pimple/bits.js';
import { SHAFT, depth, poker, underground } from '/page/pimple/under.js';
import { comicSound } from '/page/comic/mix.js';

await fontsReady();

// ---- Timing -----------------------------------------------------------------------------------------------------------
const WORDS = {
  'n-1': [["Stop.",0.04,0.56],["Hands",0.86,1.18],["off",1.18,1.42],["that",1.42,1.62],["pimple.",1.62,2.1]],
  'n-2': [["You",0.04,0.2],["think",0.2,0.5],["popping",0.5,0.94],["it",0.94,1.06],["makes",1.06,1.34],["it",1.34,1.46],["go",1.46,1.68],["away.",1.68,2.1]],
  'n-3': [["It",0.04,0.18],["can",0.18,0.4],["push",0.4,0.7],["it",0.7,0.84],["deeper.",0.84,1.4]],
  'n-4': [["Bigger.",0.04,0.5],["Redder.",0.84,1.3],["Angrier.",1.64,2.2]],
  'n-5': [["And",0.04,0.2],["the",0.2,0.32],["scar",0.32,0.76],["can",0.76,0.98],["stay",0.98,1.32],["for",1.32,1.5],["good.",1.5,1.94]],
  'n-6': [["Ice",0.04,0.36],["helps",0.36,0.72],["when",0.72,0.94],["it",0.94,1.06],["hurts.",1.06,1.52]],
  'n-7': [["Pimple",0.04,0.4],["cream",0.4,0.76],["needs",0.76,1.08],["weeks,",1.08,1.6],["not",1.78,2],["one",2,2.24],["night.",2.24,2.66]],
  'n-8': [["Your",0.04,0.22],["face",0.22,0.54],["needs",0.54,0.82],["reps,",0.82,1.3],["not",1.46,1.68],["fingers.",1.68,2.2]],
  'n-9': [["That's",0.04,0.3],["FaceRep.",0.3,0.94],["Did",1.24,1.42],["you",1.42,1.56],["pop",1.56,1.82],["one",1.82,2.04],["this",2.04,2.24],["week?",2.24,2.62]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { gap: 0.16, after: { 'n-2': 0.1, 'n-3': 0.4, 'n-4': 0.35, 'n-5': 0.2, 'n-6': 0.15, 'n-7': 0.05, 'n-8': 0.1 }, hold: 1.4 });
const LOOP = 0.3;

// ---- Shots ------------------------------------------------------------------------------------------------------------
const SHOTS = [[0, hook], [V['n-2'], think], [V['n-3'] - 0.03, deeper], [V['n-4'] - 0.03, grow], [V['n-5'], stays], [V['n-6'] - 0.03, ice], [V['n-7'], cream], [V['n-8'] - 0.03, reps], [V['n-9'], end]];
const FLASHED = [think, deeper, stays, ice, cream, reps, end];
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;
const jolt = (t, at, px, d = 0.35) => (t < at || t > at + d ? 0 : Math.sin((t - at) * 95) * px * (1 - (t - at) / d));

// He sits at the edge of the cheek, clear of the mouth: here in every picture of his.
const SPOT = [232, 846], spotIn = (cam) => [cam.sx + (SPOT[0] - cam.fx) * cam.k, cam.sy + (SPOT[1] - cam.fy) * cam.k];
const blinks = (t) => t % 1.7 > 1.58;
const REACH = 0.8; // the hand comes from below, on the left

// 1. The cover and hook: the fingers are almost there, and he wants it. "Hands off": they go.
const OFF = W('n-1', 1), HOOKED = stand({ x: 625, eyes: 735, k: 1.22 });
const hookCam = (t) => lens(mix(1, 1.05, eo(t / V['n-2'])), 380, 1050);
function hook(c, img, t) {
  const [x, y] = spotIn(HOOKED), gone = smooth(t, OFF - 0.04, OFF + 0.3), stop = V['n-1'] + 0.04, near = t < stop ? 0.5 + 0.5 * Math.cos(t * 20) : 0;
  blueSky(c);
  camera(c, hookCam(t), () => {
    cole(c, img['01-front-cut'], HOOKED);
    pip(c, x, y + 3 * Math.sin(t * 6), 84, { mood: t > OFF + 0.28 ? 'bored' : 'smug', arms: t > OFF + 0.28 ? ['down', 'down'] : ['hips', 'hips'], look: t > OFF - 0.1 ? [-0.8, 0.7] : [-0.2, 0.1], blink: blinks(t) });
    pinch(c, x - 34 - 460 * gone + jolt(t, stop, 9), y + 34 + 560 * gone, { gap: 236 - 14 * near + 40 * gone, k: 0.88, rot: REACH });
  });
  if (t < OFF + 0.2) says(c, 'DO IT.', 172, 846, t < OFF ? 1 : 1 - (t - OFF) / 0.2, { w: 260, h: 118, size: 84, to: [x - 74, y - 96] });
  else if (t < V['n-2']) says(c, 'BOO.', 190, 846, (t - W('n-1', 3)) / 0.2, { w: 224, h: 118, size: 84, to: [x - 74, y - 96] });
  slamWords(c, 'STOP.', t, t < stop ? -1 : stop, { y: 346, size: 138, box: YELLOW });
  slamWords(c, "DON'T POP IT", t, t < OFF ? -1 : OFF, { y: 506, size: 126, box: RED_LINE, color: WHITE });
}

// 2. What he thinks: one pop, and the pimple packs his suitcase. The red cross.
const XED = W('n-2', 7) + 0.1, THINKER = stand({ x: 706, eyes: 860, k: 0.92 }), CLOUD = [236, 850];
function think(c, img, t) {
  const s = t - V['n-2'], [x, y] = spotIn(THINKER), no = t >= XED;
  blueSky(c);
  cole(c, img['05-soft-smile-cut'], THINKER);
  pip(c, x, y, 58, { mood: no ? 'grin' : 'smug', look: no ? [0, 0] : [-0.9, -0.8], blink: blinks(t + 0.4), arms: ['hips', no ? [-1.2, -1.5] : 'hips'] });
  thinks(c, ...CLOUD, clamp((s + 0.02) / 0.4), [[446, 940, 13], [420, 912, 20]], () => {
    const go = s * 3.4;
    pip(c, mix(56, -96, clamp((s - 0.45) / 1.6)), -34 + 5 * Math.abs(Math.sin(go * 2)), 60, { mood: 'plead', look: [0.6, 0], walk: go * 2, gear: ['hat'], arms: ['down', between('up', [-0.9, -1.7], 0.5 + 0.5 * Math.sin(s * 16))], holds: ([[hx, hy]]) => suitcase(c, hx, hy, 0.95, 0.06 * Math.sin(go * 2)) });
    byebye(c, s);
  });
  wrong(c, "POP IT, IT'S GONE", t, V['n-2'], XED, { y: 330, size: 116 });
}
function byebye(c, s) { if (s > 0.5) says(c, 'BYE', 108, -72, (s - 0.5) / 0.2, { w: 110, h: 62, size: 44, to: [44, -40] }); }

// 3. Deeper: down in the lift, and the basement has a gym.
const JUMPS = [W('n-3', 2), W('n-3', 3) + 0.06, W('n-3', 4) + 0.06], LANDED = JUMPS[2] + 0.18;
function deeper(c, img, t) {
  const y = depth(t, JUMPS), lit = t >= LANDED, last = JUMPS.filter((j) => t >= j).at(-1) ?? -9, s = t - last, r = 88, up = smooth(t, LANDED + 0.05, LANDED + 0.4);
  c.save();
  c.translate(jolt(t, LANDED, 14, 0.3), jolt(t + 0.01, LANDED, 18, 0.3));
  underground(c, t, lit);
  const hop = lit ? 0 : 0.28 * Math.exp(-Math.max(0, s - 0.1) * 12) * (s > 0.08 ? 1 : 0), sq = lit ? 0.3 * Math.exp(-(t - LANDED) * 9) * Math.cos((t - LANDED) * 26) : -hop;
  pip(c, SHAFT, y + (lit ? 0 : 6), r, { mood: lit ? (t > LANDED + 0.16 ? 'grin' : 'shock') : 'shock', legs: true, look: lit ? [0.9, 0.2] : [0, -0.8], arms: lit && t > LANDED + 0.16 ? ['hips', 'up'] : ['up', 'up'], squash: -sq });
  poker(c, SHAFT, y - 78 - 900 * up);
  c.restore();
  slamWords(c, 'IT CAN PUSH IT', t, V['n-3'], { y: 316, size: 112, box: WHITE });
  chip(c, t, [[V['n-3'] + 0.2, 'SOURCE: AAD.ORG']], { x: 540, y: 208, size: 32 });
  slamWords(c, 'DEEPER', t, W('n-3', 4), { y: 472, size: 148, box: RED_LINE, color: WHITE });
}

// 4. Bigger. Redder. Angrier. Every squeeze is a rep for him.
const REPS = [0, 1, 2].map((i) => W('n-4', i)), SQUEEZE = 0.13;
const GROWER = stand({ x: 776, eyes: 806, k: 0.98 });
const growth = (t) => REPS.reduce((g, x) => g + eb((t - x - 0.02) / 0.24), 0);
const growCam = (t) => { const n = REPS.filter((x) => t >= x).length, at = REPS[n - 1] ?? -9; return { ...lens(1, 540, 900), sx: 540 + jolt(t, at, 10 + n * 5, 0.32), sy: 900 + jolt(t + 0.02, at, 8 + n * 4, 0.32) }; };
function grow(c, img, t) {
  const [x, y] = spotIn(GROWER), n = REPS.filter((r) => t >= r).length, at = REPS[n - 1] ?? -9, g = growth(t), next = REPS[n], done = n === 3;
  const wind = next ? smooth(t, next - 0.24, next) : 0, pump = done ? 0.5 + 0.5 * Math.sin((t - at) * 15) : Math.exp(-Math.max(0, t - at) * 6);
  blueSky(c);
  camera(c, growCam(t), () => {
    if (done) rays(c, t, x - 262, y - 40);
    cole(c, img[['01-front-cut', '02-stiff-cut', '04-strain-cut', '04-strain-cut'][n]], GROWER);
    const flexing = clamp((t - at) / 0.12);
    const who = { floor: 1368, mood: ['smug', 'push', 'grin', 'angry'][n], q: [0.25, 0.4, 0.85, 1][n], gear: n > 0 ? ['band'] : [], look: done ? [0.6, 0.1] : [0, 0], pump, shake: done ? 3 * Math.sin(t * 80) : 0, arms: n ? [between('down', 'flex', flexing), 'flex'] : ['hips', 'hips'] };
    // the hand squeezes his foot, on the cheek; the last time it is thrown off
    const off = done ? eo((t - at - 0.02) / 0.3) : 0, wide = 44 + 22 * n, gap = mix(wide + 74, wide, done ? 0 : Math.max(wind, 0));
    const hand = () => pinch(c, x - 8 - 520 * off, y + 34 + 420 * off, { gap: n === 0 ? mix(196, 104, wind) : gap, k: 0.8, rot: REACH - 1.2 * off });
    if (n > 0) hand();
    brute(c, x, y, g, who);
    if (n === 0) hand();
    if (n === 2) steam(c, t, x - 112, y - 112, at);
  });
  board(c, t, 742, 1380, 'PIMPLE', n, at, { k: 0.86, color: '#FF6B5E', p: (t - V['n-4'] + 0.05) / 0.2 });
  const [word, when, size] = [['BIGGER', REPS[0], 150], ['REDDER', REPS[1], 162], ['ANGRIER', REPS[2], 176]][Math.max(0, n - 1)];
  slamWords(c, word, t, when, { y: 330, size, box: RED_LINE, color: WHITE, rot: [2, -2, 3][Math.max(0, n - 1)] });
}
function rays(c, t, x, y) {
  c.save();
  c.translate(x, y);
  c.rotate(t * 0.5);
  c.fillStyle = 'rgba(255, 90, 79, 0.45)';
  c.beginPath();
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; c.moveTo(0, 0); c.lineTo(Math.cos(a) * 1900, Math.sin(a) * 1900); c.lineTo(Math.cos(a + 0.26) * 1900, Math.sin(a + 0.26) * 1900); c.closePath(); }
  c.fill();
  c.restore();
}
function steam(c, t, x, y, at) {
  for (const m of [-1, 1]) for (let i = 0; i < 3; i++) {
    const s = clamp((t - at - 0.06 - i * 0.07) / 0.5);
    if (s <= 0 || s >= 1) continue;
    c.globalAlpha = 0.95 * (1 - s);
    c.fillStyle = WHITE;
    c.beginPath();
    c.arc(x + m * (108 + 90 * s) * (m > 0 ? 0.92 : 1), y - 40 - 70 * s, 14 + 30 * s, 0, 7);
    c.fill();
    c.globalAlpha = 1;
  }
}

// 5. He is off with his suitcase, but somebody else has the keys now.
const GONE = V['n-5'], STAY = W('n-5', 4), STAYER = stand({ x: 745, eyes: 760, k: 1.04 });
function stays(c, img, t) {
  const [x, y] = spotIn(STAYER), s = t - GONE, go = clamp((s - 0.12) / 1.0), hop = clamp(s / 0.22), px = mix(x - 30, mix(x - 190, -170, go), eo(hop));
  const ground = mix(1262, 1420, clamp((330 - px) / 330)), py = mix(y, ground - 90, hop) - 70 * Math.sin(Math.PI * hop);
  blueSky(c);
  cole(c, img['03-closed-cut'], STAYER);
  scar(c, x - 26, y - 8 + 26 * (1 - eb((s - 0.16) / 0.25)), 1.16 * eb((s - 0.12) / 0.25), { t, up: 0.5 + 0.5 * Math.sin(s * 13) });
  pip(c, px, py - 6 * Math.abs(Math.sin(s * 14)), 62, { mood: 'grin', q: 0.4, look: s < 0.7 ? [0.9, -0.2] : [-0.8, 0], walk: s * 14, gear: ['hat'], arms: ['down', 'up'], holds: ([[hx, hy]]) => suitcase(c, hx, hy, 1.0, 0.08 * Math.sin(s * 14)) });
  sign(c, 218, 1330, (t - STAY + 0.1) / 0.16, { k: 1.02 });
  slamWords(c, 'THE SCAR', t, Math.min(W('n-5', 2), STAY), { y: 330, size: 124, box: WHITE });
  slamWords(c, 'CAN STAY FOR GOOD', t, STAY, { y: 482, size: 104, box: RED_LINE, color: WHITE });
}

// 6. Ice, in a cloth. He puts his hat on.
const COLD = W('n-6', 1), ICER = stand({ x: 640, eyes: 720, k: 1.14 });
function ice(c, img, t) {
  const [x, y] = spotIn(ICER), touch = eo((t - COLD + 0.2) / 0.2), cold = smooth(t, COLD, COLD + 0.3), beat = 1 - ((t - V['n-6']) * 3.2 % 1), r = 82;
  blueSky(c);
  cole(c, img[t < COLD ? '02-stiff-cut' : '05-soft-smile-cut'], ICER);
  if (cold < 1) throb(c, x, y, r, beat);
  pinch(c, x - 128 - 330 * (1 - touch), y + 128 + 400 * (1 - touch), { gap: 196, k: 0.92, rot: REACH, between: (tip) => { c.save(); c.translate(0, tip - 88); icePack(c, 1.02); c.restore(); } });
  flakes(c, t, x - 60, y + 10, 120, cold); // behind him
  pip(c, x + 4 * Math.sin(t * 85) * cold, y, r * (1 + 0.06 * beat * (1 - cold)), { mood: cold > 0.5 ? 'cold' : 'angry', q: mix(0.9, 0.12, cold), arms: cold > 0.5 ? ['hug', 'hug'] : ['up', 'hips'], gear: t > COLD + 0.22 ? ['beanie'] : [], look: cold > 0.5 ? [-0.6, 0.6] : [0, 0] });
  slamWords(c, 'ICE HELPS', t, V['n-6'], { y: 316, size: 136, box: CYAN });
  slamWords(c, 'WHEN IT HURTS', t, W('n-6', 2), { y: 466, size: 108, box: WHITE });
  chip(c, t, [[COLD, 'ALWAYS IN A CLOTH']], { x: 690, y: 1432, size: 34 });
}

// 7. One night? He sleeps well, thanks. The red cross. Then the weeks: he gets old.
const NEEDS = V['n-7'], WEEKS = W('n-7', 3), MORNING = W('n-7', 2) - 0.12, CREAMER = stand({ x: 640, eyes: 735, k: 1.12 });
const TURNS = [1, 2, 3, 4, 5, 6].map((_, i) => WEEKS + i * 0.21), CREAMED = NEEDS + 0.22;
function cream(c, img, t) {
  const [x, y] = spotIn(CREAMER), long = t >= WEEKS, n = Math.max(1, TURNS.filter((z) => t >= z).length), flick = long && t < TURNS[5] ? 0.5 + 0.5 * Math.cos((t - WEEKS) * (Math.PI * 2 / 0.21)) : 1;
  skyAt(c, long ? flick : smooth(t, MORNING - 0.15, MORNING + 0.12), t);
  cole(c, img[long || t < MORNING ? '03-closed-cut' : '01-front-cut'], CREAMER);
  const on = clamp((t - CREAMED + 0.1) / 0.16), old = clamp((t - WEEKS - 0.1) / 1.15), awake = t >= MORNING;
  pip(c, x, y, 82, { mood: long ? 'bored' : awake ? 'grin' : 'sleep', q: 0.3, beard: long ? old : 0, arms: long ? ['hips', 'hips'] : awake ? ['up', [-1.25, -1.5]] : ['down', 'down'], look: long ? [-0.6, 0.8] : [0, 0], blink: long && blinks(t * 1.3), front: () => swirl(c, on) });
  if (t < CREAMED + 0.24) tube(c, x - 30 - 460 * smooth(t, CREAMED + 0.08, CREAMED + 0.26), y - 150 - 60 * smooth(t, CREAMED + 0.08, CREAMED + 0.26), 0.66, -1.02, clamp((t - CREAMED + 0.14) / 0.14));
  if (long) weeks(c, 214, 1348, n, clamp((t - TURNS[n - 1]) / 0.15), { k: 0.98 * eb((t - WEEKS + 0.05) / 0.2) });
  if (!long) return wrong(c, 'ONE NIGHT?', t, NEEDS, MORNING + 0.16, { y: 330, size: 144 });
  slamWords(c, 'IT NEEDS', t, WEEKS - 0.05, { y: 316, size: 110, box: WHITE });
  slamWords(c, 'WEEKS', t, WEEKS, { y: 470, size: 156, box: CYAN });
  chip(c, t, [[WEEKS + 0.2, 'SOURCE: AAD.ORG']], { x: 670, y: 1432, size: 34 });
}

// 8. Reps for him, a mitt for the fingers, and nothing for the pimple.
const REP1 = W('n-8', 3), MITT = W('n-8', 4), ROUNDS = [0, 1, 2, 3].map((i) => REP1 - 0.42 + i * 0.42), REPPER = stand({ x: 640, eyes: 720, k: 1.1 });
function reps(c, img, t) {
  const [x, y] = spotIn(REPPER), n = ROUNDS.filter((r) => t >= r).length, on = eb((t - MITT + 0.08) / 0.2), pic = n ? ['05-fish-cut', '06-puff-cut'][(n - 1) % 2] : '01-front-cut';
  const inn = 1 - eo((t - V['n-8']) / 0.25), sad = smooth(t, MITT + 0.1, MITT + 0.5);
  blueSky(c);
  cole(c, img[t - (ROUNDS[n - 1] ?? 9) < 0.3 ? pic : '01-front-cut'], REPPER);
  pip(c, x, y + 4 * sad, 66, { mood: t < MITT ? 'smug' : t < MITT + 0.3 ? 'shock' : 'bored', q: 0.3, look: [-0.8, 0.7], arms: t < MITT ? ['out', 'hips'] : ['down', 'down'], blink: blinks(t) });
  pinch(c, x - 96 - 60 * sad - 400 * inn, y + 100 + 60 * sad + 460 * inn, { gap: 150 + 26 * Math.sin(t * 24) * (t < MITT), k: 0.84, rot: REACH + 0.06 * Math.sin(t * 30) * (t > MITT + 0.1) * Math.exp(-(t - MITT) * 3), mitt: t < MITT - 0.08 ? 0 : Math.max(0.01, on) });
  board(c, t, 480, 1392, 'YOU', n, ROUNDS[n - 1] ?? -9, { k: 0.74, color: CYAN, p: (t - V['n-8'] + 0.05) / 0.2 });
  board(c, t, 736, 1392, 'PIMPLE', 0, -9, { k: 0.74, color: '#FF6B5E', p: (t - V['n-8'] - 0.03) / 0.2 });
  slamWords(c, 'YOUR FACE NEEDS', t, V['n-8'], { y: 316, size: 108, box: WHITE });
  if (t < MITT) slamWords(c, 'REPS', t, REP1, { y: 468, size: 150, box: CYAN });
  else slamWords(c, 'REPS, NOT FINGERS', t, MITT, { y: 468, size: 112, box: CYAN });
}

// 9. The App Store card (021's), with Cole: the first time the app is seen. The pimple asks the question, and hopes.
const ASK = W('n-9', 2);
function end(c, img, t) {
  endCard(c, t, img.icon, img['04-smile'], { cardAt: V['n-9'] + 0.08, wordsAt: V['n-9'] + 0.2 });
  const up = eb((t - ASK - 0.05) / 0.3);
  c.save();
  c.beginPath();
  c.rect(0, 0, 1080, 1243); // he looks out from behind the store card, on the left: the right side is under the Reels buttons
  c.clip();
  if (up > 0) pip(c, 104, mix(1400, 1166, up) - 8 * Math.abs(Math.sin((t - ASK) * 8)), 82, { mood: 'plead', look: [0.1, 0], arms: ['pray', 'pray'], blink: blinks(t) });
  c.restore();
  says(c, 'SAY YES', 150, 968, (t - W('n-9', 5)) / 0.25, { w: 262, h: 108, size: 72, to: [112, 1066] });
  slamWords(c, 'DID YOU POP ONE', t, ASK, { y: 236, size: 104 });
  slamWords(c, 'THIS WEEK?', t, W('n-9', 6), { y: 376, size: 108, box: WHITE });
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ['*Stop.*', '*Hands off*', 'that *pimple.*'],
  'n-2': ['You think', '*popping it*', 'makes it', '*go away.*'],
  'n-3': ['It can push it', '*deeper.*'],
  'n-4': ['*Bigger.*', '*Redder.*', '*Angrier.*'],
  'n-5': ['And *the scar*', 'can stay', '*for good.*'],
  'n-6': ['*Ice* helps', 'when it *hurts.*'],
  'n-7': ['Pimple cream', 'needs *weeks,*', 'not *one night.*'],
  'n-8': ['Your face', 'needs *reps,*', 'not *fingers.*'],
  'n-9': ["That's *FaceRep.*", 'Did you *pop one*', '*this week?*'],
}, WORDS, V, 0.7), SHOTS.map(([at]) => at));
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
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i];
  const face = shot === deeper ? {} : shot === hook ? facesIn(hookCam(t), HOOKED, CALM) : shot === grow ? facesIn(growCam(t), GROWER, GRIN)
    : shot === end ? faceBoxes({ fx: 0, fy: 0, sx: 205, sy: 230, k: 670 / 864 }, GRIN) // endCard's picture
    : faceBoxes({ think: THINKER, stays: STAYER, ice: ICER, cream: CREAMER, reps: REPPER }[shot.name], CALM);
  return { shot: shot.name, start, end: shotEnd(i), face };
}

const LAST = END('n-9') + 0.6;
export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['04-smile', '01-front-cut', '02-stiff-cut', '03-closed-cut', '04-strain-cut', '05-fish-cut', '05-soft-smile-cut', '06-puff-cut'],
  stills: [0, OFF - 0.1, OFF + 0.7, W('n-2', 3), W('n-2', 6), XED + 0.25, JUMPS[0], JUMPS[1] + 0.1, LANDED + 0.4, REPS[0] - 0.05, REPS[0] + 0.4, REPS[1] + 0.4, REPS[2] + 0.6, GONE + 0.45, STAY + 0.6, COLD - 0.15, COLD + 0.8,
    CREAMED, MORNING + 0.3, WEEKS + 0.5, W('n-7', 6) + 0.3, REP1 + 0.1, MITT + 0.55, V['n-9'] + 0.7, W('n-9', 7) + 0.4].map(round2),
  cues: { // for page/sound.js: the beat, the hits, the whooshes. It stops when the scar moves in.
    hits: [0, V['n-1'] + 0.04, OFF, XED, LANDED, ...REPS, COLD, MORNING + 0.16, WEEKS, REP1, MITT, V['n-9'], ASK],
    cuts: SHOTS.filter(([, s]) => FLASHED.includes(s) && s !== stays).map(([at]) => at),
    dings: [REP1],
    ticks: [],
    scratches: [GONE - 0.02],
    quiet: [[GONE - 0.02, V['n-6'] - 0.03]],
    end: LAST,
  },
  comic: { // for page/comic/mix.js: [effect, when, options]
    list: [
      ['squeak', 0.02], ['slide', OFF - 0.02, { len: 0.32 }], ['boing', W('n-1', 4)],
      ['pop', V['n-2'] + 0.18], ['steps', V['n-2'] + 0.5, { len: XED - V['n-2'] - 0.55 }], ['buzzer', XED],
      ...JUMPS.map((x, i) => ['slide', x, { len: 0.16 + 0.03 * i }]), ['lift', LANDED + 0.08], ['clang', LANDED],
      ...REPS.flatMap((x, i) => [['stretch', x - 0.24, { len: 0.24 }], ['flex', x + 0.02, { up: i }]]), ['flame', REPS[1] + 0.06], ['boing', REPS[2] + 0.08], ['clang', REPS[2] + 0.02],
      ['steps', GONE + 0.2, { len: 0.85 }], ['pop', GONE + 0.14], ['hammer', STAY + 0.02], ['bell', W('n-5', 6)],
      ['ring', COLD, { up: 3 }], ['chatter', COLD + 0.2, { len: V['n-7'] - COLD - 0.3 }],
      ['squeak', CREAMED - 0.08], ['ring', MORNING, { up: 0 }], ['buzzer', MORNING + 0.16], ...TURNS.map((x, i) => ['marker', x, { up: i }]),
      ...ROUNDS.map((x, i) => ['flex', x, { up: i }]), ['pop', MITT], ['boing', MITT + 0.06],
      ['slide', ASK + 0.05, { len: 0.28, up: true }], ['pop', W('n-9', 5)],
    ],
  },
  makeSound: comicSound,
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
