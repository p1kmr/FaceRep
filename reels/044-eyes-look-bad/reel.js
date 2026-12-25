// "Your eyes look bad" (script.md): red, tired eyes, then the phone that is part of it. You blink less at a screen; so blink slowly, look far
// away every twenty minutes, stop rubbing them, and slow circles on the temples. FaceRep only in the last line.
// Cole, the 2D cartoon guy (042), cut from picture to picture: nothing is warped. The red in his eyes is a tint on
// the eye whites of 01-front (redEyes): his lids, brows and irises stay as drawn.
// Render on the Mac: node reels/render.mjs reels/044-eyes-look-bad --stills
// Check here: node reels/check.mjs reels/044-eyes-look-bad
// Voice: voice.json (Gemini Puck), in voice/. WORDS are measured by reels/words.mjs.

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, chip, clamp, endAtCuts, fontsReady, toScreen } from '/page/explain.js';
import { INK, WHITE, eb, eo, mix, round2 } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { picture, view } from '/page/kit/camera.js';
import { slamWords } from '/page/kit/titles.js';
import { dial } from '/page/kit/dial.js';
import { faceBoxes } from '/page/kit/spots.js';
import { endCard } from '/page/kit/endcard.js';
import { looped } from '/page/kit/loop.js';

await fontsReady();

// ---- Timing (measured from the voice by reels/words.mjs) --------------------------------------------------------------
const WORDS = {
  'n-1': [["Your",0.01,0.22],["eyes",0.22,0.42],["look",0.42,0.62],["bad.",0.62,0.8],["Your",1.25,1.48],["phone",1.48,1.84],["is",1.84,2.01],["part",2.01,2.24],["of",2.24,2.4],["it.",2.4,2.57]],
  'n-2': [["You",0.06,0.34],["blink",0.34,0.72],["less",0.72,1.05],["at",1.05,1.29],["a",1.29,1.48],["screen,",1.48,1.9],["so",2.04,2.15],["they",2.15,2.31],["can",2.31,2.44],["go",2.44,2.56],["dry",2.56,2.69],["and",2.69,2.83],["red.",2.83,2.96]],
  'n-3': [["Blink",0.06,0.33],["slowly,",0.33,0.73],["ten",0.88,1.08],["times.",1.08,1.45],["Do",1.68,1.77],["it",1.77,1.87],["now.",1.87,1.98]],
  'n-4': [["Every",0.07,0.44],["twenty",0.44,0.75],["minutes,",0.75,1.16],["look",1.16,1.35],["far",1.35,1.5],["away",1.5,1.76],["for",1.76,1.92],["twenty",1.92,2.23],["seconds.",2.23,2.57]],
  'n-5': [["And",0.06,0.24],["stop",0.24,0.59],["rubbing",0.72,0.95],["them.",0.95,1.15]],
  'n-6': [["Then",0.06,0.32],["slow",0.32,0.57],["circles",0.57,1.05],["on",1.05,1.23],["your",1.23,1.49],["temples.",1.49,1.96],["Light",2.25,2.58],["pressure.",2.72,3.03]],
  'n-7': [["That's",0.06,0.28],["Temple",0.28,0.62],["Circles,",0.62,0.98],["in",0.98,1.12],["FaceRep.",1.12,1.56],["How",2.01,2.14],["many",2.14,2.35],["hours",2.35,2.52],["today?",2.52,2.75]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-1': 0.2, 'n-2': 0.2, 'n-3': 1.1, 'n-4': 0.5, 'n-5': 0.3, 'n-6': 0.4 }, hold: 1.3 });
const LOOP = 0.3;

// ---- Cole: 864 x 1536, in his own bright colours. Face spots read off a 50 px grid (042). ---------------------------------
const cole = (z, y = 700) => view(864, 1536, 432, y, z);
const draw = (c, pic, cam) => picture(c, pic, cam, 'none');
const EYES = [250, 545, 615, 612], BROWS = [215, 500, 650, 552];
const COLE = { eyes: EYES, brows: BROWS, mouth: [325, 795, 540, 865] }, GRIN = { eyes: EYES, brows: BROWS, mouth: [295, 755, 580, 880] };

// 01-front with tired eyes: the whites go pink-red (only pale pixels inside the two eyes) and a faint pink sits under them. Made once.
let red = null;
function redEyes(img) {
  if (red) return red;
  red = document.createElement('canvas');
  red.width = 864;
  red.height = 1536;
  const c = red.getContext('2d');
  c.drawImage(img['01-front'], 0, 0, 864, 1536);
  for (const [x, y, w, h] of [[250, 545, 150, 70], [465, 545, 150, 70]]) {
    const d = c.getImageData(x, y, w, h), p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      const lo = Math.min(p[i], p[i + 1], p[i + 2]), hi = Math.max(p[i], p[i + 1], p[i + 2]);
      if (lo < 150 || hi - lo > 48) continue; // skin, lashes and the blue iris stay
      const px = (i / 4) % w, py = Math.floor(i / 4 / w), vein = Math.sin(px * 0.55 + Math.sin(py * 0.6) * 1.6) > 0.86 ? 0.3 : 0, k = 0.5 + vein;
      p[i] = mix(p[i], 236, k);
      p[i + 1] = mix(p[i + 1], 74, k);
      p[i + 2] = mix(p[i + 2], 78, k);
    }
    c.putImageData(d, x, y);
    const cx = x + w / 2, g = c.createRadialGradient(0, 0, 4, 0, 0, 62);
    g.addColorStop(0, 'rgba(214, 72, 84, 0.34)');
    g.addColorStop(1, 'rgba(214, 72, 84, 0)');
    c.save();
    c.translate(cx, 634);
    c.scale(1.15, 0.36);
    c.fillStyle = g;
    c.fillRect(-70, -70, 140, 140);
    c.restore();
  }
  return red;
}

// A phone seen from behind, held up in front of him, and its light on his face (k 0 to 1: up and lit).
function phone(c, t, k) {
  if (k <= 0) return;
  const flick = 0.9 + 0.1 * Math.sin(t * 9), g = c.createRadialGradient(540, 1340, 40, 540, 1340, 900);
  g.addColorStop(0, `rgba(120, 200, 255, ${0.5 * k * flick})`);
  g.addColorStop(1, 'rgba(120, 200, 255, 0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 1080, 1920);
  c.save();
  c.translate(540, 1370 + 620 * (1 - eb(k)));
  c.shadowColor = '#9FE0FF';
  c.shadowBlur = 60;
  c.fillStyle = '#20242C';
  c.strokeStyle = INK;
  c.lineWidth = 12;
  c.beginPath();
  c.roundRect(-215, 0, 430, 800, 62);
  c.fill();
  c.shadowBlur = 0;
  c.stroke();
  c.fillStyle = '#343A45';
  c.beginPath();
  c.roundRect(-180, 32, 108, 108, 32);
  c.fill();
  c.fillStyle = INK;
  for (const [x, y] of [[-152, 60], [-100, 60], [-126, 110]]) { c.beginPath(); c.arc(x, y, 19, 0, Math.PI * 2); c.fill(); }
  c.restore();
}
function arrow(c, pts, k, color = CYAN, width = 20) { // a line along pts, drawn over k 0 to 1, with a head at its end
  if (k <= 0) return;
  const n = Math.max(2, Math.ceil(pts.length * clamp(k))), p = pts.slice(0, n), [ax, ay] = p.at(-2), [bx, by] = p.at(-1), a = Math.atan2(by - ay, bx - ax), h = width * 2.6;
  c.save();
  c.lineCap = c.lineJoin = 'round';
  for (const [col, w] of [[INK, width + 12], [color, width]]) {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.beginPath();
    p.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q)));
    c.moveTo(bx + Math.cos(a + 2.5) * h, by + Math.sin(a + 2.5) * h);
    c.lineTo(bx, by);
    c.lineTo(bx + Math.cos(a - 2.5) * h, by + Math.sin(a - 2.5) * h);
    c.stroke();
  }
  c.restore();
}
function cross(c, x, y, p, r = 54) {
  if (p <= 0) return;
  c.save();
  c.translate(x, y);
  c.scale(eb(p), eb(p));
  c.fillStyle = RED_LINE;
  c.strokeStyle = INK;
  c.lineWidth = r * 0.12;
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.strokeStyle = WHITE;
  c.lineWidth = r * 0.22;
  c.lineCap = 'round';
  c.beginPath();
  for (const m of [-1, 1]) { c.moveTo(-r * 0.36, -m * r * 0.36); c.lineTo(r * 0.36, m * r * 0.36); }
  c.stroke();
  c.restore();
}

// ---- Shots ------------------------------------------------------------------------------------------------------------
const SHOTS = [[0, hook], [V['n-2'], less], [V['n-3'], blink], [V['n-4'], every], [W('n-4', 3) - 0.05, far], [V['n-5'], rub], [V['n-6'], temples], [V['n-7'], end]];
const FLASHED = [less, blink, far, rub, temples, end];
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;

// 1. The cover and hook: his red eyes. On "phone" the phone comes up and lights his face.
const PHONE = W('n-1', 5);
const hookCam = (t) => cole(mix(1, 1.08, clamp(t / V['n-2'])));
function hook(c, img, t) {
  draw(c, redEyes(img), hookCam(t));
  phone(c, t, clamp((t - PHONE + 0.08) / 0.3));
  if (t < PHONE - 0.05) {
    slamWords(c, 'YOUR EYES', t, -1, { y: 362, size: 140, box: WHITE });
    slamWords(c, 'LOOK BAD', t, -1, { y: 536, size: 148, box: RED_LINE, color: WHITE });
  } else slamWords(c, 'YOUR PHONE', t, PHONE - 0.05, { y: 400, size: 150, box: CYAN });
}

// 2. Close on the eyes at the screen: the seconds without a blink go up; then dry and red.
const LESS = W('n-2', 1), DRY = W('n-2', 10), RED = W('n-2', 12);
const lessCam = (t) => cole(mix(1.42, 1.62, clamp((t - V['n-2']) / 3)), 640);
function less(c, img, t) {
  draw(c, redEyes(img), lessCam(t));
  phone(c, t, 1);
  slamWords(c, 'BLINK LESS', t, LESS, { y: 346, size: 140, box: CYAN });
  if (t >= DRY) slamWords(c, t < RED ? 'DRY' : 'DRY + RED', t, t < RED ? DRY : RED, { y: 516, size: 140, box: RED_LINE, color: WHITE });
}

// 3. Slow blinks, counted on the dial, cut between open and closed eyes. It goes on after "Do it now", so you can do it too.
const FIRST = V['n-3'] + 0.1, BEAT = 0.78, SHUT = 0.4;
const blinks = (t) => Math.min(10, Math.floor((t - FIRST) / BEAT) + 1), shut = (t) => t >= FIRST && (t - FIRST) % BEAT < SHUT;
const blinkCam = (t) => cole(mix(1.12, 1.2, clamp((t - V['n-3']) / 3.5)), 680);
function blink(c, img, t) {
  draw(c, img[shut(t) ? '03-closed' : '01-front'], blinkCam(t));
  slamWords(c, 'BLINK SLOWLY', t, V['n-3'], { y: 346, size: 130, box: CYAN });
  slamWords(c, t < W('n-3', 4) ? '10 TIMES' : 'DO IT NOW', t, t < W('n-3', 4) ? W('n-3', 2) : W('n-3', 4), { y: 510, size: 130 });
  const n = Math.max(1, blinks(t));
  dial(c, t, { x: 540, y: 1360, r: 118, big: `${n}/10`, small: 'BLINKS', fill: n / 10, changedAt: FIRST + (n - 1) * BEAT, at: V['n-3'] });
}

// 4. Every twenty minutes: the phone again, with a minute dial running up to 20. Then a far view, and twenty seconds.
const MIN = W('n-4', 1), FAR = W('n-4', 3), SEC = W('n-4', 7);
const everyCam = (t) => cole(1.06 + 0.05 * clamp((t - V['n-4']) / 1.2));
function every(c, img, t) {
  draw(c, img['01-front'], everyCam(t));
  phone(c, t, 1);
  const k = clamp((t - V['n-4']) / (FAR - V['n-4'] - 0.35)), n = Math.max(1, Math.round(20 * k));
  slamWords(c, 'EVERY 20 MIN', t, V['n-4'], { y: 400, size: 138, box: WHITE });
  dial(c, t, { x: 540, y: 1600 - 340, r: 118, big: String(n), small: 'MINUTES', fill: n / 20, color: YELLOW, doneAt: k >= 1 ? FAR - 0.35 : null });
}
function hills(c, t) { // the far view: sun, hills one behind the other, a road to a small house
  const g = c.createLinearGradient(0, 0, 0, 1200), dx = (t - FAR) * 14;
  g.addColorStop(0, '#6EC1FF');
  g.addColorStop(1, '#E3F4FF');
  c.fillStyle = g;
  c.fillRect(0, 0, 1080, 1920);
  c.fillStyle = '#FFE07A';
  c.beginPath();
  c.arc(810, 760, 92, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = 'rgba(255, 255, 255, 0.9)';
  for (const [x, y, s] of [[180, 740, 1], [560, 690, 0.7]]) for (const [a, b, r] of [[-60, 8, 38], [0, -10, 54], [62, 8, 40]]) { c.beginPath(); c.arc(x + dx + a * s, y + b * s, r * s, 0, Math.PI * 2); c.fill(); }
  const ridge = (y, col, pts) => {
    c.beginPath();
    c.moveTo(-40, 1960);
    c.lineTo(-40, y + pts[0]);
    for (let i = 1; i < pts.length; i++) { const x = -40 + (1160 * i) / (pts.length - 1), px = -40 + (1160 * (i - 1)) / (pts.length - 1); c.bezierCurveTo((x + px) / 2, y + pts[i - 1], (x + px) / 2, y + pts[i], x, y + pts[i]); }
    c.lineTo(1120, 1960);
    c.closePath();
    c.fillStyle = col;
    c.fill();
    c.strokeStyle = '#2A3A44';
    c.lineWidth = 9;
    c.stroke();
  };
  ridge(960, '#9DB9DD', [60, -120, 30, -170, -10, -90, 50]);
  ridge(1110, '#6FB58A', [0, 40, -60, 30, -40, 20]);
  c.fillStyle = '#FFF6E5';
  c.strokeStyle = '#2A3A44';
  c.lineWidth = 6;
  c.beginPath(); c.rect(516, 1046, 48, 40); c.fill(); c.stroke();
  c.fillStyle = RED_LINE;
  c.beginPath(); c.moveTo(506, 1048); c.lineTo(540, 1016); c.lineTo(574, 1048); c.closePath(); c.fill(); c.stroke();
  ridge(1330, '#4E9A63', [-60, 20, 60, 10, -70]);
}
function far(c, img, t) {
  hills(c, t);
  slamWords(c, 'LOOK FAR AWAY', t, FAR - 0.05, { y: 346, size: 124, box: CYAN });
  slamWords(c, '20 SECONDS', t, SEC, { y: 510, size: 130 });
  const k = clamp((t - SEC + 0.1) / (V['n-5'] - SEC - 0.15)), n = Math.max(1, Math.round(20 * k));
  dial(c, t, { x: 540, y: 1300, r: 118, big: String(n), small: 'SECONDS', fill: n / 20, at: SEC - 0.1 });
}

// 5. Rubbing: arrows going back and forth over his eyes, then the red cross.
const RUB = W('n-5', 2), STOP = W('n-5', 1);
const rubCam = (t) => cole(1.3 + 0.05 * clamp((t - V['n-5']) / 1.5), 640);
function rub(c, img, t) {
  const cam = rubCam(t);
  draw(c, img['03-closed'], cam);
  for (const x of [330, 534]) {
    const [px, py] = toScreen([x, 590], cam), s = 20 * Math.sin((t - V['n-5']) * 24) * (t < RUB + 0.15 ? 1 : 0);
    arrow(c, [[px + s, py], [px + 46 + s, py], [px + 92 + s, py]], 1, WHITE, 16);
    arrow(c, [[px + s, py], [px - 46 + s, py], [px - 92 + s, py]], 1, WHITE, 16);
    cross(c, px, py, (t - RUB - 0.1) / 0.2, 96);
  }
  slamWords(c, 'STOP RUBBING', t, STOP, { y: 400, size: 138, box: RED_LINE, color: WHITE });
}

// 6. Temple circles: slow circles going round both temples.
const CIRCLES = W('n-6', 1), LIGHT = W('n-6', 6);
const TEMPLES = [[192, 510], [672, 510]];
const templeCam = (t) => cole(1.02 + 0.05 * clamp((t - V['n-6']) / 3));
function temples(c, img, t) {
  const cam = templeCam(t);
  draw(c, img['01-front'], cam);
  TEMPLES.forEach((p, i) => {
    const [x, y] = toScreen(p, cam), m = i ? -1 : 1, a = (t - CIRCLES) * 3.2, k = eo((t - CIRCLES + 0.1) / 0.3);
    if (k > 0) arrow(c, Array.from({ length: 26 }, (_, j) => { const b = a + (j / 25) * 4.7 * k; return [x + m * Math.cos(b) * 64, y + Math.sin(b) * 64]; }), 1, CYAN, 13);
  });
  slamWords(c, 'TEMPLE CIRCLES', t, CIRCLES, { y: 330, size: 116, box: CYAN });
  slamWords(c, 'LIGHT PRESSURE', t, LIGHT, { y: 478, size: 112 });
}

// 7. The App Store card (021's), with Cole: the first time the app is seen.
function end(c, img, t) {
  endCard(c, t, img.icon, img['04-smile'], { cardAt: W('n-7', 4), wordsAt: V['n-7'] + 0.1 });
  slamWords(c, 'HOW MANY HOURS TODAY?', t, W('n-7', 5), { y: 300, size: 84 });
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ['Your *eyes*', 'look *bad.*', 'Your *phone*', 'is part of it.'],
  'n-2': ['You *blink less*', 'at a screen,', 'so they can', 'go *dry*', 'and *red.*'],
  'n-3': ['Blink *slowly,*', '*ten* times.', 'Do it *now.*'],
  'n-4': ['Every *twenty*', '*minutes,*', 'look *far away*', 'for *twenty*', '*seconds.*'],
  'n-5': ['And *stop*', '*rubbing* them.'],
  'n-6': ['Then *slow circles*', 'on your *temples.*', '*Light* pressure.'],
  'n-7': ["That's *Temple*", '*Circles,*', 'in *FaceRep.*', 'How many', '*hours* today?'],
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
const CAMS = new Map([[hook, hookCam], [less, lessCam], [blink, blinkCam], [every, everyCam], [temples, templeCam]]);
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i];
  let face = {};
  if (CAMS.has(shot)) face = faceBoxes(CAMS.get(shot)(t), COLE);
  else if (shot === end) face = faceBoxes({ fx: 0, fy: 0, sx: 205, sy: 230, k: 670 / 864 }, GRIN); // endCard's picture
  return { shot: shot.name, start, end: shotEnd(i), face }; // rub: the arrows and crosses are meant to be on his closed eyes
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['01-front', '03-closed', '04-smile'],
  stills: [0, PHONE + 0.5, LESS + 0.4, RED + 0.3, FIRST + 0.2, FIRST + BEAT + 0.6, W('n-3', 6) + 0.5, MIN + 0.3, FAR + 0.35, SEC + 0.4, STOP + 0.2, RUB + 0.4, CIRCLES + 0.4, LIGHT + 0.4, W('n-7', 1) + 0.2,
    W('n-7', 4) + 0.3, W('n-7', 8) + 0.4].map(round2),
  // For page/sound.js: hits on the phone, "red" and each tip; a clock on the 20 seconds; the beat is quiet for the slow blinks.
  cues: {
    hits: [0, PHONE, LESS, DRY, RED, V['n-3'], MIN, FAR, SEC, STOP, RUB + 0.1, CIRCLES, LIGHT, V['n-7']],
    cuts: SHOTS.filter(([, s]) => FLASHED.includes(s)).map(([at]) => at),
    dings: [FAR - 0.35, W('n-7', 4)],
    ticks: [0, 0.15, 0.3, 0.45, 0.6].map((d) => SEC + d),
    scratches: [PHONE - 0.03],
    quiet: [[W('n-3', 6) + 0.2, V['n-4']]],
    end: END('n-7') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
