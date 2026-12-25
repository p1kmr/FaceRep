// "Shaving won't give you a beard" (script.md): Cole dreams that he is a Viking, with a longship in his beard. In the mirror: one hair, with a flat-top
// haircut. "It grows back thicker" (red cross): the hair is pumped up, and the air comes out. The razor only leaves a flat tip.
// Cole, the 2D cartoon guy: 049's pictures without the blue behind him, and three of all of him (15 to 17: page/cole/body.js).
// Everything else is drawn in code: /page/beard/ (this reel's), /page/shave/ (054's bathroom, hill and razor), /page/cole/.
// Render: node reels/render.mjs reels/060-shaving-no-beard
// Voice: voice.json (Gemini Puck). WORDS are the real times (reels/words.mjs --write); everything on screen moves with them.

import { flash } from '/page/draw.js';
import { CYAN, YELLOW, caption, captions, clamp, endAtCuts, fontsReady } from '/page/explain.js';
import { INK, WHITE, eb, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { slamWords } from '/page/kit/titles.js';
import { faceBoxes } from '/page/kit/spots.js';
import { looped } from '/page/kit/loop.js';
import { CALM, blueSky, camera, cole, stand } from '/page/cole/cut.js';
import { FACES, body, endBody, whole } from '/page/cole/body.js';
import { SKIN, SKIN_SHADE, at, ink, letters, paint, pen } from '/page/cole/ink.js';
import { right, wrong } from '/page/cole/marks.js';
import { HAIRS, ground, hair, hill, sparks, tiles } from '/page/shave/room.js';
import { razor } from '/page/shave/gramps.js';
import { frame as golden } from '/page/bald/family.js';
import { magnifier } from '/page/bald/props.js';
import { board, glint, noise } from '/page/pan/friends.js';
import { talk } from '/page/tape/things.js';
import { snail } from '/page/yawn/night.js';
import { fjord, locks, ship } from '/page/beard/fjord.js';
import { level, stubble, tinyBar, whisker } from '/page/beard/whisker.js';
import { comicSound } from '/page/comic/mix.js';

await fontsReady();

// ---- Timing -----------------------------------------------------------------------------------------------------------
const WORDS = {
  'n-1': [["Shaving",0.02,0.42],["won't",0.42,0.64],["give",0.64,0.95],["you",0.95,1.14],["a",1.14,1.26],["beard.",1.26,1.51],["Stop",1.96,2.15],["trying.",2.15,2.39]],
  'n-2': [["\"It",0.06,0.23],["grows",0.23,0.51],["back",0.51,0.75],["thicker.\"",0.75,1.2],["No.",1.68,1.93],["It",2.39,2.53],["doesn't.",2.53,2.78]],
  'n-3': [["Same",0.06,0.41],["thickness.",0.41,0.94],["Same",0.94,1.29],["color.",1.29,1.67],["Same",1.84,2.13],["speed.",2.13,2.36]],
  'n-4': [["The",0.04,0.24],["razor",0.24,0.6],["leaves",0.6,1],["a",1,1.13],["flat",1.13,1.36],["tip,",1.36,1.56],["so",1.73,1.87],["it",1.87,2.01],["feels",2.01,2.24],["rough.",2.24,2.46],["That's",2.9,3.04],["all.",3.04,3.15]],
  'n-5': [["That's",0.06,0.3],["not",0.3,0.48],["a",0.48,0.6],["beard.",0.6,0.84],["That's",0.84,1.08],["stubble.",1.08,1.47]],
  'n-6': [["FaceRep",0.02,0.44],["won't",0.44,0.62],["grow",0.62,0.8],["one",0.8,1.04],["either.",1.04,1.35],["It",1.8,1.94],["trains",1.94,2.19],["the",2.19,2.35],["muscles.",2.35,2.71]],
  'n-7': [["Beard",0.06,0.31],["or",0.31,0.47],["no",0.47,0.63],["beard?",0.63,0.88]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-1': 0.3, 'n-2': 0.3, 'n-3': 0.2, 'n-4': 0.35, 'n-5': 0.35, 'n-6': 0.35 }, hold: 2.1 });
const LOOP = 0.3;

// ---- Shots ------------------------------------------------------------------------------------------------------------
const PULL = W('n-1', 4), STOP = W('n-1', 6), CLAIM = W('n-2', 1), NO = W('n-2', 4), NOPE = W('n-2', 5);
const THICK = W('n-3', 0), COLOR = W('n-3', 2), SPEED = W('n-3', 4), SLICE = W('n-4', 2) + 0.08, FLAT = W('n-4', 4), ROUGH = W('n-4', 6), ALL = W('n-4', 10);
const STUB = W('n-5', 4), EITHER = W('n-6', 4), MUSCLE = W('n-6', 5), NOB = W('n-7', 2);
const SHOTS = [[0, hook], [STOP - 0.05, mirror], [V['n-2'], thicker], [V['n-3'], same], [V['n-4'], slice], [ROUGH - 0.05, rough], [V['n-5'], museum], [V['n-6'], honest], [MUSCLE - 0.05, train], [V['n-7'], end]];
const FLASHED = [mirror, thicker, same, slice, rough, museum, honest, train, end];
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;

// 1. The cover: the dream. Then the camera goes back, and the beard goes on down to his boots.
const HOOKED = (t) => { const p = eo((t - PULL) / 0.24); return whole('viking', { x: 540, eyes: mix(806, 690, p), k: mix(mix(1.86, 1.94, eo(t / PULL)), 0.78, p) }); };
function hook(c, img, t) {
  const cam = HOOKED(t), p = eo((t - PULL) / 0.24);
  fjord(c, t, mix(1.32, 1, p));
  body(c, img['17-viking-cut'], cam);
  camera(c, cam, () => { ship(c, t, 434 + 7 * Math.sin(t * 2.2), 496 + 3 * Math.sin(t * 5), { k: 0.47, blow: t < 0.75 }); locks(c, t, 432, 514, 176); });
  slamWords(c, "SHAVING WON'T", t, -1, { y: 344, size: 120, box: WHITE });
  slamWords(c, 'GIVE YOU A BEARD', t, -1, { y: 498, size: 124, box: YELLOW });
}
// 2. The mirror. He is proud of it.
const PROUD = (t) => whole('chin', { x: 500, eyes: 690, k: mix(1.4, 1.46, eo((t - STOP) / 0.9)) });
function mirror(c, img, t) {
  tiles(c);
  body(c, img['16-chin-cut'], PROUD(t));
  const p = clamp((t - STOP + 0.02) / 0.2), sway = 4 * Math.sin(t * 2.4);
  at(c, 640 + 700 * (1 - eb(p)), 1290 + sway, { rot: 0.1 }, () => magnifier(c, 0, 0, 178, () => {
    paint(c, new Path2D('M-240,96 C-120,64 120,64 240,96 V260 H-240 Z'), SKIN); pen(c, 'M-240,96 C-120,64 120,64 240,96', 7); paint(c, new Path2D('M-240,150 C-100,122 120,122 240,150 V260 H-240 Z'), SKIN_SHADE);
    const wave = Math.sin(t * 13) * 12;
    whisker(c, t, -6, 80, { k: 1.18, h: 158, cut: 1, hairdo: 1, eyes: 'cool', look: [-0.4, -0.5], mouth: 'grin', arms: [[-46 - wave * 0.4, -46 + wave * 0.3], [38, 30]] });
  }));
  const hi = clamp((t - W('n-1', 7)) / 0.18);
  if (hi > 0) at(c, 470, 1300, { k: eb(hi) }, () => at(c, -244, 118, {}, () => { ink(c, 'M-120,-56 H92 L244,-118 L150,-16 V26 Q150,56 120,56 H-120 Q-150,56 -150,26 V-26 Q-150,-56 -120,-56 Z', { fill: WHITE, line: 8 }); letters(c, 'HI, DAD', 0, 0, 78, INK); }));
  right(c, t, ['STOP', STOP - 0.05], ['TRYING', W('n-1', 7)], { y: 316, color: YELLOW, sizes: [128, 138] });
}

// 3. "It grows back thicker." Pumped up on the hill of his jaw; then the air comes out.
function pumped(t) { const on = 1.7 * eb((t - W('n-2', 2)) / 0.34) + 0.35 * eb((t - W('n-2', 3)) / 0.2); return 1 + on * (1 - eo((t - NO - 0.04) / 0.42)); }
function thicker(c, img, t) {
  const w = pumped(t), off = t >= NO, s = t - NO, x = 540 + (off && s < 0.5 ? 26 * Math.sin(s * 55) * (1 - s * 2) : 0);
  blueSky(c);
  hill(c, t);
  for (const i of [0, 1, 7, 8]) hair(c, t, HAIRS[i].x, HAIRS[i].y, { h: HAIRS[i].h * 0.95, k: 1.15, lean: i > 3 ? -0.3 : 0.3, eyes: off ? 'happy' : 'shock', look: [i > 3 ? -0.9 : 0.9, -0.4], mouth: off ? 'smile' : 'oh' });
  whisker(c, t, x, ground(540) + 10, { k: 2.35, h: 178, w, eyes: off && t < NOPE ? 'shock' : 'open', look: off ? [0, 0.2] : [0, 0], mouth: off ? (t < NOPE ? 'oh' : 'sad') : 'grin', arms: w > 1.35 ? ['flex', 'flex'] : [[-22, 44], [22, 44]], rot: off && s < 0.5 ? 0.12 * Math.sin(s * 40) * (1 - s * 2) : 0 });
  if (off && s < 0.55) { noise(c, 'PFFFT', 812 + 60 * s, 900 - 160 * s, 96, s / 0.12, { rot: 0.18, out: (0.55 - s) / 0.16 }); }
  if (!off) wrong(c, '"IT GROWS BACK THICKER"', t, CLAIM - 0.02, CLAIM + 0.44, { y: 340, size: 108 });
  else right(c, t, ['NO', NO], ["IT DOESN'T", NOPE], { y: 316, color: YELLOW, sizes: [150, 138] });
}

// 4. Two hairs, one of them shaved last week. Three tests.
const plate = (c, x, y, str) => at(c, x, y, { rot: x < 540 ? -0.02 : 0.02 }, () => { ink(c, 'M-150,-40 H150 V40 H-150 Z', { fill: '#FFF3D2', inside: () => paint(c, 'M-160,24 H160 V50 H-160 Z', '#E6CF9C') }); letters(c, str, 0, 0, 58, '#24140D', { maxW: 270 }); });
function same(c, img, t) {
  blueSky(c);
  hill(c, t);
  const grow = 26 * eo((t - SPEED) / 0.5), test = t >= SPEED ? 2 : t >= COLOR ? 1 : 0;
  [[300, 1], [780, 0]].forEach(([x, cut]) => {
    const y = ground(x) + 10, m = x < 540 ? 1 : -1, chip = eb((t - COLOR) / 0.2);
    whisker(c, t, x, y, { k: 2.1, h: 170 + grow, cut, look: [m * 0.9, 0], mouth: test === 1 ? 'grin' : 'smile', arms: test === 1 ? [[-40, m > 0 ? 30 : -30], [40, m > 0 ? -30 : 30]] : null });
    if (test === 0) { const p = eb((t - THICK - 0.1) / 0.22); if (p > 0) at(c, x, y - 78, { kx: p, ky: 1 }, () => { ink(c, 'M-58,-20 C-30,-8 30,-8 58,-20 V20 C30,32 -30,32 -58,20 Z', { fill: '#FFD233', line: 7 }); for (let i = -4; i <= 4; i++) pen(c, `M${i * 12},${-10 - Math.abs(i) * 1.6} v${i % 2 ? 11 : 19}`, 4); }); }
    if (test === 1) at(c, x + m * 118, y - 200, { k: 0.88 * chip, rot: m * 0.1 }, () => { ink(c, 'M-52,-74 H52 V74 H-52 Z', { fill: '#FFFFFF', line: 7 }); paint(c, 'M-42,-64 H42 V26 H-42 Z', '#5B3724'); letters(c, 'BROWN', 0, 50, 34, '#24140D'); });
  });
  const beat = [THICK + 0.2, COLOR + 0.2, SPEED + 0.1].filter((x) => t >= x).at(-1);
  if (beat) at(c, 540, 1080, { k: 1 + 0.35 * Math.exp(-(t - beat) / 0.09) }, () => { ink(c, 'M-54,0 a54,54 0 1 0 108,0 a54,54 0 1 0 -108,0 Z', { fill: CYAN, line: 8 }); pen(c, 'M-25,-13 H25 M-25,13 H25', 14); });
  plate(c, 300, 1396, 'SHAVED'); plate(c, 740, 1396, 'NOT SHAVED');
  if (t > COLOR) { const X = mix(-190, 1120, (t - COLOR) / (END('n-3') + 0.2 - COLOR)); snail(c, t * 2.4, X, ground(X) + 62, 0.86); }
  [['SAME THICKNESS', THICK, WHITE], ['SAME COLOR', COLOR, CYAN], ['SAME SPEED', SPEED, YELLOW]].forEach(([s, a, box], i) => slamWords(c, s, t, a, { y: 316 + i * 150, size: 116, box }));
}

// 5. What the razor does: the tip comes off, flat as a table.
function slice(c, img, t) {
  const s = t - SLICE, cut = s > 0.03, H = 188, K = 2.3, x = 372, y = ground(372) + 10, topY = y - H * 0.8 * K;
  blueSky(c);
  hill(c, t);
  whisker(c, t, x, y, { k: K, h: H, cut: cut ? 1 : 0, eyes: cut && t < FLAT ? 'shock' : 'open', look: cut ? [0, -0.9] : [0.9, -0.3], mouth: cut ? (t < FLAT ? 'oh' : 'smile') : 'flat', rot: cut ? 0.05 * Math.exp(-s * 7) * Math.sin(s * 40) : 0 });
  if (cut && s < 0.7) at(c, x - 40 - 520 * s, topY - 30 - 620 * s + 1300 * s * s, { k: K, rot: -s * 11 }, () => ink(c, new Path2D('M-16,16 C-14,-4 -8,-20 0,-26 C8,-20 14,-4 16,16 Z'), { fill: '#5B3724', line: 6 }));
  const inn = eo((t - V['n-4'] + 0.05) / 0.35), go = clamp((s + 0.05) / 0.1), back = eo((s - 0.08) / 0.32), rx = mix(mix(mix(1400, 940, inn), 470, go), 800, back);
  sparks(c, t, x + 60, topY, -1, s > -0.02 && s < 0.2 ? 1 : 0);
  razor(c, t, rx, topY + 246 * 1.5, { k: 1.5, age: 0, eyes: s > 0.4 ? 'happy' : 'open', look: [-0.8, 0], mouth: s > 0.3 ? 'grin' : 'smile', left: 0.1, right: 0.35, legs: s < -0.05 || (s > 0.08 && s < 0.4) ? t * 3 : 0, gleam: (t - FLAT) / 0.5 });
  if (t >= FLAT) at(c, x + 40, topY - 26 * 1.25 - 240 * (1 - eo((t - FLAT) / 0.12)), { k: 1.25 }, () => level(c, t - FLAT - 0.12));
  slamWords(c, 'A FLAT TIP', t, FLAT, { y: 372, size: 160, box: CYAN });
}
// 6. So it feels rough: for a snail it is a road of speed bumps.
const TOPS = Array.from({ length: 9 }, (_, i) => 62 + i * 119), RIDE = (t) => mix(-60, 800, eo((t - ROUGH + 0.1) / (ALL - ROUGH + 0.35)));
function rough(c, img, t) {
  const X = RIDE(t), on = t < ALL - 0.05, bump = on ? Math.abs(Math.sin((X / 119) * Math.PI)) : 0;
  blueSky(c);
  hill(c, t);
  TOPS.forEach((x, i) => { const near = clamp(1 - Math.abs(x - X) / 105); whisker(c, t, x, ground(x) + 10, { k: 1.42, h: 178, cut: 1, squash: 0.16 * near, eyes: near > 0.3 ? 'shut' : 'open', look: [clamp((X - x) / 200, -1, 1), -0.8], mouth: near > 0.3 ? 'oh' : 'flat' }); });
  snail(c, t * 2, X, ground(X) - 192 - 34 * bump, 1.24);
  if (on) [0, 1, 2, 3, 4].forEach((i) => { const a = ROUGH + 0.1 + i * 0.17, s = t - a; if (s > 0 && s < 0.4) noise(c, 'DUK', RIDE(a) + 40 + (i % 2) * 60, 830 - (i % 2) * 70 - 90 * s, 74, s / 0.08, { rot: i % 2 ? 0.14 : -0.12, out: (0.4 - s) / 0.15 }); });
  right(c, t, ['FEELS ROUGH', W('n-4', 8) - 0.03], ["THAT'S ALL", ALL], { y: 330, color: YELLOW, sizes: [142, 142] });
}

// 7. The museum: a beard, and what he has.
const HIM = stand({ eyes: 676, k: 1.0 });
function museum(c, img, t) {
  blueSky(c);
  cole(c, img['01-front-cut'], HIM);
  stubble(c, HIM);
  const a = eb((t - V['n-5'] - 0.05) / 0.25), b = eb((t - STUB) / 0.22);
  if (a > 0) at(c, 292, 1290, { k: a, rot: -0.03 }, () => golden(c, 316, 260, '#8FB6CF', 'BEARD', () => at(c, 0, -34, { k: 0.86 }, () => c.drawImage(img['17-viking-cut'], -438, -262)), { size: 44 }));
  if (b > 0) at(c, 700, 1290, { k: b, rot: 0.03 }, () => golden(c, 316, 260, '#CDEBFB', 'STUBBLE', () => {
    paint(c, 'M-200,64 C-80,40 80,40 200,64 V200 H-200 Z', SKIN); pen(c, 'M-200,64 C-80,40 80,40 200,64', 6);
    [-104, 0, 104].forEach((x, i) => whisker(c, t, x, 58, { k: 0.82, h: 130, cut: 1, hairdo: i === 1 ? 1 : 0, eyes: i === 1 ? 'cool' : 'open', look: [-0.9, 0], mouth: i === 1 ? 'grin' : 'smile' }));
  }, { size: 44 }));
  right(c, t, ['NOT A BEARD', W('n-5', 1)], ['STUBBLE', STUB], { y: 316, color: YELLOW, sizes: [122, 138] });
}

// 8. The app won't grow one either. Somebody on his shoulder had hoped.
const PHONE = whole('phone', { x: 500, eyes: 716, k: 1.24 });
function honest(c, img, t) {
  const sad = t >= EITHER - 0.05;
  blueSky(c);
  body(c, img['15-phone-cut'], PHONE);
  camera(c, PHONE, () => whisker(c, t, 676, 768, { k: 0.98, h: 164, cut: 1, hairdo: 1, look: [-0.9, 0.7], mouth: sad ? 'sad' : 'smile', rot: 0.06, arms: sad ? [[-20, 40], [20, 40]] : [[-30, -34 + 6 * Math.sin(t * 16)], [20, 40]] }));
  if (!sad) talk(c, ['PLEASE?'], 836, 700, (t - V['n-6'] - 0.06) / 0.16, { w: 270, h: 112, size: 70, to: [818, 836] });
  right(c, t, ["FACEREP WON'T", V['n-6']], ['GROW ONE EITHER', W('n-6', 2)], { y: 300, color: WHITE, sizes: [116, 112] });
}
// 9. It trains the muscles. Everybody joins in.
const DESK = stand({ eyes: 684 }), REPS = [0, 1, 2].map((i) => MUSCLE + 0.06 + i * 0.32), repOf = (t) => REPS.filter((x) => t >= x).length;
function train(c, img, t) {
  const n = repOf(t), last = REPS[n - 1] ?? MUSCLE, up = n % 2 ? eo((t - last) / 0.14) : 1 - eo((t - last) / 0.14);
  blueSky(c);
  cole(c, img[n % 2 ? '06-puff-cut' : '01-front-cut'], DESK);
  whisker(c, t, 264, 1464, { k: 1.5, h: 176, cut: 1, hairdo: 1, halo: 14, eyes: up > 0.5 ? 'shut' : 'open', mouth: up > 0.5 ? 'grin' : 'flat', arms: [[-34, mix(16, -112, up)], [34, mix(16, -112, up)]], hold: tinyBar, squash: 0.05 * (1 - up) });
  board(c, t, 770, 1330, 'FACE', n, last, { p: (t - MUSCLE + 0.05) / 0.2 });
  right(c, t, ['IT TRAINS', MUSCLE - 0.05], ['THE MUSCLES', W('n-6', 7)], { y: 316, sizes: [120, 132] });
}

// 10. The App Store card. Beard, or no beard? And the ship comes by.
const VIK = whole('viking', { eyes: 640, k: 2.5 }), BARE = stand({ eyes: 640, k: 0.6 });
const FLIP = NOB + 1.0, bearded = (t) => t < NOB - 0.02 || t >= FLIP;
function end(c, img, t) {
  endBody(c, t, img.icon, () => {
    if (bearded(t)) body(c, img['17-viking-cut'], VIK); else cole(c, img['05-soft-smile-cut'], BARE);
    if (t >= FLIP) glint(c, 790, 560, 90, (t - FLIP) / 0.4);
  }, { cardAt: V['n-7'] + 0.04, wordsAt: V['n-7'] + 0.14 });
  const u = clamp((t - NOB - 0.35) / 1.9);
  if (u > 0) { c.save(); c.beginPath(); c.rect(0, 0, 1080, 1076); c.clip(); ship(c, t, mix(-280, 900, u), 1052 + 3 * Math.sin(t * 5), { k: 0.72, blow: t > NOB + 0.7 && t < NOB + 1.5 }); c.restore(); }
  slamWords(c, 'BEARD', t, W('n-7', 0), { y: 236, size: 132, box: bearded(t) ? YELLOW : WHITE });
  if (t >= NOB) slamWords(c, 'OR NO BEARD?', t, NOB, { y: 392, size: 124, box: bearded(t) ? WHITE : YELLOW });
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ["Shaving *won't*", 'give you', '*a beard.*', '*Stop trying.*'],
  'n-2': ['"It grows back', '*thicker."*', '*No.*', "It *doesn't.*"],
  'n-3': ['Same *thickness.*', 'Same *color.*', 'Same *speed.*'],
  'n-4': ['The *razor*', 'leaves', 'a *flat tip,*', 'so it feels', '*rough.*', "*That's all.*"],
  'n-5': ["That's *not*", '*a beard.*', "That's *stubble.*"],
  'n-6': ["FaceRep *won't*", 'grow one *either.*', 'It *trains*', '*the muscles.*'],
  'n-7': ['*Beard* or', '*no beard?*'],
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
  const face = shot === hook ? faceBoxes(HOOKED(t), FACES.viking) : shot === mirror ? faceBoxes(PROUD(t), FACES.chin) : shot === museum ? faceBoxes(HIM, CALM)
    : shot === honest ? faceBoxes(PHONE, FACES.phone) : shot === train ? faceBoxes(DESK, CALM) : shot === end ? (bearded(t) ? faceBoxes(VIK, FACES.viking) : faceBoxes(BARE, CALM)) : null;
  return { shot: shot.name, start, end: shotEnd(i), ...(face && { face }) };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['01-front-cut', '05-soft-smile-cut', '06-puff-cut', '15-phone-cut', '16-chin-cut', '17-viking-cut'],
  stills: [0, 0.7, PULL + 0.1, PULL + 0.45, STOP + 0.12, W('n-1', 7) + 0.3, W('n-2', 2) + 0.3, CLAIM + 0.7, NO + 0.15, NOPE + 0.3, THICK + 0.6, COLOR + 0.45, SPEED + 0.35, SLICE - 0.1, SLICE + 0.02, SLICE + 0.2, FLAT + 0.3,
    ROUGH + 0.35, W('n-4', 8) + 0.25, ALL + 0.3, W('n-5', 3), STUB + 0.35, V['n-6'] + 0.35, EITHER + 0.25, REPS[0] + 0.2, REPS[2] + 0.1, W('n-7', 1), NOB + 0.6, FLIP + 0.3, REEL_SECONDS - 0.35].map(round2),
  cues: { // for page/sound.js: the beat, the hits, the whooshes. It stops in front of the mirror and while the air comes out.
    hits: [0, PULL, CLAIM, THICK, COLOR, SPEED, FLAT, W('n-4', 8), ALL, W('n-5', 1), STUB, W('n-6', 2), W('n-6', 7), V['n-7'], NOB],
    cuts: [V['n-2'], V['n-3'], V['n-4'], ROUGH - 0.05, V['n-5'], V['n-6'], MUSCLE - 0.05, V['n-7']],
    dings: [],
    ticks: [],
    scratches: [STOP - 0.05],
    quiet: [[STOP - 0.02, V['n-2']], [NO, NOPE]],
    end: END('n-7') + 0.6,
  },
  comic: { // for page/comic/mix.js: [effect, when, options]
    list: [
      ['horn', 0.04, { len: 0.8, level: 0.9 }], ['swish', PULL], ['splash', PULL + 0.18],
      ['pop', STOP + 0.02], ['squeal', W('n-1', 7) + 0.12, { mood: 'hi' }],
      ['inflate', W('n-2', 2), { len: 0.34 }], ['flex', W('n-2', 3), { up: 2 }], ['buzzer', CLAIM + 0.44], ['deflate', NO + 0.04, { len: 0.5 }], ['boing', NOPE + 0.05],
      ['stretch', THICK + 0.1], ['ring', THICK + 0.24], ['pop', COLOR + 0.04], ['ring', COLOR + 0.24, { up: 2 }], ['ring', SPEED + 0.14, { up: 4 }], ['tiptoe', SPEED, { n: 4, gap: 0.12 }],
      ['steps', V['n-4']], ['swish', SLICE - 0.05, { len: 0.12 }], ['scrape', SLICE - 0.02, { len: 0.18 }], ['yelp', SLICE + 0.08, { len: 0.3 }], ['clang', FLAT + 0.1], ['ting', FLAT + 0.3],
      ...[0, 1, 2, 3, 4].map((i) => ['knock', ROUGH + 0.1 + i * 0.17]), ['ow', W('n-4', 8) + 0.12], ['thud', ALL],
      ['thud', V['n-5'] + 0.1], ['laugh', V['n-5'] + 0.5, { short: true }], ['pop', STUB], ['squeal', STUB + 0.2, { mood: 'yay' }],
      ['squeal', V['n-6'] + 0.1, { mood: 'hi' }], ['squeal', EITHER + 0.05, { mood: 'aww' }],
      ...REPS.map((x, i) => ['ring', x, { up: i }]), ['clang', REPS[1] + 0.12],
      ['pop', NOB], ['horn', NOB + 0.7, { len: 0.8, level: 0.95 }], ['splash', NOB + 1.6],
    ],
  },
  makeSound: comicSound,
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
