// "Real or cap?" (script.md), about 27 s with the voice: four looksmax trends checked one by one, each with a stamp:
// mewing reshapes your jaw (CAP, red), hard gum for a jawline (HALF, yellow), bonesmashing (DON'T, red), chin tuck
// for your profile (REAL, cyan); then a scoreboard of the four and the App Store card.
// The explainer guy from 014-019: 01-front (019's front picture) and 02-straight (014's profile), no new pictures.
// The scan is the shared look in page/scanfx/ (024's): the scanner bar and face mesh on the cover, then X-ray lenses
// over the jaw bone, the chewing muscles, the cheekbones and the neck. The phonk beat (page/sound.js).
// This is the port of reel.py (kept next to it) to the browser renderer, the one to render now:
//   node reels/render.mjs reels/022-real-or-cap --stills
// Voice: voice.json (Gemini Puck), made with reels/voice.mjs into voice/. WORDS below are measured by
// node reels/words.mjs reels/022-real-or-cap on that take; a new take means pasting its lines over WORDS again.

import { flash, words as bigWords } from '/page/draw.js';
import {
  CYAN, RED_LINE, YELLOW, camera, caption, captions, clamp, easeBack, easeOut, endAtCuts, fontsReady, storeCard,
  toScreen,
} from '/page/explain.js';
import { barTimes, landmarks } from '/page/scanfx/mesh.js';
import { readout } from '/page/scanfx/hud.js';
import { lens } from '/page/scanfx/lens.js';
import { catmull, muscle } from '/page/scanfx/muscle.js';
import { sweep } from '/page/scanfx/sweep.js';
import { CYAN_RGB, rgba, xrayPicture } from '/page/scanfx/xray.js';

await fontsReady();

const APP_NAME = 'FaceRep: Looksmax Face Workout';
const BPM = 120; // reel.py's beat: 0.5 s
const INK = '#0B0D10', WHITE = '#FFFFFF', STAMP_RED = '#E5322D';
const RED_RGB = [255, 90, 79], YELLOW_RGB = [255, 210, 51], STAMP_RGB = [229, 50, 45];
const GRADE = 'contrast(1.14) saturate(1.1) brightness(0.86)'; // scanfx.grade's darker look, as in 024
const eo = (x) => easeOut(clamp(x)), eb = (x) => easeBack(clamp(x)); // reel.py's ease_out, ease_back (clamped)
const smooth = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };

// ---- Timing: each voice clip's words (measured by words.mjs, see the top) -------------------------------------------
const WORDS = {
  'n-1': [["Looksmax",0.03,0.62],["trends.",0.62,1],["Real",1.12,1.35],["or",1.35,1.52],["cap?",1.52,1.72]],
  'n-2': [["Mewing",0.06,0.45],["reshapes",0.45,1.01],["your",1.01,1.24],["jaw?",1.24,1.44],["Cap.",1.89,2.27],["There's",2.59,2.98],["no",2.98,3.14],["proof",3.14,3.41],["it",3.41,3.57],["moves",3.57,3.93],["adult",3.93,4.28],["bone.",4.28,4.61],["It's",4.97,5.13],["tongue",5.13,5.46],["posture.",5.46,5.9]],
  'n-3': [["Hard",0.06,0.3],["gum",0.3,0.51],["for",0.51,0.71],["a",0.71,0.85],["jawline?",0.85,1.4],["Half.",1.85,2.33],["It",2.68,2.84],["can",2.84,3.02],["grow",3.02,3.24],["your",3.24,3.45],["jaw",3.45,3.64],["muscle,",3.64,4.01],["but",4.01,4.2],["dentists",4.2,4.63],["warn",4.63,4.85],["about",4.85,5.19],["cracked",5.19,5.59],["teeth",5.59,5.84],["and",5.84,6.03],["jaw",6.03,6.21],["strain.",6.21,6.49]],
  'n-4': [["Bonesmashing?",0.06,0.9],["Don't.",1.35,1.67],["Doctors",2.05,2.46],["say",2.46,2.64],["it",2.64,2.8],["can",2.8,2.99],["break",2.99,3.24],["bones.",3.24,3.58]],
  'n-5': [["Chin",0.06,0.23],["tuck",0.23,0.4],["for",0.4,0.54],["your",0.54,0.71],["profile?",0.71,1.1],["Real.",1.55,1.83],["Ears",2.28,2.49],["over",2.49,2.79],["shoulders,",2.79,3.23],["and",3.23,3.41],["your",3.41,3.62],["jaw",3.62,3.8],["angle",3.8,4.12],["shows.",4.12,4.36]],
  'n-6': [["Real",0.06,0.31],["reps",0.31,0.56],["only.",0.56,0.92],["FaceRep,",1.37,1.78],["on",1.99,2.09],["the",2.09,2.21],["App",2.21,2.34],["Store.",2.34,2.56]],
};
// When each clip starts: one after another, 0.18 s apart (as in reel.py).
const V = {};
Object.keys(WORDS).reduce((at, id) => { V[id] = at; return at + WORDS[id].at(-1)[2] + 0.18; }, 0.15);
const W = (id, i) => V[id] + WORDS[id][i][1]; // when word i of clip id starts
const END = (id) => V[id] + WORDS[id].at(-1)[2];
const CAP = W('n-2', 4), HALF = W('n-3', 5), DONT = W('n-4', 1), REAL = W('n-5', 5); // the four verdicts
const REEL_SECONDS = Math.round((END('n-6') + 1.6) * 100) / 100;

// Captions carry only the reason after each verdict (the big words on screen say the question and the verdict), so
// each clip's first chunk (the question and the verdict) is dropped after the words are checked.
const ASKS = ['n-2', 'n-3', 'n-4', 'n-5'].map((id) => W(id, 0));
const CAPS = endAtCuts(captions({
  'n-2': ['Mewing reshapes your jaw? Cap.', "There's *no proof*", 'it moves *adult bone.*', "It's *tongue posture.*"],
  'n-3': ['Hard gum for a jawline? Half.', 'It can grow', 'your *jaw muscle,*', 'but dentists warn', 'about *cracked teeth*',
    'and *jaw strain.*'],
  'n-4': ["Bonesmashing? Don't.", 'Doctors say', 'it can *break bones.*'],
  'n-5': ['Chin tuck for your profile? Real.', '*Ears* over *shoulders,*', 'and your *jaw angle* shows.'],
}, WORDS, V, 0.4).filter((ch) => !ASKS.some((a) => Math.abs(ch.from - a) < 1e-6)), Object.values(V));

// ---- Pictures and cameras -------------------------------------------------------------------------------------------
// reel.py fitted each picture to cover the frame (01-front 1.25x, 02-straight 1.5x) and pushed in slowly over a
// section: z from z0 to z1 over 3.6 s from t0, centred on frame point (fx, fy) but never past the picture's edges.
function view(w, h, x, y, z = 1) {
  const k = (1080 / w) * z, hw = 540 / k, hh = 960 / k;
  return { fx: clamp(x, hw, w - hw), fy: clamp(y, hh, h - hh), k };
}
function push(front, t0, t, z0, z1, fx, fy) {
  const [w, h, s] = front ? [864, 1536, 1.25] : [720, 1280, 1.5];
  return view(w, h, fx / s, fy / s, z0 + (z1 - z0) * eo((t - t0) / 3.6));
}
const picture = (c, pic, cam, filter = GRADE) => camera(c, cam, () => {
  c.filter = filter;
  c.drawImage(pic, 0, 0);
  c.filter = 'none';
});
function vignette(c, dark = 0.55) {
  const g = c.createRadialGradient(540, 900, 420, 540, 960, 1300);
  g.addColorStop(0, 'rgba(3, 5, 9, 0)');
  g.addColorStop(1, `rgba(3, 5, 9, ${dark})`);
  c.fillStyle = g;
  c.fillRect(-300, -300, 1680, 2520);
}

// Points on the front picture (picture px, as in reel.py): his jaw, the masseters, face points, cheekbones.
const FRONT_JAW = [[183, 740], [187, 800], [190, 822], [200, 840], [217, 860], [232, 880], [251, 900], [270, 920],
  [290, 940], [312, 960], [332, 980], [357, 1000], [390, 1013], [432, 1016]]; // his right side, ear to chin
// The jaw the trend promises: pushed out and squared off at the corner.
const JAW_DREAM = FRONT_JAW.map(([x, y], i) => { const corner = Math.exp(-(((i - 3) / 2.5) ** 2)); return [x - 30 * corner - 6, y + 22 * corner + 4]; });
const MASSETER = [[[[226, 700], [214, 790], [206, 885]], [58, 74, 62]], [[[642, 700], [654, 790], [662, 885]], [58, 74, 62]]];
const FRONT_LM = [[290, 565], [350, 568], [515, 568], [580, 565], [300, 515], [565, 515], [435, 470], [435, 640],
  [435, 705], [392, 742], [480, 742], [335, 832], [530, 832], [435, 805], [435, 866], [435, 1015], [195, 830], [300, 950],
  [565, 950], [670, 830], [215, 670], [655, 670], [370, 925], [500, 925]];
const CHEEKBONE = [[[178, 690], [215, 672], [258, 674], [292, 692]], [[686, 690], [649, 672], [606, 674], [572, 692]]];
const EAR = [300, 478], SHOULDER = [300, 873], C7 = [262, 782]; // on the profile (021's points)

// ---- Drawing helpers (reel.py's) ------------------------------------------------------------------------------------
// A title in a box that slams in at `at` (1.35x to 1x in 0.18 s with a small shake).
function slamWords(c, str, t, at, { y = 330, size = 118, box = YELLOW, color = INK } = {}) {
  if (t < at) return;
  const p = (t - at) / 0.18;
  const jolt = p < 1 ? Math.sin((t - at) * 90) * 8 * (1 - clamp(p)) : 0;
  bigWords(c, str, { x: 540 + jolt, y, size, color, box, pop: 1.35 - 0.35 * eo(p) });
}
// The trend being checked, top of the frame: a white line over a big one.
function question(c, t, small, big, at, box = YELLOW) {
  slamWords(c, small, t, at, { y: 250, size: 80, box: WHITE });
  slamWords(c, big, t, at + 0.06, { y: 400, size: 124, box });
}
// A rubber stamp: the verdict in Anton inside a double border, tilted, with a glow; slammed on at `at` from twice
// its size in 0.12 s, then a jolt. Each tile is drawn once and kept.
const STAMPS = new Map();
function stampTile(str, rgb, size, rot) {
  const key = `${str}|${rgb}|${size}|${rot}`;
  if (STAMPS.has(key)) return STAMPS.get(key);
  const col = rgba(rgb, 1), m = document.createElement('canvas').getContext('2d');
  m.font = `${size}px Anton`;
  const bw = m.measureText(str).width + size * 0.75, bh = size * 1.32, D = Math.ceil(Math.hypot(bw, bh)) + 80;
  const tile = Object.assign(document.createElement('canvas'), { width: D, height: D }), d = tile.getContext('2d');
  d.translate(D / 2, D / 2);
  d.rotate((-rot * Math.PI) / 180); // PIL turns counterclockwise for a positive angle
  d.fillStyle = 'rgba(8, 10, 14, 0.67)';
  d.strokeStyle = col;
  d.lineWidth = size * 0.075;
  d.beginPath();
  d.roundRect(-bw / 2 + 3, -bh / 2 + 3, bw - 6, bh - 6, size * 0.14);
  d.fill();
  d.stroke();
  const mm = size * 0.13;
  d.lineWidth = size * 0.026;
  d.beginPath();
  d.roundRect(-bw / 2 + mm, -bh / 2 + mm, bw - 2 * mm, bh - 2 * mm, size * 0.08);
  d.stroke();
  d.font = `${size}px Anton`;
  d.fillStyle = col;
  d.textAlign = 'center';
  d.textBaseline = 'middle';
  d.fillText(str, 0, size * 0.04);
  // The glow: the tile's shape in its colour, blurred, under it.
  const out = Object.assign(document.createElement('canvas'), { width: D, height: D }), o = out.getContext('2d');
  const tint = Object.assign(document.createElement('canvas'), { width: D, height: D }), g = tint.getContext('2d');
  g.drawImage(tile, 0, 0);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = col;
  g.fillRect(0, 0, D, D);
  o.globalAlpha = 0.6;
  o.filter = 'blur(14px)';
  o.drawImage(tint, 0, 0);
  o.filter = 'none';
  o.globalAlpha = 1;
  o.drawImage(tile, 0, 0);
  STAMPS.set(key, out);
  return out;
}
function stamp(c, t, str, at, [x, y] = [540, 1040], rgb = STAMP_RGB, { rot = -9, size = 200 } = {}) {
  if (t < at) return;
  const tile = stampTile(str, rgb, size, rot), s = t - at;
  const k = 1 + (1 - eo(s / 0.12)), jolt = s > 0.12 ? 14 * (1 - clamp((s - 0.12) / 0.18)) : 0;
  const w = tile.width * k, h = tile.height * k;
  c.save();
  c.globalAlpha = clamp(s / 0.05);
  c.drawImage(tile, x - w / 2 + jolt * Math.sin(s * 90), y - h / 2 + jolt * Math.cos(s * 70), w, h);
  c.restore();
}
// A coloured flash over the frame, fading out over dur.
function tint(c, t, at, dur, rgb, peak) {
  if (t < at || t - at >= dur) return;
  c.fillStyle = rgba(rgb, peak * (1 - (t - at) / dur));
  c.fillRect(0, 0, 1080, 1920);
}
// A red X in a ring, drawn on over 0.3 s from `at`, glowing.
function redX(c, [x, y], r, t, at, w = 13) {
  const k = eo((t - at) / 0.3);
  if (k <= 0) return;
  c.save();
  c.strokeStyle = RED_LINE;
  c.shadowColor = RED_LINE;
  c.shadowBlur = 16;
  c.lineWidth = w;
  c.lineCap = 'butt';
  c.beginPath();
  c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k);
  c.stroke();
  const a = clamp(k * 2), b = clamp(k * 2 - 1), q = r * 0.55;
  c.beginPath();
  c.moveTo(x - q, y - q);
  c.lineTo(x - q + 2 * q * a, y - q + 2 * q * a);
  if (b > 0) { c.moveTo(x + q, y - q); c.lineTo(x + q - 2 * q * b, y - q + 2 * q * b); }
  c.stroke();
  c.restore();
}
const line = (c, pts) => { c.beginPath(); c.moveTo(...pts[0]); for (const p of pts.slice(1)) c.lineTo(...p); };
// A dashed line along a smooth curve: `on` segments drawn, `off` skipped.
function dashed(c, pts, color, width, on = 3, off = 2) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  for (let i = 0; i < pts.length - 1; i++) if (i % (on + off) < on) { c.moveTo(...pts[i]); c.lineTo(...pts[i + 1]); }
  c.stroke();
}

// ---- Shots ----------------------------------------------------------------------------------------------------------
// 1. The cover: the scanner bar from halfway down his face to the bottom, the X-ray above it; face points join into a
// mesh as it passes. LOOKSMAX TRENDS / REAL OR CAP? are on from the first frame; small REAL and CAP stamps.
function hook(c, img, t) {
  const pic = img['01-front'], cam = push(true, 0, t, 1.0, 1.05, 540, 950);
  picture(c, pic, cam);
  const [y0, y1, dur] = [820, 2000, 1.2];
  sweep(c, y0 + (y1 - y0) * eo(t / dur), (cc) => xrayPicture(cc, pic, cam), 1 - clamp((t - dur + 0.1) / 0.2));
  const pts = FRONT_LM.map((p) => toScreen(p, cam));
  landmarks(c, pts, t, barTimes(pts, { at: 0, dur, y0, y1 }), 0.9);
  vignette(c);
  const n = Math.min(4, 1 + Math.floor(t / 0.3));
  readout(c, [70, 1440], t < 1.5 ? `CHECKING TRENDS ${n}/4` : '4 TRENDS FOUND', t, -1.0, { size: 40, cps: 60 });
  question(c, t, 'LOOKSMAX TRENDS', 'REAL OR CAP?', -0.4);
  stamp(c, t, 'REAL', W('n-1', 2), [300, 1020], CYAN_RGB, { rot: 10, size: 130 });
  stamp(c, t, 'CAP', W('n-1', 4), [780, 1130], STAMP_RGB, { rot: -8, size: 130 });
}

// 2. Mewing: a lens on the corner of his jaw, the jaw bone in white. On "reshapes" the promised jaw flickers on in
// cyan, bigger and squarer. On "Cap." the ring turns red, the promised jaw falls away, and the bone hasn't moved.
function mewing(c, img, t) {
  const t0 = V['n-2'], lt = t - t0, pic = img['01-front'], cam = push(true, t0, t, 1.05, 1.15, 420, 931), s = cam.k; // his eyes stay under the title, the lens above the captions
  const P = (p) => toScreen(p, cam);
  picture(c, pic, cam);
  const capped = t >= CAP, ring = capped ? RED_RGB : CYAN_RGB;
  const dream = capped ? 1 - clamp((t - CAP) / 0.5) : smooth(t, W('n-2', 1), W('n-2', 1) + 0.15) * (0.7 + 0.3 * Math.sin(t * 38));
  const drop = capped ? 70 * eo((t - CAP) / 0.5) : 0;
  lens(c, P([282, 905]), 165 * s, clamp((lt - 0.15) / 0.45), t, {
    show: (cc) => xrayPicture(cc, pic, cam),
    inside: (cc) => {
      const bone = catmull(FRONT_JAW.map(P), 6);
      cc.lineJoin = 'round';
      if (dream > 0.02) { // the promised extra jaw: a glowing band outside the bone, its edge dashed
        const g = catmull(JAW_DREAM.map(([x, y]) => P([x, y + drop / s])), 6);
        cc.fillStyle = rgba(ring, (110 / 255) * dream);
        line(cc, [...g, ...bone.slice().reverse()]);
        cc.closePath();
        cc.fill();
        dashed(cc, g, rgba(ring, dream), 10);
      }
      cc.strokeStyle = 'rgb(240, 246, 255)'; // the bone, where it always was
      cc.lineWidth = 15;
      line(cc, bone);
      cc.stroke();
      cc.strokeStyle = 'rgb(150, 200, 230)';
      cc.lineWidth = 5;
      line(cc, bone);
      cc.stroke();
    },
    ring, label: capped ? 'NO CHANGE' : 'JAW BONE',
  });
  vignette(c);
  question(c, t, 'MEWING', 'RESHAPES YOUR JAW?', t0 + 0.02, WHITE);
  readout(c, [70, 500], capped ? 'ADULT BONE ▸ NO PROOF IT MOVES' : 'TREND ▸ BIGGER JAW', t, capped ? CAP + 0.1 : t0 + 0.4,
    { size: 36, color: capped ? RED_LINE : CYAN });
  stamp(c, t, 'CAP', CAP, [720, 1290]); // under his lips
}

// 3. Hard gum: a lens on each jaw corner, the masseters bunch up and let go like chewing, hotter on "jaw muscle".
// HALF in yellow: the muscle part is true. Then the warnings in red, and a red X on his mouth on "cracked teeth".
function gum(c, img, t) {
  const t0 = V['n-3'], lt = t - t0, pic = img['01-front'], cam = push(true, t0, t, 1.0, 1.08, 540, 1000), s = cam.k;
  const P = (p) => toScreen(p, cam);
  picture(c, pic, cam);
  const strong = 0.55 + 0.45 * smooth(t, W('n-3', 10) - 0.2, W('n-3', 11));
  const chew = Math.sin(lt * Math.PI * 2.4), k = strong * (0.5 + 0.5 * Math.abs(chew));
  const warn = t >= W('n-3', 16), ring = warn ? RED_RGB : YELLOW_RGB;
  MASSETER.forEach(([pts, widths], i) => lens(c, P(i === 0 ? [215, 792] : [653, 792]), 100 * s,
    clamp((lt - 0.15 - 0.1 * i) / 0.4), t + i, {
      show: (cc) => xrayPicture(cc, pic, cam),
      inside: (cc) => muscle(cc, pts.map(P), widths.map((w) => w * s), k),
      ring, label: i === 0 ? 'MASSETER' : null, progress: warn ? 0 : (0.5 + 0.5 * chew) * strong,
    }));
  if (warn) redX(c, P([432, 860]), 70 * s, t, W('n-3', 16));
  vignette(c);
  question(c, t, 'HARD GUM', 'FOR A JAWLINE?', t0 + 0.02, WHITE);
  readout(c, [70, 500], warn ? 'WARNING ▸ TEETH + JAW JOINT' : 'CHEW LOAD ▸ HIGH', t, warn ? W('n-3', 16) : t0 + 0.4,
    { size: 36, color: warn ? RED_LINE : YELLOW });
  stamp(c, t, 'HALF', HALF, [540, 1290], YELLOW_RGB, { rot: 7 });
}

// 4. Bonesmashing: the colour drains out and goes red. A lens on each cheekbone shows the bone, then a red X over it.
// Only the X: the act is never shown. DON'T in red with a red flash (and a scratch, the beat cut until "Doctors").
function bonesmash(c, img, t) {
  const t0 = V['n-4'], lt = t - t0, pic = img['01-front'], cam = push(true, t0, t, 1.12, 1.2, 540, 860), s = cam.k;
  const P = (p) => toScreen(p, cam);
  picture(c, pic, cam, `${GRADE} grayscale(1)`);
  c.fillStyle = 'rgba(70, 6, 10, 0.28)'; // reel.py's COLD: the grey picture blended 28% toward dark red
  c.fillRect(0, 0, 1080, 1920);
  CHEEKBONE.forEach((bone, i) => {
    const at = P(i === 0 ? [232, 690] : [632, 690]);
    lens(c, at, 72 * s, clamp((lt - 0.1 - 0.1 * i) / 0.35), t + i, {
      show: (cc) => xrayPicture(cc, pic, cam),
      inside: (cc) => {
        cc.strokeStyle = 'rgb(240, 246, 255)';
        cc.lineWidth = 14;
        cc.lineJoin = 'round';
        line(cc, catmull(bone.map(P), 6));
        cc.stroke();
      },
      ring: RED_RGB, beam: false, label: i === 0 ? 'CHEEKBONE' : null,
    });
    redX(c, at, 62 * s, t, t0 + 0.4 + 0.15 * i);
  });
  vignette(c);
  slamWords(c, 'BONESMASHING?', t, t0 + 0.02, { y: 330, size: 136, box: STAMP_RED, color: WHITE });
  readout(c, [70, 480], 'WARNING ▸ CAN BREAK BONES', t, W('n-4', 2), { size: 38, color: RED_LINE });
  stamp(c, t, "DON'T", DONT, [540, 1180], STAMP_RGB, { rot: -7 });
  tint(c, t, DONT, 0.14, [255, 60, 50], 150 / 255);
}

// Seven neck bones stacked up from C7 (021's drawing); ang (degrees) tips the stack forward. P maps profile px to
// the screen, s is screen px per profile px.
function spine(c, P, [x, y], ang, seg, s, rgb) {
  let heading = -90;
  const mids = [];
  for (let i = 0; i < 7; i++) {
    heading += ang / 7;
    const h = (heading * Math.PI) / 180, nx = x + Math.cos(h) * seg, ny = y + Math.sin(h) * seg;
    mids.push([(x + nx) / 2, (y + ny) / 2, heading]);
    [x, y] = [nx, ny];
  }
  for (const [cx, cy, hd] of mids) {
    const h = ((hd + 90) * Math.PI) / 180, u = [Math.cos(h), Math.sin(h)], v = [Math.cos((hd * Math.PI) / 180), Math.sin((hd * Math.PI) / 180)];
    const bw = 19, bh = 11;
    const body = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => P([cx + u[0] * a * bw + v[0] * b * bh, cy + u[1] * a * bw + v[1] * b * bh]));
    c.fillStyle = rgba(rgb, 210 / 255);
    c.strokeStyle = WHITE;
    c.lineWidth = 2 * s;
    line(c, body);
    c.closePath();
    c.fill();
    c.stroke();
    c.strokeStyle = rgba(rgb, 230 / 255);
    c.lineWidth = 6 * s;
    line(c, [P([cx - u[0] * bw, cy - u[1] * bw]), P([cx - u[0] * (bw + 20) + v[0] * 6, cy - u[1] * (bw + 20) + v[1] * 6])]);
    c.stroke();
  }
}

// 5. Chin tuck: his profile; a lens on his neck, the neck bones tipped forward (red) glide back into a straight stack
// (cyan) on "Real." with REAL in cyan; then the ear-over-shoulder line and the jaw's angle.
function tuck(c, img, t) {
  const t0 = V['n-5'], lt = t - t0, pic = img['02-straight'], cam = push(false, t0, t, 1.0, 1.07, 600, 1000), s = cam.k;
  const P = (p) => toScreen(p, cam);
  picture(c, pic, cam);
  const back = eo((t - REAL + 0.15) / 0.7), col = RED_RGB.map((a, i) => Math.round(a + (CYAN_RGB[i] - a) * back));
  const ca = clamp((t - W('n-5', 6)) / 0.4); // the ears-over-shoulders line, on 'Ears'
  lens(c, P([292, 668]), 150 * s, clamp((lt - 0.1) / 0.45), t, {
    show: (cc) => xrayPicture(cc, pic, cam),
    inside: (cc) => spine(cc, P, C7, 34 * (1 - back), 31, s, col),
    label: ca > 0.5 ? null : back < 0.5 ? 'NECK' : 'STACKED', ring: col, // the line's ear ring takes the label's place
  });
  c.save();
  c.lineJoin = 'round';
  c.shadowColor = CYAN;
  c.shadowBlur = 16;
  if (ca > 0) { // ears over shoulders
    c.strokeStyle = rgba(CYAN_RGB, ca);
    c.lineWidth = 9;
    line(c, [P(EAR), P(SHOULDER)]);
    c.stroke();
    c.lineWidth = 8;
    for (const p of [EAR, SHOULDER]) { c.beginPath(); c.arc(...P(p), 20, 0, Math.PI * 2); c.stroke(); }
  }
  const ja = clamp((t - W('n-5', 11)) / 0.4);
  if (ja > 0) { // the jaw's angle
    const angle = P([465, 670]);
    c.strokeStyle = rgba(CYAN_RGB, ja);
    c.lineWidth = 9;
    line(c, [P([565, 628]), angle, P([427, 740])]);
    c.stroke();
    c.strokeStyle = rgba(YELLOW_RGB, ja);
    c.shadowColor = YELLOW;
    c.lineWidth = 8;
    c.beginPath();
    c.arc(...angle, 70, (-10 * Math.PI) / 180, (122 * Math.PI) / 180);
    c.stroke();
  }
  c.restore();
  vignette(c);
  question(c, t, 'CHIN TUCK', 'FOR YOUR PROFILE?', t0 + 0.02, WHITE);
  readout(c, [70, 540], back > 0.5 ? 'NECK ▸ STACKED' : 'NECK ▸ TIPPED FORWARD', t, t0 + 0.4,
    { size: 36, color: back > 0.5 ? CYAN : RED_LINE });
  stamp(c, t, 'REAL', REAL, [700, 1240], CYAN_RGB, { rot: -8 });
}

// 6. The scoreboard over his blurred face: the four trends and their stamps, REAL REPS ONLY, then the App Store card.
const BOARD = [['MEWING RESHAPES JAW', 'CAP', STAMP_RGB], ['HARD GUM', 'HALF', YELLOW_RGB],
  ['BONESMASHING', "DON'T", STAMP_RGB], ['CHIN TUCK', 'REAL', CYAN_RGB]];
function outro(c, img, t) {
  const t0 = V['n-6'];
  c.fillStyle = INK;
  c.fillRect(0, 0, 1080, 1920);
  picture(c, img['01-front'], view(864, 1536, 432, 768, 1.04), `${GRADE} blur(18px) brightness(0.4)`);
  vignette(c);
  BOARD.forEach(([what, verdict, rgb], i) => {
    const at = t0 + 0.08 * i, k = eo((t - at) / 0.25);
    if (k <= 0) return;
    const y = 300 + 175 * i, x = -80 * (1 - k);
    c.fillStyle = `rgba(14, 18, 26, ${(210 / 255) * k})`;
    c.beginPath();
    c.roundRect(70 + x, y - 70, 940, 140, 28);
    c.fill();
    c.save();
    c.globalAlpha = k;
    c.font = '58px Anton';
    c.fillStyle = WHITE;
    c.textBaseline = 'middle';
    c.fillText(what, 110 + x, y);
    c.restore();
    stamp(c, t, verdict, at + 0.12, [870, y], rgb, { rot: -6, size: 72 });
  });
  slamWords(c, 'REAL REPS ONLY', t, t0 + 0.05, { y: 1060, size: 118 });
  const p = clamp((t - W('n-6', 3)) / 0.4); // the App Store card, on "FaceRep"
  storeCard(c, img.icon, { y: 1330, pop: p, name: APP_NAME });
  if (p > 0) slamWords(c, 'ON THE APP STORE', t, W('n-6', 5), { y: 1560, size: 96, box: INK, color: WHITE });
}

const SHOTS = [[0, hook], [V['n-2'], mewing], [V['n-3'], gum], [V['n-4'], bonesmash], [V['n-5'], tuck], [V['n-6'], outro]];

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: BPM,
  screens: [],
  art: ['01-front', '02-straight'],
  stills: [0, 1.3, 1.75, 2.6, 3.6, 6.0, 7.8, 8.4, 11.6, 12.9, 13.6, 15.0, 16.4, 17.2, 18.6, 19.5, 20.2, 21.6, 23.6, 25.2,
    Math.round((REEL_SECONDS - 0.04) * 100) / 100],
  // For page/sound.js (reel.py's sound): a hit on each verdict, a whoosh into each section, the beat cut from DON'T
  // until "Doctors" with a record scratch, a ding on REAL and on the App Store card.
  cues: {
    hits: [CAP, HALF, DONT, REAL],
    cuts: SHOTS.slice(1).map(([at]) => at),
    dings: [REAL + 0.05, W('n-6', 3)],
    quiet: [[DONT - 0.05, W('n-4', 2)]],
    scratches: [DONT - 0.05],
    end: END('n-6') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw(c, t, img) {
    const i = SHOTS.findLastIndex(([at]) => t >= at), [at, shot] = SHOTS[i];
    c.save();
    c.fillStyle = INK;
    c.fillRect(0, 0, 1080, 1920);
    c.imageSmoothingQuality = 'high';
    shot(c, img, t);
    if (shot !== outro) caption(c, CAPS, t, { y: 1560, size: 92 });
    if (i > 0) flash(c, t - at); // a white flash on each cut, none on the cover
    c.restore();
  },
};
