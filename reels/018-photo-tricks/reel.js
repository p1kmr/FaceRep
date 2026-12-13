// "Camera tricks" (script.md), 31 s: four tricks for better photos, seen through a phone camera's viewfinder
// (page/camera), then FaceRep's jawline program. The first frame is the cover: YOUR CAMERA IS LYING over a selfie
// from a foot away, his nose stretched by the wide lens. On "lying" the feed glitches, the focus square goes red
// (TOO CLOSE) and the beat drops. Then a dolly zoom (step back, zoom in), a shot from below thrown in the trash, eye
// level with the level line, forehead out and chin down (a side view: it looks weird, the jaw shows), and backlit
// to facing the light; every good shot snaps (a flash and a click) into the stack. Then the neck muscle under his
// jaw, the app's real Chin Lift screen, and the four photos laid out: SAVE THIS. Brody's face (page/bust) never
// changes: only the camera, the pose and the light do.
// Voice: Gemini (voice.json, one narrator); word times from reels/words.mjs.
//   node reels/render.mjs reels/018-photo-tricks --stills

import { grain } from '/page/cast/pen.js';
import { flash, liftCard, phone, shake, slam, words as bigWords } from '/page/draw.js';
import {
  CYAN, YELLOW, caption, captions, chip, clamp, easeBack, easeOut, fontsReady, guide, popIn, scanLine, storeCard,
} from '/page/explain.js';
import { backdrop } from '/page/camera/backdrop.js';
import { sideView, topView } from '/page/camera/diagrams.js';
import { glitch } from '/page/camera/glitch.js';
import { dump, flight, print, stack } from '/page/camera/photos.js';
import { cameraSound } from '/page/camera/sound.js';
import { jawPoints, onHead, subject } from '/page/camera/subject.js';
import { BIN, THUMB, viewfinder } from '/page/camera/viewfinder.js';
import { bulge, keystone } from '/page/camera/warp.js';

await fontsReady();

const APP_NAME = 'FaceRep: Looksmax Face Workout';
const BPM = 120;
const INK = '#0B0D10', RED = '#E5322D', GREEN = '#2FBF71', ALARM = '#FF3B30';
const GRADE = 'contrast(1.12) saturate(1.12) brightness(0.93)'; // dark and punchy, like 016

// Each clip's words (node reels/words.mjs reels/018-photo-tricks). The clips follow each other 0.18 s apart; after
// the first line 0.3 s (the glitch and the beat drop).
const WORDS = {
  'n-1': [["Your",0.01,0.24],["front",0.24,0.5],["camera",0.5,0.98],["is",0.98,1.14],["lying",1.14,1.4],["about",1.4,1.76],["your",1.76,1.99],["face.",1.99,2.31]],
  'n-2': [["From",0.03,0.22],["a",0.22,0.34],["foot",0.34,0.53],["away,",0.53,0.81],["a",0.81,0.92],["selfie",0.92,1.25],["can",1.25,1.42],["make",1.42,1.69],["your",1.69,1.89],["nose",1.89,2.16],["look",2.16,2.68],["about",2.68,2.98],["thirty",2.98,3.32],["percent",3.32,3.68],["wider.",3.68,3.98]],
  'n-3': [["So",0.06,0.24],["hold",0.24,0.49],["it",0.49,0.66],["farther",0.66,1.13],["away",1.13,1.48],["and",1.48,1.69],["zoom",1.69,1.94],["in.",1.94,2.12]],
  'n-4': [["Never",0.06,0.43],["shoot",0.43,0.7],["from",0.7,0.93],["below.",0.93,1.3],["It",1.61,1.74],["shows",1.74,1.94],["everything",1.94,2.49],["under",2.49,2.77],["your",2.77,2.94],["chin.",2.94,3.12]],
  'n-5': [["Keep",0.06,0.24],["it",0.24,0.36],["at",0.36,0.49],["eye",0.49,0.64],["level,",0.64,0.92],["or",0.92,1.05],["a",1.05,1.15],["little",1.15,1.46],["above.",1.46,1.81]],
  'n-6': [["Push",0.06,0.24],["your",0.24,0.41],["forehead",0.41,0.83],["toward",0.83,1.13],["the",1.13,1.28],["lens",1.28,1.46],["and",1.46,1.61],["tip",1.61,1.76],["your",1.76,1.93],["chin",1.93,2.11],["down",2.11,2.28],["a",2.28,2.38],["little.",2.38,2.84]],
  'n-7': [["It",0.05,0.2],["feels",0.2,0.43],["weird,",0.43,0.66],["but",0.66,0.83],["it",0.83,0.98],["shows",0.98,1.21],["your",1.21,1.42],["jawline.",1.42,1.88]],
  'n-8': [["Face",0.06,0.26],["the",0.26,0.38],["light:",0.38,0.54],["a",0.9,1.03],["window",1.03,1.41],["in",1.41,1.56],["front",1.56,1.82],["of",1.82,1.97],["you,",1.97,2.16],["never",2.16,2.51],["behind",2.51,2.89],["you.",2.89,3.08]],
  'n-9': [["And",0.06,0.21],["your",0.21,0.39],["jawline",0.39,0.79],["has",0.79,0.94],["muscles",0.94,1.26],["under",1.26,1.54],["it.",1.54,1.66]],
  'n-10': [["FaceRep's",0.06,0.59],["jawline",0.59,1.08],["program",1.08,1.49],["trains",1.49,1.76],["them,",1.76,1.98],["like",2.16,2.42],["the",2.42,2.57],["chin",2.57,2.75],["lift.",2.75,2.93]],
  'n-11': [["Save",0.07,0.29],["this",0.29,0.45],["for",0.45,0.58],["your",0.58,0.74],["next",0.74,0.9],["photo.",0.9,1.14]],
};
const V = {}; // when each clip starts
Object.keys(WORDS).reduce((at, id, i) => {
  V[id] = at;
  return at + WORDS[id].at(-1)[2] + (i === 0 ? 0.3 : 0.18);
}, 0.15);
const W = (id, i) => V[id] + WORDS[id][i][1];
const END = (id) => V[id] + WORDS[id].at(-1)[2];

const GLITCH = W('n-1', 4); // "lying": the feed breaks up, the beat drops
const PULL = [W('n-3', 1), W('n-3', 6) + 0.15]; // "hold" to "zoom": he steps back, the camera zooms in
const ZOOM2 = W('n-3', 6); // the 2x button lights up
const FLIP = W('n-8', 2); // "light:": he turns to face the window
const FLY = 0.1; // a print leaves the viewfinder this long after the shutter
const SNAPS = [
  { id: 'back', at: END('n-3') - 0.1, label: 'STEP BACK', ok: true },
  { id: 'below', at: END('n-4') - 0.08, ok: false },
  { id: 'level', at: END('n-5') - 0.08, label: 'EYE LEVEL', ok: true },
  { id: 'chin', at: END('n-7') - 0.08, label: 'CHIN DOWN', ok: true },
  { id: 'light', at: END('n-8') - 0.08, label: 'FACE THE LIGHT', ok: true },
];
const BAD = SNAPS[1], BINNED = BAD.at + FLY + 0.45; // the low shot lands in the bin

const CAPS = captions({
  'n-1': ['Your front *camera*', 'is *lying*', 'about your *face.*'],
  'n-2': ['From a *foot away,*', 'a *selfie* can make', 'your *nose* look', 'about *thirty percent wider.*'],
  'n-3': ['So hold it *farther away*', 'and *zoom in.*'],
  'n-4': ['*Never* shoot', 'from *below.*', 'It shows *everything*', 'under your *chin.*'],
  'n-5': ['Keep it at *eye level,*', 'or a *little above.*'],
  'n-6': ['Push your *forehead*', 'toward the *lens*', 'and tip your *chin*', '*down* a little.'],
  'n-7': ['It feels *weird,*', 'but it shows', 'your *jawline.*'],
  'n-8': ['*Face the light:*', 'a *window*', 'in *front* of you,', '*never behind* you.'],
  'n-9': ['And your *jawline*', 'has *muscles* under it.'],
  'n-10': ["*FaceRep's*", '*jawline program*', 'trains them,', 'like the *chin lift.*'],
  'n-11': ['*Save this*', 'for your *next photo.*'],
}, WORDS, V).filter((ch) => ch.from >= V['n-2'] && ch.from < V['n-11']); // the cover and the last board say those

const L = (a, b, k) => a + (b - a) * k;
const smooth = (t, a, b) => {
  const x = clamp((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};
// Where a point lands after the keystone warp (a camera from below, q > 0), as page/camera/warp.js maps it.
const warpPt = ([x, y], q) => {
  const u = (y - 960) / 960;
  return [540 + (x - 540) * (1 + q * u), 960 + 960 * (u + (q * u * u) / 2)];
};

// His face by time: a smile for the selfie, looking down at the low phone, a smirk at eye level, a doubtful look on
// "It feels weird", then cocky; flat against the window, a smile in the light.
function faceAt(t) {
  if (t < V['n-4']) return { mouth: 'smile' };
  if (t < V['n-5']) return { mouth: 'flat', look: [0, 0.8] };
  if (t < W('n-7', 0)) return { mouth: 'smirk' };
  if (t < W('n-7', 3)) return { mouth: 'flat', brows: 'worried', look: [0.8, 0] };
  if (t < V['n-8']) return { mouth: 'smirk', brows: 'cocky' };
  if (t < FLIP) return { mouth: 'flat' };
  return { mouth: 'smile' };
}

// The camera and his pose at time t, for the viewfinder part (up to the muscle shot).
function camAt(t) {
  const pull = smooth(t, ...PULL);
  const low = smooth(t, V['n-4'], V['n-4'] + 0.3) * (1 - smooth(t, V['n-5'], V['n-5'] + 0.32));
  const above = smooth(t, W('n-5', 5), W('n-5', 8)) * (1 - smooth(t, V['n-6'], V['n-6'] + 0.3));
  const posed = t < V['n-8'] ? 1 : 0; // the window shot starts from his usual pose
  const fwd = smooth(t, W('n-6', 2), W('n-6', 3) + 0.15) * posed, down = smooth(t, W('n-6', 9), W('n-6', 10) + 0.2) * posed;
  const nose = t > W('n-2', 9) ? Math.exp(-((t - W('n-2', 9) - 0.2) ** 2) / 0.02) : 0; // the nose pumps on "nose"
  return {
    s: L(4.0, 2.55, pull) + 0.12 * low, ey: L(760, 820, pull) - 120 * low + 34 * above,
    bulge: (1 - pull) * (1 + 0.22 * nose), zoom: L(1, 1.6, pull), q: 0.34 * low - 0.08 * above,
    low, up: 0.45 * low, under: low, fwd, down,
    back: t >= V['n-8'] && t < FLIP ? 1 : 0, lit: t >= FLIP ? 1 : 0, face: faceAt(t),
    blur: 9 * (Math.sin(Math.PI * clamp((t - V['n-4']) / 0.3)) + Math.sin(Math.PI * clamp((t - V['n-5']) / 0.32))),
  };
}

function vignette(c, dark = 0.55) {
  const g = c.createRadialGradient(540, 880, 380, 540, 960, 1250);
  g.addColorStop(0, 'rgba(3, 5, 9, 0)');
  g.addColorStop(1, `rgba(3, 5, 9, ${dark})`);
  c.fillStyle = g;
  c.fillRect(0, 0, 1080, 1920);
}

const layer = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 });
const lc = layer.getContext('2d', { willReadFrequently: true }); // he is drawn here, then warped pixel by pixel

// Him on his own layer: drawn, warped by the lens or the angle, darkened against the window or warmed by it.
function drawHim(pose, p) {
  lc.setTransform(1, 0, 0, 1, 0, 0);
  lc.clearRect(0, 0, 1080, 1920);
  subject(lc, pose);
  if (p.bulge > 0.001) bulge(lc, { cx: 540, cy: pose.y + 46 * pose.s, r: 600, k: p.bulge });
  if (Math.abs(p.q) > 0.002) keystone(lc, { q: p.q });
  if (p.back || p.lit) {
    lc.save();
    lc.globalCompositeOperation = 'source-atop';
    lc.fillStyle = p.back ? 'rgba(14, 18, 34, 0.7)' : 'rgba(255, 232, 196, 0.1)';
    lc.fillRect(0, 0, 1080, 1920);
    lc.restore();
  }
}

// The picture through the lens at time t: the room, then him, graded and vignetted. Returns his pose.
function scene(c, t, p = camAt(t)) {
  backdrop(c, { zoom: p.zoom, low: p.low, back: p.back, warm: 0.8 * p.lit });
  const pose = { x: 540, y: p.ey, s: p.s, face: p.face, up: p.up, under: p.under, fwd: p.fwd, down: p.down };
  drawHim(pose, p);
  c.save();
  c.filter = p.blur > 0.3 ? `${GRADE} blur(${p.blur.toFixed(1)}px)` : GRADE;
  if (p.back) {
    c.shadowColor = 'rgba(255, 248, 230, 0.9)'; // the window's light round his edges
    c.shadowBlur = 34;
  }
  c.drawImage(layer, 0, 0);
  c.restore();
  vignette(c);
  return pose;
}

const printOf = (snap) => print(snap.id, (ctx) => scene(ctx, snap.at));

// The focus square on his face, red with a tag when the shot is wrong.
function focusAt(t, p, pose) {
  const [x, y] = warpPt(onHead(pose, [0, 25]), p.q), size = Math.min(760, 250 * p.s);
  const changes = [0, GLITCH, PULL[1], V['n-4'] + 0.15, V['n-5'] + 0.2, V['n-8'], FLIP];
  const since = t - Math.max(...changes.filter((at) => at <= t));
  let bad = null;
  if (t >= GLITCH && t < PULL[1]) bad = 'TOO CLOSE';
  else if (p.low > 0.5) bad = 'FROM BELOW';
  else if (p.back) bad = 'BACKLIT';
  return { focus: { x, y, size, since, color: bad ? ALARM : YELLOW }, tag: bad ? { text: bad, color: ALARM } : null };
}

// Measuring lines either side of his nose, with a double arrow under it ("your nose look").
function noseRule(c, t, pose) {
  const k = easeOut(clamp((t - W('n-2', 9)) / 0.25));
  if (k <= 0) return;
  const ny = pose.y + 46 * pose.s, half = 118;
  c.save();
  c.globalAlpha = k;
  c.strokeStyle = CYAN;
  c.fillStyle = CYAN;
  c.lineWidth = 6;
  c.lineCap = 'round';
  c.shadowColor = CYAN;
  c.shadowBlur = 14;
  c.beginPath();
  for (const s of [-1, 1]) {
    c.moveTo(540 + s * half, ny - 90 * k);
    c.lineTo(540 + s * half, ny + 90 * k);
  }
  c.moveTo(540 - half + 14, ny + 120);
  c.lineTo(540 + half - 14, ny + 120);
  c.stroke();
  for (const s of [-1, 1]) {
    c.beginPath();
    c.moveTo(540 + s * (half - 4), ny + 120);
    c.lineTo(540 + s * (half - 26), ny + 106);
    c.lineTo(540 + s * (half - 26), ny + 134);
    c.closePath();
    c.fill();
  }
  c.restore();
}

// A red dashed ring round what a low camera shows under his chin ("everything").
function chinRing(c, t, p, pose) {
  const k = easeBack(clamp((t - W('n-4', 6)) / 0.3));
  if (k <= 0) return;
  const [x, y] = warpPt(onHead(pose, [0, 150]), p.q);
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  c.strokeStyle = ALARM;
  c.lineWidth = 9;
  c.setLineDash([26, 16]);
  c.shadowColor = ALARM;
  c.shadowBlur = 18;
  c.beginPath();
  c.ellipse(0, 0, 230, 120, 0, 0, Math.PI * 2);
  c.stroke();
  c.restore();
}

// The big words of the viewfinder part, by time.
function headline(c, t) {
  const say = (str, at, o) => bigWords(c, str, { pop: slam(t, at), shake: shake(t, at), ...o });
  if (t < V['n-2']) { // the cover: there from the first frame, it jolts on "lying"
    bigWords(c, 'YOUR CAMERA', { y: 290, size: 150, shake: shake(t, GLITCH) });
    bigWords(c, 'IS LYING', { y: 452, size: 176, color: INK, box: YELLOW, shake: shake(t, GLITCH) });
  } else if (t < W('n-2', 12)) say('1 FOOT AWAY', W('n-2', 2), { y: 300, size: 120, color: INK, box: '#FFFFFF' });
  else if (t < V['n-3']) say('NOSE +30% WIDER', W('n-2', 12), { y: 300, size: 120, box: RED });
  else if (t < V['n-4']) {
    say('STEP BACK', W('n-3', 3), { y: 290, size: 130, color: INK, box: YELLOW });
    say('+ ZOOM IN', ZOOM2, { y: 432, size: 96 });
  } else if (t < V['n-5']) say('NEVER FROM BELOW', V['n-4'] + 0.05, { y: 300, size: 120, box: RED });
  else if (t < V['n-6']) {
    say('EYE LEVEL', W('n-5', 3), { y: 290, size: 140, box: GREEN });
    say('OR A LITTLE ABOVE', W('n-5', 6), { y: 425, size: 70 });
  } else if (t < V['n-8']) {
    say('FOREHEAD OUT', W('n-6', 2), { y: 285, size: 120, color: INK, box: YELLOW });
    say('CHIN DOWN', W('n-6', 9), { y: 420, size: 110, color: INK, box: '#FFFFFF' });
  } else say('FACE THE LIGHT', V['n-8'] + 0.05, { y: 290, size: 130, color: INK, box: YELLOW });
}

// The prints: the flash and flight after each shutter, the stack on the thumbnail.
function prints(c, t) {
  let landed = 0;
  const pile = [];
  for (const snap of SNAPS) {
    const leave = snap.at + FLY, i = landed;
    if (snap.ok) {
      const to = [THUMB[0] + (i % 2 ? 5 : -5), THUMB[1] - 3 * i, 96, [-0.14, 0.1, -0.05, 0.12][i]];
      if (t >= leave + 0.45) pile.push(printOf(snap));
      else if (t >= leave) flight(c, printOf(snap), t, leave, to);
      landed++;
    } else if (t >= leave && t < leave + 0.45) flight(c, printOf(snap), t, leave, [BIN[0], BIN[1] - 6, 70, 0.6], { ok: false });
  }
  stack(c, pile, THUMB);
  for (const snap of SNAPS) if (t >= snap.at && t < snap.at + 0.14) { // the shutter's flash
    c.save();
    c.globalAlpha = 0.85 * (1 - (t - snap.at) / 0.14);
    c.fillStyle = '#FFFFFF';
    c.fillRect(0, 0, 1080, 1920);
    c.restore();
  }
}

// 1. The viewfinder, from the cover to the window: everything happens through the lens.
function lens(c, s, img, t) {
  const p = camAt(t), pose = scene(c, t, p);
  if (t >= V['n-2'] && t < V['n-3']) noseRule(c, t, pose);
  if (t >= V['n-4'] && t < V['n-5']) chinRing(c, t, p, pose);
  if (t >= W('n-7', 6) && t < V['n-8']) {
    guide(c, t, jawPoints(pose), { at: W('n-7', 6), dur: 0.4, color: CYAN, width: 9 });
    const [cx, cy] = onHead(pose, [0, 141]);
    chip(c, t, [[W('n-7', 7), 'JAWLINE']], { x: cx, y: cy + 80, size: 38 });
  }
  const last = [...SNAPS].reverse().find((snap) => t >= snap.at);
  viewfinder(c, t, {
    ...focusAt(t, p, pose), zoom: t >= ZOOM2 ? 2 : 1, press: last ? t - last.at : Infinity,
    level: t >= V['n-5'] && t < W('n-5', 5) ? { y: 1250, on: smooth(t, V['n-5'] + 0.05, W('n-5', 3)) } : null,
    bin: t >= BAD.at && t < BINNED + 0.55 ? popIn(t, BAD.at, 0.2) * (1 - popIn(t, BINNED + 0.35, 0.2)) : 0,
    binOpen: smooth(t, BAD.at, BAD.at + 0.15) * (1 - smooth(t, BINNED, BINNED + 0.12)),
    binShake: t >= BINNED ? 12 * (1 - clamp((t - BINNED) / 0.25)) : 0,
  });
  headline(c, t);
  if (t >= V['n-6'] && t < V['n-8']) {
    sideView(c, {
      x: 880, y: 1185, pop: popIn(t, V['n-6'] + 0.1, 0.3), fwd: smooth(t, W('n-6', 2), W('n-6', 3) + 0.15),
      down: smooth(t, W('n-6', 9), W('n-6', 10) + 0.2), t, mark: 'WEIRD', markAt: W('n-7', 2),
    });
  }
  if (t >= V['n-8']) {
    topView(c, { x: 200, y: 1185, pop: popIn(t, W('n-8', 4), 0.3), where: 'front', label: 'IN FRONT' });
    topView(c, { x: 880, y: 1185, pop: popIn(t, W('n-8', 9), 0.3), where: 'behind', label: 'BEHIND' });
  }
  prints(c, t);
  if (t >= V['n-8'] && t < V['n-8'] + 0.08) flash(c, t - V['n-8']); // the cut to the window
  if (t >= FLIP && t < FLIP + 0.08) flash(c, t - FLIP);
  if (t >= GLITCH && t < GLITCH + 0.34) { // the feed breaks up, flickering
    const k = 1 - (t - GLITCH) / 0.34, frame = Math.round(t * 30);
    glitch(c, k * (frame % 2 ? 1 : 0.55), frame);
  }
}

// 2. "And your jawline has muscles under it.": close on his jaw and neck; a scan line runs down and the neck's
// muscle shows in red behind it, like the app's muscle pictures.
function muscles(c, s, img, t) {
  backdrop(c, { zoom: 1.6 });
  const pose = { x: 540, y: 300, s: 4.3, face: { mouth: 'flat' } };
  const scan = 640 + 840 * easeOut(clamp((s - 0.1) / 0.8));
  lc.setTransform(1, 0, 0, 1, 0, 0);
  lc.clearRect(0, 0, 1080, 1920);
  subject(lc, { ...pose, muscle: 1, until: (scan - pose.y) / pose.s });
  c.save();
  c.filter = GRADE;
  c.drawImage(layer, 0, 0);
  c.restore();
  vignette(c, 0.6);
  if (scan < 1470) scanLine(c, scan, { alpha: 1 - clamp((s - 0.75) / 0.15) });
  chip(c, t, [[W('n-9', 4), 'PLATYSMA']], { x: 820, y: 1330, size: 40, to: onHead(pose, [34, 176]) });
  bigWords(c, 'MUSCLES UNDER IT', { y: 1590, size: 112, box: RED, pop: slam(t, W('n-9', 4)), shake: shake(t, W('n-9', 4)) });
}

// A dark, soft background for the app and the end: the room out of focus.
function dim(c) {
  backdrop(c, { zoom: 1.6 });
  c.fillStyle = 'rgba(5, 7, 12, 0.45)';
  c.fillRect(0, 0, 1080, 1920);
}

// 3. The app: its real Chin Lift page (reels/screens/exercise-man) in a phone that springs up; on "chin lift" its
// title card lifts out; the App Store card.
function app(c, s, img, t) {
  dim(c);
  phone(c, img['exercise-man'], { x: 540, y: 2350 - 1490 * easeBack(clamp(s / 0.5)), w: 470, rot: -0.04 });
  bigWords(c, 'JAWLINE PROGRAM', { y: 215, size: 110, box: RED, pop: slam(t, W('n-10', 1)), shake: shake(t, W('n-10', 1)) });
  liftCard(c, img['exercise-man'], { sx: 30, sy: 2075, sw: 1260, sh: 420, sRadius: 40, x: 540, y: 1170, w: 880, rot: 0.02, pop: popIn(t, W('n-10', 6) - 0.05, 0.3) });
  storeCard(c, img.icon, { y: 1672, pop: popIn(t, V['n-10'] + 0.25, 0.35), name: APP_NAME });
}

// 4. The end: the four good photos fly out of the stack, laid out two by two; SAVE THIS; the App Store card stays.
function end(c, s, img, t) {
  dim(c);
  const good = SNAPS.filter((snap) => snap.ok).map((snap) => ({ pic: printOf(snap), label: snap.label }));
  dump(c, good, t, V['n-11'] - 0.05, [540, 1980]);
  bigWords(c, 'SAVE THIS', { y: 238, size: 140, color: INK, box: YELLOW, pop: slam(t, V['n-11']), shake: shake(t, V['n-11']) });
  bigWords(c, 'FOR YOUR NEXT PHOTO', { y: 372, size: 66, pop: slam(t, W('n-11', 2)) });
  storeCard(c, img.icon, { y: 1672, name: APP_NAME });
}

const SHOTS = [[0, lens], [V['n-9'], muscles], [V['n-10'], app], [V['n-11'], end]];
const CAPTION_Y = new Map([[muscles, 1760], [app, 1470]]); // elsewhere 1405, above the zoom buttons

let buffer = null;
export const REEL = {
  seconds: Math.ceil(END('n-11') + 2),
  bpm: BPM,
  screens: ['exercise-man'],
  makeSound: cameraSound,
  stills: [0, 1.45, 3.4, 5.0, 6.1, 7.9, 9.0, 9.5, 11.4, 12.6, 13.2, 14.0, 15.3, 16.9, 17.9, 19.15, 19.8, 20.9, 22.2, 23.7, 25.2, 27.4, 28.6, 30.5],
  // For page/camera/sound.js (page/sound.js's beat and cues, and the camera's own): no beat until the glitch, then
  // hits on the glitch, "Never", the muscle shot and the end; whooshes into the swoops, the zoom, the cuts and the
  // bin; dings on eye level, the jawline and the window in front; a focus beep, five shutters, the glitch, a crumple.
  cues: {
    hits: [GLITCH, V['n-4'], V['n-9'], V['n-11']],
    cuts: [ZOOM2, V['n-4'], V['n-5'], V['n-8'], V['n-9'], V['n-10'], V['n-11'], BINNED - 0.1],
    dings: [W('n-5', 3), W('n-7', 7), W('n-8', 4)],
    quiet: [[0, GLITCH]],
    beeps: [0.05],
    shutters: SNAPS.map((snap) => snap.at),
    glitches: [GLITCH],
    crumples: [BINNED - 0.05],
    end: END('n-11') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw(c, t, img) {
    if (!buffer) buffer = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 });
    const b = buffer.getContext('2d');
    const i = SHOTS.findLastIndex(([at]) => t >= at), s = t - SHOTS[i][0], shot = SHOTS[i][1];
    b.setTransform(1, 0, 0, 1, 0, 0);
    b.clearRect(0, 0, 1080, 1920);
    b.imageSmoothingQuality = 'high';
    shot(b, s, img, t);
    // Every cut after the viewfinder lands with a quick zoom and a blur that clears in 0.18 s.
    const kick = i === 0 ? 0 : 1 - clamp(s / 0.18);
    c.save();
    if (kick > 0) c.filter = `blur(${10 * kick}px)`;
    const z = 1 + 0.07 * kick * kick;
    c.translate(540, 960);
    c.scale(z, z);
    c.translate(-540, -960);
    c.drawImage(buffer, 0, 0);
    c.restore();
    caption(c, CAPS, t, { y: CAPTION_Y.get(shot) ?? 1405 });
    grain(c, 0.025);
  },
};
