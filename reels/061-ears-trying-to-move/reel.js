// "Your ears are trying to move" (script.md): two miles away somebody opens a bag of chips, and Cole's ears turn to it like satellite dishes. They have
// muscles; long ago those turned our ancestors' ears, like a cat's. At the end the ears spin and lift him off the App Store card.
// Cole, the 2D cartoon guy: 049's pictures without the blue behind him, and three of all of him (12, 16, 18: page/cole/body.js). The ears are cut from
// his own picture and turned around their root (/page/ears/ear.js); his face is the picture, unchanged.
// Everything else is drawn in code: /page/ears/ (this reel's), /page/cole/, and a frame, a cloud and a board from other reels.
// Render: node reels/render.mjs reels/061-ears-trying-to-move
// Voice: voice.json (Gemini Puck). WORDS are the real times (reels/words.mjs --write); everything on screen moves with them.

import { flash } from '/page/draw.js';
import { CYAN, YELLOW, caption, captions, chip, clamp, endAtCuts, fontsReady } from '/page/explain.js';
import { INK, WHITE, eb, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { slamWords } from '/page/kit/titles.js';
import { faceBoxes } from '/page/kit/spots.js';
import { looped } from '/page/kit/loop.js';
import { CALM, blueSky, camera, cole, stand } from '/page/cole/cut.js';
import { FACES, body, endBody, whole } from '/page/cole/body.js';
import { at, ink, paint, pen } from '/page/cole/ink.js';
import { right, wrong } from '/page/cole/marks.js';
import { frame as golden } from '/page/bald/family.js';
import { board, noise } from '/page/pan/friends.js';
import { thinks } from '/page/pimple/bits.js';
import { tinyBar } from '/page/beard/whisker.js';
import { eared, feed, lone, nightcap, pullers, waves } from '/page/ears/ear.js';
import { ancestor, cat, chips, muscle } from '/page/ears/cast.js';
import { dusk, far, lostBoard, pads, screen } from '/page/ears/things.js';
import { comicSound } from '/page/comic/mix.js';

await fontsReady();

// ---- Timing -----------------------------------------------------------------------------------------------------------
const WORDS = {
  'n-1': [["Your",0,0.22],["ears",0.22,0.45],["are",0.45,0.73],["trying",0.73,1.02],["to",1.02,1.18],["move.",1.18,1.5]],
  'n-2': [["You",0.06,0.21],["think",0.21,0.4],["they",0.4,0.57],["just",0.57,0.74],["hang",0.74,0.91],["there.",0.91,1.18],["They",1.63,1.79],["don't.",1.79,1.95]],
  'n-3': [["You",0.25,0.38],["have",0.38,0.6],["muscles",0.6,0.88],["around",0.88,1.15],["them.",1.15,1.3],["Long",1.75,2.02],["ago,",2.02,2.36],["they",2.36,2.63],["turned",2.63,3.09],["our",3.09,3.32],["ancestors'",3.32,4.01],["ears,",4.01,4.28],["like",4.28,4.66],["a",4.66,4.81],["cat's.",4.81,5.08]],
  'n-4': [["We",0.06,0.21],["lost",0.21,0.43],["that",0.43,0.64],["about",0.64,1.23],["25",1.23,1.46],["million",1.46,1.86],["years",1.86,2.1],["ago.",2.1,2.38]],
  'n-5': [["But",0.06,0.23],["when",0.23,0.43],["people",0.43,0.77],["listened",0.77,1.25],["hard",1.25,1.45],["in",1.45,1.59],["a",1.59,1.71],["study,",1.71,2.16],["those",2.47,2.79],["muscles",2.79,3.17],["still",3.17,3.4],["switched",3.4,3.81],["on.",3.81,3.95]],
  'n-6': [["Your",0.06,0.22],["face",0.22,0.44],["has",0.44,0.58],["more",0.58,0.8],["muscles",0.8,1.09],["you",1.09,1.23],["never",1.23,1.47],["think",1.47,1.65],["about.",1.65,1.9],["FaceRep",2.35,2.85],["trains",2.85,3.13],["those.",3.13,3.47]],
  'n-7': [["Can",0.06,0.24],["you",0.24,0.42],["wiggle",0.42,0.78],["your",0.78,0.99],["ears?",0.99,1.2]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-1': 0.35, 'n-2': 0.3, 'n-3': 0.25, 'n-4': 0.35, 'n-5': 0.35, 'n-6': 0.3 }, hold: 2.2 });
const LOOP = 0.3;

// ---- Shots ------------------------------------------------------------------------------------------------------------
const TRY = W('n-1', 3), MOVE = W('n-1', 5), CLAIM = W('n-2', 2), DONT = W('n-2', 6);
const MUS = W('n-3', 2), AROUND = W('n-3', 3), LONG = W('n-3', 5), TURNED = W('n-3', 8), LIKE = W('n-3', 12), LOST = W('n-4', 1), N25 = W('n-4', 4);
const HARD = W('n-5', 3), ON = W('n-5', 11), MORE = W('n-6', 3), NEVER = W('n-6', 5), APP = W('n-6', 9), THOSE = W('n-6', 10);
const WIG = W('n-7', 2), BAG = END('n-7') + 0.2, SPIN = END('n-7') + 0.62, UP = SPIN + 0.3;
const SHOTS = [[0, hook], [V['n-2'], hang], [V['n-3'], muscles], [LONG - 0.05, family], [V['n-4'], lost], [V['n-5'], study], [V['n-6'], more], [APP - 0.05, train], [V['n-7'], end]];
const FLASHED = [hang, muscles, family, lost, study, more, train, end];
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;
const spring = (s, f = 26, d = 6) => (s <= 0 ? 0 : 1 - Math.exp(-s * d) * Math.cos(s * f));

// 1. The cover: evening, and two miles away somebody opens a bag of chips.
const HOOKED = (t) => stand({ x: 560, eyes: 808, k: mix(0.95, 1, eo(t / 1.6)) });
function hook(c, img, t) {
  const cam = HOOKED(t), jit = t > TRY && t < MOVE ? 0.11 * Math.sin(t * 44) : 0, go = spring(t - MOVE, 24, 7);
  dusk(c, t);
  const K = cam.k, E = (px, py) => [cam.sx + (px - 433) * K, cam.sy + (py - 578) * K];
  const L = E(120, 640), R = E(745, 640);
  waves(c, t, L[0], L[1], Math.PI * 0.92, { r0: 84, gap: 58 });
  waves(c, t, R[0], R[1], Math.PI * 0.08, { r0: 84, gap: 58 });
  eared(c, img['01-front-cut'], cam, {
    L: { k: 1.42 + 0.1 * go, rot: -0.2 + jit - 0.2 * go, kx: 1.06 },
    R: { k: 1.42 + 0.1 * go, rot: 0.2 + jit - 0.12 * go, kx: 1.06 - 0.3 * go },
  }, { over: (g, q) => feed(g, t, q) });
  far(c, 176, 1284, 128, 1, '2 MILES AWAY', () => chips(c, t, 0, 12, { k: 0.86, open: smooth(t, -0.4, 0.1), shake: t < 1.1 ? 1 : 0.2 }));
  slamWords(c, 'YOUR EARS', t, -1, { y: 344, size: 132, box: WHITE });
  slamWords(c, 'ARE TRYING TO MOVE', t, -1, { y: 498, size: 110, box: YELLOW });
}
// 2. "They just hang there." Asleep, in nightcaps. They don't.
const HUNG = stand({ eyes: 770, k: 0.96 });
function hang(c, img, t) {
  const s = t - DONT, off = clamp(s / 0.5), up = spring(s, 30, 6), b = 0.035 * Math.sin(t * 3);
  blueSky(c);
  eared(c, img['01-front-cut'], HUNG, { L: { k: 1.06 + 0.4 * up, rot: s > 0 ? -0.22 * up : -b }, R: { k: 1.06 + 0.4 * up, rot: s > 0 ? 0.22 * up : b } }, { over: (g, q) => nightcap(g, t, q, off) });
  if (s <= 0) [[-1, 170], [1, 912]].forEach(([m, x]) => [0, 1, 2].forEach((i) => { const u = (t * 0.55 + i / 3 + (m > 0 ? 0.16 : 0)) % 1; noise(c, 'Z', x + m * (18 + 34 * u) + 10 * Math.sin(u * 9), 760 - 210 * u, 46 + 44 * u, 1, { rot: 0.2 * m, out: Math.min(u * 6, (1 - u) * 3) }); }));
  else [[-1, 214], [1, 866]].forEach(([m, x]) => { for (let i = -1; i <= 1; i++) { const a = i * 0.5, r = 128 + 60 * eo(s / 0.25), n = 90 * Math.max(0, 1 - s / 0.5); if (n > 3) for (const [w, col] of [[20, '#24140D'], [10, WHITE]]) pen(c, new Path2D(`M${x + m * Math.cos(a) * r},${840 + Math.sin(a) * r} l${m * Math.cos(a) * n},${Math.sin(a) * n}`), w, col); } });
  if (s <= 0) wrong(c, '"THEY JUST HANG THERE"', t, CLAIM - 0.03, CLAIM + 0.42, { y: 316, size: 108 });
  else slamWords(c, "THEY DON'T", t, DONT, { y: 372, size: 158, box: CYAN });
}

// 3. The muscles: they pull, the ear goes along.
const NEAR = stand({ eyes: 792, k: 1.14 });
function muscles(c, img, t) {
  const pull = t < AROUND ? 0 : 0.5 - 0.5 * Math.cos((t - AROUND) * 15), show = clamp((t - MUS + 0.06) / 0.24);
  blueSky(c);
  eared(c, img['01-front-cut'], NEAR, { L: { k: 1 + 0.12 * pull, rot: -0.1 * pull }, R: { k: 1 + 0.12 * pull, rot: 0.1 * pull } });
  pullers(c, NEAR, show, pull, { look: [0, 0.7] });
  right(c, t, ['MUSCLES', MUS], ['AROUND THEM', AROUND], { y: 300, color: YELLOW, sizes: [122, 122] });
}
// 4. Long ago: a very great grandpa in his frame, and the cat. Whatever crinkles, both of them hear it.
const EARWAY = (t) => { const s = t - LONG; return s < 0.55 ? -eb(s / 0.2) : s < 1.35 ? mix(-1, 1, eb((s - 0.55) / 0.22)) : s < 2.2 ? mix(1, -1, eb((s - 1.35) / 0.22)) : mix(-1, 1, eb((s - 2.5) / 0.25)); };
function family(c, img, t) {
  const w = clamp((t - LIKE + 0.04) / 0.22), z = eo(w), e = EARWAY(t);
  c.fillStyle = '#3E8E98'; c.fillRect(0, 0, 1080, 1920);
  for (let i = 0; i < 10; i++) { c.fillStyle = 'rgba(255, 255, 255, 0.07)'; c.fillRect(i * 120, 0, 58, 1920); }
  c.save();
  c.translate(mix(0, 540, z), mix(0, 1090, z)); c.scale(mix(1, 1.62, z), mix(1, 1.62, z)); c.translate(-mix(0, 806, z), -mix(0, 1232, z));
  at(c, 376, 950, { rot: 0.012 * Math.sin(t * 3) }, () => golden(c, 452, 520, '#D9BE8F', 'VERY GREAT GRANDPA', () => at(c, 0, 20, { k: 1.02 }, () => ancestor(c, e, e)), { size: 46 }));
  ink(c, 'M-60,1452 H1140 V1500 H-60 Z', { fill: '#C98B4A', line: 8, inside: () => paint(c, 'M-60,1482 H1140 V1510 H-60 Z', '#9C6630') });
  ink(c, 'M-60,1500 H1140 V2000 H-60 Z', { fill: '#2F737C', line: 8 });
  cat(c, t, 806, 1452, { k: 1.12, ear: e, look: [e, 0], eyes: t > LIKE + 0.3 ? 'wide' : 'bored' });
  c.restore();
  if (w <= 0) [[LONG + 0.02, 150, 632, -0.12], [LONG + 0.57, 800, 640, 0.1], [LONG + 1.37, 170, 640, -0.1]].forEach(([a, x, y, r]) => noise(c, 'CRINKLE', x, y - 30 * (t - a), 74, (t - a) / 0.1, { rot: r, color: '#FFD233', out: (0.62 - (t - a)) / 0.15 }));
  if (t < LIKE - 0.04) right(c, t, ['LONG AGO', LONG], ['THEY TURNED', TURNED], { y: 300, color: YELLOW, sizes: [124, 128] });
  else slamWords(c, "LIKE A CAT'S", t, LIKE - 0.02, { y: 372, size: 150, box: YELLOW });
}

// 5. We lost that. He wears the notice.
const SHRUG = whole('shrug', { eyes: 740, k: 1.22 });
function lost(c, img, t) {
  blueSky(c);
  body(c, img['12-shrug-cut'], SHRUG);
  lostBoard(c, 540, 1086, (t - V['n-4'] - 0.04) / 0.3, (t - N25) / 0.2, () => at(c, 46, 78, { k: 0.86, rot: 0.03 }, () => { lone(c, img['01-front-cut']); }));
  right(c, t, ['WE LOST THAT', LOST], ['25 MILLION YEARS AGO', N25], { y: 316, color: YELLOW, sizes: [122, 98] });
}

// 6. The study: people listened hard, and the muscles switched on.
const DESK = stand({ eyes: 684 });
function study(c, img, t) {
  const live = t >= ON ? Math.min(1, (t - ON) * 6) : 0, tw = 0.045 * live * Math.sin(t * 31);
  blueSky(c);
  if (t > HARD && t < ON) for (const [x, a] of [[226, Math.PI], [854, 0]]) waves(c, t, x, 752, a, { r0: 40, gap: 44, w: 10, on: clamp((t - HARD) / 0.2) * clamp((ON - t) / 0.15), span: 0.42 });
  camera(c, DESK, () => [-1, 1].forEach((m) => pads(c, m, true)));
  eared(c, img['01-front-cut'], DESK, { L: { k: 1 + 0.05 * live, rot: -0.045 * live + tw }, R: { k: 1 + 0.05 * live, rot: 0.045 * live - tw } });
  camera(c, DESK, () => [-1, 1].forEach((m) => pads(c, m, false)));
  screen(c, t, 510, 1344, (t - V['n-5'] - 0.05) / 0.25, V['n-5'], ON);
  chip(c, t, [[W('n-5', 7), '20 PEOPLE. STUDY, 2025']], { x: 510, y: 1160, size: 30 });
  right(c, t, ['LISTENED HARD', HARD - 0.03], ['STILL SWITCHED ON', W('n-5', 10)], { y: 316, sizes: [118, 112] });
}

// 7. Muscles you never think about, and what he thinks about.
const THINK = whole('chin', { x: 470, eyes: 760, k: 1.4 });
function more(c, img, t) {
  blueSky(c);
  body(c, img['16-chin-cut'], THINK);
  at(c, 902, 712, { k: 0.72 }, () => thinks(c, 0, 0, (t - V['n-6'] - 0.05) / 0.4, [[-214, 236, 15], [-168, 192, 23]], () => chips(c, t, -4, -6, { k: 0.98, rot: 0.08 * Math.sin(t * 4), open: 0 })));
  [[600, 0], [748, 1], [896, 2]].forEach(([x, i]) => { const p = clamp((t - MORE - i * 0.09) / 0.2), sad = t > W('n-6', 8) - 0.1; if (p > 0) muscle(c, t, x, 1480 + 220 * (1 - eb(p)) - (sad ? 0 : 9 * Math.abs(Math.sin(t * 9 + i))), { k: 1.24, seed: i, wave: sad ? 0 : 1, look: [-0.4, -0.9] }); });
  right(c, t, ['MORE MUSCLES', MORE], ['YOU NEVER THINK ABOUT', NEVER], { y: 316, color: YELLOW, sizes: [122, 94] });
}
// 8. FaceRep trains those.
const REPS = [0, 1, 2].map((i) => APP + 0.12 + i * 0.36), repOf = (t) => REPS.filter((x) => t >= x).length;
function train(c, img, t) {
  const n = repOf(t), last = REPS[n - 1] ?? APP, up = n % 2 ? eo((t - last) / 0.14) : 1 - eo((t - last) / 0.14);
  blueSky(c);
  cole(c, img[n % 2 ? '05-fish-cut' : '01-front-cut'], DESK);
  [[150, 0], [318, 1]].forEach(([x, i]) => muscle(c, t, x, 1482, { k: 1.26, seed: i, up, hold: tinyBar, eyes: up > 0.5 ? 'shut' : 'open' }));
  board(c, t, 770, 1346, 'FACE', n, last, { p: (t - APP + 0.05) / 0.2 });
  right(c, t, ['FACEREP', APP - 0.03], ['TRAINS THOSE', THOSE], { y: 316, sizes: [124, 128] });
}

// 9. The App Store card. He wiggles them. Then somebody opens a bag of chips.
const FLY = (t) => { const u = Math.max(0, t - UP); return 40 * eo(u / 0.2) * Math.min(1, u * 5) + 1250 * u * u; };
const LASTCAM = (t) => whole('stand', { x: 540 + 26 * Math.sin((t - UP) * 9) * clamp((t - UP) * 3), eyes: 388 - FLY(t), k: 0.58 });
function end(c, img, t) {
  const cam = LASTCAM(t), wig = t >= WIG && t < BAG, spin = t >= SPIN, a = (t - SPIN) * mix(18, 34, clamp((t - SPIN) / 0.4)), big = 1 + 1.9 * eb((t - WIG) / 0.2);
  endBody(c, t, img.icon, () => {
    slamWords(c, 'CAN YOU WIGGLE YOUR EARS?', t, V['n-7'], { y: 226, size: 88, box: YELLOW });
    if (t >= BAG) { const p = eb((t - BAG) / 0.2); chips(c, t, 912, 1000 + 160 * (1 - p), { k: 0.72 * p, open: smooth(t, BAG + 0.1, BAG + 0.3), shake: t < BAG + 0.6 ? 1 : 0 }); }
    if (cam.sy > -500) {
      const turn = eb((t - BAG) / 0.18), ear = (m) => ({ k: big, rot: wig ? m * (0.3 + 0.3 * Math.sin((t - WIG) * 27)) : spin ? m * (0.75 + 0.1 * Math.sin(t * 40)) : m * (0.12 + 0.2 * turn * (t >= BAG)), kx: spin ? 0.12 + 1.25 * Math.abs(Math.cos(a)) : 1 });
      if (spin) for (const [m, px] of [[-1, 376], [1, 491]]) { const x = cam.sx + (px - 433) * 0.58 + m * 62, y = cam.sy - 8; c.fillStyle = 'rgba(255, 255, 255, 0.5)'; c.beginPath(); c.ellipse(x, y - 14, 92, 26, m * 0.12, 0, 7); c.fill(); for (const q of [0, 1]) { c.strokeStyle = 'rgba(36, 20, 13, 0.75)'; c.lineWidth = 5; c.beginPath(); c.ellipse(x, y - 14, 102, 33, m * 0.12, a + q * 3.1, a + q * 3.1 + 1.2); c.stroke(); } }
      eared(c, img['18-stand-cut'], cam, { L: ear(-1), R: ear(1) }, { set: 'stand', hi: img['01-front-cut'], tip: { rot: 0.05 * Math.sin((t - UP) * 14) * clamp((t - UP) * 4), pivot: [432, 200] } });
    }
  }, { cardAt: V['n-7'] + 0.04, wordsAt: V['n-7'] + 0.14 });
  if (t >= BAG) noise(c, 'CRINKLE', 846, 806 - 30 * (t - BAG), 72, (t - BAG) / 0.1, { rot: 0.1, color: '#FFD233', out: (0.85 - (t - BAG)) / 0.15 });
  if (t >= UP && t < UP + 0.5) [-1, 1].forEach((m) => { const s = t - UP; for (let i = 0; i < 3; i++) { c.fillStyle = `rgba(255, 255, 255, ${0.8 * (1 - s / 0.5)})`; c.beginPath(); c.arc(540 + m * (60 + 260 * s + i * 34), 1062 - i * 8, 14 + 40 * s, 0, 7); c.fill(); } });
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ['*Your ears*', 'are trying', 'to *move.*'],
  'n-2': ['You think', 'they *just hang*', 'there.', "They *don't.*"],
  'n-3': ['You have *muscles*', 'around them.', '*Long ago,*', 'they *turned*', "our *ancestors'*", '*ears,*', "like *a cat's.*"],
  'n-4': ['We *lost that*', 'about', '*25 million*', 'years ago.'],
  'n-5': ['But when people', '*listened hard*', 'in a study,', 'those *muscles*', 'still', '*switched on.*'],
  'n-6': ['Your face has', '*more muscles*', 'you *never*', 'think about.', '*FaceRep*', '*trains those.*'],
  'n-7': ['Can you *wiggle*', '*your ears?*'],
}, WORDS, V, 0.7), SHOTS.map(([at]) => at));
const CAPTION = { y: 1545, size: 86 };

function frame(c, t, img) {
  const i = shotAt(t), [at0, shot] = SHOTS[i];
  c.fillStyle = INK;
  c.fillRect(0, 0, 1080, 1920);
  c.imageSmoothingQuality = 'high';
  shot(c, img, t);
  if (FLASHED.includes(shot)) flash(c, t - at0);
  caption(c, CAPS, t, CAPTION);
}

// ---- For reels/check.mjs: the shot and where his eyes, brows and mouth are on screen --------------------------------
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i];
  const face = shot === hook ? faceBoxes(HOOKED(t), CALM) : shot === hang ? faceBoxes(HUNG, CALM) : shot === muscles ? faceBoxes(NEAR, CALM) : shot === lost ? faceBoxes(SHRUG, FACES.shrug)
    : shot === study || shot === train ? faceBoxes(DESK, CALM) : shot === more ? faceBoxes(THINK, FACES.chin) : shot === end && t < UP ? faceBoxes(LASTCAM(t), FACES.stand) : null;
  return { shot: shot.name, start, end: shotEnd(i), ...(face && { face }) };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['01-front-cut', '05-fish-cut', '12-shrug-cut', '16-chin-cut', '18-stand-cut'],
  stills: [0, TRY + 0.1, MOVE + 0.25, CLAIM + 0.2, CLAIM + 0.7, DONT + 0.12, DONT + 0.4, AROUND + 0.1, AROUND + 0.3, LONG + 0.3, TURNED + 0.3, LIKE - 0.3, LIKE + 0.25, LIKE + 0.8, LOST + 0.2, N25 + 0.6, HARD + 0.4, ON - 0.1, ON + 0.5,
    MORE + 0.15, NEVER + 0.4, REPS[0] + 0.15, REPS[2] + 0.1, V['n-7'] + 0.3, WIG + 0.25, BAG + 0.3, SPIN + 0.2, UP + 0.25, UP + 0.6, REEL_SECONDS - 0.4].map(round2),
  cues: { // for page/sound.js: the beat, the hits, the whooshes. It stops while the ears sleep and when the bag is opened.
    hits: [0, MOVE, DONT, MUS, AROUND, TURNED, LIKE, LOST, N25, HARD, ON, MORE, NEVER, APP, THOSE, V['n-7'], W('n-7', 3)],
    cuts: [V['n-2'], V['n-3'], LONG - 0.05, V['n-4'], V['n-5'], V['n-6'], APP - 0.05, V['n-7']],
    dings: [],
    ticks: [],
    scratches: [V['n-2'] - 0.02],
    quiet: [[V['n-2'], DONT], [BAG - 0.02, SPIN]],
    end: UP + 0.75,
  },
  comic: { // for page/comic/mix.js: [effect, when, options]
    list: [
      ['crinkle', 0.02, { len: 1.0, far: 0 }], ['ting', TRY], ['ting', TRY + 0.2], ['boing', MOVE],
      ['snore', V['n-2'] + 0.05, { len: 1.1 }], ['buzzer', CLAIM + 0.42], ['slide', DONT, { len: 0.3, up: true }], ['boing', DONT + 0.06],
      ['stretch', MUS], ['stretch', AROUND + 0.05], ['flex', AROUND + 0.3, { up: 1 }],
      ['crinkle', LONG + 0.02, { len: 0.4, pan: -0.8 }], ['crinkle', LONG + 0.57, { len: 0.4, pan: 0.8 }], ['crinkle', LONG + 1.37, { len: 0.4, pan: -0.8 }], ['meow', END('n-3') - 0.02, { len: 0.42 }],
      ['thud', V['n-4'] + 0.16], ['splat', N25 + 0.02], ['pat', N25 + 0.3],
      ['uhuh', V['n-5'] + 0.3], ['clang', ON], ...[0, 1, 2, 3, 4].map((i) => ['ring', ON + 0.06 + i * 0.09, { up: i }]),
      ...[0, 1, 2].map((i) => ['pop', MORE + i * 0.09]), ['squeal', NEVER + 0.1, { mood: 'hi' }], ['squeal', W('n-6', 8), { mood: 'aww' }],
      ...REPS.map((x, i) => ['ring', x, { up: i }]), ['clang', REPS[1] + 0.12],
      ['squeak', WIG], ['squeak', WIG + 0.2], ['squeak', WIG + 0.4], ['crinkle', BAG, { len: 0.42, pan: 0.6 }], ['rotor', SPIN, { len: 1.25 }],
    ],
  },
  makeSound: comicSound,
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
