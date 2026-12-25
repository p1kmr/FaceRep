// "You're shaving wrong" (script.md): his blade is so old that it has a white beard, a walking stick and stories from last summer. It is sure
// that it is still sharp. It skids over a dry hill (HIS JAW, a cartoon), runs against the grain, tells of July, is counted out after seven
// shaves, retires, and is found in the shower. FaceRep only in the last lines.
// Cole, the 2D cartoon guy: his own pictures, nothing new made. The foam on him is drawn in code (/page/shave/foam.js); no razor ever touches
// or crosses his face. Everything else is drawn in code: /page/cole/ (shared) and /page/shave/ (this reel's).
// Render: node reels/render.mjs reels/054-shaving-wrong
// Voice: voice.json (Gemini Puck), not recorded yet. WORDS are a guess at his speed, a little slower so the captions can be read; after
// reels/voice.mjs, reels/words.mjs --write puts the real times here and everything moves with them.

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, chip, clamp, endAtCuts, fontsReady } from '/page/explain.js';
import { INK, WHITE, eb, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { slamWords } from '/page/kit/titles.js';
import { dial, reps } from '/page/kit/dial.js';
import { faceBoxes } from '/page/kit/spots.js';
import { endCard } from '/page/kit/endcard.js';
import { looped } from '/page/kit/loop.js';
import { CALM, GRIN, camera, cole, facesIn, lens, stand } from '/page/cole/cut.js';
import { at, ink, paint, pen } from '/page/cole/ink.js';
import { right, wrong } from '/page/cole/marks.js';
import { comicSound } from '/page/comic/mix.js';
import { blob, foamBeard } from '/page/shave/foam.js';
import { razor } from '/page/shave/gramps.js';
import { COUNTER, HAIRS, beach, board, counter, curtain, duck, dumbbell, fire, flood, ground, hair, hill, memory, note, roadSign, says, showerHead, sparks, stall, steam, suitcase, tiles, toast, tub, water } from '/page/shave/room.js';

await fontsReady();

// ---- Timing -----------------------------------------------------------------------------------------------------------
const WORDS = {
  'n-1': [["You're",0.05,0.41],["shaving",0.41,0.85],["wrong.",0.85,1.12],["That",1.6,1.83],["can",1.83,2.04],["be",2.04,2.2],["why",2.2,2.39],["it",2.39,2.56],["burns.",2.56,2.83]],
  'n-2': [["Dry",0.05,0.24],["face?",0.24,0.57],["No.",1.06,1.23],["Wet",1.71,1.91],["it",1.91,2.08],["first,",2.08,2.35],["then",2.52,2.75],["use",2.75,3.05],["gel.",3.05,3.25]],
  'n-3': [["Against",0.05,0.48],["the",0.48,0.68],["grain?",0.68,0.94],["No.",1.43,1.6],["Go",2.08,2.24],["the",2.24,2.45],["way",2.45,2.64],["the",2.64,2.84],["hair",2.84,3.08],["grows.",3.08,3.35]],
  'n-4': [["Same",0.05,0.38],["blade",0.38,0.75],["since",0.75,1.12],["summer?",1.12,1.52],["Change",2.0,2.39],["it",2.39,2.56],["after",2.56,2.93],["five",2.93,3.27],["to",3.27,3.43],["seven",3.43,3.79],["shaves.",3.79,4.2]],
  'n-5': [["And",0.05,0.24],["get",0.24,0.45],["your",0.45,0.68],["razor",0.68,1.05],["out",1.05,1.24],["of",1.24,1.41],["the",1.41,1.61],["shower.",1.61,2.01]],
  'n-6': [["Smooth",0.05,0.34],["face?",0.34,0.68],["Now",1.16,1.36],["train",1.36,1.63],["it.",1.63,1.79],["That's",2.28,2.54],["FaceRep.",2.54,3.08],["How",3.56,3.76],["old",3.76,3.97],["is",3.97,4.13],["your",4.13,4.36],["blade?",4.36,4.73]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-2': 0.4, 'n-3': 0.1, 'n-4': 0.45, 'n-5': 0.7 }, hold: 1.4 });
const LOOP = 0.3;

// ---- Shots ------------------------------------------------------------------------------------------------------------
const THAT = W('n-1', 3), WHY = W('n-1', 6), BURNS = W('n-1', 8);
const NO1 = W('n-2', 2), WET = W('n-2', 3), THEN = W('n-2', 6), GEL = W('n-2', 8);
const NO2 = W('n-3', 3), GO = W('n-3', 4), GROWS = W('n-3', 9);
const CHANGE = W('n-4', 4), FIVE = W('n-4', 7), TO = W('n-4', 8), SEVEN = W('n-4', 9), SHAVES = W('n-4', 10);
const RAZOR = W('n-5', 3), OUT = W('n-5', 4), SHOWER = W('n-5', 7);
const TRAIN = W('n-6', 2), CARD = W('n-6', 5), ASK = W('n-6', 7);
const SHOTS = [[0, hook], [THAT - 0.04, burning], [V['n-2'], dry], [WET - 0.04, wet], [V['n-3'], against], [GO - 0.04, along], [V['n-4'], summer], [CHANGE - 0.04, change], [V['n-5'], showering], [V['n-6'], smoothly], [TRAIN - 0.04, train], [CARD - 0.04, end]];
const FLASHED = SHOTS.slice(1).map(([, s]) => s);
const shotAt = (t) => SHOTS.findLastIndex(([x]) => t >= x);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;
const jolt = (t, x, px, d = 0.35) => (t < x || t > x + d ? 0 : Math.sin((t - x) * 95) * px * (1 - (t - x) / d));

// At the counter his chin is at 1114; behind the hill he is a giant whose chin is at 984, so nothing on the hill touches his face.
const CLOSE = stand({ eyes: 684 }), GIANT = stand({ eyes: 636, k: 0.85 });

// 1. The cover and hook: Cole with a beard of foam, his old blade with a beard of its own. It is offended.
const WRONG = W('n-1', 2);
const GRAMPS = [214, COUNTER];
const hookCam = (t) => ({ ...lens(1 + 0.03 * eo(t / THAT), 540, 1100), sx: 540 + jolt(t, WRONG, 10, 0.4) });
function hook(c, img, t) {
  const cough = t > WRONG + 0.12 ? Math.exp(-(t - WRONG - 0.12) * 5) * Math.sin((t - WRONG - 0.12) * 38) : 0;
  camera(c, hookCam(t), () => {
    tiles(c);
    cole(c, img['01-front-cut'], CLOSE);
    foamBeard(c, CLOSE);
    counter(c);
    for (const [x, r, s] of [[828, 42, 1], [892, 30, 2], [866, 24, 3]]) blob(c, x, COUNTER - r * 0.55 - (s === 3 ? 38 : 0), r, s);
    razor(c, t, ...GRAMPS, { k: 1.2, rot: -0.03 + 0.05 * cough, squash: 0.05 * cough, eyes: t > WRONG ? 'shock' : 'sleepy', look: [0.8, -0.4], mouth: t > WRONG + 0.1 ? 'oh' : 'smile', right: 0.3, left: t > WRONG ? 0.75 : 0.2 });
    says(c, ['STILL', 'SHARP.'], 136, 868, 1, { w: 218, size: 62, to: [186, 1024] });
  });
  slamWords(c, "YOU'RE SHAVING", t, -1, { y: 344, size: 113, box: YELLOW });
  slamWords(c, 'WRONG', t, t < WRONG ? -1 : WRONG, { y: 480, size: 126, box: RED_LINE, color: WHITE });
}

// 2. That can be why it burns: he smiles it away while steam shoots out past his ears, and the blade toasts a marshmallow on him.
const burnCam = (t) => ({ ...CLOSE, sx: 540 + (t > BURNS ? 3 * Math.sin(t * 60) : 0) + jolt(t, BURNS, 8) });
function burning(c, img, t) {
  const on = clamp((t - THAT) / 0.25), hot = t > BURNS ? 1.2 : 1, grow = eb((t - THAT + 0.04) / 0.3);
  tiles(c);
  steam(c, t, 226, 742, -1, on * 0.9 * hot); steam(c, t, 854, 742, 1, on * 0.9 * hot);
  cole(c, img['02-stiff-cut'], burnCam(t));
  counter(c);
  fire(c, t, 806, 1412, { k: 1.36 * grow * hot, seed: 2 });
  razor(c, t, 330, COUNTER, { k: 1.06, rot: 0.03 * Math.sin(t * 4), cane: false, web: true, eyes: 'happy', mouth: 'smile', left: 0.2, right: 0.42, item: () => toast(c, 262, -34, smooth(t, THAT + 0.2, BURNS + 0.3)) });
  slamWords(c, 'THAT CAN BE WHY', t, THAT, { y: 316, size: 104, box: WHITE });
  slamWords(c, 'IT BURNS', t, W('n-1', 7), { y: 456, size: 134, box: RED_LINE, color: WHITE });
}

// The hill: his jaw as a cartoon, with nine hairs on it.
const people = (c, t, fn) => HAIRS.forEach((h, i) => { const o = fn(h, i); if (o) hair(c, t, o.x ?? h.x, o.y ?? h.y, { h: h.h, seed: h.seed, ...o }); });
const sway = (t, i) => 0.05 * Math.sin(t * 6 + i * 1.7);
function land(c, t, img, him, opts) {
  tiles(c);
  cole(c, img[him], GIANT);
  opts?.behind?.();
  hill(c, t, opts);
}
const tag = (c, t, from) => chip(c, t, [[from, 'HIS JAW, UP CLOSE']], { x: 540, y: 1408, size: 32 });

// 3. Dry face? The blade comes skidding in over dry ground. The hairs lean away. No.
const STOP = NO1 + 0.02;
const dryCam = (t) => ({ ...lens(1, 540, 1200), sx: 540 + jolt(t, STOP, 12, 0.35) });
function dry(c, img, t) {
  const p = clamp((t - V['n-2'] - 0.02) / (STOP - V['n-2'] - 0.02)), x = mix(50, 236, 1 - (1 - p) ** 1.7), going = p < 1;
  camera(c, dryCam(t), () => {
    land(c, t, img, '01-front-cut');
    people(c, t, (h, i) => (i < 3 ? null : { lean: mix(0.35, 0.95, p) * (1 - i * 0.05) + 0.06 * Math.sin(t * 52 + i * 2), eyes: 'shock', look: [-1, 0], mouth: 'oh' }));
    razor(c, t, x, ground(x) + 10, { k: 0.84, rot: going ? -0.34 : -0.34 * Math.exp(-(t - STOP) * 9), eyes: going ? 'happy' : 'open', look: [0.9, 0], mouth: 'smile', left: going ? 0.9 : 0.3, right: 0.55, caneRot: going ? -0.9 : 0 });
    if (going) sparks(c, t, x + 30, ground(x + 30) + 2, -1, 1, 12);
    says(c, ["THIS WON'T", 'HURT.'], 190, 868, eb((t - V['n-2'] - 0.4) / 0.2), { w: 316, size: 58, to: [230, 985] });
  });
  tag(c, t, V['n-2'] + 0.1);
  wrong(c, 'DRY FACE', t, V['n-2'], NO1 + 0.04, { y: 322, size: 144 });
}

// 4. Wet it first: a shower for the hill. Then gel: everyone gets a hat, Cole gets a beard, and the blade approves.
const GELLED = GEL + 0.06;
const plainCam = () => lens(1, 540, 1200);
function wet(c, img, t) {
  const on = clamp((t - WET) / 0.12) * (1 - smooth(t, THEN + 0.1, THEN + 0.35)), away = smooth(t, THEN + 0.15, GEL), foam = (i) => clamp((t - GELLED - i * 0.035) / 0.25);
  camera(c, plainCam(), () => {
    land(c, t, img, t < GELLED ? '01-front-cut' : '05-soft-smile-cut');
    if (t > GELLED) foamBeard(c, GIANT, { k: mix(0.15, 1, eo((t - GELLED) / 0.22)), mouth: 'calm' });
    water(c, t, 830 + 300 * away, 1040, [470, 560, 640, 720, 790, 860, 930, 1000].map((x) => [x, ground(x) - 60]), on);
    const come = smooth(t, WET + 0.05, WET + 0.55), deep = 84 * (1 - smooth(t, GEL - 0.1, GELLED + 0.1));
    flood(c, t + 0.4, come, deep, 1);
    people(c, t, (h, i) => (i < 2 ? null : { lean: 0.55 + sway(t, i), eyes: 'happy', mouth: t > GELLED ? 'smile' : i % 2 ? 'oh' : 'smile', foam: foam(i) }));
    flood(c, t, come, deep * 0.42, 0.85);
    if (t > GELLED) for (let i = 0; i < 13; i++) { const x = 226 + i * 72; blob(c, x, ground(x) + 14 + (i % 2) * 14, (34 + (i % 3) * 7) * eb((t - GELLED - i * 0.018) / 0.25), i); }
    showerHead(c, 838 + 330 * away, 1010, { k: 0.92, rot: 0.62 });
    const old = t > GELLED + 0.12;
    razor(c, t, 122, ground(122) + 12, { k: 0.84, cap: t < THEN + 0.15, eyes: old ? 'open' : 'shut', look: [0.9, -0.9], mouth: old ? 'smile' : 'flat', right: 0.35, left: old ? 0.6 : 0.2 });
    says(c, ['NICE', 'BEARD.'], 158, 868, eb((t - GELLED - 0.16) / 0.2), { w: 226, size: 62, to: [140, 982] });
  });
  right(c, t, ['WET IT FIRST', WET], ['THEN GEL', THEN], { y: 316, sizes: [122, 130] });
}

// 5. Against the grain? All the hairs point at him like spears. A sign, and he bounces off.
const BONK = NO2 - 0.02;
const grainCam = (t) => ({ ...lens(1, 540, 1200), sx: 540 + jolt(t, BONK, 13, 0.4) });
function against(c, img, t) {
  const p = clamp((t - V['n-3'] + 0.05) / (BONK - V['n-3'] + 0.05)), hit = t >= BONK, s = t - BONK, x = hit ? mix(738, 880, eo(s / 0.4)) : mix(1230, 738, p * p * 0.4 + p * 0.6);
  camera(c, grainCam(t), () => {
    land(c, t, img, '01-front-cut', { arrows: 1 });
    roadSign(c, 206, ground(206) + 12, eb((t - V['n-3'] - 0.2) / 0.25) * (1 + 0.1 * (hit ? Math.exp(-s * 8) : 0)));
    people(c, t, (h, i) => (i < 3 || h.x > 690 ? null : { lean: 1.05 + 0.1 * p + (hit ? 0.25 * Math.exp(-s * 7) * Math.sin(s * 40) : 0), eyes: 'angry', look: [1, 0], mouth: 'flat' }));
    razor(c, t, x, ground(x) + 10 - (hit ? 70 * Math.sin(Math.PI * clamp(s / 0.4)) : 0), { k: 0.84, flip: true, rot: hit ? 0.3 * Math.exp(-s * 3) : -0.1, legs: hit ? 0 : t * 5, eyes: hit ? 'shock' : 'happy', look: [0.6, 0.4], mouth: hit ? 'oh' : 'smile', left: hit ? 1 : 0.4, right: hit ? 0.9 : 0.75, caneRot: hit ? -0.5 : 0.7 });
    if (hit && s < 0.32) at(c, 652, ground(652) - 118, { k: 0.45 + 0.6 * eo(s / 0.3), rot: 0.2 }, () => { c.globalAlpha = 1 - (s / 0.32) ** 2; ink(c, 'M0,-90 L22,-34 L82,-44 L44,2 L84,48 L24,40 L0,94 L-22,40 L-82,46 L-42,2 L-80,-44 L-20,-34 Z', { fill: '#FFD233', line: 8 }); });
  });
  wrong(c, 'AGAINST THE GRAIN', t, V['n-3'], NO2 + 0.04, { y: 322, size: 112 });
}

// 6. Go the way the hair grows: he surfs along the arrows, and every hair he meets joins the conga line behind him.
const alongX = (t) => mix(-140, 900, smooth(t, GO - 0.02, V['n-4'] - 0.08));
function along(c, img, t) {
  const x = alongX(t), row = HAIRS.filter((h, i) => i > 0 && h.x < x - 20), wave = Math.sin(t * 11);
  camera(c, plainCam(), () => {
    land(c, t, img, '05-soft-smile-cut', { arrows: 1, lit: (x - 130) / 164 });
    foamBeard(c, GIANT);
    people(c, t, (h, i) => {
      if (i === 0) return null;
      if (h.x >= x - 20) return { lean: 0.62 + sway(t, i), eyes: 'open', look: [-1, -0.2], mouth: 'smile' };
      const place = row.length - row.indexOf(h), px = Math.max(h.x - 0, x - 62 - place * 82);
      return { x: px, y: ground(px) + 4 - 26 * Math.abs(Math.sin(t * 11 + place)), lean: 0.4 + 0.3 * Math.sin(t * 11 + place), eyes: 'happy', mouth: 'oh', foam: 1 };
    });
    for (let i = 0; i < 5; i++) blob(c, x - 78 + i * 42, ground(x) + 18 - (i % 2) * 12, 34 + 6 * Math.sin(t * 12 + i), i);
    razor(c, t, x, ground(x) + 12 + 5 * wave, { k: 0.7, rot: 0.1 + 0.05 * wave, eyes: 'happy', mouth: 'grin', left: 1, right: 0.95, caneRot: 1.2 + 0.3 * wave, sway: -26 });
    for (let i = 0; i < 4; i++) blob(c, x - 50 + i * 40, ground(x) + 34, 26 + 5 * Math.sin(t * 13 + i * 2), i + 5);
  });
  right(c, t, ['GO THE WAY', GO], ['THE HAIR GROWS', W('n-3', 7)], { y: 316, sizes: [122, 112] });
}

// 7. Same blade since summer? A close-up, and a story that begins with "Back in July ...".
const summerCam = (t) => lens(1 + 0.05 * eo((t - V['n-4']) / 1.4), 330, 1150);
function summer(c, img, t) {
  const p = clamp((t - V['n-4'] - 0.12) / 0.5), talk = Math.sin(t * 24) > 0;
  camera(c, summerCam(t), () => {
    tiles(c, { dark: 0.34 });
    counter(c);
    razor(c, t, 330, 1478, { k: 2.1, rot: 0.02 * Math.sin(t * 3), web: false, eyes: 'sleepy', look: [0.9, -0.5], mouth: talk ? 'oh' : 'smile', left: 0.25, right: 0.32 });
    memory(c, 782, 800, p, [[640, 1012, 15], [676, 960, 23]], () => {
      beach(c, t);
      at(c, -46, 122, { rot: -0.1 + 0.05 * Math.sin(t * 5) }, () => {
        at(c, 118, -92, { rot: 0.16 }, () => ink(c, 'M0,-110 C40,-60 40,60 0,110 C-40,60 -40,-60 0,-110 Z', { fill: '#FF7A5F', line: 6, inside: () => paint(c, 'M-8,-120 H8 V120 H-8 Z', '#FFFFFF') }));
        razor(c, t, 0, 0, { k: 0.56, age: 0, eyes: 'shades', mouth: 'grin', left: 1, right: 0.7 });
      });
    });
  });
  chip(c, t, [[V['n-4'] + 0.55, 'BACK IN JULY...']], { x: 800, y: 1064, size: 34 });
  slamWords(c, 'SAME BLADE', t, V['n-4'], { y: 316, size: 126, box: WHITE });
  slamWords(c, 'SINCE SUMMER?', t, W('n-4', 2), { y: 460, size: 122, box: RED_LINE, color: WHITE });
}

// 8. Change it after five to seven shaves: one blade gets old while the board counts, then a new one jumps in and the old one is off.
const COUNTS = [CHANGE, mix(CHANGE, FIVE, 0.25), mix(CHANGE, FIVE, 0.5), mix(CHANGE, FIVE, 0.75), FIVE, TO + 0.02, SEVEN];
const AGES = [0, 0.13, 0.27, 0.45, 0.65, 0.82, 1], NEW = SHAVES - 0.02, LANDED = NEW + 0.26, LEAVE = SHAVES + 0.14;
function change(c, img, t) {
  const n = Math.max(1, COUNTS.filter((x) => t >= x).length), grow = eb((t - COUNTS[n - 1]) / 0.16), age = mix(AGES[Math.max(0, n - 2)], AGES[n - 1], grow), off = clamp((t - LEAVE) / 0.85);
  const jump = clamp((t - NEW) / (LANDED - NEW)), nx = mix(1200, 560, jump), ny = COUNTER - 90 * Math.sin(Math.PI * jump);
  tiles(c);
  cole(c, img[t < LANDED ? '01-front-cut' : '05-soft-smile-cut'], CLOSE);
  counter(c);
  board(c, t, 800, 1282, n, COUNTS[n - 1], { k: 0.94, p: clamp((t - CHANGE + 0.04) / 0.2), hot: n >= 5 });
  const ox = mix(262, -210, off * off * 0.5 + off * 0.5);
  razor(c, t, ox, COUNTER, { k: 1.06, age: Math.min(age, 1), flip: off > 0, squash: off > 0 ? 0 : 0.09 * (1 - clamp(grow)), eyes: off > 0 ? 'happy' : n < 3 ? 'open' : n < 6 ? 'sleepy' : 'shock', look: [0.8, 0], mouth: n < 3 ? 'grin' : n >= 6 && off <= 0 ? 'oh' : 'smile', legs: off > 0 ? t * 3.4 : 0, gleam: n === 1 ? (t - CHANGE) / 0.4 : 0, left: 0.2, right: 0.3 });
  if (off > 0) at(c, ox + 92, COUNTER - 116, { rot: 0.1 * Math.sin(t * 21) }, () => suitcase(c));
  if (t > NEW) {
    razor(c, t, nx, ny, { k: 0.86, age: 0, rot: jump < 1 ? -0.35 * (1 - jump) : 0, squash: jump < 1 ? 0 : 0.2 * Math.exp(-(t - LANDED) * 10), eyes: 'shades', mouth: 'grin', left: jump < 1 ? 1 : 0.3, right: 0.95, gleam: (t - LANDED - 0.05) / 0.45 });
  }
  says(c, ['FINALLY.'], 146, 968, eb((t - LEAVE - 0.05) / 0.18) * (t < V['n-5'] ? 1 : 0), { w: 244, size: 58, to: [Math.max(50, Math.min(ox, 230)), 1072] });
  slamWords(c, 'CHANGE IT AFTER', t, CHANGE, { y: 316, size: 108, box: WHITE });
  slamWords(c, '5 TO 7 SHAVES', t, FIVE, { y: 456, size: 124, box: CYAN });
  chip(c, t, [[FIVE, 'SOURCE: AAD.ORG']], { x: 540, y: 200, size: 28 });
}

// 9. And get your razor out of the shower: guess who is in there. Cole closes his eyes.
const OPEN = RAZOR + 0.04, SEEN = OPEN + 0.16, HOP = SHOWER + 0.12, TALL = stand({ x: 762, eyes: 770, k: 0.8 });
const showerCam = (t) => ({ ...lens(1, 540, 1100), sx: 540 + jolt(t, SEEN, 9, 0.35) });
function showering(c, img, t) {
  const open = eb((t - OPEN) / 0.22), seen = t >= SEEN, s = t - SEEN, shake = seen ? Math.sin(t * 60) * 0.03 * Math.exp(-s * 1.6) : 0;
  const hop = clamp((t - HOP) / 0.34), out = t >= HOP;
  camera(c, showerCam(t), () => {
    tiles(c);
    cole(c, img[seen ? '03-closed-cut' : '01-front-cut'], TALL);
    counter(c, [560]);
    stall(c);
    c.save(); c.beginPath(); c.rect(34, 640, 412, 800); c.clip();
    at(c, 92, 726, { rot: -0.45 }, () => { pen(c, 'M-90,-20 H-10', 24); pen(c, 'M-90,-20 H-10', 12, '#C9D4DD'); ink(c, 'M-16,-40 H14 L56,14 V28 H-56 V14 Z', { fill: '#C9D4DD', line: 7 }); });
    water(c, t, 104, 760, [[150, 1000], [210, 960], [270, 990], [330, 1070], [386, 1190], [240, 1370], [340, 1380]], 0.75);
    if (!out) razor(c, t, 236, 1428, { k: 1.08, cap: true, cane: false, web: false, rot: shake, squash: seen ? -0.1 * Math.exp(-s * 7) : 0, eyes: seen ? 'shock' : 'shut', look: [1, 0], mouth: seen ? 'shout' : 'oh', left: seen ? 0.45 : 0.95, right: seen ? 0.45 : 0.6 + 0.35 * Math.sin(t * 18) });
    for (const [x, y, r, i] of [[150, 1392, 34, 1], [214, 1404, 30, 2], [290, 1396, 38, 3], [356, 1406, 28, 4]]) blob(c, x, y, r, i);
    c.restore();
    duck(c, 384, 1372 + 4 * Math.sin(t * 5), 0.82, 0.05 * Math.sin(t * 5));
    curtain(c, t, clamp(open, 0, 1.03));
    tub(c);
    if (!seen) for (const [x, y, d, two] of [[330, 830, 0, 1], [150, 900, 0.35, 0], [420, 1010, 0.7, 0]]) { const u = (t * 1.3 + d) % 1; c.save(); c.globalAlpha = Math.sin(Math.PI * u); note(c, x + 12 * Math.sin(u * 7), y - 80 * u, 1.25, 0.2 * Math.sin(t * 6), two); c.restore(); }
    says(c, ['DO YOU', 'MIND?!'], 300, 800, out ? 0 : eb((s - 0.06) / 0.18), { w: 270, size: 70, to: [250, 962] });
    if (out) { // out he hops, in a towel, on to the dry counter; the last drops fly off
      const x = mix(236, 556, hop), y = mix(1428, COUNTER, hop) - 110 * Math.sin(Math.PI * hop), k = mix(1.08, 0.74, eo(hop)), dry = t - HOP - 0.34, shiver = dry > 0 ? Math.sin(t * 70) * 0.05 * Math.exp(-dry * 4) : 0;
      razor(c, t, x, y, { k, cap: true, cane: false, web: false, rot: hop < 1 ? 0.25 * Math.sin(Math.PI * hop) : shiver, squash: dry > 0 ? 0.16 * Math.exp(-dry * 9) : 0, eyes: 'sleepy', look: [0.7, -0.5], mouth: 'flat', left: 0.1, right: 0.1, towel: true });
      if (dry > 0 && dry < 0.4) for (const [dx, h] of [[-120, 150], [-86, 210], [104, 200], [140, 140]]) { const u = dry / 0.4; at(c, x + dx * (0.6 + 0.7 * u), y - 90 - h * 3 * u * (1 - u), { k: 0.9 * (1 - 0.5 * u), rot: dx / 200 }, () => ink(c, 'M0,-22 C12,-4 14,14 0,16 C-14,14 -12,-4 0,-22 Z', { fill: '#9ADDF5', line: 5 })); }
    }
  });
  slamWords(c, 'GET YOUR RAZOR', t, V['n-5'], { y: 316, size: 110, box: WHITE });
  slamWords(c, 'OUT OF THE SHOWER', t, OUT, { y: 452, size: 102, box: CYAN });
  chip(c, t, [[HOP + 0.36, 'KEEP IT DRY']], { x: 806, y: 1340, size: 32 });
}

// 10. Smooth face? The new blade takes a bow. Now train it: the fish face, three times, and the blade trains with him.
function smoothly(c, img, t) {
  tiles(c);
  cole(c, img['05-soft-smile-cut'], CLOSE);
  counter(c);
  const g = (t - W('n-6', 1)) / 0.55;
  if (g > 0 && g < 1) for (const [x, y, k, d] of [[832, 1050, 1.3, 0], [884, 950, 0.7, 0.12], [262, 1010, 0.9, 0.06]]) { const u = clamp((g - d) / 0.85); at(c, x, y, { k: k * Math.sin(Math.PI * u), rot: u * 0.7 }, () => ink(c, 'M0,-62 C6,-14 14,-6 62,0 C14,6 6,14 0,62 C-6,14 -14,6 -62,0 C-14,-6 -6,-14 0,-62 Z', { fill: '#FFFFFF', line: 6, color: '#3E88B5' })); }
  razor(c, t, 222, COUNTER, { k: 1.06, age: 0, rot: 0.32 * Math.sin(Math.PI * clamp((t - V['n-6'] - 0.1) / 0.7)), eyes: 'shades', mouth: 'grin', left: 0.1, right: 0.1, gleam: (t - V['n-6']) / 0.4 });
  slamWords(c, 'SMOOTH FACE?', t, V['n-6'], { y: 350, size: 130, box: WHITE });
}
const R0 = TRAIN + 0.05, R1 = CARD - 0.06;
function train(c, img, t) {
  const r = reps(t, R0, R1, 3), up = r.k > 0.42;
  tiles(c);
  cole(c, img[up ? '05-fish-cut' : '01-front-cut'], CLOSE);
  counter(c);
  const lift = smooth(r.k, 0.2, 0.7);
  razor(c, t, 222, COUNTER, { k: 1.06, age: 0, eyes: 'shades', mouth: up ? 'grin' : 'flat', left: 0.2, right: mix(0.2, 0.95, lift), item: () => dumbbell(c, 1) });
  dial(c, t, { x: 822, y: 1290, r: 104, big: `${r.n}/3`, small: 'REPS', fill: r.n / 3, changedAt: r.changedAt, at: TRAIN - 1 });
  slamWords(c, 'NOW TRAIN IT', t, TRAIN, { y: 350, size: 138, box: CYAN });
}

// 11. The App Store card (021's), with Cole. How old is your blade? His comes up from behind the words.
const PIC = { fx: 0, fy: 0, sx: 205, sy: 230, k: 670 / 864 }, BACK = W('n-6', 9);
function end(c, img, t) {
  const asks = t >= ASK - 0.03;
  endCard(c, t, img.icon, img['04-smile'], { cardAt: CARD + 0.05, wordsAt: CARD + 0.16 });
  const up = eb((t - BACK) / 0.28), nap = t > END('n-6') + 0.55;
  if (t > BACK) {
    c.save(); c.beginPath(); c.rect(0, 0, 1080, 1070); c.clip();
    razor(c, t, 164, 1078 + 330 * (1 - up), { k: 0.78, flip: true, rot: 0.02 * Math.sin(t * 5), eyes: nap ? 'shut' : 'open', look: [-0.9, -0.2], mouth: 'smile', left: 0.75, right: 0.3 });
    c.restore();
    says(c, ['87 SHAVES', 'YOUNG.'], 146, 690, eb((t - BACK - 0.3) / 0.2), { w: 244, size: 52, to: [150, 800] });
  }
  if (!asks) slamWords(c, "THAT'S FACEREP", t, CARD, { y: 290, size: 112, box: CYAN });
  else { slamWords(c, 'HOW OLD IS', t, ASK, { y: 226, size: 104 }); slamWords(c, 'YOUR BLADE?', t, W('n-6', 10), { y: 358, size: 118, box: WHITE }); }
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ["You're *shaving*", '*wrong.*', 'That can be', 'why *it burns.*'],
  'n-2': ['Dry face?', '*No.*', '*Wet it* first,', 'then *use gel.*'],
  'n-3': ['Against', '*the grain?*', '*No.*', 'Go *the way*', '*the hair grows.*'],
  'n-4': ['Same blade', '*since summer?*', '*Change it* after', '*five to seven*', '*shaves.*'],
  'n-5': ['And get', 'your *razor*', 'out of', '*the shower.*'],
  'n-6': ['*Smooth* face?', 'Now *train it.*', "That's *FaceRep.*", 'How old is', '*your blade?*'],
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
const SEEN_IN = new Map([[hook, [hookCam, CLOSE]], [dry, [dryCam, GIANT]], [wet, [plainCam, GIANT]], [against, [grainCam, GIANT]], [along, [plainCam, GIANT]], [showering, [showerCam, TALL]]]);
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i], scene = SEEN_IN.get(shot);
  const face = scene ? facesIn(scene[0](t), scene[1], CALM) : shot === summer ? {} : shot === end ? faceBoxes(PIC, GRIN) : shot === burning ? faceBoxes(burnCam(t), GRIN) : faceBoxes(CLOSE, CALM);
  return { shot: shot.name, start, end: shotEnd(i), face };
}

const REPS = [0, 1, 2].map((n) => R0 + ((n + 0.3) / 3) * (R1 - R0)); // when each fish face is made
export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['01-front-cut', '02-stiff-cut', '03-closed-cut', '04-smile', '05-soft-smile-cut', '05-fish-cut'],
  stills: [0, WRONG + 0.3, THAT + 0.3, BURNS + 0.25, V['n-2'] + 0.6, NO1 + 0.25, WET + 0.4, GELLED + 0.1, GELLED + 0.6, V['n-3'] + 0.5, NO2 + 0.12, NO2 + 0.35, GO + 0.45, GROWS, V['n-4'] + 0.4, V['n-4'] + 1.2, CHANGE + 0.1, FIVE - 0.05, SEVEN + 0.15, NEW + 0.15, LEAVE + 0.4, V['n-5'] + 0.4, SEEN + 0.1, HOP + 0.2, HOP + 0.8, W('n-6', 1) + 0.3, TRAIN + 0.3, CARD + 0.6, BACK + 0.8].map(round2),
  cues: { // for page/sound.js: the beat, the hits, the whooshes. It stops when he bounces off, for his story, and for the shower.
    hits: [0, WRONG, THAT, BURNS, NO1 + 0.04, WET, GELLED, NO2 + 0.04, GO, CHANGE, SEVEN, LANDED, SEEN, TRAIN, CARD, ASK],
    cuts: SHOTS.slice(1).map(([x]) => x),
    dings: [LANDED + 0.05],
    ticks: [],
    scratches: [V['n-4'] - 0.02],
    quiet: [[V['n-4'], CHANGE - 0.06], [V['n-5'], OPEN]],
    end: END('n-6') + 0.6,
  },
  comic: { // for page/comic/mix.js: [effect, when, options]
    list: [
      ['yelp', WRONG + 0.12, { len: 0.28 }], ['flame', THAT - 0.16], ['flame', THAT - 0.1], ['kettle', THAT + 0.12, { len: V['n-2'] - THAT - 0.2 }],
      ['scrape', V['n-2'] + 0.04, { len: STOP - V['n-2'] - 0.1 }], ['buzzer', NO1 + 0.04],
      ['shower', WET, { len: THEN - WET + 0.1 }], ['foam', GELLED - 0.2, { len: 0.34 }], ['pop', GELLED + 0.14], ['boing', GELLED + 0.34],
      ['feet', V['n-3'], { len: BONK - V['n-3'] - 0.05 }], ['boing', BONK], ['buzzer', NO2 + 0.06],
      ['slide', GO, { len: 0.4, up: true }], ...[0, 1, 2, 3, 4].map((i) => ['pop', mix(GO + 0.35, V['n-4'] - 0.2, i / 4)]),
      ['mumble', V['n-4'] + 0.12, { len: CHANGE - V['n-4'] - 0.35 }], ['wings', V['n-4'] + 0.4],
      ...COUNTS.map((x, i) => ['marker', x + (i ? 0 : 0.12), { up: i }]), ['slide', NEW - 0.05, { len: 0.26 }], ['lift', LANDED + 0.02], ['steps', LEAVE + 0.1, { len: 0.7 }],
      ['shower', V['n-5'], { len: OPEN - V['n-5'], peak: 0.3 }], ['mumble', V['n-5'] + 0.1, { len: OPEN - V['n-5'] - 0.15 }], ['rings', OPEN - 0.02], ['yelp', SEEN, { len: 0.6 }], ['boing', HOP], ['squeak', HOP + 0.36],
      ['bell', W('n-6', 1)], ...REPS.map((x, i) => ['flex', x, { up: i }]),
      ['slide', BACK, { len: 0.24, up: true }], ['pop', BACK + 0.32], ['snore', END('n-6') + 0.5, { len: 0.85 }],
    ],
  },
  makeSound: comicSound,
  voice: Object.entries(V).map(([id, x]) => ({ id, at: x })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
