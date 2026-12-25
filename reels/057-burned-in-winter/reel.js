// "You're getting burned. In winter." (script.md): he takes off his ski goggles, and the goggles are still there, in pale skin. Three hours
// earlier he had two excuses, and each gets its red cross: the cloud at the door is on its phone and lets 8 of 10 UV rays in, and the snow
// plays every serve of the sun back at him. Then a doorman who works: SPF 30, a new shift every two hours. FaceRep only at the end.
// Cole, the 2D cartoon guy: 042's and 047's own pictures without the blue; only the colour of his skin changes (/page/burn/skin.js). The
// goggles, the jacket, the sun and everybody else are drawn in code (/page/burn/).
// Render: node reels/render.mjs reels/057-burned-in-winter
// Voice: voice.json (Gemini Puck), not recorded yet. WORDS are a guess at his speed, a little slower so the captions can be read; after
// reels/voice.mjs, reels/words.mjs --write puts the real times here and everything moves with them.

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, chip, clamp, endAtCuts, fontsReady, popIn, storeCard } from '/page/explain.js';
import { APP_NAME, INK, WHITE, eb, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { slamWords } from '/page/kit/titles.js';
import { faceBoxes } from '/page/kit/spots.js';
import { looped } from '/page/kit/loop.js';
import { CALM, GRIN, camera, cole, stand } from '/page/cole/cut.js';
import { at, ink, letters, paint, pen } from '/page/cole/ink.js';
import { cross } from '/page/cole/marks.js';
import { burnt, gleam } from '/page/burn/skin.js';
import { MID, excuse, goggles, jacket, mitt } from '/page/burn/gear.js';
import { drift, flakes, mountain, powder } from '/page/burn/slope.js';
import { sun, uv } from '/page/burn/sun.js';
import { cloud, rope, shift, tube } from '/page/burn/crew.js';
import { score, snowman } from '/page/burn/tennis.js';
import { comicSound } from '/page/comic/mix.js';

await fontsReady();

// ---- Timing -----------------------------------------------------------------------------------------------------------
const WORDS = {
  'n-1': [["You're",0.04,0.42],["getting",0.42,0.86],["burned.",0.86,1.3],["In",1.95,2.13],["winter.",2.13,2.6]],
  'n-2': [["But",0.04,0.26],["it's",0.26,0.46],["cloudy.",0.46,0.95]],
  'n-3': [["Up",0.04,0.22],["to",0.22,0.38],["80",0.38,0.72],["percent",0.72,1.18],["of",1.18,1.34],["UV",1.34,1.62],["can",1.62,1.82],["still",1.82,2.1],["get",2.1,2.32],["through.",2.32,2.72]],
  'n-4': [["But",0.04,0.26],["it's",0.26,0.46],["cold.",0.46,0.86]],
  'n-5': [["Snow",0.04,0.36],["bounces",0.36,0.84],["the",0.84,1],["sun",1,1.28],["right",1.28,1.6],["back",1.6,1.92],["at",1.92,2.06],["you.",2.06,2.4]],
  'n-6': [["SPF",0.04,0.5],["30",0.5,0.9],["or",0.9,1.06],["more.",1.06,1.42],["Again",1.95,2.3],["every",2.3,2.7],["two",2.7,2.94],["hours",2.94,3.26],["outside.",3.26,3.76]],
  'n-7': [["Protect",0.04,0.46],["the",0.46,0.62],["face.",0.62,1],["Then",1.42,1.66],["train",1.66,1.98],["it.",1.98,2.2]],
  'n-8': [["That's",0.04,0.32],["FaceRep.",0.32,0.86],["Sunscreen:",1.3,1.82],["every",1.98,2.28],["day,",2.28,2.6],["or",2.8,2.98],["never?",2.98,3.36]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-1': 0.3, 'n-2': 0.4, 'n-3': 0.1, 'n-4': 0.42, 'n-5': 0.3, 'n-6': 0.15, 'n-7': 0.4 }, hold: 1.5 });
const LOOP = 0.3;

// ---- Shots ------------------------------------------------------------------------------------------------------------
const AGAIN = W('n-6', 4) - 0.06, TRAIN = W('n-7', 3) - 0.06;
const SHOTS = [[0, hook], [V['n-2'], cloudy], [V['n-3'], through], [V['n-4'], cold], [V['n-5'], tennis], [V['n-6'], doorman], [AGAIN, shifts], [V['n-7'], protect], [TRAIN, train], [V['n-8'], end]];
const FLASHED = [cloudy, cold, doorman, protect, end];
const shotAt = (t) => SHOTS.findLastIndex(([from]) => t >= from);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;
const jolt = (t, from, px, d = 0.35) => (t < from || t > from + d ? 0 : Math.sin((t - from) * 95) * px * (1 - (t - from) / d));
const ring = (t, from, f = 34, d = 7) => (t < from ? 0 : Math.sin((t - from) * f) * Math.exp(-(t - from) * d)); // a spring that settles
const count = (times, t) => times.filter((x) => t >= x).length;

/** Him in his ski jacket. burn 0 to 1: how pink; gog: the goggles on his face; shine: the mark plays glass. */
function him(c, img, pic, cam, { burn = 1, gog = null, shine = 0, tip = 0, shake = 0 } = {}) {
  const at_ = { ...cam, sx: cam.sx + shake };
  cole(c, img[pic], at_, { rot: tip });
  camera(c, at_, () => {
    if (tip) { c.translate(433, 1240); c.rotate(tip); c.translate(-433, -1240); }
    if (burn > 0) { c.save(); c.globalAlpha *= burn; c.drawImage(burnt(img[pic]), 0, 0); c.restore(); }
    gleam(c, shine);
    jacket(c);
    if (gog) goggles(c, gog);
  });
}
const heat = (c, t, x, y, m, a) => { if (a <= 0) return; c.save(); c.globalAlpha = a; for (let i = 0; i < 3; i++) { const q = (t * 1.6 + i / 3) % 1; at(c, x + m * i * 34, y - 90 * q, {}, () => pen(c, 'M0,60 C-22,36 22,18 0,-8 C-18,-28 12,-40 4,-60', 12 * (1 - q) + 2, '#FF5A4F')); } c.restore(); };

// 1. The cover and hook: the goggles are off, and still there. On they go; the sun laughs in the glass; off again on "winter".
const ON = 0.4, OFF = W('n-1', 3) + 0.05, REVEAL = OFF + 0.2;
const onFace = (t) => (t < OFF ? smooth(t, ON - 0.26, ON) : 1 - smooth(t, OFF, OFF + 0.3));
const HOOKED = (t) => stand({ x: 460, eyes: 905, k: 0.84 * mix(1, 1.05, eo(t / 3)) });
const HELD = [905, 985, 0.62];
function hook(c, img, t) {
  const cam = HOOKED(t), p = onFace(t), off = t >= OFF, laugh = t > ON && !off;
  mountain(c, { base: 1090 });
  sun(c, 104, 622, 84, { mood: off || t < ON - 0.1 ? 'laugh' : 'smug', look: [0.9, 0.2], t, rot: 0.1 + (off ? 0.1 * Math.sin(t * 22) : 0), chain: false });
  him(c, img, p > 0.5 ? '01-front-cut' : '02-stiff-cut', { ...cam, sy: cam.sy + jolt(t, ON, 12, 0.25) }, { shine: off ? (t - REVEAL - 0.12) / 0.5 : 0 });
  heat(c, t, 740, 760, 1, smooth(t, W('n-1', 2), W('n-1', 2) + 0.15) * (1 - smooth(t, OFF - 0.1, OFF)));
  // the goggles: up over his hair and down beside him, never sideways across his face
  const [gx, gy, gk] = HELD, up = Math.sin(Math.PI * p), sx = mix(gx, cam.sx, smooth(p, 0.2, 0.75)), sy = mix(gy, cam.sy + (MID[1] - 578) * cam.k, p) - 430 * up * (p < 1), k = mix(gk, cam.k, smooth(p, 0.3, 0.9)), rot = mix(0.2, 0, p) + 0.03 * Math.sin(t * 5) * (1 - p) + 0.12 * ring(t, OFF + 0.3) * off;
  const grab = [sx + mix(20, 236, p) * k, sy + mix(110, 60, p) * k];
  if (p < 1 || t < ON + 0.12 || t > OFF - 0.16) mitt.back(c, grab[0] + 14, grab[1] + 40, { k: 0.8, rot: mix(0.02, -0.8, p) });
  const see = (d) => sun(d, -118 + 20 * Math.sin(t * 3), 6, 56, { mood: laugh ? 'laugh' : 'smug', t, chain: false, rot: 0.12 * Math.sin(t * 16) });
  at(c, sx, sy, { k, rot }, () => { c.translate(-MID[0], -MID[1]); goggles(c, { see, worn: p > 0.97, loop: mix(1, -0.55, smooth(p, 0.08, 0.5)), glare: (t - ON - 0.1) / 0.45 }); });
  if (p < 1 || t < ON + 0.12 || t > OFF - 0.16) mitt.front(c, grab[0] + 14, grab[1] + 40, { k: 0.8, rot: mix(0.02, -0.8, p) });
  flakes(c, t, { n: 16, clear: [cam.sx - 250, cam.sy - 330, cam.sx + 250, cam.sy + 360], a: 0.9 });
  slamWords(c, "YOU'RE GETTING BURNED", t, t < W('n-1', 2) ? -1 : W('n-1', 2), { y: 322, size: 104, box: RED_LINE, color: WHITE });
  slamWords(c, 'IN WINTER', t, t < W('n-1', 3) ? -1 : W('n-1', 4), { y: 462, size: 132, box: CYAN });
}

// 2. Three hours earlier: it's cloudy, and the cloud is at the door. The red cross lands on his excuse.
const X1 = END('n-2') + 0.06;
const EXCUSE = (t) => stand({ x: 420, eyes: 1000, k: 0.8 });
function cloudy(c, img, t) {
  const s = t - V['n-2'], cam = EXCUSE(t), hit = t >= X1;
  mountain(c, { grey: 1, base: 1130 });
  sun(c, 868, 590 - 26 * smooth(t, X1, X1 + 0.2), 96, { mood: hit ? 'smug' : 'mad', look: [-0.6, 0.4], t, chain: false });
  cloud(c, 866, 706 + 5 * Math.sin(t * 4), 0.66, { puff: 0.05 * ring(t, V['n-2'] + 0.1) });
  him(c, img, '05-soft-smile-cut', cam, { burn: 0, gog: { see: (d) => at(d, 60, -30, { k: 0.4 }, () => cloud(d, 0, 0, 1)), glare: (s - 0.35) / 0.5 }, tip: 0.02 * Math.sin(t * 6) });
  excuse(c, ["BUT IT'S CLOUDY"], 540, 316, (s + 0.02) / 0.22, { to: [596, 585], w: 830, size: 138, wob: 0.03 * ring(t, X1) });
  cross(c, 540, 316, (t - X1) / 0.18, 104);
  chip(c, t, [[V['n-2'] + 0.02, '3 HOURS EARLIER']], { x: 540, y: 168, size: 34 });
}

// 3. Ten UV rays at the door, and the doorman is on its phone: eight walk through, into his face.
const TEN = Array.from({ length: 10 }, (_, i) => i), STAY = [4, 9], GOING = TEN.filter((i) => !STAY.includes(i));
const DIVE = (i) => V['n-3'] + 0.12 + GOING.indexOf(i) * 0.265, FLY = 0.52, LANDS = GOING.map((i) => DIVE(i) + FLY);
const BELOW = () => stand({ x: 540, eyes: 1132, k: 0.64 });
const CLOUD = [540, 676, 0.84], topAt = (i) => [CLOUD[0] + (-290 + i * 64.4) * CLOUD[2], CLOUD[1] - [20, 75, 118, 125, 160, 150, 118, 135, 60, 30][i] * CLOUD[2]];
function through(c, img, t) {
  const s = t - V['n-3'], cam = BELOW(), n = count(LANDS, t);
  mountain(c, { grey: 1, base: 1200 });
  sun(c, 112, 560, 92, { mood: 'laugh', t, chain: false, rot: 0.08 * Math.sin(t * 14) });
  him(c, img, n > 4 ? '01-front-cut' : '05-soft-smile-cut', { ...cam, sy: cam.sy + LANDS.reduce((a, x) => a + jolt(t, x, 4, 0.14), 0) }, { burn: 0.6 * (n / 8), gog: { see: (d) => { for (const m of [-1, 1]) uv(d, m * 120 + 14 * Math.sin(t * 9 + m), 60, 0.8, { run: t * 6 }); } } });
  TEN.forEach((i) => {
    const [x0, y0] = topAt(i), g = GOING.indexOf(i), q = STAY.includes(i) ? -1 : (t - DIVE(i)) / FLY;
    if (q <= 0) return uv(c, x0, y0 + 6 - (q < 0 && !STAY.includes(i) ? 7 * Math.abs(Math.sin(t * 12 + i)) : 0), 0.62, { mood: STAY.includes(i) && n > 5 ? 'sad' : 'happy', arms: STAY.includes(i) && n > 5 ? [1.9, 1.9] : [0.6, 0.6], look: [STAY.includes(i) ? 0 : 0.6, 0.6] });
    if (q >= 1) return;
    const m = g % 2 ? 1 : -1;
    if (q < 0.3) uv(c, x0, y0 + 6 + 130 * (q / 0.3) ** 2 - 40 * Math.sin((Math.PI * q) / 0.3), 0.62, { mood: 'sly', arms: [2.6, 2.6] }); // in at the top (the cloud is drawn over it)
  });
  cloud(c, ...CLOUD, { phone: 1, t, puff: 0.03 * Math.sin(t * 9) });
  GOING.forEach((i, g) => { // out at the bottom, and round his head to his cheek
    const q = ((t - DIVE(i)) / FLY - 0.3) / 0.7;
    if (q <= 0 || q >= 1) return;
    const m = g % 2 ? 1 : -1, x = 540 + m * mix(mix(190, 310, eo(q * 1.6)), 192, clamp((q - 0.55) / 0.45) ** 2), y = mix(790, 1330, q * q * 0.7 + q * 0.3);
    uv(c, x, y, 0.66, { mood: 'sly', arms: [2.4, 2.4], rot: -m * 0.5 * q, run: t * 9 });
  });
  LANDS.forEach((x, g) => powder(c, t, x, 540 + (g % 2 ? 1 : -1) * 186, 1275, { r: 70, n: 8, dur: 0.26, color: '#FFD233' }));
  chip(c, t, [[V['n-3'] + 0.3, 'AMERICAN ACADEMY OF DERMATOLOGY']], { x: 540, y: 156, size: 28 });
  slamWords(c, 'UP TO 80%', t, W('n-3', 0), { y: 262, size: 142, box: YELLOW });
  slamWords(c, 'GETS THROUGH', t, W('n-3', 7), { y: 402, size: 112, box: WHITE });
}

// 4. But it's cold: he shivers, there is ice on the glass, and the sun waits for its next line.
const X2 = END('n-4') + 0.06;
const COLD = () => stand({ x: 460, eyes: 1000, k: 0.8 });
const icicle = (c, x, y, w, h) => at(c, x, y, {}, () => ink(c, new Path2D(`M${-w},0 H${w} C${w * 0.5},${h * 0.5} ${w * 0.2},${h * 0.8} 0,${h} C${-w * 0.2},${h * 0.8} ${-w * 0.5},${h * 0.5} ${-w},0 Z`), { fill: '#CFEFFF', line: 5, color: '#3A6C9C', inside: () => paint(c, new Path2D(`M${-w},0 H${-w * 0.2} L0,${h} Z`), '#8FCBF0') }));
function cold(c, img, t) {
  const s = t - V['n-4'], cam = COLD(), hit = t >= X2, sh = 5 * Math.sin(t * 78);
  mountain(c, { base: 1130 });
  sun(c, 912, 720, 118, { mood: hit ? 'laugh' : 'smug', look: [-0.9, 0.5], t, rot: hit ? 0.1 * Math.sin(t * 20) : 0 });
  him(c, img, '02-stiff-cut', cam, { burn: 0.6, shake: sh, gog: { frost: 0.8, see: (d) => sun(d, 130, -6, 44, { mood: 'smug', t, chain: false }) } });
  camera(c, { ...cam, sx: cam.sx + sh }, () => [[152, 744, 10, 74], [706, 742, 9, 60], [178, 742, 7, 44], [96, 336, 9, 52], [768, 330, 9, 60]].forEach(([x, y, w, h]) => icicle(c, x, y, w, h))); // on his ears and his hair
  flakes(c, t, { n: 46, fast: 2, side: -0.7, clear: [cam.sx - 240, cam.sy - 310, cam.sx + 240, cam.sy + 350] });
  excuse(c, ["BUT IT'S COLD"], 540, 316, (s + 0.02) / 0.22, { to: [640, 585], w: 760, size: 146, wob: 0.03 * ring(t, X2) + (hit ? 0 : 0.004 * Math.sin(t * 80)), fill: '#E4F5FF' });
  cross(c, 540, 316, (t - X2) / 0.18, 104);
}

// 5. The snow plays tennis: three serves of the sun, three returns, and he is the court.
const HITS = [W('n-5', 1) + 0.02, W('n-5', 3) + 0.04, W('n-5', 5) + 0.02], SMACK = HITS.map((x) => x + 0.25), SERVES = HITS.map((x) => x - 0.3);
const COURT = () => stand({ x: 322, eyes: 985, k: 0.66 });
const SUN_AT = [826, 640], RACKET = [648, 1090], CHEEK = [496, 1128];
function tennis(c, img, t) {
  const cam = COURT(), n = count(SMACK, t), last = SMACK[n - 1] ?? -9, h = count(HITS, t), swung = HITS.map((x) => smooth(t, x - 0.08, x + 0.03) * (1 - smooth(t, x + 0.16, x + 0.34))).reduce((a, b) => Math.max(a, b), 0), won = t > SMACK[2] + 0.12;
  const toss = SERVES.map((x) => Math.exp(-(((t - x) / 0.09) ** 2))).reduce((a, b) => Math.max(a, b), 0);
  mountain(c, { base: 1180 });
  sun(c, ...SUN_AT, 112, { mood: won ? 'laugh' : 'smug', look: [-0.6, 0.8], t, chain: false, arms: [[[-128, 30], [mix(-120, -150, toss), mix(-20, 78, toss)]], [[120, 60], [110, 96]]] });
  him(c, img, n ? '02-stiff-cut' : '01-front-cut', cam, { burn: 0.6 + 0.4 * (n / 3), tip: -0.05 * Math.exp(-Math.max(0, t - last) * 8) * (n > 0), shake: jolt(t, last, 12, 0.25), gog: { see: (d) => { const q = clamp((t - (HITS[h - 1] ?? 9e9)) / 0.25); if (q > 0 && q < 1) uv(d, 120 - 30 * q, 60 + 40 * q, 0.5 + 1.4 * q, { mood: 'sly' }); else at(d, 120, 78, { k: 0.3 }, () => snowman(d, 0, 0, 1, { t })); } } });
  drift(c, 1462);
  snowman(c, 850, 1496, 0.86, { swing: swung, win: won ? smooth(t, SMACK[2] + 0.12, SMACK[2] + 0.25) : 0, t, hop: won ? 40 * Math.abs(Math.sin((t - SMACK[2]) * 9)) : 0 });
  HITS.forEach((x) => powder(c, t, x, ...RACKET, { r: 110, n: 9, dur: 0.24 }));
  for (let i = 0; i < 3; i++) {
    const a = clamp((t - SERVES[i]) / (HITS[i] - SERVES[i])), b = clamp((t - HITS[i]) / (SMACK[i] - HITS[i]));
    if (t < SERVES[i] || b >= 1) continue;
    const [x, y] = b > 0 ? [mix(RACKET[0], CHEEK[0], b), mix(RACKET[1], CHEEK[1], b) - 60 * Math.sin(Math.PI * b)] : [mix(SUN_AT[0] - 160, RACKET[0], a), mix(SUN_AT[1] + 80, RACKET[1], a * a)];
    c.save(); c.globalAlpha = 0.5; pen(c, new Path2D(b > 0 ? `M${mix(x, RACKET[0], 0.7)},${mix(y, RACKET[1], 0.7)} L${x},${y}` : `M${x + 6},${y - 130} L${x},${y - 20}`), 26, '#FFD233'); c.restore();
    at(c, x, y, { rot: t * 18 }, () => uv(c, 0, 58, 0.66, { mood: b > 0 ? 'sly' : 'happy', arms: [2.4, 2.4] }));
  }
  SMACK.forEach((x) => powder(c, t, x, CHEEK[0] + 14, CHEEK[1], { r: 96, n: 10, dur: 0.3, color: '#FFD233' }));
  score(c, 218, 1374, 0.84, ['0', '15', '30', 'WIN'][n], 0, Math.exp(-Math.max(0, t - last) * 9) * (n > 0));
  slamWords(c, 'SNOW BOUNCES IT', t, W('n-5', 0), { y: 262, size: 120, box: WHITE });
  slamWords(c, 'RIGHT BACK', t, W('n-5', 4), { y: 402, size: 132, box: RED_LINE, color: WHITE });
}

// 6. A doorman who works: SPF 30. The goggles are off now, and the mark is there to stay.
const DOOR = () => stand({ x: 540, eyes: 812, k: 0.72 });
const LANDED = V['n-6'] + 0.2, NOPE = W('n-6', 2);
function doorScene(c, img, t, pic, o = {}) {
  mountain(c, { base: 1060 });
  sun(c, 938, 640, 96, { mood: 'mad', look: [-0.6, 0.8], t, chain: false });
  him(c, img, pic, DOOR(), o);
  drift(c, 1478);
}
function doorman(c, img, t) {
  const come = clamp((t - V['n-6'] + 0.06) / 0.26), stopped = t >= LANDED + 0.12, walk = clamp((t - V['n-6'] + 0.1) / 0.42);
  doorScene(c, img, t, '05-soft-smile-cut', { shine: (t - V['n-6'] - 0.45) / 0.5 });
  [0, 1, 2].forEach((i) => { const x = mix(-330, 98, walk) + i * 118 - (stopped ? 26 * eo((t - LANDED - 0.12) / 0.2) * (i === 2 ? 1 : 0.4) : 0); uv(c, x, 1502, 1.16, { run: walk < 1 ? t * 7 + i * 0.4 : null, mood: t > NOPE ? 'sad' : stopped ? 'shock' : 'sly', arms: t > NOPE ? [0.15, 0.15] : stopped ? [2.4, 2.4] : [0.9, 0.9], look: [0.8, -0.3] }); });
  at(c, 0, 1512, { k: 0.62 }, () => rope(c, 74, 640, 0, 46, 14 * ring(t, LANDED, 40)));
  tube(c, mix(1240, 706, come), 1500 - 150 * Math.sin(Math.PI * come), 0.84, { rot: 0.35 * (1 - come), mood: t > LANDED + 0.06 && t < NOPE - 0.04 ? 'stop' : 'guard', sq: 0.12 * ring(t, LANDED) });
  powder(c, t, LANDED, 706, 1490, { r: 220 });
  excuse(c, ['NOT TONIGHT.'], 288, 1232, (t - NOPE) / 0.2, { to: [592, 1240], w: 410, size: 76, side: true });
  chip(c, t, [[V['n-6'] + 0.25, 'AMERICAN ACADEMY OF DERMATOLOGY']], { x: 540, y: 156, size: 28 });
  slamWords(c, 'SPF 30', t, V['n-6'], { y: 262, size: 146, box: CYAN });
  slamWords(c, 'OR MORE', t, W('n-6', 2), { y: 402, size: 112, box: WHITE });
}

// 7. He can only do two hours: the tired one goes, a fresh one takes the door.
const SWAPS = [W('n-6', 5) + 0.16, W('n-6', 7) + 0.18], CLOCK = ['10 AM', '12 PM', '2 PM'];
function shifts(c, img, t) {
  const n = count(SWAPS, t), since = t - (SWAPS[n - 1] ?? AGAIN - 0.3), next = SWAPS[n] ?? 1e9, worn = t > next - 0.36;
  doorScene(c, img, t, '05-soft-smile-cut');
  const brave = worn ? smooth(t, next - 0.36, next - 0.05) : 0, scared = n > 0 ? 1 - smooth(since, 0, 0.16) : 0;
  uv(c, 452 + 66 * (brave || scared), 1502 - 46 * Math.sin(Math.PI * clamp(since / 0.2)) * (n > 0), 1.05, { mood: brave ? 'sly' : since < 0.35 && n ? 'shock' : 'sad', run: brave > 0 && brave < 1 ? t * 7 : null, look: [0.9, 0], arms: since < 0.35 && n ? [2.5, 2.5] : [0.7, 0.7] });
  if (n > 0 && since < 0.4) tube(c, mix(706, 1300, eo(since / 0.35)), 1500 - 80 * Math.sin(Math.PI * clamp(since / 0.35)), 0.84, { mood: 'tired', rot: 1.3 * eo(since / 0.35) });
  const pop = n > 0 ? eb((since + 0.02) / 0.2) : 1; // up out of the snow, never past his face
  c.save();
  c.beginPath(); c.rect(0, 0, 1080, 1502); c.clip();
  tube(c, 706, mix(1920, 1500, pop), 0.84, { mood: worn ? 'tired' : 'guard', sq: n > 0 ? 0.1 * ring(t, SWAPS[n - 1] + 0.1) : worn ? 0.02 * Math.sin(t * 9) : 0, nod: worn ? 1 : 0 });
  c.restore();
  if (worn) [0, 1].forEach((i) => { const q = (t - next + 0.36) / 0.36 - i * 0.35; if (q > 0) letters(c, 'Z', 838 + i * 58 + 16 * q, 1138 - i * 74 - 40 * q, 70 + i * 30, INK); });
  SWAPS.forEach((x) => powder(c, t, x + 0.02, 706, 1490, { r: 230 }));
  shift(c, 212, 1316, 0.94, CLOCK[n], n > 0 ? eb(since / 0.2) : 1, -0.03 + 0.04 * ring(t, SWAPS[n - 1] ?? -9));
  slamWords(c, 'AGAIN EVERY', t, AGAIN, { y: 262, size: 122, box: WHITE });
  slamWords(c, '2 HOURS', t, W('n-6', 6), { y: 402, size: 140, box: YELLOW });
}

// 8. Protect the face: the sun itself tries the door. Then train it: the same face, three reps, and the sun wants to join.
const CLOSE = (t) => stand({ x: 540, eyes: 800, k: 0.8 * mix(1, 1.04, eo((t - V['n-7']) / 2.4)) });
function big(c, img, t, pic, sunny, tubey, o) {
  mountain(c, { base: 1100 });
  him(c, img, pic, CLOSE(t), o);
  drift(c, 1484);
  sunny();
  tubey();
}
const SHOVE = W('n-7', 0) + 0.3;
function protect(c, img, t) {
  const s = t - V['n-7'], back = eo((t - SHOVE) / 0.25);
  big(c, img, t, '01-front-cut', () => sun(c, mix(mix(-160, 196, eo(s / 0.3)), 112, back) + jolt(t, SHOVE, 10), 1330, 128, { mood: back > 0 ? 'shock' : 'smug', look: [0.9, -0.2], t }),
    () => tube(c, mix(1300, mix(620, 590, Math.sin(Math.PI * clamp((t - SHOVE + 0.1) / 0.3))), eo((s + 0.05) / 0.28)), 1506, 0.84, { mood: 'stop', sq: 0.05 * ring(t, SHOVE) }), { shine: (t - W('n-7', 2)) / 0.5 });
  slamWords(c, 'PROTECT', t, W('n-7', 0), { y: 200, size: 122, box: WHITE });
  slamWords(c, 'THE FACE', t, W('n-7', 2) - 0.1, { y: 336, size: 126, box: CYAN });
}
const REPS = [0, 1, 2].map((i) => TRAIN + 0.16 + i * ((V['n-8'] - TRAIN - 0.1) / 3)), HELD_FOR = (V['n-8'] - TRAIN) / 3 - 0.16;
function train(c, img, t) {
  const n = count(REPS, t), on = n > 0 && t < REPS[n - 1] + HELD_FOR;
  big(c, img, t, on ? '05-fish-cut' : '05-soft-smile-cut', () => sun(c, 150, 1330 - 14 * (on ? 1 : 0), 128, { mood: on && n > 1 ? 'pout' : 'shock', look: [0.8, -0.8], t }),
    () => tube(c, 690, 1506, 0.84, { mood: 'stop', nod: on ? 1 : 0, sq: on ? 0.03 : 0, hold: (d) => at(d, 0, -96, { rot: -0.05 }, () => { ink(d, 'M-112,-64 H112 V64 H-112 Z', { fill: '#FFD233', line: 9 }); letters(d, `REP ${Math.max(1, n)}`, 0, 0, 104, INK); pen(d, 'M0,68 V110', 16); }) }), {});
  slamWords(c, 'THEN', t, TRAIN, { y: 200, size: 104, box: WHITE });
  slamWords(c, 'TRAIN IT', t, W('n-7', 4), { y: 336, size: 138, box: YELLOW });
}

// 9. The App Store card with Cole, mark and all. Then the vote: the tube says every day, the sun has another idea.
const ASK = W('n-8', 2) - 0.04, DAY = W('n-8', 3), NEVER = W('n-8', 6) - 0.04;
const CARD = () => stand({ x: 540, eyes: 800, k: 0.72 });
const sign = (c, x, y, lines, color, p, rot = 0) => { if (p > 0) at(c, x, y, { k: eb(p), rot }, () => { pen(c, 'M0,60 V240', 24); pen(c, 'M0,60 V240', 11, '#C98A4B'); const h = lines.length * 47 + 20; ink(c, `M-132,${-h} H132 V${h} H-132 Z`, { fill: color, line: 9 }); lines.forEach((s, i) => letters(c, s, 0, (i - (lines.length - 1) / 2) * 92, 92, color === RED_LINE ? WHITE : INK, { maxW: 230 })); }); };
function end(c, img, t) {
  const g = c.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, 'rgb(211, 223, 241)'); g.addColorStop(1, 'rgb(180, 198, 227)');
  c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  him(c, img, t < ASK ? '05-soft-smile-cut' : '04-smile-cut', CARD(), { shine: Math.max((t - V['n-8'] - 0.3) / 0.5 * (t < V['n-8'] + 0.8), (t - NEVER - 0.75) / 0.5) });
  const a = eo((t - DAY + 0.06) / 0.24), b = eo((t - NEVER + 0.06) / 0.24), hop = 16 * Math.abs(Math.sin((t - NEVER) * 9));
  if (a > 0) { sign(c, 146, 850 + 460 * (1 - a), ['EVERY', 'DAY'], CYAN, 1, -0.05 + 0.02 * Math.sin(t * 7)); tube(c, 150, mix(1660, 1300, a), 0.6, { mood: 'guard', sq: 0.08 * ring(t, DAY + 0.15) }); }
  if (b > 0) { sign(c, 926, 826 + 460 * (1 - b) - hop, ['NEVER!'], RED_LINE, 1, 0.05 + 0.06 * Math.sin(t * 13)); sun(c, 926, mix(1440, 1074, b) - hop, 82, { mood: t > NEVER + 0.45 ? 'beg' : 'laugh', look: [-0.6, 0], t, chain: false }); }
  c.save();
  c.translate(500, 1330); c.scale(0.92, 0.92); c.translate(-540, -1330);
  storeCard(c, img.icon, { y: 1330, pop: popIn(t, V['n-8'] + 0.08, 0.4), name: APP_NAME });
  c.restore();
  slamWords(c, 'ON THE APP STORE', t, V['n-8'] + 0.2, { y: 1176, size: 88, box: INK, color: WHITE });
  if (t < ASK) slamWords(c, "THAT'S FACEREP", t, W('n-8', 1) - 0.1, { y: 230, size: 116, box: CYAN });
  else { slamWords(c, 'SUNSCREEN', t, ASK, { y: 214, size: 108, box: WHITE }); slamWords(c, 'EVERY DAY OR NEVER?', t, DAY, { y: 340, size: 100, box: YELLOW }); }
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ["You're getting", '*burned.*', 'In *winter.*'],
  'n-2': ["But it's *cloudy.*"],
  'n-3': ['Up to', '*80 percent*', 'of *UV* can', 'still *get through.*'],
  'n-4': ["But it's *cold.*"],
  'n-5': ['*Snow* bounces', 'the *sun*', '*right back*', 'at *you.*'],
  'n-6': ['*SPF 30*', 'or *more.*', 'Again *every*', '*two hours* outside.'],
  'n-7': ['*Protect*', 'the *face.*', 'Then *train it.*'],
  'n-8': ["That's *FaceRep.*", '*Sunscreen:*', '*every day,*', 'or *never?*'],
}, WORDS, V, 0.8), SHOTS.map(([from]) => from));
const CAPTION = { y: 1555, size: 86 };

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
const CAMS = new Map([[hook, HOOKED], [cloudy, EXCUSE], [through, BELOW], [cold, COLD], [tennis, COURT], [doorman, DOOR], [shifts, DOOR], [protect, CLOSE], [train, CLOSE], [end, CARD]]);
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i];
  return { shot: shot.name, start, end: shotEnd(i), face: faceBoxes(CAMS.get(shot)(t), [hook, cold, tennis, end].includes(shot) ? GRIN : CALM) };
}

const LAST = END('n-8') + 0.8;
export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['01-front-cut', '02-stiff-cut', '04-smile-cut', '05-fish-cut', '05-soft-smile-cut'],
  stills: [0, ON - 0.12, ON + 0.35, OFF + 0.12, REVEAL + 0.35, V['n-2'] + 0.6, X1 + 0.2, V['n-3'] + 0.9, W('n-3', 9) + 0.1, V['n-4'] + 0.6, X2 + 0.25, HITS[0] - 0.12, HITS[0] + 0.12, HITS[1] + 0.02, SMACK[2] + 0.3,
    LANDED + 0.2, NOPE + 0.4, AGAIN + 0.25, SWAPS[0] + 0.1, SWAPS[0] + 0.3, SWAPS[1] + 0.4, SHOVE - 0.05, SHOVE + 0.35, REPS[0] + 0.1, REPS[2] + 0.1, W('n-8', 1) + 0.3, DAY + 0.3, NEVER + 0.35, NEVER + 1].map(round2),
  cues: { // for page/sound.js: the beat, the hits, the whooshes. It stops before the goggles come off, and at each excuse.
    hits: [0, ON, W('n-1', 2), REVEAL, X1, W('n-3', 7), X2, W('n-5', 4), LANDED, W('n-6', 6), SHOVE, W('n-7', 4), V['n-8'], ASK],
    cuts: [V['n-2'], V['n-3'], V['n-4'], V['n-5'], V['n-6'], V['n-7'], V['n-8']],
    dings: [REVEAL + 0.14, W('n-8', 1)],
    ticks: [],
    scratches: [W('n-1', 2) + 0.4],
    quiet: [[W('n-1', 2) + 0.4, REVEAL], [V['n-2'], X1], [V['n-4'], X2]],
    end: LAST,
  },
  comic: { // for page/comic/mix.js: [effect, when, options]
    list: [
      ['swish', ON - 0.24, { len: 0.18 }], ['elastic', ON], ['laugh', ON + 0.22], ['sizzle', W('n-1', 2), { len: 0.55 }], ['stretch', OFF - 0.14, { len: 0.2 }], ['pop', OFF + 0.08], ['ting', REVEAL + 0.14], ['laugh', REVEAL + 0.5],
      ['thud', V['n-2'] + 0.08, { soft: true }], ['buzzer', X1], ['laugh', X1 + 0.2, { short: true }],
      ['feet', V['n-3'], { len: 0.35 }], ...GOING.map((i) => ['pop', DIVE(i) + 0.02]), ...LANDS.map((x, i) => ['marker', x, { up: i }]),
      ['chatter', V['n-4'] + 0.04, { len: 0.8 }], ['buzzer', X2], ['laugh', X2 + 0.2, { short: true }],
      ...HITS.map((x) => ['tock', x]), ...SMACK.flatMap((x) => [['thud', x], ['sizzle', x + 0.02, { len: 0.16 }]]), ['referee', SMACK[2] + 0.16], ['squeal', SMACK[2] + 0.4, { mood: 'yay' }],
      ['feet', V['n-6'] - 0.02, { len: 0.3 }], ['swish', V['n-6'], { len: 0.16 }], ['thud', LANDED], ['nope', NOPE], ['squeal', NOPE + 0.42, { mood: 'aww' }],
      ...SWAPS.flatMap((x) => [['steam', x - 0.36, { len: 0.26 }], ['pop', x], ['lift', x + 0.06]]),
      ['feet', V['n-7'], { len: 0.28 }], ['thud', SHOVE], ['boing', SHOVE + 0.03],
      ...REPS.map((x, i) => ['flex', x, { up: i }]), ['kiss', REPS[1] + 0.06],
      ['pop', V['n-8'] + 0.08], ['ting', V['n-8'] + 0.5], ['pop', DAY], ['pop', NEVER], ['laugh', NEVER + 0.08], ['ting', NEVER + 0.95],
    ],
  },
  makeSound: comicSound,
  voice: Object.entries(V).map(([id, from]) => ({ id, at: from })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
