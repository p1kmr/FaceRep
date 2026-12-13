// "Hollow cheeks" (script.md), about 16.6 s with the voice: sucking your cheeks in isn't hollow cheeks; cheeks are
// muscle and fat; you can train the muscle, you can't pick where fat goes; FaceRep's Fish Face and Cheek Lift.
// The explainer guy from 014-019: 01-front (019's front picture) and 02-fish (his fish face). His cheek lift is code on
// 01-front (a soft warp, below), nothing painted on. The scan is the shared look in page/scanfx/ (024's): the X-ray
// sweep, the face points, X-ray lenses with muscles inside and the HUD readouts. The phonk beat (page/sound.js), with
// a record scratch and no beat on the freeze. The first frame is the cover and the last 0.35 s fade back into it, so
// the reel loops.
// This is the port of reel.py (kept next to it) to the browser renderer, the one to render now:
//   node reels/render.mjs reels/023-hollow-cheeks --stills
// Voice: voice.json (Gemini Puck), made with reels/voice.mjs into voice/. WORDS below are measured by
// node reels/words.mjs reels/023-hollow-cheeks on that take; a new take means pasting its lines over WORDS again.

import { flash, words as bigWords } from '/page/draw.js';
import {
  CYAN, RED_LINE, YELLOW, camera, caption, captions, clamp, easeBack, easeOut, endAtCuts, fontsReady, storeCard,
  toScreen,
} from '/page/explain.js';
import { barTimes, landmarks } from '/page/scanfx/mesh.js';
import { hudTag, readout } from '/page/scanfx/hud.js';
import { lens } from '/page/scanfx/lens.js';
import { muscle } from '/page/scanfx/muscle.js';
import { sweep } from '/page/scanfx/sweep.js';
import { CYAN_RGB, rgba, xrayPicture } from '/page/scanfx/xray.js';

await fontsReady();

const APP_NAME = 'FaceRep: Looksmax Face Workout';
const BPM = 120; // reel.py's beat: 0.5 s
const INK = '#0B0D10', WHITE = '#FFFFFF';
const RED_RGB = [255, 90, 79], FAT_RGB = [255, 196, 110];
const GRADE = 'contrast(1.14) saturate(1.1) brightness(0.86)'; // scanfx.grade's darker look, as in 024
const eo = (x) => easeOut(clamp(x)), eb = (x) => easeBack(clamp(x)); // reel.py's ease_out, ease_back (clamped)
const smooth = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const mixRGB = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));

// ---- Timing: each voice clip's words (measured by words.mjs, see the top) -------------------------------------------
const WORDS = {
  'n-1': [["Sucking",0.02,0.5],["your",0.5,0.77],["cheeks",0.77,1.1],["in",1.1,1.29],["isn't",1.29,1.55],["hollow",1.55,2],["cheeks.",2,2.33]],
  'n-2': [["Your",0.06,0.23],["cheeks",0.23,0.44],["are",0.44,0.65],["muscle",0.65,0.94],["and",0.94,1.08],["fat.",1.08,1.22]],
  'n-3': [["You",0.06,0.22],["can",0.22,0.38],["train",0.38,0.6],["the",0.6,0.76],["muscle.",0.76,1.08],["You",1.53,1.73],["can't",1.73,1.95],["pick",1.95,2.18],["where",2.18,2.54],["fat",2.54,2.73],["goes.",2.73,2.96]],
  'n-4': [["Fish",0.08,0.28],["face",0.28,0.56],["works",0.56,0.79],["the",0.79,0.96],["muscles",0.96,1.33],["inside",1.33,1.76],["your",1.76,1.95],["cheeks.",1.95,2.21]],
  'n-5': [["Cheek",0.06,0.27],["lift",0.27,0.45],["works",0.45,0.66],["the",0.66,0.82],["ones",0.82,1.08],["that",1.08,1.27],["raise",1.27,1.56],["your",1.56,1.74],["smile.",1.74,2.03]],
  'n-6': [["Train",0.06,0.3],["the",0.3,0.48],["muscle,",0.48,0.85],["skip",0.85,1.06],["the",1.06,1.24],["posing.",1.24,1.6],["FaceRep,",1.88,2.28],["on",2.48,2.57],["the",2.57,2.68],["App",2.68,2.79],["Store.",2.79,2.99]],
};
// When each clip starts: one after another, 0.18 s apart, and after the fish face line he holds 0.6 s more.
const HOLD = 0.6;
const V = {};
Object.keys(WORDS).reduce((at, id) => { V[id] = at; return at + WORDS[id].at(-1)[2] + 0.18 + (id === 'n-4' ? HOLD : 0); }, 0.15);
const W = (id, i) => V[id] + WORDS[id][i][1];
const LINE_END = (id) => V[id] + WORDS[id].at(-1)[2];
const NOT = W('n-1', 4); // "isn't": the freeze
const REEL_SECONDS = Math.round((LINE_END('n-6') + 1.2) * 100) / 100;
const LOOP = 0.35; // the last LOOP seconds fade into the first frame, so it loops
// The fish face hold: from 0.4 s into the shot to just before the cut, about 2.5 s with the real voice. The timer
// counts 5 to 1 in that time (twice as fast as real seconds, so it says 2X beside it) with a tick on each count.
const HOLD_FROM = V['n-4'] + 0.4, HOLD_DUR = V['n-5'] - 0.1 - HOLD_FROM, PER = HOLD_DUR / 5;
const SPEED = 1 / PER; // counts per real second: about 2

// Captions: 2-3 words, *keyword* in yellow, on the words' own times.
const CAPS = endAtCuts(captions({
  'n-1': ['*Sucking* your', '*cheeks* in', "isn't *hollow cheeks.*"],
  'n-2': ['Your cheeks are', '*muscle* and *fat.*'],
  'n-3': ['You can *train*', 'the *muscle.*', "You *can't pick*", 'where *fat* goes.'],
  'n-4': ['*Fish face* works', 'the *muscles*', 'inside your *cheeks.*'],
  'n-5': ['*Cheek lift* works', 'the ones that', '*raise* your *smile.*'],
  'n-6': ['*Train the muscle,*', 'skip the *posing.*', '*FaceRep,* on the', '*App Store.*'],
}, WORDS, V, 0.5), [V['n-2'], V['n-4'], V['n-5'], V['n-6']]); // the shot cuts (SHOTS, below)

// ---- Pictures and cameras -------------------------------------------------------------------------------------------
// Both pictures are 864 x 1536 (1.25x fills the frame). reel.py pushed in slowly over a section: z from z0 to z1 over
// 3.6 s from t0, centred on frame point (fx, fy) but never past the picture's edges.
function view(x, y, z = 1) {
  const k = 1.25 * z, hw = 540 / k, hh = 960 / k;
  return { fx: clamp(x, hw, 864 - hw), fy: clamp(y, hh, 1536 - hh), k };
}
const push = (t0, t, z0, z1, fx, fy) => view(fx / 1.25, fy / 1.25, z0 + (z1 - z0) * eo((t - t0) / 3.6));
const picture = (c, pic, cam, filter = GRADE) => camera(c, cam, () => {
  c.filter = filter;
  c.drawImage(pic, 0, 0);
  c.filter = 'none';
});
function vignette(c, dark = 0.6) {
  const g = c.createRadialGradient(540, 900, 420, 540, 960, 1300);
  g.addColorStop(0, 'rgba(3, 5, 9, 0)');
  g.addColorStop(1, `rgba(3, 5, 9, ${dark})`);
  c.fillStyle = g;
  c.fillRect(-300, -300, 1680, 2520);
}
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

// ---- The cheek lift, drawn from his front picture -------------------------------------------------------------------
// Soft bumps (picture px): [cx, cy, rx, ry, ux, uy]; what sits at a bump's centre moves by (-ux, -uy) at full lift.
// Cheeks up, mouth corners up and out, the lower lip a touch, the lower lids squeeze a little: a closed-lip smile
// with the cheeks raised. Nothing else in his face moves, so he stays exactly the same guy.
const BUMPS = [[300, 710, 100, 85, 0, 30], [566, 710, 100, 85, 0, 30], [333, 842, 46, 36, 18, 26],
  [532, 842, 46, 36, -18, 26], [433, 860, 70, 30, 0, 6], [310, 606, 58, 22, 0, 9], [556, 606, 58, 22, 0, 9]];
function shift(x, y) {
  let ux = 0, uy = 0;
  for (const [cx, cy, rx, ry, dx, dy] of BUMPS) {
    const g = Math.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2));
    ux += dx * g;
    uy += dy * g;
  }
  return [ux, uy];
}
const moved = (p, k) => { const [ux, uy] = shift(...p); return [p[0] - ux * k, p[1] - uy * k]; }; // a point at lift k
// His front picture at lift k (12 steps, each made once): every pixel takes the colour from where the bumps push it
// (bilinear), then a faint smile crease and a sheen on the raised cheeks. At 0 it is the picture itself.
const LIFT_STEPS = 12, LIFTED = new Map();
let FIELD = null;
function lifted(pic, k) {
  const step = Math.round(clamp(k) * LIFT_STEPS);
  if (step === 0) return pic;
  if (LIFTED.has(step)) return LIFTED.get(step);
  const w = 864, h = 1536, kk = step / LIFT_STEPS;
  if (!FIELD) {
    FIELD = { ux: new Float32Array(w * h), uy: new Float32Array(w * h) };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) [FIELD.ux[y * w + x], FIELD.uy[y * w + x]] = shift(x, y);
  }
  const src = canvas(w, h).getContext('2d', { willReadFrequently: true });
  src.drawImage(pic, 0, 0);
  const a = src.getImageData(0, 0, w, h).data, out = src.createImageData(w, h), o = out.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const sx = clamp(x + FIELD.ux[i] * kk, 0, w - 1.001), sy = clamp(y + FIELD.uy[i] * kk, 0, h - 1.001);
      const x0 = Math.floor(sx), y0 = Math.floor(sy), fx = sx - x0, fy = sy - y0;
      const p00 = 4 * (y0 * w + x0), p10 = p00 + 4, p01 = p00 + 4 * w, p11 = p01 + 4;
      for (let ch = 0; ch < 3; ch++) {
        o[4 * i + ch] = a[p00 + ch] * (1 - fx) * (1 - fy) + a[p10 + ch] * fx * (1 - fy) + a[p01 + ch] * (1 - fx) * fy + a[p11 + ch] * fx * fy;
      }
      o[4 * i + 3] = 255;
    }
  }
  const cv = canvas(w, h), d = cv.getContext('2d');
  d.putImageData(out, 0, 0);
  const over = canvas(w, h), v = over.getContext('2d');
  v.lineJoin = 'round';
  v.lineCap = 'round';
  for (const m of [1, -1]) {
    const X = (x) => 433 + m * (x - 433);
    v.strokeStyle = `rgba(95, 55, 45, ${(60 * kk) / 255})`;
    v.lineWidth = 5;
    v.beginPath();
    [[392, 735], [382, 760], [366, 790], [348, 815], [330, 832]].forEach(([x, y], j) => (j ? v.lineTo(X(x), y) : v.moveTo(X(x), y)));
    v.stroke();
    v.fillStyle = `rgba(255, 236, 220, ${(34 * kk) / 255})`;
    v.beginPath();
    v.ellipse(X(305), 690, 60, 50, 0, 0, Math.PI * 2);
    v.fill();
  }
  d.filter = 'blur(4px)';
  d.drawImage(over, 0, 0);
  d.filter = 'none';
  LIFTED.set(step, cv);
  return cv;
}

// The app screen's camera mirror (the box at the lower right of the 1080 x 2346 screen) shows a stock face that isn't
// our guy, so put him in it (cd962f1), mirrored like a selfie camera and doing the cheek lift, the same exercise the
// screen shows: his head and shoulders (reel.py's crop: centre x 541, top 330, 900 wide, in cover px), rounded corners.
let SCREEN = null;
function screenWithHim(img) {
  if (SCREEN) return SCREEN;
  const shot = img['workout-mirror-man'], [bx, by, bw, bh] = [636, 1080, 370, 497];
  SCREEN = canvas(shot.naturalWidth || shot.width, shot.naturalHeight || shot.height);
  const s = SCREEN.getContext('2d');
  s.drawImage(shot, 0, 0);
  const cw = 900, ch = Math.round((cw * bh) / bw); // in cover px (1.25 x picture px)
  s.save();
  s.beginPath();
  s.roundRect(bx, by, bw, bh, 34);
  s.clip();
  s.translate(bx + bw, by);
  s.scale(-1, 1); // mirrored
  s.drawImage(lifted(img['01-front'], 1), (541 - cw / 2) / 1.25, 330 / 1.25, cw / 1.25, ch / 1.25, 0, 0, bw, bh);
  s.restore();
  return SCREEN;
}

// ---- Face points and muscles (picture px, 864 x 1536) ---------------------------------------------------------------
const FRONT_LM = [[290, 565], [350, 568], [515, 568], [580, 565], [300, 515], [565, 515], [435, 470], [435, 640],
  [435, 705], [392, 742], [480, 742], [335, 832], [530, 832], [435, 805], [435, 866], [435, 1015], [195, 830], [300, 950],
  [565, 950], [670, 830], [215, 670], [655, 670], [370, 925], [500, 925], [290, 700], [576, 700], [250, 760], [616, 760]];
const FISH_LM = [[318, 570], [550, 570], [300, 520], [565, 520], [432, 470], [432, 640], [432, 720], [372, 820], [492, 820],
  [432, 790], [432, 865], [432, 985], [210, 760], [655, 760], [300, 790], [566, 790], [245, 900], [620, 900]];
const mirror = (pts) => pts.map(([x, y]) => [866 - x, y]);
// Zygomaticus: cheekbone down to the mouth corner. Buccinator: from the mouth corner back into the cheek.
const ZYGO = [[[228, 660], [262, 712], [298, 770]], [24, 30, 24]];
const BUCC_FRONT = [[[336, 832], [282, 820], [230, 812]], [30, 38, 34]];
const BUCC_FISH = [[[345, 812], [305, 806], [265, 802], [228, 804]], [26, 34, 36, 30]];
const FATPAD = [588, 772]; // the right cheek's fat pad (his left), on the front picture

// ---- Drawing helpers (reel.py's) ------------------------------------------------------------------------------------
// A title in a box that slams in at `at` (1.35x to 1x in 0.18 s with a small shake), tilted rot degrees (PIL's way:
// a positive angle turns it counterclockwise).
function slamWords(c, str, t, at, { y = 330, size = 118, box = YELLOW, color = INK, rot = 0 } = {}) {
  if (t < at) return;
  const p = (t - at) / 0.18, jolt = Math.sin((t - at) * 90) * 8 * (1 - clamp(p));
  c.save();
  c.translate(540 + jolt, y);
  c.rotate((-rot * Math.PI) / 180);
  bigWords(c, str, { x: 0, y: 0, size, color, box, pop: 1.35 - 0.35 * eo(p) });
  c.restore();
}
// The scan's brand, top left: the real icon and FACEREP SCAN.
function appTag(c, icon) {
  c.save();
  c.beginPath();
  c.roundRect(60, 120, 88, 88, 20);
  c.save();
  c.clip();
  c.drawImage(icon, 60, 120, 88, 88);
  c.restore();
  c.font = '54px Anton';
  c.textBaseline = 'top';
  c.lineWidth = 10;
  c.lineJoin = 'round';
  c.strokeStyle = INK;
  c.strokeText('FACEREP SCAN', 166, 132);
  c.fillStyle = WHITE;
  c.fillText('FACEREP SCAN', 166, 132);
  c.restore();
}
// A dashed ring drawn on round from the top (k 0 to 1), glowing.
function dashedRing(c, [x, y], rx, ry, k, color = RED_LINE, width = 9) {
  const n = 40;
  c.save();
  c.strokeStyle = color;
  c.shadowColor = color;
  c.shadowBlur = 20;
  c.lineWidth = width;
  c.beginPath();
  for (let i = 0; i < Math.floor(n * clamp(k)); i += 2) {
    const a0 = (-90 + (i * 360) / n) * Math.PI / 180, a1 = (-90 + ((i + 1) * 360) / n) * Math.PI / 180;
    c.moveTo(x + rx * Math.cos(a0), y + ry * Math.sin(a0));
    c.ellipse(x, y, rx, ry, 0, a0, a1);
  }
  c.stroke();
  c.restore();
}
// The cheek's fat pad as a soft warm blob with little round lobules; hot (0 to 1) turns it red ("can't pick").
function fatPad(c, [cx, cy], rx, ry, s, hot = 0) {
  const col = mixRGB(FAT_RGB, RED_RGB, hot);
  c.save();
  c.shadowBlur = 0;
  c.fillStyle = rgba(col, 120 / 255);
  c.strokeStyle = 'rgba(255, 240, 220, 0.9)';
  c.lineWidth = Math.max(1, 3 * s);
  c.beginPath();
  c.ellipse(cx, cy, rx * s, ry * s, 0, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.lineWidth = 1;
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4, r = 0.25 + (0.6 * ((i * 37) % 10)) / 10;
    const x = cx + Math.cos(a) * rx * r * s * 0.8, y = cy + Math.sin(a) * ry * r * s * 0.8;
    c.fillStyle = rgba(col, 150 / 255);
    c.strokeStyle = 'rgba(255, 245, 230, 0.63)';
    c.beginPath();
    c.arc(x, y, 11 * s, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  }
  c.restore();
}
// A white flash over the frame, fading out over dur.
function whiteOut(c, t, at, dur) {
  if (t < at || t - at >= dur) return;
  c.fillStyle = `rgba(255, 255, 255, ${(200 / 255) * (1 - (t - at) / dur)})`;
  c.fillRect(0, 0, 1080, 1920);
}

// ---- Shots ----------------------------------------------------------------------------------------------------------
// 1. Cover and hook: him doing fish face, the scanner bar a third of the way down with the X-ray above it, HOLLOW
// CHEEKS?. It runs down and the face points join up. On "isn't": everything freezes drained of colour, red rings on
// his sucked-in cheeks, THAT'S NOT / HOLLOW CHEEKS stamped, a white flash, a record scratch.
function hook(c, img, t) {
  const pic = img['02-fish'];
  if (t < NOT) {
    const cam = push(0, t, 1.12, 1.2, 540, 980), [y0, y1, dur] = [700, 2000, NOT - 0.1];
    picture(c, pic, cam);
    sweep(c, y0 + (y1 - y0) * eo(t / dur), (cc) => xrayPicture(cc, pic, cam), 1 - clamp((t - dur + 0.15) / 0.15));
    const pts = FISH_LM.map((p) => toScreen(p, cam));
    landmarks(c, pts, t, barTimes(pts, { at: 0, dur, y0, y1 }), 0.9);
    vignette(c);
    appTag(c, img.icon);
    readout(c, [70, 1380], `SCANNING CHEEKS ${String(Math.floor(100 * clamp(t / dur))).padStart(3)}%`, t, -1.0, { size: 40, cps: 80 });
    slamWords(c, 'HOLLOW CHEEKS?', t, -1, { y: 330, size: 140 });
    return;
  }
  const lt = t - NOT, still = push(0, NOT, 1.12, 1.2, 540, 980);
  const cam = { ...still, k: still.k * (1 + 0.08 * eo(lt / 0.12)) }; // a punch in, round the frame's middle
  picture(c, pic, cam, `${GRADE} grayscale(0.8) contrast(1.3) brightness(0.86)`); // the freeze: drained and harder
  vignette(c);
  for (const p of [[292, 790], [574, 790]]) dashedRing(c, toScreen(p, cam), 95 * cam.k, 125 * cam.k, clamp(lt / 0.3));
  readout(c, [70, 1380], 'POSE ▸ NOT HOLLOW CHEEKS', t, NOT + 0.15, { color: RED_LINE, size: 40, cps: 60 });
  slamWords(c, "THAT'S NOT", t, NOT, { y: 270, size: 120, box: RED_LINE, color: WHITE, rot: 4 });
  slamWords(c, 'HOLLOW CHEEKS', t, NOT + 0.06, { y: 440, size: 132, rot: 4 });
  whiteOut(c, t, NOT, 0.12);
}

// 2. "Your cheeks are muscle and fat": his front picture, the scan sweeps down with the X-ray behind it and the face
// points joining up; an X-ray lens opens on each cheek: MUSCLE (zygomaticus and buccinator in red) and FAT (the fat
// pad, warm). "You can train the muscle": the muscle pulses. "You can't pick where fat goes": the fat lens turns red.
function scan(c, img, t) {
  const t0 = V['n-2'], lt = t - t0, pic = img['01-front'], cam = push(t0, t, 1.12, 1.22, 540, 1000), s = cam.k;
  const P = (p) => toScreen(p, cam), show = (cc) => xrayPicture(cc, pic, cam);
  picture(c, pic, cam);
  const sweepD = 1.0;
  if (lt < sweepD + 0.2) sweep(c, -40 + 2060 * eo(lt / sweepD), show, 1 - clamp((lt - sweepD) / 0.2));
  const pts = FRONT_LM.map(P);
  landmarks(c, pts, t, barTimes(pts, { at: t0, dur: sweepD, y0: -40, y1: 2020 }),
    0.85 * (1 - 0.5 * clamp((t - W('n-2', 3)) / 0.3)));
  const train = clamp((t - W('n-3', 2)) / 0.2) * (1 - clamp((t - W('n-3', 5)) / 0.2));
  const pick = clamp((t - W('n-3', 6)) / 0.25), beat = 0.5 + 0.5 * Math.sin((t - W('n-3', 2)) * 12);
  lens(c, P([276, 765]), 88 * s, clamp((t - W('n-2', 3)) / 0.4), t, {
    show,
    inside: (cc) => { for (const [line, widths] of [ZYGO, BUCC_FRONT]) muscle(cc, line.map(P), widths.map((w) => w * s), 0.15 + 0.85 * train * beat); },
    label: 'MUSCLE',
  });
  lens(c, P([590, 772]), 88 * s, clamp((t - W('n-2', 5)) / 0.4), t + 1, {
    show, inside: (cc) => fatPad(cc, P(FATPAD), 50, 58, s, pick), label: 'FAT', ring: mixRGB(CYAN_RGB, RED_RGB, pick),
  });
  vignette(c);
  appTag(c, img.icon);
  if (t < W('n-3', 2)) readout(c, [70, 1380], 'CHEEK ▸ MUSCLE + FAT', t, W('n-2', 3), { size: 40 });
  else if (t < W('n-3', 5)) readout(c, [70, 1380], 'MUSCLE ▸ TRAINABLE', t, W('n-3', 2), { size: 40 });
  else readout(c, [70, 1380], 'FAT ▸ NO SPOT REDUCTION', t, W('n-3', 6), { color: RED_LINE, size: 40 });
  if (t < V['n-3']) slamWords(c, 'MUSCLE + FAT', t, W('n-2', 3), { y: 330, size: 130 });
  else if (t < W('n-3', 5)) slamWords(c, 'TRAIN THE MUSCLE', t, W('n-3', 2), { y: 330, size: 112 });
  else {
    slamWords(c, "CAN'T PICK", t, W('n-3', 6), { y: 290, size: 120, box: RED_LINE, color: WHITE });
    slamWords(c, 'WHERE FAT GOES', t, W('n-3', 8), { y: 450, size: 104, box: WHITE });
  }
}

// 3. "Fish face works the muscles inside your cheeks": an X-ray lens on each cheek, the buccinator pulls in and stays
// in, the yellow rings fill, and a big timer counts the hold down from 5. The hold is about 2.5 s with the real
// voice, so the timer runs at 2X (said beside it) and still reaches 1 before the cut.
function fish(c, img, t) {
  const t0 = V['n-4'], lt = t - t0, pic = img['02-fish'], cam = push(t0, t, 1.2, 1.28, 540, 938), s = cam.k; // his brows under HOLD 5
  const P = (p) => toScreen(p, cam);
  picture(c, pic, cam);
  const hold = clamp((t - HOLD_FROM) / HOLD_DUR), k = eo((lt - 0.3) / 0.4) * (0.85 + 0.15 * Math.sin(lt * 20));
  [BUCC_FISH[0], mirror(BUCC_FISH[0])].forEach((line, i) => lens(c, P(i === 0 ? [282, 805] : [584, 805]), 72 * s,
    clamp((lt - 0.1 * i) / 0.4), t + i, {
      show: (cc) => xrayPicture(cc, pic, cam),
      inside: (cc) => muscle(cc, line.map(P), BUCC_FISH[1].map((w) => w * s), k),
      progress: hold, label: i === 0 ? 'BUCCINATOR' : null,
    }));
  vignette(c);
  const counted = Math.floor((t - HOLD_FROM) / PER); // counts done
  if (t >= HOLD_FROM) { // the big hold timer, top right: the count left
    const e = t - HOLD_FROM, left = Math.max(1, 5 - counted), bump = 1 + 0.2 * Math.exp(-(e % PER) / 0.08);
    const [cx, cy] = [940, 300]; // beside FISH FACE, off his face
    c.save();
    c.fillStyle = 'rgba(4, 12, 24, 0.78)';
    c.beginPath();
    c.arc(cx, cy, 95, 0, Math.PI * 2);
    c.fill();
    c.lineWidth = 14;
    c.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    c.beginPath();
    c.arc(cx, cy, 73, 0, Math.PI * 2);
    c.stroke();
    c.strokeStyle = YELLOW;
    c.beginPath();
    c.arc(cx, cy, 73, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * hold);
    c.stroke();
    c.font = `${Math.round(100 * bump)}px Anton`;
    c.fillStyle = WHITE;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(String(left), cx, cy + 6);
    c.font = '34px Anton'; // the speed under the timer, so the fast count reads as sped up, not as real seconds
    c.fillStyle = YELLOW;
    c.fillText(`▶▶ ${Math.round(SPEED)}X`, cx, cy + 128);
    c.restore();
  }
  readout(c, [70, 1380], t >= HOLD_FROM ? `HOLD ${Math.min(5, counted + 1)}/5` : 'BUCCINATOR', t, t0 + 0.3, { size: 40 });
  slamWords(c, 'FISH FACE', t, W('n-4', 0), { y: 300, size: 140 });
  slamWords(c, 'HOLD 5', t, W('n-4', 1) + 0.2, { y: 470, size: 100, box: WHITE });
}

// 4. "Cheek lift works the ones that raise your smile": his front picture; his cheeks lift into a closed-lip smile
// (lifted(), above), the zygomaticus in each lens shortens as he lifts, the face points ride up with his cheeks,
// yellow arrows.
function lift(c, img, t) {
  const t0 = V['n-5'], lt = t - t0, k = smooth(t, W('n-5', 1), W('n-5', 6));
  const pic = lifted(img['01-front'], k), cam = push(t0, t, 1.2, 1.28, 540, 960), s = cam.k;
  const P = (p) => toScreen(p, cam);
  picture(c, pic, cam);
  landmarks(c, FRONT_LM.map((p) => P(moved(p, k))), t, FRONT_LM.map((_, i) => t0 + i * 0.01), 0.6);
  [ZYGO[0], mirror(ZYGO[0])].forEach((line, i) => lens(c, P(moved(i === 0 ? [262, 712] : [604, 712], k)), 74 * s,
    clamp((lt - 0.15 - 0.1 * i) / 0.4), t + i, {
      show: (cc) => xrayPicture(cc, pic, cam),
      inside: (cc) => muscle(cc, line.map((p) => P(moved(p, k))), ZYGO[1].map((w) => w * s), k),
    }));
  const zc = P(moved([262, 712], k)); // the tag goes under the left lens: above it, it covers his eye
  if ((lt - 0.15) / 0.4 > 0.5) hudTag(c, [zc[0], zc[1] + 74 * s + 58], 'ZYGOMATICUS');
  const a = clamp((k - 0.05) * 3);
  if (a > 0) { // yellow arrows up, both sides
    c.save();
    c.globalAlpha = a;
    c.fillStyle = c.strokeStyle = c.shadowColor = YELLOW;
    c.shadowBlur = 16;
    c.lineWidth = 11;
    for (const x of [120, 960]) {
      const y = 900 - 120 * k;
      c.beginPath();
      c.moveTo(x, y + 150);
      c.lineTo(x, y + 20);
      c.stroke();
      c.beginPath();
      c.moveTo(x, y - 14);
      c.lineTo(x - 26, y + 26);
      c.lineTo(x + 26, y + 26);
      c.closePath();
      c.fill();
    }
    c.restore();
  }
  vignette(c);
  readout(c, [70, 1380], k > 0.2 ? 'CHEEKS ▸ LIFTING' : 'ZYGOMATICUS', t, t0 + 0.3, { size: 40 });
  slamWords(c, 'CHEEK LIFT', t, W('n-5', 0), { y: 300, size: 140 });
}

// 5. "Train the muscle, skip the posing. FaceRep, on the App Store.": the app's workout with him in the camera mirror,
// in a phone springing up over his blurred face, then the App Store card.
function backdrop(c, img) {
  c.fillStyle = INK;
  c.fillRect(0, 0, 1080, 1920);
  c.save();
  c.globalAlpha = 0.4;
  camera(c, view(432, 768, 1.04), () => { c.filter = 'blur(18px)'; c.drawImage(img['01-front'], 0, 0); c.filter = 'none'; });
  c.restore();
  const g = c.createRadialGradient(540, 900, 0, 540, 900, 620); // a soft cyan glow behind the phone
  g.addColorStop(0, 'rgba(62, 216, 228, 0.16)');
  g.addColorStop(1, 'rgba(62, 216, 228, 0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 1080, 1920);
}
// The app's real screen in a dark phone body with rounded corners, tilted a little (PIL's way: positive turns it
// counterclockwise), with a soft shadow.
function phone(c, shot, cx, cy, w, rot) {
  const sh = (w * shot.height) / shot.width, pad = 16;
  c.save();
  c.translate(cx, cy);
  c.rotate((-rot * Math.PI) / 180);
  c.shadowColor = 'rgba(0, 0, 0, 0.55)';
  c.shadowBlur = 80;
  c.shadowOffsetY = 40;
  c.fillStyle = 'rgb(18, 20, 26)';
  c.beginPath();
  c.roundRect(-w / 2 - pad, -sh / 2 - pad, w + 2 * pad, sh + 2 * pad, w * 0.13);
  c.fill();
  c.shadowColor = 'transparent';
  c.strokeStyle = 'rgb(90, 96, 110)';
  c.lineWidth = 4;
  c.stroke();
  c.beginPath();
  c.roundRect(-w / 2, -sh / 2, w, sh, w * 0.11);
  c.clip();
  c.drawImage(shot, -w / 2, -sh / 2, w, sh);
  c.restore();
}
function outro(c, img, t) {
  const t0 = V['n-6'], lt = t - t0;
  backdrop(c, img);
  phone(c, screenWithHim(img), 540, 2400 - 1560 * eb(lt / 0.5), 430, 2.5);
  if (t < W('n-6', 3)) slamWords(c, 'TRAIN THE MUSCLE', t, W('n-6', 0), { y: 200, size: 106 });
  else slamWords(c, 'SKIP THE POSING', t, W('n-6', 3), { y: 200, size: 106, box: WHITE });
  storeCard(c, img.icon, { y: 1660, pop: clamp((t - W('n-6', 6)) / 0.35), name: APP_NAME });
}

const SHOTS = [[0, hook], [V['n-2'], scan], [V['n-4'], fish], [V['n-5'], lift], [V['n-6'], outro]];
function frame(c, t, img) {
  const i = SHOTS.findLastIndex(([at]) => t >= at), [at, shot] = SHOTS[i];
  c.fillStyle = INK;
  c.fillRect(0, 0, 1080, 1920);
  c.imageSmoothingQuality = 'high';
  shot(c, img, t);
  if (i > 0) flash(c, t - at); // a white flash on each cut, none on the cover
  caption(c, CAPS, t, { y: shot === outro ? 1440 : 1540, size: 92 });
}
let cover = null;

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: BPM,
  screens: ['workout-mirror-man'],
  art: ['01-front', '02-fish'],
  stills: [0, 1.2, NOT + 0.3, V['n-2'] + 0.5, W('n-2', 5) + 0.5, W('n-3', 3), W('n-3', 9), HOLD_FROM + 0.3,
    HOLD_FROM + 1.3, HOLD_FROM + 2.3, V['n-5'] + 0.6, V['n-5'] + 2.0, V['n-6'] + 1.5, V['n-6'] + 3.2, REEL_SECONDS - 0.1]
    .map((t) => Math.round(t * 100) / 100),
  // For page/sound.js (reel.py's sound): a hit on the cover and on each cut with a whoosh into it, no beat from the
  // freeze until "Your cheeks" with a record scratch, a tick on each count of the hold, dings on "muscle", "fat" and
  // the App Store card.
  cues: {
    hits: SHOTS.map(([at]) => at),
    cuts: SHOTS.slice(1).map(([at]) => at),
    dings: [W('n-2', 3), W('n-2', 5), W('n-6', 6)],
    quiet: [[NOT, V['n-2']]],
    scratches: [NOT - 0.03],
    ticks: [0, 1, 2, 3, 4].map((i) => HOLD_FROM + i * PER),
    end: LINE_END('n-6') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw(c, t, img) {
    c.save();
    frame(c, t, img);
    const back = clamp((t - (REEL_SECONDS - LOOP)) / LOOP);
    if (back > 0) { // the loop: fade back to the cover
      if (!cover) { cover = canvas(1080, 1920); frame(cover.getContext('2d'), 0, img); }
      c.globalAlpha = back;
      c.drawImage(cover, 0, 0);
    }
    c.restore();
  },
};
