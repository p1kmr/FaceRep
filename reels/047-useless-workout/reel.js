// "Your face workout is useless" (script.md): the wrong way first, each mistake with a red cross, then the right way in the same place.
// Too fast (exercises cut one after another), then slow with a real count; too hard, then half power on a bar; once a week, then seven
// ticks; then the two myths, burning fat and changing bones, crossed out: it trains muscle. FaceRep only in the last line.
// Cole, the 2D cartoon guy, cut from picture to picture: his own exercise pictures from "3 face challenges" (script.md).
// Render on the Mac: node reels/render.mjs reels/047-useless-workout --stills
// Check here: node reels/check.mjs reels/047-useless-workout
// Voice: voice.json (Gemini Puck), in voice/. WORDS are measured by reels/words.mjs.

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, clamp, endAtCuts, fontsReady, toScreen } from '/page/explain.js';
import { muscle } from '/page/scanfx/muscle.js';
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
  'n-1': [["Your",0.04,0.28],["face",0.28,0.63],["workout",0.63,1.08],["is",1.08,1.25],["useless.",1.25,1.8],["If",2.25,2.39],["you",2.39,2.55],["do",2.55,2.69],["it",2.69,2.83],["like",2.83,3.11],["this.",3.11,3.3]],
  'n-2': [["Too",0.06,0.36],["fast.",0.36,0.71],["Slow",1.16,1.43],["down",1.43,1.69],["and",1.69,1.92],["hold",1.92,2.19],["every",2.19,2.72],["rep.",2.72,2.95]],
  'n-3': [["Too",0.06,0.25],["hard.",0.25,0.48],["On",0.93,1.1],["your",1.1,1.33],["jaw,",1.33,1.53],["use",1.53,1.83],["half",1.83,2.07],["your",2.07,2.3],["strength.",2.3,2.8]],
  'n-4': [["Once",0.06,0.37],["a",0.37,0.49],["week.",0.49,0.7],["A",1.15,1.26],["few",1.26,1.42],["minutes",1.42,1.86],["a",1.86,1.97],["day",1.97,2.13],["beats",2.13,2.35],["that.",2.35,2.54]],
  'n-5': [["And",0.06,0.36],["no,",0.36,0.6],["it",0.72,0.89],["won't",0.89,1.14],["burn",1.14,1.38],["fat",1.38,1.59],["or",1.59,1.76],["change",1.76,2.18],["your",2.18,2.42],["bones.",2.42,2.8],["It",3.21,3.35],["trains",3.35,3.59],["muscle.",3.59,3.91]],
  'n-6': [["FaceRep",0.06,0.57],["counts",0.57,0.86],["every",0.86,1.31],["rep.",1.31,1.5],["Which",1.96,2.18],["mistake",2.18,2.63],["is",2.63,2.77],["yours?",2.77,2.99]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-2': 0.35, 'n-3': 0.4, 'n-4': 0.35, 'n-5': 0.5 }, hold: 1.4 });
const LOOP = 0.3;

// ---- Cole: 864 x 1536, in his own bright colours (no dark grade). ---------------------------------------------------
const cole = (z, y = 700) => view(864, 1536, 432, y, z);
const draw = (c, pic, cam) => picture(c, pic, cam, 'none');
const EYES = [250, 545, 615, 612], BROWS = [215, 500, 650, 552];
const COLE = { eyes: EYES, brows: BROWS, mouth: [325, 780, 540, 880] }, GRIN = { eyes: EYES, brows: BROWS, mouth: [295, 755, 580, 880] };
const ZYGO = [[222, 640], [252, 694], [292, 752]], JAW = [[256, 700], [252, 765], [268, 826]];
const mirrored = ([x, y]) => [866 - x, y];
const LOW = 1350; // the middle of what sits on his neck: the count, the power bar, the week

// A muscle glowing on both sides of his face.
function glow(c, cam, pts, widths, k, beat = 0) {
  for (const side of [(p) => p, mirrored]) {
    muscle(c, pts.map((p) => toScreen(side(p), cam)), widths.map((w) => w * cam.k * (1 + 0.12 * beat)), k, { alpha: 0.9 * k });
  }
}
// The wrong way: a red title and a red cross under it.
function cross(c, x, y, p, r = 66) {
  if (p <= 0) return;
  c.save();
  c.translate(x, y);
  c.scale(eb(p), eb(p));
  c.shadowColor = 'rgba(0, 0, 0, 0.45)';
  c.shadowBlur = 20;
  c.fillStyle = WHITE;
  c.beginPath();
  c.arc(0, 0, r + 9, 0, Math.PI * 2);
  c.fill();
  c.shadowBlur = 0;
  c.fillStyle = RED_LINE;
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = WHITE;
  c.lineWidth = r * 0.24;
  c.lineCap = 'round';
  c.beginPath();
  for (const m of [-1, 1]) { c.moveTo(-r * 0.38, -m * r * 0.38); c.lineTo(r * 0.38, m * r * 0.38); }
  c.stroke();
  c.restore();
}
function wrong(c, str, t, at, crossAt) {
  slamWords(c, str, t, at, { y: 370, size: 144, box: RED_LINE, color: WHITE });
  cross(c, 540, 548, (t - crossAt) / 0.2);
}
function right(c, t, [a, atA], [b, atB], color = CYAN) {
  slamWords(c, a, t, atA, { y: 346, size: 126, box: WHITE });
  slamWords(c, b, t, atB, { y: 510, size: 130, box: color });
}
function rounded(c, x, y, w, h, r, fill, stroke = null, line = 6) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = line; c.stroke(); }
}

// ---- Shots ------------------------------------------------------------------------------------------------------------
const SHOTS = [[0, hook], [V['n-2'], fast], [V['n-3'], hard], [V['n-4'], week], [V['n-5'], myths], [V['n-6'], end]];
const FLASHED = [hard, week, myths, end];
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;

// 1. The cover and hook: he strains. On "if you do it like this" the exercises start to rush, one cut every 0.36 s.
const USELESS = W('n-1', 4), IF = W('n-1', 5), THIS = W('n-1', 9), STEP = 0.36;
const RUSH = ['05-fish', '06-puff', '07-squeeze'];
const rushPic = (t) => RUSH[Math.floor((t - IF) / STEP) % RUSH.length];
const hookCam = (t) => {
  if (t >= IF) return cole(1.09);
  const cam = cole(mix(1, 1.06, clamp(t / IF)));
  return { ...cam, sx: 540 + Math.sin(t * 70) * 4 };
};
function hook(c, img, t) {
  draw(c, img[t < IF ? '04-strain' : rushPic(t)], hookCam(t));
  if (t < IF) {
    slamWords(c, 'YOUR FACE WORKOUT', t, -1, { y: 346, size: 118, box: YELLOW });
    slamWords(c, 'IS USELESS', t, -1, { y: 512, size: 150, box: RED_LINE, color: WHITE });
  } else {
    slamWords(c, 'IF YOU DO IT', t, IF, { y: 346, size: 126, box: WHITE });
    slamWords(c, 'LIKE THIS', t, THIS, { y: 510, size: 134 });
  }
}

// 2. Too fast: still rushing. Then one exercise, held, with a real count (one a second).
const FAST = W('n-2', 1), SLOW = W('n-2', 2), HOLD = W('n-2', 5);
const fastCam = (t) => cole(t < SLOW ? 1.09 : mix(1.02, 1.08, clamp((t - SLOW) / 2.6)));
function fast(c, img, t) {
  draw(c, img[t < SLOW ? rushPic(t) : '05-fish'], fastCam(t));
  if (t < SLOW) return wrong(c, 'TOO FAST', t, V['n-2'], FAST + 0.1);
  if (t < SLOW + 0.3) flash(c, t - SLOW);
  right(c, t, ['SLOW DOWN', SLOW], ['AND HOLD', HOLD]);
  const s = t - SLOW, n = 1 + Math.floor(s);
  dial(c, t, { x: 540, y: LOW, r: 108, big: String(n), small: 'HOLD', fill: s / (V['n-3'] - SLOW), at: SLOW, changedAt: SLOW + n - 1 });
}

// 3. Too hard: teeth clenched, the bar full. Then the jaw muscle glows and the bar drops to half.
const HARD = W('n-3', 1), ONJAW = W('n-3', 2), HALF = W('n-3', 6);
const hardCam = (t) => {
  if (t >= ONJAW) return cole(mix(1.06, 1.12, clamp((t - ONJAW) / 2)));
  return { ...cole(1.1), sx: 540 + Math.sin(t * 74) * 5 };
};
function powerBar(c, t) {
  const k = eo((t - HALF + 0.05) / 0.45), p = 1 - 0.5 * k, x = 210, w = 660, h = 84, y = LOW + 10, calm = t >= HALF;
  c.save(); // the captions keep their own text alignment
  rounded(c, x - 14, y - 100, w + 28, h + 114, 30, 'rgba(6, 16, 28, 0.86)');
  rounded(c, x, y, w, h - 10, 20, 'rgba(255, 255, 255, 0.16)');
  rounded(c, x, y, w * p, h - 10, 20, calm ? CYAN : RED_LINE);
  c.fillStyle = WHITE;
  c.font = '58px Anton';
  c.textBaseline = 'middle';
  c.textAlign = 'left';
  c.fillText('POWER', x + 8, y - 46);
  c.textAlign = 'right';
  c.fillStyle = calm ? CYAN : RED_LINE;
  c.fillText(`${Math.round(p * 100)}%`, x + w - 8, y - 46);
  c.restore();
}
function hard(c, img, t) {
  const cam = hardCam(t);
  draw(c, img[t < ONJAW ? '04-strain' : '01-front'], cam);
  if (t < ONJAW) wrong(c, 'TOO HARD', t, V['n-3'], HARD + 0.1);
  else {
    glow(c, cam, JAW, [34, 44, 34], eo((t - ONJAW) / 0.3) * (1 - 0.35 * eo((t - HALF) / 0.4)));
    right(c, t, ['ON YOUR JAW', ONJAW], ['HALF YOUR STRENGTH', HALF]);
  }
  powerBar(c, t);
}

// 4. Once a week: one tick in seven days. Then a few minutes a day: every day gets one.
const WEEK = W('n-4', 2), FEW = W('n-4', 3), DAY = W('n-4', 7);
const weekCam = (t) => cole(t < FEW ? 1.08 : mix(1.03, 1.1, clamp((t - FEW) / 2)));
const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
function weekRow(c, t) {
  const all = t >= FEW, w = 96, gap = 14, x0 = 540 - (7 * w + 6 * gap) / 2, y = LOW - 70;
  c.save();
  rounded(c, x0 - 20, y - 22, 7 * w + 6 * gap + 40, 204, 30, 'rgba(6, 16, 28, 0.86)');
  DAYS.forEach((d, i) => {
    const x = x0 + i * (w + gap), at = all ? FEW + 0.1 + i * 0.13 : V['n-4'] + 0.1, on = all || i === 0 ? eb((t - at) / 0.18) : 0;
    c.fillStyle = WHITE;
    c.font = '46px Anton';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(d, x + w / 2, y + 14);
    rounded(c, x + 3, y + 52, w - 6, w - 6, 20, 'rgba(255, 255, 255, 0.12)', 'rgba(255, 255, 255, 0.35)', 5);
    if (on <= 0) return;
    c.save();
    c.translate(x + w / 2, y + 52 + (w - 6) / 2);
    c.scale(on, on);
    rounded(c, -45, -45, 90, 90, 20, all ? CYAN : RED_LINE);
    c.strokeStyle = all ? INK : WHITE;
    c.lineWidth = 13;
    c.lineCap = c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(-22, 2);
    c.lineTo(-6, 19);
    c.lineTo(23, -17);
    c.stroke();
    c.restore();
  });
  c.restore();
}
function week(c, img, t) {
  draw(c, img[t < FEW ? '06-puff' : '03-soft-smile'], weekCam(t));
  if (t < FEW) wrong(c, 'ONCE A WEEK', t, V['n-4'], WEEK + 0.1);
  else right(c, t, ['A FEW MINUTES', FEW], ['A DAY', DAY - 0.1]);
  weekRow(c, t);
}

// 5. The two myths, each crossed out, then what it really does: the smile muscles glow and beat.
const NO = W('n-5', 1), FAT = W('n-5', 4), BONES = W('n-5', 7), TRAINS = W('n-5', 10), MUSCLE = W('n-5', 12);
const mythCam = (t) => cole(t < TRAINS ? mix(1.03, 1.08, clamp((t - V['n-5']) / 2.5)) : mix(1.08, 1.16, clamp((t - TRAINS) / 1.4)));
function myths(c, img, t) {
  const cam = mythCam(t);
  draw(c, img[t < TRAINS ? '01-front' : '02-smile'], cam);
  if (t < FAT) return slamWords(c, 'AND NO...', t, V['n-5'], { y: 400, size: 144, box: WHITE });
  if (t < BONES) return wrong(c, 'BURNS FAT', t, FAT, FAT);
  if (t < TRAINS) return wrong(c, 'CHANGES BONES', t, BONES, BONES);
  glow(c, cam, ZYGO, [26, 34, 26], eo((t - TRAINS) / 0.25), Math.exp(-(((t - MUSCLE) % 0.5 + 0.5) % 0.5) / 0.12));
  right(c, t, ['IT TRAINS', TRAINS], ['MUSCLE', MUSCLE], YELLOW);
}

// 6. The App Store card (021's), with Cole: the first time the app is seen.
function end(c, img, t) {
  endCard(c, t, img.icon, img['02-smile'], { cardAt: W('n-6', 0) + 0.1, wordsAt: V['n-6'] + 0.1 });
  slamWords(c, 'WHICH MISTAKE IS YOURS?', t, W('n-6', 4), { y: 300, size: 84 });
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ['Your *face*', '*workout*', 'is *useless.*', 'If you do it', '*like this.*'],
  'n-2': ['*Too fast.*', '*Slow down*', 'and *hold*', 'every *rep.*'],
  'n-3': ['*Too hard.*', 'On your *jaw,*', 'use *half*', 'your *strength.*'],
  'n-4': ['*Once* a week.', 'A *few minutes*', '*a day*', 'beats that.'],
  'n-5': ['And *no,*', "it won't", '*burn fat*', 'or change', 'your *bones.*', 'It trains', '*muscle.*'],
  'n-6': ['*FaceRep*', 'counts', 'every *rep.*', 'Which *mistake*', 'is *yours?*'],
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
const CAMS = new Map([[hook, hookCam], [fast, fastCam], [hard, hardCam], [week, weekCam], [myths, mythCam]]);
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i];
  const cam = CAMS.get(shot)?.(t) ?? { fx: 0, fy: 0, sx: 205, sy: 230, k: 670 / 864 }; // endCard's picture
  return { shot: shot.name, start, end: shotEnd(i), face: faceBoxes(cam, shot === end || (shot === myths && t >= TRAINS) ? GRIN : COLE) };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['01-front', '02-smile', '03-soft-smile', '04-strain', '05-fish', '06-puff', '07-squeeze'],
  stills: [0, USELESS + 0.2, IF + 0.2, THIS + 0.3, FAST + 0.35, SLOW + 0.4, HOLD + 0.6, HARD + 0.35, ONJAW + 0.3, HALF + 0.6, WEEK + 0.3, FEW + 0.4, DAY + 0.5, NO + 0.1, W('n-5', 5) + 0.25,
    W('n-5', 9) + 0.25, MUSCLE + 0.3, W('n-6', 2), W('n-6', 7) + 0.4].map(round2),
  // For page/sound.js: hits on each mistake and fix; ticks while he holds; dings when the week is full, on the muscle and the card.
  cues: {
    hits: [0, USELESS, IF, FAST, SLOW, HOLD, HARD, HALF, WEEK, FAT, BONES, TRAINS, V['n-6']],
    cuts: SHOTS.filter(([, s]) => FLASHED.includes(s)).map(([at]) => at),
    dings: [FEW + 1, MUSCLE, W('n-6', 3)],
    ticks: [0, 1, 2].map((d) => SLOW + d).filter((x) => x < V['n-3']),
    scratches: [NO],
    quiet: [],
    end: END('n-6') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
