// "Your face is the worst at 7 AM" (script.md): wrong first, then the fact. The alarm rings on his puffy face; FAT gets a red cross. It's
// water: he lay flat all night and the drops drift into his face, then drain once he's up. Tonight: less salt, head a little higher. BURN
// FACE FAT gets the second cross, TRAIN THE MUSCLE is what works. FaceRep only in the last line.
// Cole, the 2D cartoon guy (042): 02-puffy is his own puffed-cheeks picture from "3 face challenges", the others are 042's. In bed he is
// cut out of the sky-blue background and laid on a bed drawn here.
// Render on the Mac: node reels/render.mjs reels/046-worst-at-7am --stills
// Check here: node reels/check.mjs reels/046-worst-at-7am
// Voice: voice.json (Gemini Puck), in voice/. WORDS are measured (script.md).

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, chip, clamp, endAtCuts, fontsReady, toScreen } from '/page/explain.js';
import { muscle } from '/page/scanfx/muscle.js';
import { INK, WHITE, eb, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { picture, view } from '/page/kit/camera.js';
import { slamWords } from '/page/kit/titles.js';
import { faceBoxes } from '/page/kit/spots.js';
import { endCard } from '/page/kit/endcard.js';
import { looped } from '/page/kit/loop.js';

await fontsReady();

// ---- Timing (measured from the voice) ---------------------------------------------------------------------------------
const WORDS = {
  'n-1': [["Your",0.01,0.23],["face",0.23,0.54],["is",0.54,0.69],["the",0.69,0.88],["worst",0.88,1.13],["at",1.13,1.28],["seven",1.28,1.63],["AM.",1.63,1.78],["It's",2.23,2.47],["not",2.47,2.72],["fat.",2.72,2.96]],
  'n-2': [["You",0.07,0.24],["were",0.24,0.51],["lying",0.51,0.74],["flat",0.74,0.93],["all",0.93,1.1],["night,",1.1,1.32],["so",1.32,1.46],["water",1.46,1.76],["sits",1.76,1.96],["in",1.96,2.1],["your",2.1,2.29],["face.",2.29,2.57]],
  'n-3': [["It",0.06,0.16],["usually",0.16,0.49],["goes",0.49,0.64],["down",0.64,0.78],["once",0.78,0.99],["you're",0.99,1.22],["up.",1.22,1.32]],
  'n-4': [["Tonight:",0.06,0.42],["less",0.74,0.98],["salt,",0.98,1.21],["and",1.21,1.41],["your",1.41,1.65],["head",1.65,1.89],["a",1.89,2.02],["little",2.02,2.42],["higher.",2.42,2.83]],
  'n-5': [["You",0.06,0.28],["can't",0.28,0.55],["burn",0.55,0.81],["fat",0.81,1.04],["off",1.04,1.26],["your",1.26,1.52],["face.",1.52,1.9],["But",2.35,2.5],["you",2.5,2.66],["can",2.66,2.81],["train",2.81,3.02],["the",3.02,3.17],["muscle.",3.17,3.48]],
  'n-6': [["That's",0.06,0.29],["FaceRep.",0.29,0.76],["Are",1.21,1.37],["you",1.37,1.48],["puffy",1.48,1.67],["in",1.67,1.76],["the",1.76,1.87],["morning?",1.87,2.1]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-1': 0.2, 'n-2': 0.2, 'n-3': 0.25, 'n-4': 0.35, 'n-5': 0.5 }, hold: 1.3 });
const LOOP = 0.3;

// ---- Cole: 864 x 1536, in his own bright colours. ---------------------------------------------------------------------
const cole = (z, y = 700) => view(864, 1536, 432, y, z);
const draw = (c, pic, cam) => picture(c, pic, cam, 'none');
const EYES = [250, 545, 615, 612], BROWS = [215, 500, 650, 552];
const COLE = { eyes: EYES, brows: BROWS, mouth: [325, 795, 540, 865] }, GRIN = { eyes: EYES, brows: BROWS, mouth: [295, 755, 580, 880] };

// ---- Small drawings ---------------------------------------------------------------------------------------------------
function cross(c, x, y, p, r = 62) {
  if (p <= 0) return;
  c.save();
  c.translate(x, y);
  c.scale(eb(p), eb(p));
  c.fillStyle = RED_LINE;
  c.strokeStyle = WHITE;
  c.lineWidth = r * 0.14;
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.lineWidth = r * 0.24;
  c.lineCap = 'round';
  c.beginPath();
  for (const m of [-1, 1]) { c.moveTo(-r * 0.36, -m * r * 0.36); c.lineTo(r * 0.36, m * r * 0.36); }
  c.stroke();
  c.restore();
}
function strike(c, x0, x1, y, p) { // a red line through a wrong title
  if (p <= 0) return;
  c.save();
  c.lineCap = 'round';
  for (const [col, w] of [[WHITE, 34], [RED_LINE, 22]]) {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(x0, y + 16);
    c.lineTo(mix(x0, x1, eo(p)), y + 16 - 32 * eo(p));
    c.stroke();
  }
  c.restore();
}
function arrow(c, [ax, ay], [bx, by], k, color = CYAN, width = 22) {
  if (k <= 0) return;
  const x = mix(ax, bx, eo(k)), y = mix(ay, by, eo(k)), a = Math.atan2(by - ay, bx - ax);
  c.save();
  c.lineCap = c.lineJoin = 'round';
  for (const [col, w] of [[INK, width + 14], [color, width]]) {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(ax, ay);
    c.lineTo(x, y);
    c.moveTo(x + Math.cos(a + 2.5) * 66, y + Math.sin(a + 2.5) * 66);
    c.lineTo(x, y);
    c.lineTo(x + Math.cos(a - 2.5) * 66, y + Math.sin(a - 2.5) * 66);
    c.stroke();
  }
  c.restore();
}
function drop(c, x, y, r, alpha = 1) { // a cartoon water drop, its point up
  if (alpha <= 0) return;
  c.save();
  c.globalAlpha *= clamp(alpha);
  c.translate(x, y);
  c.beginPath();
  c.moveTo(0, -r * 1.75);
  c.bezierCurveTo(r * 0.35, -r * 0.95, r, -r * 0.45, r, r * 0.12);
  c.arc(0, r * 0.12, r, 0, Math.PI);
  c.bezierCurveTo(-r, -r * 0.45, -r * 0.35, -r * 0.95, 0, -r * 1.75);
  c.closePath();
  c.fillStyle = '#3FB4FF';
  c.fill();
  c.strokeStyle = '#12395E';
  c.lineWidth = Math.max(4, r * 0.2);
  c.stroke();
  c.fillStyle = 'rgba(255, 255, 255, 0.85)';
  c.beginPath();
  c.ellipse(-r * 0.38, r * 0.02, r * 0.17, r * 0.32, 0.4, 0, Math.PI * 2);
  c.fill();
  c.restore();
}
function rounded(c, x, y, w, h, r, fill, line = 12) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
  c.strokeStyle = INK;
  c.lineWidth = line;
  c.stroke();
}
function clock(c, t, { x = 540, y = 1375 } = {}) { // a red alarm clock at 7:00, ringing
  const ring = Math.sin(t * 95) * (0.045 * clamp(Math.sin(t * 5.2) * 3 + 0.4));
  c.save();
  c.translate(x, y);
  c.rotate(ring);
  for (const m of [-1, 1]) {
    c.save();
    c.translate(m * 105, -112);
    c.rotate(m * 0.45);
    c.beginPath();
    c.arc(0, 0, 50, Math.PI, 0);
    c.closePath();
    c.fillStyle = YELLOW;
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 12;
    c.stroke();
    c.restore();
  }
  rounded(c, -210, -100, 420, 190, 46, RED_LINE);
  rounded(c, -178, -70, 356, 130, 24, '#10141B', 8);
  c.fillStyle = '#FFE27A';
  c.font = '108px Anton';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('7:00', -46, 0);
  c.font = '54px Anton';
  c.fillText('AM', 112, 6);
  c.restore();
}

// ---- Shots ------------------------------------------------------------------------------------------------------------
const SHOTS = [[0, hook], [V['n-2'], night], [V['n-3'], up], [V['n-4'], tonight], [V['n-5'], train], [V['n-6'], end]];
const FLASHED = [night, up, tonight, train, end];
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;

// 1. The cover and hook: the alarm rings under his morning face. Then the wrong answer, FAT, gets its cross.
const NOT = W('n-1', 8), FAT = W('n-1', 10);
const hookCam = (t) => cole(mix(1.02, 1.1, clamp(t / V['n-2'])));
function hook(c, img, t) {
  draw(c, img['02-puffy'], hookCam(t));
  clock(c, t);
  if (t < NOT) {
    slamWords(c, 'YOUR FACE IS', t, -1, { y: 352, size: 128, box: WHITE });
    slamWords(c, 'THE WORST AT 7 AM', t, -1, { y: 510, size: 128, box: RED_LINE, color: WHITE });
  } else {
    slamWords(c, "IT'S FAT", t, NOT, { y: 400, size: 170, box: WHITE });
    strike(c, 210, 870, 400, (t - FAT) / 0.18);
    cross(c, 868, 285, (t - FAT - 0.08) / 0.2);
  }
}

// Cole without his sky-blue background (filled in from the edges, so his eyes stay), made once per picture.
const CUTS = new Map();
function cutout(pic) {
  if (CUTS.has(pic)) return CUTS.get(pic);
  const w = 864, h = 1536, f = Object.assign(document.createElement('canvas'), { width: w, height: h }), fc = f.getContext('2d');
  fc.drawImage(pic, 0, 0, w, h);
  const d = fc.getImageData(0, 0, w, h), a = d.data, seen = new Uint8Array(w * h), todo = [];
  const sky = (i) => a[i * 4 + 2] - a[i * 4] > 28 && a[i * 4 + 2] > 120;
  const add = (i) => { if (!seen[i] && sky(i)) { seen[i] = 1; todo.push(i); } };
  for (let x = 0; x < w; x++) add(x);
  for (let y = 0; y < h; y++) { add(y * w); add(y * w + w - 1); }
  while (todo.length) {
    const i = todo.pop(), x = i % w;
    a[i * 4 + 3] = 0;
    if (x) add(i - 1);
    if (x < w - 1) add(i + 1);
    if (i >= w) add(i - w);
    if (i < w * (h - 1)) add(i + w);
  }
  fc.putImageData(d, 0, 0);
  CUTS.set(pic, f);
  return f;
}

// 2. The night: he lies flat, and the water drifts into his face.
const FLAT = W('n-2', 2), WATER = W('n-2', 7);
const BED_FACE = [432, 760];
const nightCam = (t) => cole(mix(1.02, 1.12, clamp((t - V['n-2']) / 3.2)));
function night(c, img, t) {
  const cam = nightCam(t), [fx, fy] = toScreen(BED_FACE, cam);
  c.fillStyle = '#3C5FA8'; // the bed from above: sheet, pillow, him, blanket
  c.fillRect(0, 0, 1080, 1920);
  rounded(c, 70, 420, 940, 730, 90, '#E9F1FB', 14);
  draw(c, cutout(img['03-closed']), cam);
  rounded(c, -60, 1330, 1200, 800, 60, '#5B7FD0', 14);
  rounded(c, -60, 1330, 1200, 110, 40, '#C9D8F5', 14);
  c.fillStyle = 'rgba(12, 22, 70, 0.36)';
  c.fillRect(0, 0, 1080, 1920);
  for (let i = 0; i < 14; i++) {
    const s = (t - FLAT - 0.2 - i * 0.16) / 1.15;
    if (s <= 0) continue;
    const e = eo(s), y1 = fy - 70 + (i >> 1) * 27, x1 = fx + (i % 2 ? 1 : -1) * (150 + ((i >> 1) % 3) * 45 - (i >> 1) * 6);
    drop(c, mix(i % 2 ? 1130 : -50, x1, e), mix(1180 - ((i * 71) % 5) * 60, y1, e), 22 + (i % 3) * 7, clamp(s * 5) * (s < 1 ? 1 : 0.92));
  }
  slamWords(c, 'FLAT ALL NIGHT', t, V['n-2'] + 0.05, { y: 330, size: 124, box: WHITE });
  slamWords(c, "IT'S WATER", t, WATER, { y: 494, size: 146, box: CYAN });
}

// 3. Up again, the same day: the drops run down and away.
const DOWN = W('n-3', 2), ONCE = W('n-3', 4), CUT = ONCE;
const upCam = (t) => cole(1.06 + 0.04 * clamp((t - V['n-3']) / 2.2));
function up(c, img, t) {
  const cam = upCam(t);
  draw(c, img[t < CUT ? '02-puffy' : '01-front'], cam);
  for (let i = 0; i < 12; i++) {
    const m = i % 2 ? 1 : -1, s = clamp((t - DOWN + 0.1 - (i >> 1) * 0.07) / 0.95);
    const [x, y] = toScreen([432 + m * (105 + ((i * 29) % 5) * 17), 690 + ((i * 41) % 7) * 22], cam);
    drop(c, x + m * 30 * s, y + 780 * s * s, 22 + (i % 3) * 6, clamp((t - V['n-3'] + 0.05) * 12) * (1 - smooth(s, 0.75, 1)));
  }
  slamWords(c, 'IT GOES DOWN', t, DOWN - 0.05, { y: 330, size: 130, box: CYAN });
  slamWords(c, "ONCE YOU'RE UP", t, ONCE, { y: 494, size: 130, box: YELLOW });
  chip(c, t, [[V['n-3'] + 0.05, 'SAME DAY']], { x: 540, y: 1400, size: 38 });
}

// 4. Tonight: less salt; then the head a little higher.
const SALT = W('n-4', 1), HEAD = W('n-4', 4), HIGHER = W('n-4', 6);
function nightSky(c, mx = 190, my = 700) {
  const g = c.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, '#0F1D45');
  g.addColorStop(1, '#2F4C8F');
  c.fillStyle = g;
  c.fillRect(0, 0, 1080, 1920);
  c.fillStyle = 'rgba(255, 255, 255, 0.75)';
  for (let i = 0; i < 34; i++) {
    c.beginPath();
    c.arc((i * 397) % 1080, (i * 271) % 1250, 2.5 + (i % 3) * 1.6, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = '#FFE9A8';
  c.beginPath();
  c.arc(mx, my, 82, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#1A2B5C';
  c.beginPath();
  c.arc(mx + 36, my - 24, 72, 0, Math.PI * 2);
  c.fill();
}
function shaker(c, t) { // a salt shaker, tipped, with less and less coming out
  const k = clamp((t - SALT) / 0.7), flow = 1 - 0.85 * k;
  c.save();
  c.translate(600, 830);
  c.rotate(-2.25 + Math.sin(t * 22) * 0.05 * flow);
  c.beginPath();
  c.moveTo(-120, 210);
  c.lineTo(-92, -90);
  c.lineTo(92, -90);
  c.lineTo(120, 210);
  c.closePath();
  c.fillStyle = '#DDF1FF';
  c.fill();
  c.strokeStyle = INK;
  c.lineWidth = 14;
  c.lineJoin = 'round';
  c.stroke();
  c.fillStyle = WHITE;
  c.fillRect(-84, -78, 168, 130);
  c.beginPath();
  c.roundRect(-104, -190, 208, 108, [70, 70, 14, 14]);
  c.fillStyle = '#AEB9C7';
  c.fill();
  c.stroke();
  c.fillStyle = INK;
  for (const x of [-44, 0, 44]) { c.beginPath(); c.arc(x, -150, 10, 0, Math.PI * 2); c.fill(); }
  c.restore();
  c.fillStyle = WHITE;
  for (let i = 0; i < 40; i++) {
    if (i / 40 > flow) continue;
    const s = (t * 1.5 + i * 0.137) % 1;
    c.beginPath();
    c.roundRect(430 + ((i * 47) % 90) - 60 * s, 975 + 400 * s * (0.6 + 0.4 * s), 13, 13, 3);
    c.fill();
  }
}
const NECK = [560, 980], AT = [760, 1010], BK = 0.8, TILT = 0.17;
function lying(c, img, k) { // from the side, on his back: 06-side turned a quarter, his head end up by k
  rounded(c, 20, 1376, 560, 120, 56, '#E9F1FB', 14);
  if (k > 0) rounded(c, 40, 1376 - 84 * k, 500, 110, 52, WHITE, 14);
  c.save();
  c.translate(...AT);
  c.rotate(-Math.PI / 2 + TILT * k);
  c.scale(BK, BK);
  c.drawImage(cutout(img['06-side']), -NECK[0], -NECK[1], 864, 1536);
  c.restore();
  rounded(c, 800, 770, 500, 740, 90, '#5B7FD0', 14);
  rounded(c, -60, 1470, 1200, 600, 30, '#3C5FA8', 14);
}
function tonight(c, img, t) {
  if (t < HEAD - 0.08) {
    nightSky(c);
    shaker(c, t);
    arrow(c, [845, 900], [845, 1180], (t - SALT) / 0.3, CYAN, 30);
    slamWords(c, 'TONIGHT', t, V['n-4'], { y: 330, size: 130, box: WHITE });
    slamWords(c, 'LESS SALT', t, SALT, { y: 494, size: 150 });
    return;
  }
  nightSky(c, 920, 660);
  lying(c, img, eo((t - HIGHER + 0.15) / 0.4));
  arrow(c, [690, 860], [690, 640], (t - HIGHER + 0.1) / 0.3, YELLOW, 28);
  slamWords(c, 'HEAD HIGHER', t, HEAD, { y: 330, size: 140, box: YELLOW });
  slamWords(c, 'JUST A LITTLE', t, HIGHER, { y: 490, size: 110, box: WHITE });
}

// 5. The second wrong idea gets its cross; what you can do is train the muscle.
const CANT = W('n-5', 1), BUT = W('n-5', 7), TRAIN = W('n-5', 10);
const trainCam = (t) => cole(t < BUT ? 1.04 + 0.03 * clamp((t - V['n-5']) / 2) : mix(1.08, 1.15, clamp((t - BUT) / 1.4)));
const ZYGO = [[222, 640], [252, 694], [292, 752]];
function train(c, img, t) {
  const cam = trainCam(t);
  if (t < BUT) {
    draw(c, img['01-front'], cam);
    slamWords(c, 'BURN FACE FAT', t, V['n-5'], { y: 400, size: 140, box: WHITE });
    strike(c, 130, 950, 400, (t - CANT - 0.05) / 0.2);
    cross(c, 930, 290, (t - CANT - 0.15) / 0.2);
    return;
  }
  const k = eo((t - TRAIN) / 0.25), squeeze = k * (0.75 + 0.25 * Math.sin((t - TRAIN) * 9));
  draw(c, img['04-smile'], cam);
  if (t >= TRAIN) for (const m of [0, 1]) {
    const at = (p) => toScreen([m ? 866 - p[0] : p[0], p[1]], cam);
    muscle(c, ZYGO.map(at), [26, 34, 26].map((w) => w * cam.k), squeeze, { alpha: 0.92 * k });
    const [x, y] = at([165, 730]);
    arrow(c, [x, y + 60], [x, y - 130], k, CYAN, 18);
  }
  slamWords(c, 'TRAIN', t, BUT, { y: 330, size: 150, box: CYAN });
  slamWords(c, 'THE MUSCLE', t, TRAIN, { y: 496, size: 140, box: YELLOW });
}

// 6. The App Store card (021's), with Cole: the first time the app is seen.
function end(c, img, t) {
  endCard(c, t, img.icon, img['04-smile'], { cardAt: W('n-6', 1), wordsAt: V['n-6'] + 0.05 });
  slamWords(c, 'PUFFY IN THE MORNING?', t, W('n-6', 2), { y: 300, size: 92 });
}

// ---- Captions ---------------------------------------------------------------------------------------------------------
const CAPS = endAtCuts(captions({
  'n-1': ['Your face is', 'the *worst*', 'at *seven AM.*', "It's *not fat.*"],
  'n-2': ['You were', 'lying *flat*', 'all night,', 'so *water* sits', 'in your *face.*'],
  'n-3': ['It usually', 'goes *down*', "once you're *up.*"],
  'n-4': ['Tonight:', '*less salt,*', 'and your head', 'a little *higher.*'],
  'n-5': ["You *can't*", 'burn *fat*', 'off your face.', 'But you *can*', 'train the *muscle.*'],
  'n-6': ["That's *FaceRep.*", 'Are you *puffy*', 'in the morning?'],
}, WORDS, V), SHOTS.map(([at]) => at));
const CAPTION = { y: 1545, size: 86 };

function frame(c, t, img) {
  const i = shotAt(t), [at, shot] = SHOTS[i];
  c.fillStyle = INK;
  c.fillRect(0, 0, 1080, 1920);
  c.imageSmoothingQuality = 'high';
  shot(c, img, t);
  if (FLASHED.includes(shot)) flash(c, t - at);
  if (shot === tonight && t >= HEAD - 0.08) flash(c, t - HEAD + 0.08);
  caption(c, CAPS, t, CAPTION);
}

// ---- For reels/check.mjs: the shot and where his eyes, brows and mouth are on screen --------------------------------
const LYING = { eye: [410, 900, 490, 1000], mouth: [600, 860, 680, 960] };
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i];
  let face = {};
  if (shot === hook) face = faceBoxes(hookCam(t), COLE);
  else if (shot === night) face = faceBoxes(nightCam(t), COLE);
  else if (shot === up) face = faceBoxes(upCam(t), COLE);
  else if (shot === tonight && t >= HEAD) face = faceBoxes({ fx: 0, fy: 0, sx: 0, sy: 0, k: 1 }, LYING);
  else if (shot === train) face = faceBoxes(trainCam(t), t < BUT ? COLE : GRIN);
  else if (shot === end) face = faceBoxes({ fx: 0, fy: 0, sx: 205, sy: 230, k: 670 / 864 }, GRIN); // endCard's picture
  return { shot: shot.name, start, end: shotEnd(i), face };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['01-front', '02-puffy', '03-closed', '04-smile', '06-side'],
  stills: [0, 1.2, FAT + 0.35, FLAT + 0.6, WATER + 0.3, END('n-2'), DOWN + 0.3, ONCE + 0.3, SALT + 0.4, HEAD + 0.1, HIGHER + 0.4, CANT + 0.4, BUT + 0.15, TRAIN + 0.4, W('n-6', 1) + 0.4, W('n-6', 4) + 0.4].map(round2),
  // For page/sound.js: the alarm ticks, hits on the titles and crosses, dings on the fixes and the card.
  cues: {
    hits: [0, NOT, FAT, WATER, DOWN, ONCE, SALT, HEAD, CANT, TRAIN, V['n-6']],
    cuts: SHOTS.filter(([, s]) => FLASHED.includes(s)).map(([at]) => at),
    dings: [ONCE + 0.1, TRAIN + 0.2, W('n-6', 1)],
    ticks: [0.1, 0.3, 0.5, 0.7, 0.9, 1.1, 1.3, 1.5],
    scratches: [FAT - 0.03, CANT],
    end: END('n-6') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
