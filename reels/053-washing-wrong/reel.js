// "You're washing your face wrong" (script.md): his face is a dirty pan, and he cleans it like one. A frying pan with Cole's own hair, brows and
// blue eyes stands in for his face in the sink, so the steel brush, the drill, the washcloth and the towel all work on the pan and nothing touches
// Cole. It gets better treatment with every tip, until it shines like a mirror and he sees himself in it. FaceRep only in the last line.
// Cole, the 2D cartoon guy: 042's, 047's and 048's own pictures; no new AI picture. Drawn in code: /page/cole/ (shared), /page/pan/ (this reel's).
// Render: node reels/render.mjs reels/053-washing-wrong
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
import { at, pen, rnd } from '/page/cole/ink.js';
import { cross, right, wrong } from '/page/cole/marks.js';
import { grip } from '/page/cole/hand.js';
import { RIM, bubble, drips, foam, room, sink, steam, tap, thermometer } from '/page/pan/kitchen.js';
import { WEAR, pan } from '/page/pan/pan.js';
import { DRILL_WHEEL, brush, cloth, drill, empty, glove, pad, strap, tips } from '/page/pan/hands.js';
import { board, curl, drop, glint, lobster, noise, rubberDuck, says, soap } from '/page/pan/friends.js';
import { comicSound } from '/page/comic/mix.js';

await fontsReady();

// ---- Timing -----------------------------------------------------------------------------------------------------------
const WORDS = {
  'n-1': [["You're",0.04,0.38],["washing",0.38,0.8],["your",0.8,1.02],["face",1.02,1.34],["wrong.",1.34,1.72],["You're",2,2.3],["scrubbing",2.3,2.8],["it",2.8,2.96],["like",2.96,3.24],["a",3.24,3.36],["pan.",3.36,3.76]],
  'n-2': [["Too",0.04,0.26],["hot.",0.26,0.6]],
  'n-3': [["Use",0.04,0.28],["lukewarm",0.28,0.86],["water.",0.86,1.26]],
  'n-4': [["Too",0.04,0.26],["rough.",0.26,0.62]],
  'n-5': [["Fingertips,",0.04,0.7],["not",1.06,1.26],["a",1.26,1.38],["washcloth.",1.38,1.94]],
  'n-6': [["Morning,",0.04,0.5],["night,",0.74,1.08],["and",1.3,1.48],["after",1.48,1.8],["you",1.8,1.98],["sweat.",1.98,2.36]],
  'n-7': [["Don't",0.04,0.28],["rub",0.28,0.52],["it",0.52,0.68],["dry.",0.68,1]],
  'n-8': [["Pat",0.04,0.3],["it.",0.3,0.52]],
  'n-9': [["Clean",0.04,0.32],["face?",0.32,0.72],["Now",1.06,1.28],["train",1.28,1.56],["it.",1.56,1.78]],
  'n-10': [["That's",0.04,0.3],["FaceRep.",0.3,0.86],["Be",1.2,1.36],["honest:",1.36,1.8],["hand",1.96,2.2],["soap?",2.2,2.5]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { gap: 0.12, after: { 'n-2': 0.75, 'n-3': 0.2, 'n-4': 0.45, 'n-5': 0.25, 'n-6': 0.25, 'n-7': 0.2, 'n-8': 1.2, 'n-9': 0.75 }, hold: 1.5 });
const LOOP = 0.3;

// ---- Shots ------------------------------------------------------------------------------------------------------------
const SCRUB = W('n-1', 5), PAN = W('n-1', 10), HOT = W('n-2', 1), LUKE = W('n-3', 1), ROUGH = W('n-4', 1), NOT = W('n-5', 1), CLOTH = W('n-5', 3);
const MORNING = V['n-6'], NIGHT = W('n-6', 1), SWEAT = W('n-6', 2), DRY = W('n-7', 3), PAT = W('n-8', 0), NOW = W('n-9', 2), ASK = W('n-10', 2);
const SHOTS = [[0, hook], [SCRUB - 0.05, scrub], [V['n-2'], hot], [V['n-3'], luke], [V['n-4'], rough], [V['n-5'], fingers], [NOT - 0.05, washcloth], [MORNING, morning], [NIGHT - 0.05, night], [SWEAT - 0.05, sweat], [V['n-7'], rub], [V['n-8'], patting], [V['n-9'], clean], [NOW - 0.04, train], [V['n-10'], end]];
const FLASHED = [scrub, hot, luke, rough, fingers, morning, night, sweat, rub, clean, end];
const shotAt = (t) => SHOTS.findLastIndex(([x]) => t >= x);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;
const jolt = (t, x, px, d = 0.35) => (t < x || t > x + d ? 0 : Math.sin((t - x) * 95) * px * (1 - (t - x) / d));

// He stands behind the sink: his chin is at 968, so what happens at the pan never touches his face. All that is at the sink is drawn 1.17 times
// bigger than its numbers say (near), so it can be read on a phone.
const HIM = stand({ eyes: 620, k: 0.85 }), P = [540, 1230], K = 0.94, BIG = 1.17;
const near = (c, fn) => { c.save(); c.translate(540, 976); c.scale(BIG, BIG); c.translate(-540, -1012); fn(); c.restore(); };
const wide = (t) => lens(1, 540, 1200);
const lines = (c, x, y, n, r, seed, color = '#FFD233') => { // sparks off the steel
  let d = '';
  for (let i = 0; i < n; i++) { const a = Math.PI * 2 * rnd(seed + i), from = r * (0.3 + 0.3 * rnd(seed + i + 9)), to = from + r * (0.35 + 0.5 * rnd(seed + i + 5)); d += `M${x + Math.cos(a) * from},${y + Math.sin(a) * from * 0.8} L${x + Math.cos(a) * to},${y + Math.sin(a) * to * 0.8} `; }
  const p = new Path2D(d);
  pen(c, p, 15); pen(c, p, 7, color);
};
const flecks = (c, t, x, y, n = 7, pace = 2.2) => { for (let i = 0; i < n; i++) { const u = (t * pace + rnd(i)) % 1, a = -Math.PI * (0.02 + 0.46 * rnd(i + 20 + Math.floor(t * pace + rnd(i)))); const px = x + Math.cos(a) * 190 * u, py = y + Math.sin(a) * 110 * u + 170 * u * u; if (py > 1040) foam(c, [[px, py, 15 * (1 - 0.6 * u)]]); } };
/** The kitchen, him, then what is at the sink, then the sink's front with its foam. */
function kitchen(c, t, img, him, stuff, { cam = wide(t), wall = {}, behind = null, suds = 1, air = 12 } = {}) {
  camera(c, cam, () => {
    room(c, t, { air, ...wall });
    behind?.();
    cole(c, img[him], HIM);
    near(c, () => { stuff(); sink(c, t, { suds }); drips(c, t); });
  });
}
const heldPan = (c, t, x, y, o = {}) => { // the pan in his left glove
  const hand = [x - 292 * (o.k ?? K), y + 34];
  glove(c, ...hand, { k: 0.72, rot: 0.02, arm: 0.1, bar: () => at(c, 0, 0, { k: 1 / 0.72 }, () => pan(c, x - hand[0], y - hand[1], { k: K, t, handle: -0.12, ...o })) });
};
const brushIn = (c, x, y, bend, rot = 0) => glove(c, x, y, { k: 0.74, rot: -1.45 + rot, arm: -0.12, bar: () => at(c, 0, 0, { rot }, () => brush(c, { bend })) });

// 1. The cover and hook: he is doing the dishes, and one of the dishes is his face.
const WRONG = W('n-1', 4);
const hookCam = (t) => ({ ...lens(mix(1, 1.04, eo(t / SCRUB)), 540, 700), sx: 540 + jolt(t, WRONG, 9, 0.35) });
function hook(c, img, t) {
  const s = Math.sin(t * 30), y = 34 * s;
  kitchen(c, t, img, '01-front-cut', () => {
    heldPan(c, t, P[0] - 14 + 6 * Math.cos(t * 30), P[1] + 5 * s, { eyes: t > WRONG ? 'ouch' : 'open', look: [0.7, 0], mouth: t > WRONG ? 'ouch' : 'flat', rot: 0.03 * s });
    brushIn(c, 772, 1318 + y, Math.cos(t * 30), -0.1);
    foam(c, [[676, 1170 + y * 0.5, 22], [696, 1204 + y * 0.4, 28], [672, 1246 + y * 0.3, 22], [700, 1284 + y * 0.3, 26]]);
    flecks(c, t, 700, 1200, 5);
  }, { cam: hookCam(t) });
  slamWords(c, "YOU'RE WASHING", t, -1, { y: 346, size: 106, box: YELLOW });
  slamWords(c, 'YOUR FACE WRONG', t, t < W('n-1', 3) ? -1 : W('n-1', 3), { y: 466, size: 104, box: RED_LINE, color: WHITE });
}

// 2. Like a pan: faster, with sparks. The little pans on the wall can't look.
const PAN_X = PAN + 0.14;
const scrubCam = (t) => ({ ...lens(1.025 + 0.02 * eo((t - SCRUB) / 1), 540, 660), sx: 540 + 3 * Math.sin(t * 61) + jolt(t, PAN_X, 10, 0.3) });
function scrub(c, img, t) {
  const stop = t > PAN_X + 0.02, w = stop ? 0 : t * mix(38, 52, clamp(t - SCRUB)), s = Math.sin(w), y = stop ? 0 : 46 * s;
  kitchen(c, t, img, stop ? '02-stiff-cut' : '01-front-cut', () => {
    heldPan(c, t, P[0] + (stop ? 0 : 11 * Math.cos(w)), P[1] + (stop ? 0 : 7 * s), { eyes: stop ? 'dizzy' : 'ouch', mouth: stop ? 'oh' : 'yell', rot: stop ? 0.04 * Math.sin(t * 7) : 0.05 * s });
    if (!stop) lines(c, 690, 1220 + y * 0.5, 9, 120, Math.floor(t * 20) * 13);
    brushIn(c, 760, 1322 + y, stop ? 0.2 : Math.cos(w), -0.1);
    foam(c, [[668, 1172 + y * 0.6, 24], [698, 1206 + y * 0.5, 32], [664, 1248 + y * 0.4, 24], [700, 1286 + y * 0.3, 28]]);
    if (!stop) flecks(c, t, 700, 1200, 10, 3);
  }, { cam: scrubCam(t), wall: { shut: true } });
  wrong(c, 'LIKE A PAN', t, W('n-1', 6), PAN_X, { y: 280, size: 146 });
}

// 3. Too hot: even the lobster gets out.
const NOPE = HOT + 0.36, LEAVE = NOPE + 0.5;
const hotCam = (t) => ({ ...wide(t), sx: 540 + jolt(t, HOT, 8, 0.3) });
function hot(c, img, t) {
  const s = t - V['n-2'], level = mix(0.55, 1, smooth(t, V['n-2'], HOT + 0.1)), out = clamp((t - LEAVE) / 0.36), jump = Math.sin(Math.PI * clamp((t - NOPE + 0.06) / 0.28)) * 34;
  kitchen(c, t, img, '02-stiff-cut', () => {
    thermometer(c, t, 184, 1338, level, { k: 0.98, shake: smooth(t, HOT - 0.1, HOT + 0.1) });
    if (level > 0.97) for (let i = 0; i < 5; i++) { const u = (t * 2.4 + i / 5) % 1; drop(c, 184 + (i - 2) * 34 * u, 902 - 90 * u + 170 * u * u, 0.8 * (1 - 0.4 * u), (i - 2) * 0.3); }
    tap(c, t, eo(s / 0.12), { hot: true });
    steam(c, t, [452, 640], { from: 1330, to: 1080, k: 0.72, a: smooth(s, 0, 0.3) });
    lobster(c, t, 800 + 380 * out, 1366 - jump - 170 * Math.sin(Math.PI * out * 0.9) - 40 * out, { k: 0.86, mood: t < NOPE - 0.1 ? 'calm' : 'nope', claws: t < NOPE - 0.1 ? 0.2 : 1, legs: t > NOPE ? t * 3 : 0, rot: 0.24 * out });
    if (out < 0.35) says(c, 'NOPE.', 822, 1040, clamp((t - NOPE) / 0.16), { w: 224, h: 100, to: [806, 1130] });
  }, { cam: hotCam(t), behind: () => steam(c, t, [60, 250, 850, 1010], { from: 1330, to: 640, k: 1.15, a: smooth(s, 0, 0.35) }), air: 0, wall: { see: [0.8, 0.8] } });
  wrong(c, 'TOO HOT', t, V['n-2'], HOT + 0.12, { y: 280, size: 150 });
}
// 4. Lukewarm: the red comes down into the good zone, and he is back, with his duck.
function luke(c, img, t) {
  const s = t - V['n-3'], cool = smooth(t, V['n-3'] - 0.05, LUKE + 0.1), good = t > LUKE + 0.12, back = eb(s / 0.3), bob = 7 * Math.sin(t * 4.5);
  kitchen(c, t, img, good ? '05-soft-smile-cut' : '01-front-cut', () => {
    thermometer(c, t, 184, 1338, mix(1, 0.52, cool), { k: 0.98 * (1 + 0.1 * Math.exp(-Math.max(0, t - LUKE - 0.12) * 9) * good), good });
    tap(c, t, 0.8, { hot: false });
    lobster(c, t, 800, mix(1700, 1392, back) + bob, { k: 0.86, mood: 'bliss', claws: 0.12, duck: true });
  }, { wall: { see: [0.6, 0.8] } });
  chip(c, t, [[LUKE - 0.1, 'SOURCE: AAD.ORG']], { x: 540, y: 190, size: 32 });
  right(c, t, ['USE LUKEWARM', V['n-3']], ['WATER', W('n-3', 2)], { y: 300, sizes: [118, 130] });
}

// 5. Too rough: now he has a drill.
const roughCam = (t) => ({ ...wide(t), sx: 540 + (t < ROUGH + 0.3 ? 5 * Math.sin(t * 70) : 0) });
const DRILL_STOPS = ROUGH + 0.42;
function rough(c, img, t) {
  const on = t < DRILL_STOPS, spin = on ? t : DRILL_STOPS + 0.05 * eo((t - DRILL_STOPS) / 0.4), away = 60 * eo((t - DRILL_STOPS) / 0.25), hx = 822 + away + (on ? 4 * Math.sin(t * 88) : 0), hy = 1312;
  kitchen(c, t, img, '02-stiff-cut', () => {
    heldPan(c, t, P[0] + (on ? 7 * Math.sin(t * 77) : 0), P[1] + (on ? 5 * Math.cos(t * 83) : 0), { eyes: on ? 'ouch' : 'dizzy', mouth: on ? 'yell' : 'oh', rot: on ? 0.03 * Math.sin(t * 66) : 0.05 * Math.sin(t * 7) });
    const wx = hx + DRILL_WHEEL[0] * 0.74, wy = hy + DRILL_WHEEL[1] * 0.74;
    if (on) lines(c, wx - 40, wy, 14, 190, Math.floor(t * 24) * 17);
    glove(c, hx, hy, { k: 0.74, rot: -1.5, arm: -0.1, bar: () => drill(c, spin) });
    if (on) lines(c, wx - 46, wy, 6, 120, Math.floor(t * 24) * 23, '#FFFFFF');
  }, { cam: roughCam(t), wall: { shut: true }, air: 8 });
  wrong(c, 'TOO ROUGH', t, V['n-4'], ROUGH + 0.14, { y: 280, size: 148 });
}

// 6. Fingertips: the gloves come off, and the pan is as happy as a dog. Its handle wags.
const rubAt = (t, i) => [13 * Math.cos(t * 9 + i), 13 * Math.sin(t * 9 + i)];
const scratched = (c, t, o = {}) => {
  pan(c, P[0], P[1] + 4 * Math.sin(t * 9), { k: K, t, eyes: 'bliss', mouth: 'melt', dirt: 0.35, handle: -0.12 + 0.2 * Math.sin(t * 24), rot: 0.045 * Math.sin(t * 9), ...o });
};
function fingers(c, img, t) {
  const s = t - V['n-5'], come = eo(s / 0.22), off = clamp((s + 0.04) / 0.55);
  kitchen(c, t, img, '05-soft-smile-cut', () => {
    scratched(c, t);
    foam(c, [[-122, 44, 26], [-146, 8, 20], [-104, 78, 22], [122, 44, 26], [146, 8, 20], [104, 78, 22], [-42, -172, 22], [0, -182, 27], [42, -170, 20]].map(([x, y, r], i) => [P[0] + x * 1.02 + 3 * Math.sin(t * 9 + i), P[1] + y + 3 * Math.cos(t * 9 + i), r * eb((s - 0.08 - i * 0.02) / 0.2)]));
    for (const [m, i] of [[-1, 0], [1, 2]]) { const [dx, dy] = rubAt(t, i); tips(c, P[0] + m * (128 + 190 * (1 - come)) + m * dx, P[1] + 22 + 150 * (1 - come) + dy, { k: 0.62, rot: -m * 0.95, flip: m < 0, press: 0.5 + 0.5 * Math.sin(t * 9 + i), t }); }
    for (const [m, r] of [[-1, 5], [1, -4]]) if (off < 1) empty(c, 540 + m * mix(300, 560, off), 1240 - 330 * Math.sin(off * 2.2) * 0.8, 0.62, r * off);
  });
  chip(c, t, [[V['n-5'] + 0.1, 'SOURCE: AAD.ORG']], { x: 540, y: 210, size: 32 });
  slamWords(c, 'FINGERTIPS', t, V['n-5'], { y: 344, size: 144, box: CYAN });
}
// 7. Not a washcloth: it lands with a slap.
const SLAP = CLOTH + 0.06;
const slapCam = (t) => ({ ...wide(t), sy: 1200 + jolt(t, SLAP, 12, 0.3) });
function washcloth(c, img, t) {
  const fly = clamp((t - NOT + 0.05) / (SLAP - NOT + 0.05)), hit = t >= SLAP, s = t - SLAP, squash = hit ? 0.13 * Math.exp(-s * 9) * Math.cos(s * 32) : 0;
  kitchen(c, t, img, hit ? '02-stiff-cut' : '05-soft-smile-cut', () => {
    if (hit) pan(c, P[0], P[1] + 14 * Math.exp(-s * 8), { k: K, t, eyes: 'half', look: [0, 0.3], mouth: 'flat', dirt: 0.35, handle: 0.18 * eo(s / 0.2) - 0.12 });
    else scratched(c, t, { handle: -0.12 + 0.2 * Math.sin(t * 24) * (1 - fly), eyes: fly > 0.55 ? 'open' : 'bliss', look: [1, -0.5], mouth: fly > 0.55 ? 'oh' : 'melt' });
    if (hit) cloth(c, P[0] + 6, P[1] - 132 + 22 * eo(s / 0.7), { k: 0.98, rot: 0.05, sag: 0.24 + 0.2 * eo(s / 0.5) - squash });
    else cloth(c, mix(1230, P[0] + 6, fly), mix(1330, P[1] - 132, fly) - 40 * Math.sin(Math.PI * fly), { k: 0.86, rot: mix(2.4, 0.05, fly), sag: 0.2 });
    if (hit && s < 0.45) for (let i = 0; i < 10; i++) { const m = i % 2 ? 1 : -1, u = s / 0.45, r = rnd(i); drop(c, P[0] + m * (120 + (90 + 170 * r) * u), 1120 - 60 * r * u + 210 * u * u, 1.3 * (1 - 0.5 * u), -m * 1.1); }
    for (const m of [-1, 1]) { const go = eo((t - NOT + 0.05) / 0.3); if (go < 1) tips(c, P[0] + m * (128 + 260 * go), P[1] + 22 + 240 * go, { k: 0.62, rot: -m * 0.95, flip: m < 0, t }); }
  }, { cam: slapCam(t) });
  wrong(c, 'A WASHCLOTH', t, NOT, SLAP + 0.12, { y: 280, size: 138 });
}

// 8. Morning, night, and after you sweat: the pan has a life.
const mini = (c, t, x, y, done, i) => { // a tick for each, on the front of the sink
  at(c, x, y, { k: 0.72 + 0.36 * Math.exp(-Math.max(0, t - done) * 9) * (t >= done) }, () => {
    pen(c, 'M-0.1,0 h0.2', 92); pen(c, 'M-0.1,0 h0.2', 78, t >= done ? '#22A95A' : '#D7E3EC');
    if (t >= done) { pen(c, 'M-18,2 L-5,16 L20,-14', 13, '#FFFFFF'); return; }
    at(c, 0, 0, { k: 0.9 }, () => { c.font = '44px Anton'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#7C92A3'; c.fillText(String(i + 1), 0, 3); });
  });
};
const TICKS = [W('n-6', 0) + 0.2, NIGHT + 0.16, W('n-6', 5) + 0.1];
const ticks = (c, t) => TICKS.forEach((x, i) => mini(c, t, 424 + i * 116, 1410, x, i));
const ride = (t, x) => 12 * Math.exp(-Math.max(0, t - x) * 7) * Math.cos((t - x) * 26);
function morning(c, img, t) {
  kitchen(c, t, img, '05-soft-smile-cut', () => {
    pan(c, P[0], P[1] + ride(t, MORNING), { k: K, t, eyes: 'half', look: [0, 0.2], mouth: 'smile', dirt: 0.15, over: () => foam(c, [[-104, 78, 24], [-70, 112, 32], [-26, 126, 36], [24, 126, 36], [70, 112, 32], [104, 78, 24]].map(([x, y, r], i) => [x, y + 2 * Math.sin(t * 8 + i), r])) });
  }, { wall: { see: [0.8, 0.6] } });
  ticks(c, t);
  slamWords(c, 'MORNING', t, MORNING, { y: 350, size: 160, box: YELLOW });
}
function night(c, img, t) {
  kitchen(c, t, img, '03-closed-cut', () => {
    pan(c, P[0], P[1] + 26 + ride(t, NIGHT - 0.05), { k: K * 0.94, t, eyes: 'shut', mouth: 'smile', hair: null, dirt: 0.1, rot: 0.04 * Math.sin(t * 3), over: () => WEAR.cap(c, t) });
  }, { wall: { day: 0, shut: true }, air: 8 });
  ticks(c, t);
  slamWords(c, 'NIGHT', t, NIGHT - 0.05, { y: 350, size: 170, box: CYAN });
}
function sweat(c, img, t) {
  const up = 0.5 - 0.5 * Math.cos((t - SWEAT) * 10.5);
  kitchen(c, t, img, '06-puff-cut', () => {
    at(c, P[0], P[1] + 4 * Math.sin(t * 21), { k: K }, () => { curl(c, -1, up); curl(c, 1, 1 - up); });
    pan(c, P[0], P[1] + 4 * Math.sin(t * 21), { k: K, t, eyes: 'ouch', mouth: 'puff', dirt: 0, handle: -1.45, over: () => WEAR.band(c) });
    for (let i = 0; i < 6; i++) { const u = (t * 1.5 + i / 6) % 1, m = i % 2 ? 1 : -1; drop(c, P[0] + m * (150 + 90 * u), P[1] - 120 - 60 * u + 170 * u * u, 1.25 * Math.sin(Math.PI * Math.min(1, u * 1.2 + 0.1)), m * 0.8); }
  }, { behind: () => { for (let i = 0; i < 6; i++) { const u = (t * 1.2 + i / 6) % 1, m = i % 2 ? 1 : -1; drop(c, 540 + m * (270 + 90 * u), 470 + 40 * i - 40 * u + 260 * u * u, 1.6 * Math.sin(Math.PI * u), m * 0.8); } }, wall: { see: [0.8, 0.6] }, air: 6 });
  ticks(c, t);
  slamWords(c, 'AFTER', t, SWEAT - 0.05, { y: 294, size: 116, box: WHITE });
  slamWords(c, 'YOU SWEAT', t, W('n-6', 4), { y: 440, size: 132, box: YELLOW });
}

// 9. Don't rub it dry: the towel, pulled left and right like on a shoe. And that hair.
const RUB_X = DRY + 0.14, AFRO = DRY + 0.16;
const rubCam = (t) => ({ ...wide(t), sx: 540 + (t < RUB_X ? 5 * Math.sin(t * 44) : 0) });
function rub(c, img, t) {
  const on = t < RUB_X, w = Math.sin(t * 44), pull = on ? 58 * w : 0, away = eo((t - AFRO) / 0.2);
  kitchen(c, t, img, '02-stiff-cut', () => {
    pan(c, P[0] + (on ? 16 * w : 0), P[1], { k: K, t, eyes: on ? 'ouch' : 'dizzy', mouth: on ? 'ouch' : 'oh', dirt: 0, shine: 0.12, rot: on ? 0.1 * w : 0.04 * Math.sin(t * 7), hair: on ? 'his' : 'frizz', handle: -1.45 });
    if (on) for (let i = 0; i < 6; i++) { const u = (t * 2.6 + i / 6) % 1, m = i % 2 ? 1 : -1; c.save(); c.globalAlpha = 1 - u; foam(c, [[P[0] + m * (170 + 100 * u), 1120 - 60 * u, 14 + 20 * u]]); c.restore(); }
    if (away < 1) {
      const L = [242 + pull - 330 * away, 1218], R = [838 + pull + 330 * away, 1218];
      const bow = on ? 1094 : mix(1094, 1210, away);
      for (const [x, y] of [L, R]) glove(c, x, y, { k: 0.7, rot: 1.5 });
      if (away < 0.5) strap(c, L, [540 + pull * 0.4, bow], R, 78);
      for (const [x, y] of [L, R]) glove(c, x, y, { k: 0.7, rot: 1.5, fist: true });
    }
  }, { cam: rubCam(t), wall: { shut: on }, air: 6 });
  wrong(c, 'RUB IT DRY', t, W('n-7', 1) - 0.1, RUB_X, { y: 280, size: 146 });
}

// 10. Pat it. Three times; then it shines, it squeaks, and so does he.
const PATS = [PAT + 0.1, PAT + 0.4, PAT + 0.7], SHINE = PAT + 1.05;
const STARS = [[0, 736, 1136, 92], [0.12, 372, 1330, 56], [0.2, 800, 400, 84], [0.32, 296, 880, 62]];
function patting(c, img, t) {
  const n = PATS.filter((x) => t >= x).length, press = Math.max(...PATS.map((x) => Math.exp(-(((t - x) / 0.07) ** 2)))), shone = t >= SHINE, go = eo((t - PATS[2] - 0.14) / 0.2);
  kitchen(c, t, img, shone ? '05-soft-smile-cut' : '03-closed-cut', () => {
    pan(c, P[0] - 9 * press * (go < 1), P[1], { k: K * (shone ? 1 + 0.08 * Math.exp(-(t - SHINE) * 7) : 1), t, eyes: shone ? 'open' : 'bliss', look: [0, 0], mouth: 'smile', dirt: 0, shine: shone ? 1 : 0.12 + 0.2 * n, hair: n >= 2 ? 'his' : 'frizz', handle: -1.45, rot: -0.05 * press * (go < 1) });
    if (go < 1) pad(c, P[0] + 128 + 74 * (1 - press) + 330 * go, P[1] + 26 + 120 * go, { k: 0.8, rot: 0.1, squash: press });
    for (const [d, x, y, r] of STARS.slice(0, 2)) glint(c, x, y, r, (t - SHINE - d) / 0.75);
  }, { behind: () => { for (const [d, x, y, r] of STARS.slice(2)) glint(c, x, y, r, (t - SHINE - d) / 0.75); }, wall: { see: [0.7, 0.7] } });
  near(c, () => PATS.forEach((x, i) => noise(c, 'PAT', [806, 300, 812][i], [1090, 1150, 1180][i], 74, (t - x) / 0.12, { rot: [0.12, -0.12, 0.08][i], out: 1 - (t - x - 0.35) / 0.15 })));
  near(c, () => noise(c, 'SQUEAK!', 280, 1100, 88, (t - SHINE - 0.02) / 0.14, { rot: -0.1, color: '#FFE27A' }));
  slamWords(c, 'PAT IT', t, V['n-8'], { y: 364, size: 176, box: CYAN });
}

// 11. The pan is a mirror now, and it is him. Then the reps.
const mirrored = (c, img, him, t, tint = 0.16) => () => {
  c.fillStyle = '#D6EDFB'; c.fillRect(-160, -160, 320, 320);
  c.save(); c.scale(-0.35, 0.35); c.drawImage(img[him], -433, -640); c.restore();
  c.save(); c.globalAlpha = tint * 2.4; c.fillStyle = '#FFFFFF'; const x = -330 + 660 * ((t * 0.55) % 1);
  c.beginPath(); c.moveTo(x, 160); c.lineTo(x + 150, -160); c.lineTo(x + 192, -160); c.lineTo(x + 42, 160); c.fill(); c.restore();
};
function heldMirror(c, img, him, t, x, y, k) {
  const h = [x - 290 * k, y + 36];
  grip.arm(c, ...h, { k: 0.8 });
  pan(c, x, y, { k, t, shine: 1, dirt: 0, handle: -0.12, mirror: mirrored(c, img, him, t) });
  grip.fist(c, ...h, { k: 0.8 });
}
function clean(c, img, t) {
  const s = t - V['n-9'];
  kitchen(c, t, img, '05-soft-smile-cut', () => {
    heldMirror(c, img, '05-soft-smile-cut', t, P[0], P[1] - 8, K * mix(0.9, 1, eb(s / 0.25)));
    glint(c, 668, 1130, 84, (s - 0.05) / 0.9);
    glint(c, 424, 1330, 50, (s - 0.35) / 0.7);
  }, { behind: () => { glint(c, 800, 400, 76, (s - 0.15) / 0.8); glint(c, 292, 860, 54, (s - 0.4) / 0.7); } });
  slamWords(c, 'CLEAN FACE?', t, V['n-9'], { y: 338, size: 144, box: WHITE });
}
const REPS = [NOW + 0.3, NOW + 0.75, NOW + 1.2];
function train(c, img, t) {
  const n = REPS.filter((x) => t >= x).length, last = n ? REPS[n - 1] : NOW, squeeze = n > 0 && t < last + 0.27, him = squeeze ? '05-fish-cut' : '06-puff-cut';
  kitchen(c, t, img, him, () => {
    heldMirror(c, img, him, t, 410, P[1] - 8, K);
    board(c, t, 762, 1226, 'YOUR FACE', n, last, { k: 0.8, color: '#3ED8E4', p: (t - NOW + 0.04) / 0.2 });
  }, { wall: { see: [0.4 * Math.sin(t * 4), 0.7] } });
  slamWords(c, 'NOW', t, NOW - 0.04, { y: 290, size: 112, box: WHITE });
  slamWords(c, 'TRAIN IT', t, W('n-9', 3), { y: 434, size: 142, box: YELLOW });
}

// 12. The App Store card (021's), with Cole. Hand soap knows what it did; it says so on the label.
const CARD = { fx: 0, fy: 0, sx: 205, sy: 230, k: 670 / 864 }, SOAP = W('n-10', 4), SAYS = SOAP + 0.72;
function end(c, img, t) {
  endCard(c, t, img.icon, img['04-smile'], { cardAt: V['n-10'] + 0.08, wordsAt: V['n-10'] + 0.2 });
  // the pan came along: it does its reps, until somebody says hand soap
  const guilty = t >= SAYS - 0.3, up = 0.5 - 0.5 * Math.cos((t - V['n-10']) * 9);
  at(c, 906, 962 + (guilty ? 0 : 5 * Math.sin(t * 18)), { k: 0.5 * Math.max(0.001, eb((t - V['n-10'] - 0.3) / 0.25)) }, () => {
    if (!guilty) { curl(c, -1, up); curl(c, 1, 1 - up); }
    pan(c, 0, 0, { t, dirt: 0, shine: 0.7, handle: -2.3, eyes: guilty ? 'open' : 'bliss', look: [1, -0.6], mouth: guilty ? 'oh' : 'smile', rot: 0.05 * Math.sin(t * 5), over: guilty ? null : () => WEAR.band(c) });
  });
  if (t < ASK - 0.03) { glint(c, 800, 430, 66, (t - V['n-10'] - 0.4) / 0.8); glint(c, 216, 700, 50, (t - V['n-10'] - 0.6) / 0.7); }
  if (t >= SOAP - 0.04) {
    c.save(); c.beginPath(); c.rect(0, 0, 1080, 1052); c.clip();
    const up = eb((t - SOAP + 0.04) / 0.22), squirt = Math.exp(-(((t - SOAP - 0.36) / 0.09) ** 2));
    soap(c, t, 178, 1046 + 330 * (1 - up), { k: 0.86, up: 1, press: squirt, look: t < SAYS ? [0.9, -0.3] : [0.2, 0.9], blink: (t - SOAP) % 1.3 > 1.22 });
    c.restore();
    for (let i = 0; i < 4; i++) { const u = (t - SOAP - 0.36 - i * 0.07) / 0.6; if (u > 0 && u < 1) bubble(c, 258 + 14 * Math.sin(u * 6 + i) - i * 12 * u, 800 - 190 * u - i * 14, (15 + 6 * rnd(i)) * Math.min(1, u * 6) * (1 - clamp((u - 0.85) / 0.15))); }
    says(c, 'IT SAYS HAND.', 184, 604, clamp((t - SAYS) / 0.16), { w: 304, h: 104, size: 56, to: [176, 742] });
  }
  if (t >= ASK - 0.03) { slamWords(c, 'BE HONEST', t, ASK - 0.03, { y: 226, size: 96 }); slamWords(c, 'HAND SOAP?', t, SOAP, { y: 358, size: 124, box: WHITE }); }
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ["You're *washing*", 'your *face wrong.*', "You're *scrubbing*", 'it *like a pan.*'],
  'n-2': ['*Too hot.*'],
  'n-3': ['Use *lukewarm*', 'water.'],
  'n-4': ['*Too rough.*'],
  'n-5': ['*Fingertips,*', 'not a *washcloth.*'],
  'n-6': ['*Morning,*', '*night,*', 'and after', 'you *sweat.*'],
  'n-7': ["Don't *rub* it dry."],
  'n-8': ['*Pat it.*'],
  'n-9': ['*Clean face?*', 'Now *train it.*'],
  'n-10': ["That's *FaceRep.*", 'Be *honest:*', '*hand soap?*'],
}, WORDS, V, 0.8), SHOTS.map(([x]) => x));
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
const CAMS = new Map([[hook, hookCam], [scrub, scrubCam], [hot, hotCam], [rough, roughCam], [washcloth, slapCam], [rub, rubCam]]);
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i];
  const face = shot === end ? faceBoxes(CARD, GRIN) : facesIn((CAMS.get(shot) ?? wide)(t), HIM, CALM);
  return { shot: shot.name, start, end: shotEnd(i), face };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['04-smile', '01-front-cut', '02-stiff-cut', '03-closed-cut', '05-soft-smile-cut', '05-fish-cut', '06-puff-cut'],
  stills: [0, 0.9, WRONG + 0.2, PAN - 0.3, PAN_X + 0.3, HOT, NOPE + 0.25, LEAVE + 0.18, LUKE, LUKE + 0.8, ROUGH + 0.15, ROUGH + 0.75, V['n-5'] + 0.2, V['n-5'] + 0.7, SLAP - 0.1, SLAP + 0.12, SLAP + 0.5, MORNING + 0.5, NIGHT + 0.35, SWEAT + 0.4, W('n-6', 5) + 0.3,
    DRY, AFRO + 0.25, PATS[1], SHINE + 0.3, V['n-9'] + 0.6, NOW + 0.4, REPS[2] + 0.1, V['n-10'] + 0.7, SOAP + 0.35, SAYS + 0.5].map(round2),
  cues: { // for page/sound.js: the beat, the hits, the whooshes
    hits: [0, W('n-1', 3), PAN_X, HOT, LUKE, ROUGH, V['n-5'], SLAP, MORNING, NIGHT, W('n-6', 5), RUB_X, V['n-9'], W('n-9', 3), V['n-10'], ASK],
    cuts: SHOTS.filter(([, s]) => FLASHED.includes(s)).map(([x]) => x),
    dings: [LUKE + 0.12, W('n-10', 1)],
    quiet: [[PAN_X, V['n-2']], [NOPE, V['n-3']], [RUB_X, V['n-9']]],
    end: END('n-10') + 0.6,
  },
  comic: { // for page/comic/mix.js: [effect, when, options]
    beat: 0.66,
    effects: 0.85,
    list: [
      ['scour', 0.02, { len: SCRUB - 0.1, peak: 1.3 }], ['squeak', WRONG], ['scour', SCRUB, { len: PAN_X - SCRUB - 0.04, rate: 14, peak: 1.7 }], ['buzzer', PAN_X],
      ['boil', V['n-2'], { len: 0.55 }], ['buzzer', HOT + 0.12, { low: true }], ['claws', NOPE - 0.1, { n: 4 }], ['boing', NOPE], ['slide', LEAVE, { len: 0.34, up: true }],
      ['pour', V['n-3'], { len: 1.3 }], ['splash', V['n-3'] + 0.1], ['squeak', W('n-3', 2) + 0.1],
      ['drill', V['n-4'] - 0.02, { len: DRILL_STOPS - V['n-4'] }], ['buzzer', ROUGH + 0.14, { low: true }],
      ['snap', V['n-5'] - 0.08], ['lather', V['n-5'] + 0.14, { len: NOT - V['n-5'] - 0.2 }], ['slide', NOT, { len: 0.2 }], ['splat', SLAP], ['buzzer', SLAP + 0.14, { low: true }],
      ...TICKS.map((x, i) => ['marker', x, { up: i * 2 }]), ['ring', MORNING], ['pop', TICKS[2]], ['snore', NIGHT, { len: 0.62 }], ['lift', SWEAT],
      ['towel', V['n-7'], { len: RUB_X - V['n-7'] }], ['buzzer', RUB_X], ['stretch', AFRO + 0.1, { len: 0.2 }],
      ...PATS.map((x, i) => ['pat', x, { up: i }]), ['shine', SHINE], ['squeak', V['n-9'] + 0.05],
      ...REPS.map((x, i) => ['flex', x, { up: i }]), ...REPS.slice(1).map((x) => ['pop', x]), ['shine', V['n-10'] + 0.35], ['boing', V['n-10'] + 0.3],
      ['squirt', SOAP + 0.3], ['slide', SAYS - 0.3, { len: 0.2 }], ['boing', SAYS],
    ],
  },
  makeSound: comicSound,
  voice: Object.entries(V).map(([id, x]) => ({ id, at: x })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
