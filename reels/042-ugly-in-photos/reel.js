// "You look ugly in photos" (script.md), 21.6 s: a phone camera is on him, he holds his smile too long and it freezes, with ice growing in
// from the edges. Then the fix, step by step: eyes closed, breathe out, open, smile; face forward and chin down, from the side; the
// cheeks, not just the mouth, and the two photos next to each other. FaceRep only in the last line.
// Cole, the 2D cartoon guy of 020 and "3 face challenges", cut from picture to picture (a cartoon doesn't need to glide): 01-front is
// 020's c01-front, 04-smile is his own smile from "3 face challenges", the others are edits of 01-front made with agy (script.md).
// Render on the Mac: node reels/render.mjs reels/042-ugly-in-photos --stills
// Check here: node reels/check.mjs reels/042-ugly-in-photos
// Voice: voice.json (Gemini Puck), in voice/. WORDS are measured by reels/words.mjs.

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, chip, clamp, endAtCuts, fontsReady, toScreen } from '/page/explain.js';
import { muscle } from '/page/scanfx/muscle.js';
import { INK, WHITE, eb, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { picture, view } from '/page/kit/camera.js';
import { slamWords } from '/page/kit/titles.js';
import { brackets } from '/page/kit/marks.js';
import { frost } from '/page/kit/frost.js';
import { nod } from '/page/kit/nod.js';
import { dial } from '/page/kit/dial.js';
import { faceBoxes } from '/page/kit/spots.js';
import { endCard } from '/page/kit/endcard.js';
import { looped } from '/page/kit/loop.js';
import { photoCard } from '/page/signs/photo.js';

await fontsReady();

// ---- Timing (measured from the voice by reels/words.mjs) --------------------------------------------------------------
const WORDS = {
  'n-1': [["You",0,0.26],["look",0.26,0.56],["ugly",0.56,0.99],["in",0.99,1.2],["photos.",1.2,1.72],["It's",2.17,2.33],["not",2.33,2.48],["your",2.48,2.66],["face.",2.66,2.92],["You",3.37,3.61],["freeze.",3.61,4.08]],
  'n-2': [["You",0.06,0.23],["hold",0.23,0.43],["your",0.43,0.63],["smile",0.63,0.94],["too",0.94,1.11],["long,",1.11,1.31],["and",1.31,1.48],["it",1.48,1.62],["goes",1.62,1.82],["stiff.",1.82,2.05]],
  'n-3': [["So",0.06,0.2],["close",0.2,0.68],["your",0.68,0.88],["eyes.",0.88,1.08],["Breathe",1.58,1.89],["out.",1.89,2.03],["Open",2.83,3.13],["them,",3.13,3.34],["then",3.84,4.02],["smile.",4.02,4.31]],
  'n-4': [["Face",0.06,0.28],["a",0.28,0.37],["little",0.37,0.64],["forward,",0.64,0.93],["chin",1.23,1.42],["a",1.42,1.53],["little",1.53,1.86],["down.",1.86,2.05]],
  'n-5': [["And",0.06,0.23],["push",0.23,0.44],["your",0.44,0.64],["cheeks",0.64,0.9],["up,",0.9,1.04],["not",1.27,1.38],["just",1.38,1.51],["your",1.51,1.64],["mouth.",1.64,1.79]],
  'n-6': [["That",0.06,0.26],["push",0.26,0.45],["is",0.45,0.59],["Cheek",0.59,0.81],["Lift,",0.81,1.01],["in",1.01,1.15],["FaceRep.",1.15,1.59],["Do",2.04,2.16],["you",2.16,2.3],["freeze",2.3,2.59],["too?",2.59,2.73]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-1': 0.15, 'n-2': 0.3, 'n-3': 0.45, 'n-4': 0.5, 'n-5': 0.8 }, hold: 1.3 });
const LOOP = 0.3;

// ---- Cole: 864 x 1536, in his own bright colours (no dark grade). Face spots read off a 50 px grid. ---------------------
const cole = (z, y = 700) => view(864, 1536, 432, y, z);
const draw = (c, pic, cam) => picture(c, pic, cam, 'none');
const EYES = [250, 545, 615, 612], BROWS = [215, 500, 650, 552];
const COLE = { eyes: EYES, brows: BROWS, mouth: [325, 795, 540, 865] }, GRIN = { eyes: EYES, brows: BROWS, mouth: [295, 755, 580, 880] };
const FACE_BOX = [118, 560, 746, 1000];

// The phone's camera over the picture: the yellow focus corners and the shutter button (press 0 to 1).
function phoneCamera(c, cam, { press = 0 } = {}) {
  brackets(c, cam, FACE_BOX, { color: YELLOW, len: 70, width: 10 });
  c.save();
  c.strokeStyle = c.fillStyle = WHITE;
  c.shadowColor = 'rgba(0, 0, 0, 0.5)';
  c.shadowBlur = 24;
  c.lineWidth = 12;
  c.beginPath();
  c.arc(540, 1400, 84, 0, Math.PI * 2);
  c.stroke();
  c.beginPath();
  c.arc(540, 1400, 64 * (1 - 0.22 * press), 0, Math.PI * 2);
  c.fill();
  c.restore();
}
function arrow(c, pts, k, color = CYAN, width = 20) { // a line along pts, drawn over k 0 to 1, with a head at its end
  if (k <= 0) return;
  const n = Math.max(2, Math.ceil(pts.length * clamp(k))), p = pts.slice(0, n), [ax, ay] = p.at(-2), [bx, by] = p.at(-1), a = Math.atan2(by - ay, bx - ax);
  c.save();
  c.lineCap = c.lineJoin = 'round';
  for (const [col, w] of [[INK, width + 12], [color, width]]) {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.beginPath();
    p.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q)));
    c.moveTo(bx + Math.cos(a + 2.5) * 62, by + Math.sin(a + 2.5) * 62);
    c.lineTo(bx, by);
    c.lineTo(bx + Math.cos(a - 2.5) * 62, by + Math.sin(a - 2.5) * 62);
    c.stroke();
  }
  c.restore();
}

// ---- Shots ------------------------------------------------------------------------------------------------------------
const SHOTS = [[0, hook], [V['n-2'], held], [V['n-3'], reset], [V['n-4'], side], [V['n-5'], cheeks], [V['n-6'], end]];
const FLASHED = [reset, side, cheeks, end];
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;

// 1. The cover and hook: the shutter goes on "photos". NOT YOUR FACE; on "freeze" ice comes in from the edges.
const SNAP = W('n-1', 4) + 0.2, NOT = W('n-1', 5), FREEZE = W('n-1', 10);
const ice = (t) => 0.62 * eo((t - FREEZE) / 0.5) + 0.38 * smooth(t, V['n-2'], END('n-2'));
const hookCam = (t) => cole(mix(1, 1.07, clamp(t / (V['n-2'] - 0.1))));
function hook(c, img, t) {
  const cam = hookCam(t);
  draw(c, img['02-stiff'], cam);
  frost(c, ice(t));
  phoneCamera(c, cam, { press: clamp(1 - Math.abs(t - SNAP) / 0.14) });
  if (t < NOT) {
    slamWords(c, 'YOU LOOK UGLY', t, -1, { y: 346, size: 134, box: RED_LINE, color: WHITE });
    slamWords(c, 'IN PHOTOS', t, -1, { y: 516, size: 134, box: YELLOW });
  } else {
    slamWords(c, 'NOT YOUR FACE', t, NOT, { y: 346, size: 126, box: WHITE });
    slamWords(c, 'YOU FREEZE', t, FREEZE, { y: 510, size: 134, box: CYAN });
  }
  if (t >= SNAP) flash(c, t - SNAP);
}

// 2. Still holding it: seconds go by on the dial, the smile trembles, the ice closes in.
const heldCam = (t) => { const k = clamp((t - V['n-2']) / 2), cam = cole(1.07 + 0.08 * k); return { ...cam, sx: 540 + Math.sin(t * 74) * 5 * k }; };
const STIFF = W('n-2', 9), HELD_N = 9;
function held(c, img, t) {
  draw(c, img['02-stiff'], heldCam(t));
  frost(c, ice(t));
  const x = clamp((t - V['n-2']) / (STIFF - V['n-2'])), n = 1 + Math.floor(x * (HELD_N - 1));
  slamWords(c, 'HELD TOO LONG', t, W('n-2', 1), { y: 346, size: 126, box: WHITE });
  slamWords(c, 'STIFF', t, STIFF, { y: 510, size: 140, box: RED_LINE, color: WHITE });
  dial(c, t, { x: 540, y: 1390, r: 112, big: String(n), small: 'SECONDS', fill: n / HELD_N, color: RED_LINE, changedAt: V['n-2'] + ((n - 1) / (HELD_N - 1)) * (STIFF - V['n-2']) });
}

// 3. The reset, one step a title, each on its own picture: eyes closed, breathe out (the ice melts), open, smile.
const CLOSE = W('n-3', 1), OUT = W('n-3', 4), OPEN = W('n-3', 6), SMILE = W('n-3', 9);
const STEPS = [[CLOSE, '1. CLOSE YOUR EYES', WHITE], [OUT, '2. BREATHE OUT', CYAN], [OPEN, '3. OPEN THEM', WHITE], [SMILE, '4. SMILE', YELLOW]];
const resetPic = (t) => (t < CLOSE ? '02-stiff' : t < OPEN ? '03-closed' : t < SMILE ? '01-front' : '04-smile');
const resetCam = (t) => cole(1.04 + (t >= SMILE ? 0.05 * (1 - eo((t - SMILE) / 0.3)) + 0.03 : 0.03 * clamp((t - V['n-3']) / 3)));
function breath(c, cam, t) { // soft puffs out of his mouth
  for (let i = 0; i < 9; i++) {
    const s = (t - OUT - i * 0.07) / 0.95;
    if (s <= 0 || s >= 1) continue;
    const [x, y] = toScreen([432 + ((i % 3) - 1) * (12 + 95 * s), 830 + 175 * s], cam), r = 24 + 74 * s;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255, 255, 255, ${0.75 * (1 - s)})`);
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
}
function reset(c, img, t) {
  const cam = resetCam(t);
  draw(c, img[resetPic(t)], cam);
  frost(c, 1 - smooth(t, OUT, OUT + 0.8));
  breath(c, cam, t);
  const [at, str, box] = STEPS.filter(([a]) => t >= a).at(-1) ?? STEPS[0];
  slamWords(c, str, t, at, { y: 400, size: str.length > 14 ? 112 : 138, box });
}

// 4. From the side: his face comes forward, then the chin goes down a little (one picture; the head moves as a solid piece, nod.js).
const FWD = W('n-4', 3), DOWN = W('n-4', 7);
const HEAD = { w: 1040, sky: 50, slope: 0.4, jaw: 715, collar: 985, pivot: [300, 780] };
const forward = (t) => 50 * eo((t - FWD + 0.08) / 0.4), tip = (t) => 0.11 * eo((t - DOWN + 0.08) / 0.4);
const sideCam = (t) => view(1040, 1536, 512, 700, 1.21 + 0.04 * clamp((t - V['n-4']) / 2.4));
const FORWARD = [[812, 610], [835, 610], [860, 610], [885, 610], [903, 610]], CHIN = [[795, 860], [795, 890], [793, 920], [789, 950], [783, 980]];
function side(c, img, t) {
  const cam = sideCam(t), P = (p) => toScreen(p, cam);
  draw(c, nod(img['06-side'], HEAD, { dx: forward(t), tip: tip(t) }), cam);
  if (t < DOWN - 0.1) arrow(c, FORWARD.map(P), (t - FWD) / 0.25);
  else arrow(c, CHIN.map(P), (t - DOWN + 0.1) / 0.25, YELLOW);
  slamWords(c, 'FACE FORWARD', t, W('n-4', 0), { y: 346, size: 126, box: CYAN });
  slamWords(c, 'CHIN DOWN', t, W('n-4', 4), { y: 510, size: 130 });
}

// 5. The cheeks: from the soft smile to the real one, the smile muscles glowing on it; then both photos side by side.
const UP = W('n-5', 3), NOTJUST = W('n-5', 5);
const cheeksCam = (t) => cole(mix(1.08, 1.16, clamp((t - V['n-5']) / 1.2)));
const ZYGO = [[222, 640], [252, 694], [292, 752]];
const CROP = [150, 440, 564, 620];
function cross(c, x, y, p, r = 54) {
  if (p <= 0) return;
  c.save();
  c.translate(x, y);
  c.scale(eb(p), eb(p));
  c.fillStyle = RED_LINE;
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = WHITE;
  c.lineWidth = r * 0.22;
  c.lineCap = 'round';
  c.beginPath();
  for (const m of [-1, 1]) { c.moveTo(-r * 0.36, -m * r * 0.36); c.lineTo(r * 0.36, m * r * 0.36); }
  c.stroke();
  c.restore();
}
function cheeks(c, img, t) {
  if (t < NOTJUST) {
    const cam = cheeksCam(t), k = eo((t - UP) / 0.25);
    draw(c, img[t < UP ? '05-soft-smile' : '04-smile'], cam);
    if (t >= UP) for (const m of [0, 1]) {
      const at = (p) => toScreen([m ? 866 - p[0] : p[0], p[1]], cam);
      muscle(c, ZYGO.map(at), [26, 34, 26].map((w) => w * cam.k), k, { alpha: 0.9 * k });
      const [x, y] = at([170, 720]), up = 46 * k;
      arrow(c, [[x, y + 60 - up], [x, y + 20 - up], [x, y - 40 - up], [x, y - 90 - up]], k, CYAN, 18);
    }
    slamWords(c, 'CHEEKS UP', t, UP, { y: 400, size: 144, box: CYAN });
    return;
  }
  const g = c.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, '#7FC4FF');
  g.addColorStop(1, '#CBE7FF');
  c.fillStyle = g;
  c.fillRect(0, 0, 1080, 1920);
  const a = clamp((t - NOTJUST + 0.05) / 0.25), b = clamp((t - NOTJUST - 0.08) / 0.25);
  photoCard(c, img['02-stiff'], { x: 285, y: 900, w: 400, scale: eb(a), alpha: a, crop: CROP, rot: -0.05, label: 'MOUTH ONLY', dim: 0.5 * a });
  photoCard(c, img['04-smile'], { x: 772, y: 900, w: 400, scale: eb(b), alpha: b, crop: CROP, rot: 0.04, label: 'CHEEKS TOO', ring: smooth(t, NOTJUST + 0.3, NOTJUST + 0.5) });
  cross(c, 110, 610, (t - NOTJUST - 0.25) / 0.2);
  chip(c, t, [[NOTJUST + 0.05, 'SAME FACE, SAME MINUTE']], { x: 540, y: 1400, size: 34 });
  slamWords(c, 'NOT JUST', t, NOTJUST, { y: 330, size: 118, box: WHITE });
  slamWords(c, 'YOUR MOUTH', t, W('n-5', 7), { y: 478, size: 124 });
}

// 6. The App Store card (021's), with Cole: the first time the app is seen.
function end(c, img, t) {
  endCard(c, t, img.icon, img['04-smile'], { cardAt: W('n-6', 6), wordsAt: V['n-6'] + 0.1 });
  slamWords(c, 'DO YOU FREEZE TOO?', t, W('n-6', 7), { y: 300, size: 92 });
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ['You look *ugly*', 'in *photos.*', "It's *not*", 'your face.', 'You *freeze.*'],
  'n-2': ['You *hold*', 'your smile', '*too long,*', 'and it goes', '*stiff.*'],
  'n-3': ['So *close*', 'your eyes.', '*Breathe out.*', '*Open* them,', 'then *smile.*'],
  'n-4': ['Face a little', '*forward,*', 'chin a little', '*down.*'],
  'n-5': ['And push', 'your *cheeks up,*', 'not just', 'your *mouth.*'],
  'n-6': ['That push is', '*Cheek Lift,*', 'in *FaceRep.*', 'Do you', '*freeze* too?'],
}, WORDS, V), SHOTS.map(([at]) => at));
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
const SIDE_SPOTS = { eye: [560, 540, 650, 610], mouth: [610, 790, 700, 860] };
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i];
  let face = {};
  if (shot === hook) face = faceBoxes(hookCam(t), GRIN);
  else if (shot === held) face = faceBoxes(heldCam(t), GRIN);
  else if (shot === reset) face = faceBoxes(resetCam(t), t >= SMILE ? GRIN : COLE);
  else if (shot === side) face = faceBoxes(sideCam(t), SIDE_SPOTS);
  else if (shot === cheeks && t < NOTJUST) face = faceBoxes(cheeksCam(t), t < UP ? COLE : GRIN);
  else if (shot === end) face = faceBoxes({ fx: 0, fy: 0, sx: 205, sy: 230, k: 670 / 864 }, GRIN); // endCard's picture
  return { shot: shot.name, start, end: shotEnd(i), face };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['01-front', '02-stiff', '03-closed', '04-smile', '05-soft-smile', '06-side'],
  stills: [0, SNAP + 0.03, NOT + 0.3, FREEZE + 0.4, V['n-2'] + 0.8, STIFF + 0.2, CLOSE + 0.4, OUT + 0.5, OPEN + 0.3, SMILE + 0.4, V['n-4'] + 0.4, FWD + 0.4, DOWN + 0.4, UP - 0.2, UP + 0.35,
    NOTJUST + 0.25, W('n-5', 8) + 0.6, W('n-6', 3) + 0.2, W('n-6', 9) + 0.4].map(round2),
  // For page/sound.js: hits on the shutter, the ice, "stiff" and each step; a clock while he holds it; the beat stops while he breathes
  // out; dings on the smile, the cheeks and the card.
  cues: {
    hits: [0, SNAP, NOT, FREEZE, STIFF, CLOSE, OPEN, FWD, DOWN, UP, NOTJUST, V['n-6']],
    cuts: SHOTS.filter(([, s]) => FLASHED.includes(s)).map(([at]) => at),
    dings: [SMILE, NOTJUST + 0.4, W('n-6', 6)],
    ticks: [0.1, 0.4, 0.7, 1, 1.3, 1.6].map((d) => V['n-2'] + d),
    scratches: [FREEZE - 0.03],
    quiet: [[OUT, OPEN]],
    end: END('n-6') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
