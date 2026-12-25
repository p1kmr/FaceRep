// "Your smile is bad" (script.md): a forced grin, then what to do instead. Wrong first, then the fix: BITING DOWN is crossed out and the
// teeth come apart; the tongue goes behind the top teeth; the cheeks go up; lips closed and hold, five seconds, twelve times.
// FaceRep only in the last line. Cole, the 2D cartoon guy of 042, cut from picture to picture. Nothing on his face is warped.
// Render on the Mac: node reels/render.mjs reels/045-smile-is-bad --stills
// Check here: node reels/check.mjs reels/045-smile-is-bad
// Voice: voice.json (Gemini Puck), in voice/. WORDS are measured by reels/words.mjs.

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, chip, clamp, endAtCuts, fontsReady, toScreen } from '/page/explain.js';
import { muscle } from '/page/scanfx/muscle.js';
import { INK, WHITE, eb, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { picture, view } from '/page/kit/camera.js';
import { slamWords } from '/page/kit/titles.js';
import { MOUTH, mouthInside } from '/page/kit/mouth.js';
import { dial } from '/page/kit/dial.js';
import { faceBoxes } from '/page/kit/spots.js';
import { endCard } from '/page/kit/endcard.js';
import { looped } from '/page/kit/loop.js';
import { checkBadge } from '/page/signs/photo.js';

await fontsReady();

// ---- Timing (measured from the voice by reels/words.mjs) --------------------------------------------------------------
const WORDS = {
  'n-1': [["Your",0.01,0.23],["smile",0.23,0.58],["is",0.58,0.74],["bad.",0.74,0.93],["You're",1.38,1.69],["forcing",1.69,2.05],["it.",2.05,2.19]],
  'n-2': [["One:",0.06,0.45],["stop",0.71,1.01],["biting",1.01,1.53],["down.",1.53,1.83],["Leave",2.15,2.38],["a",2.38,2.46],["tiny",2.46,2.66],["gap",2.66,2.79],["between",2.79,3.05],["your",3.05,3.2],["teeth.",3.2,3.36]],
  'n-3': [["Two:",0.06,0.33],["tongue",0.58,0.99],["behind",0.99,1.27],["your",1.27,1.43],["top",1.43,1.57],["teeth,",1.57,1.76],["so",2.09,2.22],["the",2.22,2.37],["grin",2.37,2.55],["doesn't",2.55,2.78],["go",2.78,2.91],["too",2.91,3.06],["big.",3.06,3.21]],
  'n-4': [["Three:",0.06,0.3],["push",0.68,0.85],["your",0.85,1.02],["cheeks",1.02,1.25],["up",1.25,1.37],["toward",1.37,1.67],["your",1.67,1.84],["eyes.",1.84,2.01]],
  'n-5': [["Now",0.06,0.28],["close",0.28,0.68],["your",0.68,0.94],["lips",0.94,1.19],["and",1.19,1.41],["hold.",1.41,1.67],["Five",2.12,2.38],["seconds,",2.38,2.72],["twelve",2.72,3.03],["times.",3.03,3.32]],
  'n-6': [["That's",0.06,0.34],["Cheek",0.34,0.62],["Lift,",0.62,0.87],["in",1.06,1.15],["FaceRep.",1.15,1.45],["Teeth",1.9,2.08],["or",2.08,2.19],["no",2.19,2.3],["teeth?",2.3,2.48]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-1': 0.1, 'n-2': 0.1, 'n-3': 0.1, 'n-4': 0.35, 'n-5': 0.6 }, hold: 1.3 });
const LOOP = 0.3;

// ---- Cole: 864 x 1536, in his own bright colours. Face spots as in 042. ------------------------------------------------
const cole = (z, y = 700) => view(864, 1536, 432, y, z);
const draw = (c, pic, cam) => picture(c, pic, cam, 'none');
const EYES = [250, 545, 615, 612], BROWS = [215, 500, 650, 552];
const COLE = { eyes: EYES, brows: BROWS, mouth: [325, 795, 540, 865] }, GRIN = { eyes: EYES, brows: BROWS, mouth: [295, 755, 580, 880] };

function cross(c, x, y, p, r = 70) {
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
function backdrop(c) {
  const g = c.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, '#7FC4FF');
  g.addColorStop(1, '#CBE7FF');
  c.fillStyle = g;
  c.fillRect(0, 0, 1080, 1920);
}
function label(c, str, x, y, { bg = INK, fg = WHITE, size = 46 } = {}) {
  c.save();
  c.font = `${size}px Anton`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const w = c.measureText(str).width + size * 0.9, h = size * 1.6;
  c.fillStyle = bg;
  c.beginPath();
  c.roundRect(x - w / 2, y - h / 2, w, h, h / 2);
  c.fill();
  c.fillStyle = fg;
  c.fillText(str, x, y + size * 0.05);
  c.restore();
}

// ---- Shots ------------------------------------------------------------------------------------------------------------
const SHOTS = [[0, hook], [V['n-2'], bite], [V['n-3'], tongue], [V['n-4'], cheeks], [V['n-5'], hold], [V['n-6'], end]];
const FLASHED = [bite, tongue, cheeks, hold, end];
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;

// 1. The cover and hook, on the stiff grin. Then the reveal: you're forcing it, and the grin trembles.
const FORCE = W('n-1', 4);
const hookCam = (t) => { const k = clamp((t - FORCE) / 0.5), cam = cole(mix(1, 1.08, clamp(t / V['n-2'])) + 0.05 * eo(k)); return { ...cam, sx: 540 + Math.sin(t * 74) * 5 * k }; };
function hook(c, img, t) {
  draw(c, img['02-stiff'], hookCam(t));
  if (t < FORCE) {
    slamWords(c, 'YOUR SMILE', t, -1, { y: 350, size: 138, box: YELLOW });
    slamWords(c, 'IS BAD', t, -1, { y: 526, size: 150, box: RED_LINE, color: WHITE });
  } else {
    slamWords(c, "YOU'RE", t, FORCE, { y: 346, size: 134, box: WHITE });
    slamWords(c, 'FORCING IT', t, W('n-1', 5), { y: 516, size: 144, box: RED_LINE, color: WHITE });
  }
}

// 2. One. Wrong: biting down, crossed out. Right: the two rows of teeth come a tiny bit apart.
const BITE = W('n-2', 1), DOWN = W('n-2', 3), GAP = W('n-2', 4), TINY = W('n-2', 6);
const biteCam = (t) => cole(1.1 + 0.05 * clamp((t - V['n-2']) / 2));
const TEETH = [[86, 150], [100, 168], [122, 188], [122, 188], [100, 168], [86, 150]]; // one row: width and height of each tooth
function teethRow(c, y, up) { // the biting edges are on y; up: the top row (it hangs down to y)
  let x = 540 - TEETH.reduce((s, [w]) => s + w, 0) / 2;
  for (const [w, h] of TEETH) {
    const hh = up ? h : h * 0.82;
    c.fillStyle = '#FFFFFF';
    c.strokeStyle = '#5A2E2A';
    c.lineWidth = 7;
    c.beginPath();
    if (up) c.roundRect(x + 3, y - hh, w - 6, hh, [34, 34, 18, 18]);
    else c.roundRect(x + 3, y, w - 6, hh, [18, 18, 34, 34]);
    c.fill();
    c.stroke();
    x += w;
  }
}
function teethCard(c, k, pop) { // k: 0 biting, 1 the tiny gap
  const g = 44 * k, cy = 930;
  c.save();
  c.translate(540, cy);
  c.scale(pop, pop);
  c.translate(-540, -cy);
  c.shadowColor = 'rgba(0, 0, 0, 0.35)';
  c.shadowBlur = 40;
  c.shadowOffsetY = 16;
  c.fillStyle = '#7C2430';
  c.beginPath();
  c.roundRect(150, cy - 320, 780, 640, 250);
  c.fill();
  c.shadowColor = 'transparent';
  c.save();
  c.clip();
  c.fillStyle = '#F2929A'; // the gums
  c.beginPath();
  c.roundRect(170, cy - 420 - g / 2, 740, 300, 120);
  c.roundRect(170, cy + 118 + g / 2, 740, 300, 120);
  c.fill();
  teethRow(c, cy - g / 2, true);
  teethRow(c, cy + g / 2, false);
  c.restore();
  c.strokeStyle = '#D9707A'; // the lips
  c.lineWidth = 34;
  c.beginPath();
  c.roundRect(150, cy - 320, 780, 640, 250);
  c.stroke();
  c.restore();
  return cy;
}
function bite(c, img, t) {
  if (t < GAP) {
    const cam = biteCam(t);
    draw(c, img['02-stiff'], cam);
    slamWords(c, '1. BITING DOWN', t, V['n-2'], { y: 346, size: 126, box: WHITE });
    const k = clamp((t - DOWN + 0.05) / 0.2);
    if (t >= BITE) slamWords(c, 'STOP', t, BITE, { y: 510, size: 140, box: RED_LINE, color: WHITE });
    cross(c, 540, 1370, k, 92);
    return;
  }
  backdrop(c);
  const k = eo((t - TINY + 0.05) / 0.35), cy = teethCard(c, k, eb(clamp((t - GAP) / 0.22)));
  if (k > 0.05) for (const m of [-1, 1]) arrow(c, [0, 1, 2, 3].map((i) => [540 + m * (505 - i * 46), cy]), k, CYAN, 18);
  slamWords(c, 'TINY GAP', t, GAP, { y: 400, size: 150, box: CYAN });
  checkBadge(c, 850, 640, clamp((t - W('n-2', 7) - 0.15) / 0.2), 64);
  if (t >= W('n-2', 8)) label(c, 'TEETH APART, JAW LOOSE', 540, 1360);
}

// 3. Two. The mouth from the side: the tongue's tip goes up behind the top teeth. Then the easy smile: not too big.
const TONGUE = W('n-3', 1), BEHIND = W('n-3', 2), GRIN_AT = W('n-3', 6);
const LENS = { fx: MOUTH[0] + 14, fy: MOUTH[1], sx: 540, sy: 975, k: 3.7 };
const softCam = (t) => cole(1.08 + 0.05 * clamp((t - GRIN_AT) / 1.4));
function tongue(c, img, t) {
  if (t < GRIN_AT) {
    backdrop(c);
    const pop = eb(clamp((t - V['n-3']) / 0.22)), k = eo((t - BEHIND + 0.1) / 0.35), P = (q) => toScreen(q, LENS);
    c.save();
    c.translate(540, 975);
    c.scale(pop, pop);
    c.translate(-540, -975);
    c.shadowColor = 'rgba(0, 0, 0, 0.35)';
    c.shadowBlur = 40;
    c.fillStyle = '#10263A';
    c.beginPath();
    c.arc(540, 975, 370, 0, Math.PI * 2);
    c.fill();
    c.shadowColor = 'transparent';
    c.save();
    c.clip();
    mouthInside(c, P, LENS.k, { tip: k, body: 0.35 * k, front: smooth(t, BEHIND + 0.2, BEHIND + 0.4) });
    c.restore();
    c.strokeStyle = WHITE;
    c.lineWidth = 14;
    c.beginPath();
    c.arc(540, 975, 370, 0, Math.PI * 2);
    c.stroke();
    c.restore();
    slamWords(c, '2. TONGUE', t, V['n-3'], { y: 330, size: 138, box: WHITE });
    slamWords(c, 'BEHIND TOP TEETH', t, BEHIND, { y: 490, size: 108, box: CYAN });
    chip(c, t, [[V['n-3'] + 0.1, 'YOUR MOUTH FROM THE SIDE']], { x: 540, y: 1420, size: 34 });
    return;
  }
  draw(c, img['05-soft-smile'], softCam(t));
  slamWords(c, 'NOT TOO BIG', t, GRIN_AT, { y: 400, size: 144, box: YELLOW });
  checkBadge(c, 540, 1370, clamp((t - W('n-3', 11)) / 0.2), 80);
}

// 4. Three. The cheeks go up: from the soft smile to the real one, with the smile muscles glowing on it.
const UP = W('n-4', 3);
const cheeksCam = (t) => cole(mix(1.08, 1.17, clamp((t - V['n-4']) / 1.8)));
const ZYGO = [[222, 640], [252, 694], [292, 752]];
function cheekGlow(c, cam, k, arrows = true) {
  if (k <= 0) return;
  for (const m of [0, 1]) {
    const at = (p) => toScreen([m ? 866 - p[0] : p[0], p[1]], cam);
    muscle(c, ZYGO.map(at), [26, 34, 26].map((w) => w * cam.k), k, { alpha: 0.9 * k });
    if (!arrows) continue;
    const [x, y] = at([170, 720]), up = 46 * k;
    arrow(c, [[x, y + 60 - up], [x, y + 20 - up], [x, y - 40 - up], [x, y - 90 - up]], k, CYAN, 18);
  }
}
function cheeks(c, img, t) {
  const cam = cheeksCam(t);
  draw(c, img[t < UP ? '05-soft-smile' : '04-smile'], cam);
  cheekGlow(c, cam, t < UP ? 0 : eo((t - UP) / 0.25));
  slamWords(c, '3. CHEEKS UP', t, V['n-4'], { y: 400, size: 144, box: CYAN });
}

// 5. Lips closed, cheeks still up, and hold: the dial counts five seconds, then x12.
const LIPS = W('n-5', 1), HOLD = W('n-5', 5), FIVE = W('n-5', 6), TWELVE = W('n-5', 8);
const holdCam = (t) => cole(1.06 + 0.05 * clamp((t - V['n-5']) / 3));
function hold(c, img, t) {
  const cam = holdCam(t);
  draw(c, img[t < LIPS ? '04-smile' : '03-closed-lips'], cam);
  if (t >= HOLD) cheekGlow(c, cam, eo((t - HOLD) / 0.25), false);
  const x = clamp((t - HOLD) / (TWELVE - 0.1 - HOLD)), n = t < HOLD ? 0 : 1 + Math.min(4, Math.floor(x * 5));
  if (t < TWELVE) {
    slamWords(c, 'LIPS CLOSED', t, LIPS, { y: 346, size: 134, box: WHITE });
    if (t >= HOLD) slamWords(c, t < FIVE ? 'HOLD' : 'HOLD 5 SECONDS', t, t < FIVE ? HOLD : FIVE, { y: 510, size: t < FIVE ? 144 : 118 });
    if (t >= HOLD) dial(c, t, { x: 540, y: 1390, r: 112, big: String(n), small: 'SECONDS', fill: n / 5, at: HOLD, changedAt: HOLD + ((n - 1) / 5) * (TWELVE - 0.1 - HOLD) });
  } else {
    slamWords(c, 'HOLD 5 SECONDS', t, -1, { y: 346, size: 118, box: WHITE });
    slamWords(c, '12 TIMES', t, TWELVE, { y: 510, size: 150 });
    const m = Math.max(1, Math.min(12, Math.ceil(clamp((t - TWELVE) / (V['n-6'] - 0.25 - TWELVE)) * 12)));
    dial(c, t, { x: 540, y: 1390, r: 112, big: `${m}`, small: 'OF 12', fill: m / 12, color: YELLOW });
  }
}

// 6. The App Store card (021's), with Cole: the first time the app is seen.
function end(c, img, t) {
  endCard(c, t, img.icon, img['04-smile'], { cardAt: W('n-6', 4), wordsAt: V['n-6'] + 0.1 });
  slamWords(c, 'TEETH OR NO TEETH?', t, W('n-6', 5), { y: 300, size: 92 });
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ['Your *smile*', 'is *bad.*', "You're", '*forcing it.*'],
  'n-2': ['One: *stop*', '*biting* down.', 'Leave a', '*tiny gap*', 'between', 'your *teeth.*'],
  'n-3': ['Two: *tongue*', 'behind your', '*top teeth,*', 'so the grin', "doesn't go", '*too big.*'],
  'n-4': ['Three: *push*', 'your *cheeks up*', 'toward', 'your *eyes.*'],
  'n-5': ['Now *close*', 'your *lips*', 'and *hold.*', '*Five* seconds,', '*twelve* times.'],
  'n-6': ["That's", '*Cheek Lift,*', 'in *FaceRep.*', '*Teeth*', 'or *no teeth?*'],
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
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i];
  let face = {};
  if (shot === hook) face = faceBoxes(hookCam(t), GRIN);
  else if (shot === bite && t < GAP) face = faceBoxes(biteCam(t), GRIN);
  else if (shot === tongue && t >= GRIN_AT) face = faceBoxes(softCam(t), COLE);
  else if (shot === cheeks) face = faceBoxes(cheeksCam(t), t < UP ? COLE : GRIN);
  else if (shot === hold) face = faceBoxes(holdCam(t), GRIN);
  else if (shot === end) face = faceBoxes({ fx: 0, fy: 0, sx: 205, sy: 230, k: 670 / 864 }, GRIN); // endCard's picture
  return { shot: shot.name, start, end: shotEnd(i), face };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['02-stiff', '03-closed-lips', '04-smile', '05-soft-smile'],
  stills: [0, FORCE + 0.1, W('n-1', 5) + 0.3, BITE + 0.2, DOWN + 0.25, GAP + 0.2, TINY + 0.5, W('n-2', 10) + 0.2, TONGUE, BEHIND + 0.5, GRIN_AT + 0.3, W('n-3', 12) + 0.2, UP - 0.15, UP + 0.4,
    LIPS + 0.3, HOLD + 0.3, FIVE + 0.4, TWELVE + 0.4, W('n-6', 4) + 0.3, W('n-6', 8) + 0.3].map(round2),
  // For page/sound.js: hits on each title, a scratch on "forcing", ticks through the hold, dings when a step is right.
  cues: {
    hits: [0, W('n-1', 5), BITE, DOWN, GAP, BEHIND, GRIN_AT, UP, LIPS, HOLD, TWELVE, V['n-6']],
    cuts: SHOTS.filter(([, s]) => FLASHED.includes(s)).map(([at]) => at),
    dings: [W('n-2', 7) + 0.15, W('n-3', 11), W('n-6', 4)],
    ticks: [0, 1, 2, 3, 4].map((i) => HOLD + (i / 5) * (TWELVE - 0.1 - HOLD)),
    scratches: [FORCE - 0.03],
    end: END('n-6') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
