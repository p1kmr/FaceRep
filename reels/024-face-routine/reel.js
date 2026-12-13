// "My face routine, sped up" (script.md), about 23 s: five FaceRep moves in fast cuts, one every 3.3 s, each with a
// rep counter (or a hold timer) that runs fast, then the App Store card. The explainer guy from 014-019 in every shot:
//   01-front (017's picture), 02-straight (014's profile): the mewing X-ray (page/xray.js), the chin tucks
//   (page/profile/posture.js moves his head) and the eye squeeze (page/hunter/warp.js closes his lids) are code on
//   his existing pictures; nothing is painted on his face.
//   03-chin-lift, 04-jawline-sweep: new poses, Figma's image tool (Gemini 3.1 Flash Image) from his look in words
//   (13 Dec; the tool takes no reference picture).
// Code draws the scan (the shared look in page/scanfx/), the guide lines, the counters and the card on top. The
// phonk beat (page/sound.js).
// Voice: voice.json (Gemini Puck, one narrator), made with reels/voice.mjs into voice/. WORDS below are measured by
// node reels/words.mjs reels/024-face-routine on that take; a new take means pasting its lines over WORDS again. The
// shots follow the clips, so nothing else changes.
//   node reels/render.mjs reels/024-face-routine --stills

import { grain } from '/page/cast/pen.js';
import { flash, pulse, shake, slam, words as bigWords } from '/page/draw.js';
import {
  CYAN, YELLOW, camera, caption, captions, chip, clamp, easeBack, easeOut, fontsReady, guide, popIn, storeCard,
  toScreen,
} from '/page/explain.js';
import { warped } from '/page/hunter/warp.js';
import { posture } from '/page/profile/posture.js';
import { barTimes, landmarks } from '/page/scanfx/mesh.js';
import { readout } from '/page/scanfx/hud.js';
import { lens } from '/page/scanfx/lens.js';
import { muscle } from '/page/scanfx/muscle.js';
import { sweep } from '/page/scanfx/sweep.js';
import { xrayPicture } from '/page/scanfx/xray.js';
import { tongueTop, xray } from '/page/xray.js';

await fontsReady();

const APP_NAME = 'FaceRep: Looksmax Face Workout';
const BPM = 120, BEAT = 60 / BPM;
const INK = '#0B0D10', RED = '#E5322D';
const GRADE = 'contrast(1.14) saturate(1.1) brightness(0.86)'; // 016's darker look, so the cyan and the words pop

// Each clip's words, measured on the voice take (see the top): node reels/words.mjs reels/024-face-routine.
const WORDS = {
  'n-1': [["My",0,0.16],["looksmax",0.16,0.59],["face",0.59,0.9],["routine,",0.9,1.4],["sped",1.4,1.62],["up.",1.62,1.77]],
  'n-2': [["Mewing:",0.06,0.4],["whole",0.58,0.85],["tongue",0.85,1.14],["on",1.14,1.27],["the",1.27,1.41],["roof,",1.41,1.58],["lips",1.58,1.76],["closed.",1.76,2.05]],
  'n-3': [["Ten",0.06,0.24],["chin",0.24,0.45],["tucks.",0.45,0.7],["Ears",0.7,0.91],["over",0.91,1.21],["your",1.21,1.43],["shoulders.",1.43,1.88]],
  'n-4': [["Chin",0.06,0.29],["lift:",0.29,0.53],["head",0.53,0.76],["back,",0.76,1],["lip",1,1.2],["over",1.2,1.53],["lip.",1.53,1.73]],
  'n-5': [["Jawline",0.06,0.55],["sweep:",0.55,0.8],["knuckles",0.8,1.22],["from",1.22,1.44],["chin",1.44,1.65],["to",1.65,1.81],["ears.",1.81,2.02]],
  'n-6': [["Eye",0.06,0.26],["squeeze,",0.26,0.7],["then",0.7,0.93],["let",0.93,1.13],["go",1.13,1.3],["slowly.",1.3,1.7]],
  'n-7': [["The",0.06,0.19],["full",0.19,0.34],["routine's",0.34,0.71],["in",0.71,0.82],["FaceRep,",0.82,1.17],["on",1.32,1.42],["the",1.42,1.53],["App",1.53,1.64],["Store.",1.64,1.85]],
};
// When each clip starts: the hook gets at least 1.85 s, each move at least 3.25 s (the fast cadence), and a clip
// that runs longer pushes the next one back so no two lines overlap.
const MIN_SLOT = { 'n-1': 1.85 };
const V = {};
Object.keys(WORDS).reduce((at, id) => {
  V[id] = at;
  return at + Math.max(MIN_SLOT[id] ?? 3.25, WORDS[id].at(-1)[2] + 0.3);
}, 0.15);
const W = (id, i) => V[id] + WORDS[id][i][1];
const END = (id) => V[id] + WORDS[id].at(-1)[2];
const MOVES = ['n-2', 'n-3', 'n-4', 'n-5', 'n-6'];
const SLOT = (id) => { const i = Object.keys(V).indexOf(id); return [V[id] - 0.1, (Object.values(V)[i + 1] ?? END(id) + 1) - 0.1]; };

const CAPS = captions({
  'n-1': ['My *looksmax*', '*face routine,*', '*sped up.*'],
  'n-2': ['*Mewing:*', 'whole *tongue*', 'on the *roof,*', '*lips closed.*'],
  'n-3': ['*Ten* chin tucks.', '*Ears* over your', '*shoulders.*'],
  'n-4': ['*Chin lift:*', '*head back,*', '*lip over lip.*'],
  'n-5': ['*Jawline sweep:*', '*knuckles*', 'from *chin to ears.*'],
  'n-6': ['*Eye squeeze,*', 'then *let go*', '*slowly.*'],
  'n-7': ["The *full routine's*", 'in *FaceRep,*', 'on the *App Store.*'],
}, WORDS, V).filter((ch) => ch.from >= V['n-2'] - 0.05); // the cover title says the first line

// view(w, h, x, y, z): a w x h picture z times closer than "fills the frame", centred on its point (x, y) but never
// past its edges.
function view(w, h, x, y, z = 1) {
  const k = (1080 / w) * z, hw = 540 / k, hh = 960 / k;
  return { fx: clamp(x, hw, w - hw), fy: clamp(y, hh, h - hh), k };
}
const big864 = (x, y, z) => view(864, 1536, x, y, z); // 01-front, 03-chin-lift, 04-jawline-sweep
const big720 = (x, y, z) => view(720, 1280, x, y, z); // 02-straight
const smooth = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
// n reps spread over [a, b]: { n: reps started (0..n), k: 0 → 1 → 0 inside the current rep }.
function reps(t, a, b, n) {
  const x = clamp((t - a) / (b - a)) * n, i = Math.min(n - 1, Math.floor(x));
  return { n: t < a ? 0 : Math.min(n, i + 1), k: t < a || t >= b ? 0 : Math.sin(Math.PI * (x - i)) };
}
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
  c.fillRect(-300, -300, 1680, 2520); // past the frame, so a tipped canvas (chin lift) never leaves an edge undarkened
}

// The scan look: page/scanfx/ (reels/lib/scanfx.py's look, shared by 021-024).

// Face points on his front picture (brows, eyes, nose, mouth, cheeks, jaw), read off a 50 px grid of 01-front.png.
const MESH = [
  [330, 462], [432, 452], [535, 462],
  [262, 505], [370, 512], [495, 512], [605, 502],
  [240, 575], [370, 582], [500, 582], [630, 575],
  [432, 600], [432, 680], [432, 745], [380, 735], [485, 735],
  [205, 640], [665, 640], [262, 690], [605, 690],
  [340, 830], [432, 815], [528, 830], [432, 870],
  [190, 822], [251, 900], [332, 980], [432, 1016], [537, 980], [612, 900], [671, 820], [432, 960],
];
// His front picture scanned: the bar runs from screen y0 to y1 between at and at + dur, the X-ray above it; each face
// point pops in as the bar passes it; after the bar the X-ray fades back to the photo and the mesh stays. A HUD line
// counts the scan up, then says `done`.
function scanned(c, img, t, cam, at, { dur = 0.95, y0 = 820, y1 = 2000, done, readAt = [70, 1450] }) {
  const pic = img['01-front'];
  picture(c, pic, cam);
  const k = clamp((t - at) / dur), y = y0 + (y1 - y0) * easeOut(k);
  const fade = 1 - smooth(t, at + dur + 0.05, at + dur + 0.45);
  if (fade > 0) {
    c.save();
    c.globalAlpha = fade;
    sweep(c, y, (cc) => xrayPicture(cc, pic, cam), 1 - clamp((t - at - dur + 0.05) / 0.2));
    c.restore();
  }
  vignette(c, 0.55);
  const pts = MESH.map((p) => toScreen(p, cam));
  const times = barTimes(pts, { at, dur, y0, y1 }); // when the bar reaches each point
  landmarks(c, pts, t, times, 0.9 - 0.35 * smooth(t, at + dur + 0.6, at + dur + 1.2));
  const pct = Math.round(100 * k);
  readout(c, readAt, t < at + dur + 0.1 ? `SCANNING FACE ${String(pct).padStart(3)}%` : done, t, at - 0.5, { size: 40, cps: 60 });
}

// ---- What every move shot shares ------------------------------------------------------------------------------------
// The move's name in a yellow box, its cue in a chip under it, the progress (1 to 5) at the top, SPED UP, and the rep
// counter (or hold timer) at the bottom.
// The app's own numbers for each move (app/src/constants/exercises.ts), shown as a small line under the name.
const META = {
  'n-2': 'JAWLINE · 4 HOLDS OF 20 S', 'n-3': 'JAWLINE · 10 REPS', 'n-4': 'JAWLINE · 10 REPS',
  'n-5': 'MASSAGE · 8 REPS', 'n-6': 'EYES · 10 REPS',
};
function header(c, t, id, name, cue) {
  const at = V[id];
  bigWords(c, name, { y: 330, size: 124, color: INK, box: YELLOW, pop: slam(t, at), shake: shake(t, at) });
  readout(c, [540, 414], META[id], t, at + 0.12, { size: 32, cps: 60, align: 'center' });
  chip(c, t, [[at + 0.25, cue]], { x: 540, y: 510, size: 38 });
  progress(c, t, MOVES.indexOf(id));
  flash(c, t - SLOT(id)[0]);
}
function progress(c, t, i) {
  const w = 120, gap = 18, x0 = 540 - (5 * w + 4 * gap) / 2, y = 150;
  c.save();
  for (let j = 0; j < 5; j++) {
    c.fillStyle = j < i ? CYAN : j === i ? '#FFFFFF' : 'rgba(255, 255, 255, 0.32)';
    c.beginPath();
    c.roundRect(x0 + j * (w + gap), y - 6, w, 12, 6);
    c.fill();
  }
  c.font = 'bold 30px Menlo, "SF Mono", monospace';
  c.fillStyle = '#FFFFFF';
  c.textAlign = 'right';
  c.textBaseline = 'middle';
  c.shadowColor = 'rgba(0, 0, 0, 0.6)';
  c.shadowBlur = 8;
  c.fillText(`▶▶ SPED UP`, 1040, 76);
  c.textAlign = 'left';
  c.fillText(`${i + 1}/5`, 40, 76);
  c.restore();
}
// A big counter in a ring at the bottom: "7/10" with REPS under it, or "12 S" with HOLD under it; the ring fills as
// the count goes. A tick of scale each time the number changes.
function counter(c, t, { now, of, label, fill, changedAt, doneAt }) {
  const x = 540, y = 1640, r = 118;
  // One yellow burst when the count is done (016's N-spot burst).
  const since = doneAt == null ? -1 : t - doneAt;
  if (since >= 0 && since < 0.5) {
    const k = easeOut(since / 0.5);
    c.save();
    c.strokeStyle = YELLOW;
    c.shadowColor = YELLOW;
    c.shadowBlur = 24;
    c.globalAlpha = 1 - k;
    c.lineWidth = 14 * (1 - k) + 2;
    c.beginPath();
    c.arc(x, y, r + 160 * k, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  }
  const kick = changedAt == null ? 0 : 1 - clamp((t - changedAt) / 0.12);
  c.save();
  c.translate(x, y);
  c.scale(1 + 0.08 * kick, 1 + 0.08 * kick);
  c.fillStyle = 'rgba(8, 22, 32, 0.8)';
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = 'rgba(62, 216, 228, 0.25)';
  c.lineWidth = 14;
  c.stroke();
  c.strokeStyle = CYAN;
  c.shadowColor = CYAN;
  c.shadowBlur = 16;
  c.lineCap = 'round';
  c.beginPath();
  c.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(fill));
  c.stroke();
  c.shadowBlur = 0;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#FFFFFF';
  c.font = '92px Anton';
  c.fillText(of ? `${now}/${of}` : now, 0, -12, 2 * r - 30);
  c.font = 'bold 26px Menlo, "SF Mono", monospace';
  c.fillStyle = CYAN;
  c.fillText(label, 0, 62);
  c.restore();
}
// The counter for n reps run between a and b (the shot's own reps).
function repCounter(c, t, a, b, n) {
  const r = reps(t, a, b, n);
  const changedAt = r.n ? a + ((r.n - 1) / n) * (b - a) : null;
  counter(c, t, { now: r.n, of: n, label: 'REPS', fill: clamp((t - a) / (b - a)), changedAt, doneAt: b });
  return r;
}

// 1. The cover and hook: his front picture, MY LOOKSMAX FACE ROUTINE, SPED UP. On the first frame the scanner bar is
// already at his nose with his face X-rayed above it (021's cover); it runs to the bottom, the face points join into
// a mesh as it passes, the X-ray fades back to the photo and the HUD says 5 MOVES FOUND.
function hook(c, s, img, t) {
  const cam = big864(432, 760, 1.05 + 0.06 * smooth(t, 0, V['n-2']));
  scanned(c, img, t, cam, 0, { done: '5 MOVES FOUND' });
  coverWords(c, t);
}
function coverWords(c, t) {
  bigWords(c, 'MY LOOKSMAX', { y: 250, size: 104, color: INK, box: YELLOW });
  bigWords(c, 'FACE ROUTINE', { y: 395, size: 132, color: INK, box: YELLOW });
  bigWords(c, '▶▶ SPED UP', { y: 1590, size: 96, color: '#FFFFFF', box: RED, pop: t < 0.05 ? 1 : slam(t, W('n-1', 4)) || 1 });
}

// 2. Mewing: his profile, the X-ray over his mouth; the tongue goes up to the roof on "whole tongue" and glows cyan;
// a hold timer runs from 20 S to 0 fast.
function mewing(c, s, img, t) {
  const cam = big720(490, 565, 2.0 + 0.25 * easeOut(clamp(s / 0.25)));
  picture(c, img['02-straight'], cam);
  vignette(c, 0.45);
  const tip = smooth(t, W('n-2', 1), W('n-2', 1) + 0.3), body = smooth(t, W('n-2', 2), W('n-2', 2) + 0.4);
  xray(c, cam, { tip, body, glow: body * (0.4 + 0.6 * pulse(t, BEAT)) });
  // The cyan line along the tongue's top once it is up.
  guide(c, t, tongueTop(tip, body).map((p) => toScreen(p, cam)), { at: W('n-2', 2) + 0.35, dur: 0.35, color: CYAN, width: 7 });
  header(c, t, 'n-2', 'MEWING', 'TONGUE UP, LIPS CLOSED');
  const [a, b] = [W('n-2', 2) + 0.4, SLOT('n-2')[1] - 0.15];
  const left = Math.ceil(20 * (1 - clamp((t - a) / (b - a))));
  counter(c, t, { now: `${left} S`, label: 'HOLD', fill: clamp((t - a) / (b - a)), changedAt: null, doneAt: b });
}

// 3. Chin tucks: his profile; his head glides back and forth ten times (posture.js), the cyan line from his ear down
// to his shoulder, the counter to 10.
const FORWARD = { // 014's spec for 01-straight (here 02-straight): at 1 his head is 24 px forward, a double chin
  head: [24, 6],
  neck: [540, 770],
  chin: { at: [482, 668], r: 86, push: [7.9, 36] },
  shade: [[556, 650], [542, 654], [524, 651], [502, 645], [482, 642], [466, 644]],
  crease: [[542, 654], [524, 651], [502, 645], [482, 642], [466, 644]],
  light: [[538, 660], [522, 659], [500, 654], [481, 653]],
};
const EAR = [305, 485], SHOULDER = [305, 755];
let guy = null;
function tucks(c, s, img, t) {
  guy ??= posture(img['02-straight'], FORWARD);
  const cam = big720(430, 610, 1.3 + 0.05 * clamp(s / 3.3));
  const [a, b] = [W('n-3', 1), SLOT('n-3')[1] - 0.15];
  const r = reps(t, a, b, 10);
  // Between reps his head rests forward a little; each rep glides it straight back (0) and out again.
  const fwd = t < a ? 0.6 * smooth(s, 0, 0.2) : 0.6 * (1 - r.k);
  camera(c, cam, () => {
    c.filter = GRADE;
    guy.draw(c, fwd);
    c.filter = 'none';
  });
  vignette(c, 0.4);
  guide(c, t, [toScreen(guy.at(EAR, fwd), cam), toScreen(SHOULDER, cam)], { at: W('n-3', 3), color: CYAN, dur: 0.3 });
  header(c, t, 'n-3', 'CHIN TUCK', 'EARS OVER SHOULDERS');
  repCounter(c, t, a, b, 10);
}

// 4. Chin lift: the new profile picture (head back, lip over lip). Each rep tips the picture back a little around his
// shoulders. An X-ray lens opens on the front of his neck: the platysma's two sheets tighten on every rep and the
// lens's yellow arc fills as the reps go (021's chin lift, in its look).
const PLATYSMA = [ // centre lines and widths on 03-chin-lift.png, inside the front of his neck (50 px grid)
  [[[668, 648], [622, 700], [596, 760], [582, 830], [560, 900], [536, 960]], [34, 52, 62, 62, 58, 50]],
  [[[606, 640], [560, 700], [534, 770], [516, 850], [496, 930]], [26, 40, 46, 46, 40]],
];
const LIFT_LENS = [596, 790]; // the lens's centre on the picture
function chinLift(c, s, img, t) {
  const [a, b] = [W('n-4', 2), SLOT('n-4')[1] - 0.15];
  const r = reps(t, a, b, 10);
  // Not clamped to the picture's edge: 80 px spare on the right, so tipping it back never shows past the edge.
  const cam = { fx: 450, fy: 760, k: (1080 / 864) * (1.2 + 0.03 * r.k) };
  c.save();
  c.translate(540, 960); // tip back around the middle of the frame
  c.rotate(-0.035 * r.k);
  c.translate(-540, -960);
  picture(c, img['03-chin-lift'], cam);
  vignette(c, 0.55);
  lens(c, toScreen(LIFT_LENS, cam), 185 * cam.k, clamp((t - V['n-4'] - 0.15) / 0.45), t, {
    show: (cc) => xrayPicture(cc, img['03-chin-lift'], cam),
    inside: (cc) => PLATYSMA.forEach(([line, widths]) => muscle(cc, line.map((p) => toScreen(p, cam)),
      widths.map((w) => w * cam.k), t < a ? 0.15 : r.k, { alpha: clamp((t - V['n-4'] - 0.35) / 0.2) })),
    progress: clamp((t - a) / (b - a)), label: 'PLATYSMA',
  });
  c.restore();
  header(c, t, 'n-4', 'CHIN LIFT', 'HEAD BACK, LIP OVER LIP');
  repCounter(c, t, a, b, 10);
}

// 5. Jawline sweep: the new front picture with his knuckles under his chin. Eight times a cyan streak runs along both
// sides of his jaw from his chin to his ears, as if following his knuckles.
const SWEEP_L = [[420, 812], [362, 772], [304, 722], [254, 662], [228, 604], [208, 562]];
const SWEEP_R = [[482, 812], [540, 772], [598, 722], [648, 662], [672, 604], [694, 562]];
function along(pts, k) { // the point k (0-1) of the way along a polyline
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let left = lens.reduce((x, y) => x + y, 0) * clamp(k);
  for (let i = 0; i < lens.length; i++) {
    if (left <= lens[i]) { const f = left / lens[i]; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; }
    left -= lens[i];
  }
  return pts.at(-1);
}
function streak(c, pts, k, cam) { // a comet along pts: its head at k, a tail behind it
  if (k <= 0 || k >= 1) return;
  c.save();
  c.lineCap = 'round';
  c.shadowColor = CYAN;
  c.shadowBlur = 18;
  for (let j = 0; j < 8; j++) {
    const k0 = Math.max(0, k - 0.06 * (j + 1)), k1 = Math.max(0, k - 0.06 * j);
    c.strokeStyle = `rgba(62, 216, 228, ${0.9 * (1 - j / 8)})`;
    c.lineWidth = 12 * (1 - j / 10);
    c.beginPath();
    c.moveTo(...toScreen(along(pts, k0), cam));
    c.lineTo(...toScreen(along(pts, k1), cam));
    c.stroke();
  }
  c.fillStyle = '#E9FDFF';
  c.beginPath();
  c.arc(...toScreen(along(pts, k), cam), 11, 0, Math.PI * 2);
  c.fill();
  c.restore();
}
function jawSweep(c, s, img, t) {
  const cam = big864(450, 640, 1.4 + 0.05 * clamp(s / 3.3)); // his eyes below the header's cue chip
  picture(c, img['04-jawline-sweep'], cam);
  vignette(c, 0.42);
  const [a, b] = [W('n-5', 2), SLOT('n-5')[1] - 0.15];
  const n = 8, x = clamp((t - a) / (b - a)) * n, k = t < a || t >= b ? 0 : x - Math.floor(x);
  streak(c, SWEEP_L, k, cam);
  streak(c, SWEEP_R, k, cam);
  guide(c, t, SWEEP_L.map((p) => toScreen(p, cam)), { at: V['n-5'] + 0.2, dur: 0.4, color: CYAN, width: 4, alpha: 0.45, dots: false });
  guide(c, t, SWEEP_R.map((p) => toScreen(p, cam)), { at: V['n-5'] + 0.2, dur: 0.4, color: CYAN, width: 4, alpha: 0.45, dots: false });
  header(c, t, 'n-5', 'JAWLINE SWEEP', 'CHIN TO EARS');
  repCounter(c, t, a, b, 8);
}

// 6. Eye squeeze: his front picture; ten times his lids close in (warp.js) and open again, slower on the way out; cyan
// rings lock onto his eyes.
const EYES = [[308, 570], [557, 570]];
function squeeze(c, s, img, t) {
  const cam = big864(432, 640, 1.75);
  const [a, b] = [W('n-6', 0), SLOT('n-6')[1] - 0.15];
  const n = 10, x = clamp((t - a) / (b - a)) * n, f = x - Math.floor(x);
  // Each rep: shut fast (the first third), then let go slowly.
  const shut = t < a || t >= b ? 0 : f < 0.3 ? smooth(f, 0, 0.3) : 1 - smooth(f, 0.3, 1);
  camera(c, cam, () => {
    c.filter = GRADE;
    c.drawImage(warped(img['01-front'], { brows: -0.25 * shut, squint: 1.3 * shut }), 0, 0);
    c.filter = 'none';
  });
  vignette(c, 0.45);
  c.save();
  c.strokeStyle = CYAN;
  c.shadowColor = CYAN;
  c.shadowBlur = 16;
  c.lineWidth = 5;
  for (const e of EYES) {
    const [ex, ey] = toScreen(e, cam), r = (72 - 10 * shut) * popIn(t, V['n-6'] + 0.1, 0.2);
    if (r <= 0) continue;
    c.beginPath();
    c.arc(ex, ey, r, 0, Math.PI * 2);
    c.stroke();
  }
  c.restore();
  header(c, t, 'n-6', 'EYE SQUEEZE', 'SQUEEZE, LET GO SLOWLY');
  repCounter(c, t, a, b, n);
}

// 7. The app: his front picture again, the scan runs once more from the top (ROUTINE 5/5 DONE) and the App Store
// card. In the last 0.35 s it fades into the cover frame, so the replay starts where it ended.
let cover = null;
function outro(c, s, img, t) {
  const cam = big864(432, 760, 1.05);
  scanned(c, img, t, cam, V['n-7'] + 0.1, { dur: 0.8, y0: -60, done: 'ROUTINE ▸ 5/5 DONE', readAt: [70, 450] });
  storeCard(c, img.icon, { y: 1640, pop: popIn(t, W('n-7', 4), 0.35), name: APP_NAME });
  bigWords(c, 'FULL ROUTINE', { y: 290, size: 124, color: INK, box: YELLOW, pop: slam(t, V['n-7']) });
  const back = smooth(t, REEL_SECONDS - 0.4, REEL_SECONDS - 0.05);
  if (back > 0) {
    if (!cover) { // the first frame, drawn once
      cover = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 });
      hook(cover.getContext('2d'), 0, img, 0);
    }
    c.save();
    c.globalAlpha = back;
    c.drawImage(cover, 0, 0);
    c.restore();
  }
}

const SHOTS = [
  [0, hook], [SLOT('n-2')[0], mewing], [SLOT('n-3')[0], tucks], [SLOT('n-4')[0], chinLift], [SLOT('n-5')[0], jawSweep],
  [SLOT('n-6')[0], squeeze], [SLOT('n-7')[0], outro],
];
const NO_CAPTION = new Set([hook]);
const CAPTION_Y = new Map([[outro, 1430]]); // above the card; elsewhere 1344, between the face and the counter
const REEL_SECONDS = Math.ceil(END('n-7') + 1.0);

let buffer = null;
export const REEL = {
  seconds: REEL_SECONDS,
  bpm: BPM,
  screens: [],
  art: ['01-front', '02-straight', '03-chin-lift', '04-jawline-sweep'],
  stills: [0, 0.6, 1.2, 2.3, 3.4, 4.6, 5.8, 7.0, 8.2, 9.3, 10.4, 11.6, 12.7, 13.9, 15.0, 16.2, 17.3, 18.6, 19.5, 20.5, REEL_SECONDS - 0.04],
  // For page/sound.js: a hit on the first frame and on each move; a whoosh into the outro; a ding when each counter
  // reaches its last rep and on the App Store card.
  cues: {
    hits: [0, ...MOVES.map((id) => SLOT(id)[0])],
    cuts: [SLOT('n-7')[0]],
    dings: [...MOVES.map((id) => SLOT(id)[1] - 0.15), W('n-7', 4)],
    end: END('n-7') + 0.6,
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
    // Every cut lands with a quick zoom and a blur that clears in 0.15 s (fast cuts).
    const kick = i === 0 ? 0 : 1 - clamp(s / 0.15);
    c.save();
    if (kick > 0) c.filter = `blur(${10 * kick}px)`;
    const z = 1 + 0.08 * kick * kick;
    c.translate(540, 960);
    c.scale(z, z);
    c.translate(-540, -960);
    c.drawImage(buffer, 0, 0);
    c.restore();
    if (!NO_CAPTION.has(shot)) caption(c, CAPS, t, { y: CAPTION_Y.get(shot) ?? 1344 });
    grain(c, 0.025);
  },
};
