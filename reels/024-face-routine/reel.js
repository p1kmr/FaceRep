// "My face routine, sped up" (script.md), about 23 s: five FaceRep moves in fast cuts, one every 3.3 s, each with a
// rep counter (or a hold timer) that runs fast, then the App Store card. The explainer guy from 014-019 in every shot:
//   01-front (017's picture), 02-straight (014's profile): the mewing X-ray (page/xray.js), the chin tucks
//   (page/profile/posture.js moves his head) and the eye squeeze (page/hunter/warp.js closes his lids) are code on
//   his existing pictures; nothing is painted on his face.
//   03-chin-lift, 04-jawline-sweep: new poses, Figma's image tool (Gemini 3.1 Flash Image) from his look in words
//   (13 Dec; the tool takes no reference picture).
// Code draws the scan in the shared look of reels/lib/scanfx.py (ported below), the guide lines, the counters and the
// card on top. The phonk beat (page/sound.js).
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

// ---- The scan look: reels/lib/scanfx.py (the shared look, made for the Python-drawn reels after the owner asked
// for a more eye-catching scan, 13 Dec), ported here because this reel draws in the page. The same parts and numbers:
// the picture as a neon X-ray, a scanner bar that wipes the X-ray on, face points that pop in as the bar passes them
// and join into a mesh, a round X-ray lens with a grid, a radar beam, a turning tick ring and a yellow progress arc,
// a fibered muscle that contracts, and HUD lines that type themselves.
const NAVY = [6, 18, 38], CYAN_RGB = [62, 216, 228], WHITE_RGB = [240, 252, 255];
const rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;
// A box blur of r px on a w x h float array, run twice (close to scanfx's Gaussian blur).
function blurred(a, w, h, r) {
  let src = a, dst = new Float32Array(a.length);
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < h; y++) { // across
      let sum = 0;
      for (let x = -r; x <= r; x++) sum += src[y * w + clamp(x, 0, w - 1)];
      for (let x = 0; x < w; x++) {
        dst[y * w + x] = sum / (2 * r + 1);
        sum += src[y * w + Math.min(w - 1, x + r + 1)] - src[y * w + Math.max(0, x - r)];
      }
    }
    [src, dst] = [dst, src];
    for (let x = 0; x < w; x++) { // down
      let sum = 0;
      for (let y = -r; y <= r; y++) sum += src[clamp(y, 0, h - 1) * w + x];
      for (let y = 0; y < h; y++) {
        dst[y * w + x] = sum / (2 * r + 1);
        sum += src[Math.min(h - 1, y + r + 1) * w + x] - src[Math.max(0, y - r) * w + x];
      }
    }
    [src, dst] = [dst, src];
  }
  return src;
}
// scanfx.xray_of: the picture as a scanner sees it, navy soft tissue, every edge lit cyan to white, a bloom round
// the edges and fine scan lines. Made once per picture, the picture's own size, so it zooms with the same camera.
const XRAYS = new Map();
function xrayOf(pic) {
  if (XRAYS.has(pic)) return XRAYS.get(pic);
  const w = pic.naturalWidth, h = pic.naturalHeight;
  const cv = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const x = cv.getContext('2d', { willReadFrequently: true });
  x.drawImage(pic, 0, 0);
  const im = x.getImageData(0, 0, w, h), px = im.data, gray = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) gray[i] = (0.299 * px[4 * i] + 0.587 * px[4 * i + 1] + 0.114 * px[4 * i + 2]) / 255;
  const soft = blurred(gray, w, h, 1), sm = blurred(gray, w, h, 1), edges = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let i = y * w + 1; i < y * w + w - 1; i++) { // PIL's FIND_EDGES, clipped at 0
    const e = 8 * sm[i] - sm[i - 1] - sm[i + 1] - sm[i - w] - sm[i + w] - sm[i - w - 1] - sm[i - w + 1] - sm[i + w - 1] - sm[i + w + 1];
    edges[i] = clamp(e * 5.5);
  }
  const bloom = blurred(edges, w, h, 4);
  for (let i = 0; i < w * h; i++) {
    const v = clamp(0.02 + 0.13 * soft[i] + 0.95 * edges[i] + 0.75 * bloom[i]);
    const lo = clamp(v / 0.65) ** 1.4, hi = clamp((v - 0.6) / 0.4), dim = Math.floor(i / w) % 4 === 1 ? 0.78 : 1;
    for (let k = 0; k < 3; k++) {
      const base = NAVY[k] + (CYAN_RGB[k] - NAVY[k]) * lo;
      px[4 * i + k] = (base + (WHITE_RGB[k] - base) * hi) * dim;
    }
    px[4 * i + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  XRAYS.set(pic, cv);
  return cv;
}
const xrayPicture = (c, pic, cam) => camera(c, cam, () => c.drawImage(xrayOf(pic), 0, 0));
// A small seeded random, so the sparks are the same in every render.
// Park-Miller; the seed is folded into 1..2147483646 first (the outro's bar starts above the frame, so y + 7 can be
// negative, and a negative seed gave negative spark sizes).
const seeded = (seed) => {
  seed = (Math.abs(Math.round(seed)) % 2147483646) + 1;
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
};
// scanfx.sweep: the bar at screen height y going down; the X-ray shows above it (show(c) draws it), a cyan trail
// fades behind it, a wide glow, a white core and sparks riding it.
function sweep(c, y, show, alpha = 1) {
  if (y > 0) {
    c.save();
    c.beginPath();
    c.rect(0, 0, 1080, Math.min(1920, y));
    c.clip();
    show(c);
    c.restore();
  }
  if (alpha <= 0 || y > 1980) return;
  c.save();
  for (let i = 0; i < 220; i += 6) {
    c.fillStyle = rgba(CYAN_RGB, (70 / 255) * (1 - i / 220) ** 2 * alpha);
    c.fillRect(0, y - i - 6, 1080, 6);
  }
  for (const [w, a] of [[34, 50], [18, 90], [8, 170]]) {
    c.fillStyle = rgba(CYAN_RGB, (a / 255) * alpha);
    c.fillRect(0, y - w, 1080, 2 * w);
  }
  c.fillStyle = rgba(WHITE_RGB, alpha);
  c.fillRect(0, y - 3, 1080, 6);
  const rnd = seeded(Math.round(y) + 7);
  for (let i = 0; i < 26; i++) {
    const x = rnd() * 1080, off = (rnd() - 0.5) * 28, s = 2 + rnd() * 4;
    c.fillStyle = rgba(WHITE_RGB, (0.47 + rnd() * 0.53) * alpha);
    c.beginPath();
    c.arc(x, y + off, s, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}
// scanfx.landmarks: each point pops in at its own time and joins its 3 nearest shown neighbours.
function landmarks(c, pts, t, times, alpha = 0.9) {
  const shown = pts.map((p, i) => i).filter((i) => t >= times[i]);
  if (!shown.length || alpha <= 0) return;
  c.save();
  c.shadowColor = CYAN;
  c.shadowBlur = 12;
  c.strokeStyle = rgba(CYAN_RGB, (120 / 255) * alpha);
  c.lineWidth = 2;
  c.beginPath();
  for (const i of shown) {
    const near = shown.filter((j) => j !== i).map((j) => [Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]), j])
      .sort((a, b) => a[0] - b[0]).slice(0, 3);
    for (const [, j] of near) { c.moveTo(...pts[i]); c.lineTo(...pts[j]); }
  }
  c.stroke();
  c.lineWidth = 3;
  for (const i of shown) {
    const r = 7 * easeBack(clamp((t - times[i]) / 0.15));
    c.fillStyle = rgba(WHITE_RGB, alpha);
    c.strokeStyle = rgba(CYAN_RGB, alpha);
    c.beginPath();
    c.arc(pts[i][0], pts[i][1], Math.max(0, r), 0, Math.PI * 2);
    c.fill();
    c.stroke();
  }
  c.restore();
}
// scanfx.readout: a HUD line that types itself from `at`, with a blinking block cursor.
function readout(c, [x, y], text, t, at, { size = 34, cps = 28, color = CYAN, align = 'left' } = {}) {
  if (t < at) return;
  const n = Math.floor((t - at) * cps), s = [...text].slice(0, n).join('');
  c.save();
  c.font = `bold ${size}px Menlo, "SF Mono", monospace`;
  c.textBaseline = 'top';
  const w = c.measureText(s).width, x0 = align === 'center' ? x - c.measureText(text).width / 2 : x;
  c.lineWidth = 6;
  c.strokeStyle = 'rgb(2, 6, 14)';
  c.lineJoin = 'round';
  c.strokeText(s, x0, y);
  c.fillStyle = color;
  c.fillText(s, x0, y);
  if (Math.floor(t * 4) % 2 === 0 || n < text.length) {
    c.globalAlpha = 0.86;
    c.fillRect(x0 + w + 4, y + 4, size * 0.55, size - 4);
  }
  c.restore();
}
// scanfx.lens: a round X-ray window at screen (cx, cy), radius r, opening with a spring over p (0 to 1). Inside: the
// X-ray of that spot (show), a faint grid, a radar beam turning with t, and inside(c) for anatomy; round it a thick
// glowing ring, a thin outer ring with ticks that turn, a yellow progress arc and a label.
function lens(c, [cx, cy], r, p, t, { show, inside = null, progress = 0, ring = CYAN_RGB, label = null }) {
  const k = easeBack(clamp(p));
  if (k <= 0.02) return;
  const R = r * k;
  c.save();
  c.globalAlpha = clamp(p * 2);
  c.shadowColor = 'rgba(0, 4, 12, 0.6)'; // a dark halo so the window lifts off the picture
  c.shadowBlur = 28;
  c.fillStyle = 'rgba(0, 4, 12, 0.6)';
  c.beginPath();
  c.arc(cx, cy, R + 8, 0, Math.PI * 2);
  c.fill();
  c.shadowBlur = 0;
  c.save();
  c.beginPath();
  c.arc(cx, cy, R, 0, Math.PI * 2);
  c.clip();
  show(c);
  c.strokeStyle = rgba(CYAN_RGB, 28 / 255);
  c.lineWidth = 1;
  c.beginPath();
  for (let g = -R; g <= R; g += 26) { c.moveTo(cx + g, cy - R); c.lineTo(cx + g, cy + R); c.moveTo(cx - R, cy + g); c.lineTo(cx + R, cy + g); }
  c.stroke();
  const ang = ((t * 200) % 360) * Math.PI / 180;
  for (let i = 0; i < 14; i++) { // the radar wedge, brightest at its leading edge
    c.fillStyle = rgba(CYAN_RGB, (60 / 255) * (1 - i / 14));
    c.beginPath();
    c.moveTo(cx, cy);
    c.arc(cx, cy, R, ang - (i + 1) * 0.0524, ang - i * 0.0524);
    c.closePath();
    c.fill();
  }
  c.strokeStyle = rgba(WHITE_RGB, 150 / 255);
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(cx, cy);
  c.lineTo(cx + Math.cos(ang) * R, cy + Math.sin(ang) * R);
  c.stroke();
  if (inside) {
    c.shadowColor = 'rgba(255, 90, 79, 0.8)';
    c.shadowBlur = 18;
    inside(c);
    c.shadowBlur = 0;
  }
  c.restore();
  c.shadowColor = rgba(ring, 1);
  for (const blur of [20, 10]) { // the glow, twice, then the ring itself
    c.shadowBlur = blur;
    c.strokeStyle = rgba(ring, 1);
    c.lineWidth = 7;
    c.beginPath();
    c.arc(cx, cy, R, 0, Math.PI * 2);
    c.stroke();
  }
  c.shadowBlur = 0;
  const R2 = R + 16;
  c.strokeStyle = rgba(ring, 120 / 255);
  c.lineWidth = 2;
  c.beginPath();
  c.arc(cx, cy, R2, 0, Math.PI * 2);
  c.stroke();
  c.strokeStyle = rgba(ring, 200 / 255);
  c.beginPath();
  for (let i = 0; i < 36; i++) {
    const a = (i * 10 - t * 40) * Math.PI / 180, ln = i % 3 === 0 ? 14 : 7;
    c.moveTo(cx + Math.cos(a) * R2, cy + Math.sin(a) * R2);
    c.lineTo(cx + Math.cos(a) * (R2 + ln), cy + Math.sin(a) * (R2 + ln));
  }
  c.stroke();
  if (progress > 0) {
    c.strokeStyle = YELLOW;
    c.shadowColor = YELLOW;
    c.shadowBlur = 16;
    c.lineWidth = 10;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(cx, cy, R + 34, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(progress));
    c.stroke();
    c.shadowBlur = 0;
  }
  if (label && p > 0.5) hudTag(c, [cx, cy - R - 58], label, rgba(ring, 1));
  c.restore();
}
// scanfx.tag: a small dark pill with monospace text, centred on (x, y).
function hudTag(c, [x, y], text, color = CYAN, size = 30) {
  c.save();
  c.font = `bold ${size}px Menlo, "SF Mono", monospace`;
  const w = c.measureText(text).width;
  c.fillStyle = 'rgba(4, 12, 24, 0.9)';
  c.strokeStyle = color;
  c.lineWidth = 3;
  c.beginPath();
  c.roundRect(x - w / 2 - 16, y - size * 0.75, w + 32, size * 1.5, 12);
  c.fill();
  c.stroke();
  c.fillStyle = color;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(text, x, y + 1);
  c.restore();
}
// scanfx.smooth: a Catmull-Rom curve through pts, n points per span.
function catmull(pts, n = 8) {
  if (pts.length < 3) return pts.slice();
  const P = [pts[0], ...pts, pts.at(-1)], out = [];
  for (let i = 1; i < P.length - 2; i++) {
    const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    for (let j = 0; j < n; j++) {
      const u = j / n;
      out.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u * u
        + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u ** 3)));
    }
  }
  out.push(pts.at(-1));
  return out;
}
// scanfx.muscle: a muscle along the centre line pts (screen px) with a width at each point, its ends tapered into a
// spindle. k (0 to 1) contracts it: 10% shorter toward its middle, 35% thicker, hotter red. Fibers run along it.
function muscle(c, pts, widths, k = 0, { fibers = 9, alpha = 1, taper = 0.45 } = {}) {
  const c0 = catmull(pts), n = c0.length;
  const ws0 = Array.from({ length: n }, (_, i) => {
    const f = (i * (widths.length - 1)) / (n - 1), a = Math.floor(f), b = Math.min(widths.length - 1, a + 1);
    return widths[a] + (widths[b] - widths[a]) * (f - a);
  });
  const mx = c0.reduce((s, p) => s + p[0], 0) / n, my = c0.reduce((s, p) => s + p[1], 0) / n;
  const cl = c0.map(([x, y]) => [mx + (x - mx) * (1 - 0.1 * k), my + (y - my) * (1 - 0.1 * k)]);
  const ws = ws0.map((w, i) => w * (taper + (1 - taper) * Math.sin((Math.PI * i) / (n - 1)) ** 0.7) * (1 + 0.35 * k));
  const norms = cl.map((_, i) => {
    const [ax, ay] = cl[Math.max(0, i - 1)], [bx, by] = cl[Math.min(n - 1, i + 1)], L = Math.hypot(bx - ax, by - ay) || 1;
    return [-(by - ay) / L, (bx - ax) / L];
  });
  const side = (f) => cl.map(([x, y], i) => [x + (norms[i][0] * ws[i] * f) / 2, y + (norms[i][1] * ws[i] * f) / 2]);
  const path = (list) => { c.beginPath(); list.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); };
  const base = [Math.round(175 + 70 * k), Math.round(30 + 40 * k), Math.round(45 + 15 * k)];
  c.save();
  c.lineJoin = 'round';
  path([...side(-1), ...side(1).reverse()]);
  c.closePath();
  c.fillStyle = rgba(base, (215 / 255) * alpha);
  c.fill();
  c.strokeStyle = rgba([255, 225, 215], alpha);
  c.lineWidth = 3;
  c.stroke();
  path([...side(-0.45), ...side(0.45).reverse()]);
  c.fillStyle = rgba([Math.min(255, base[0] + 40), base[1] + 35, base[2] + 30], (120 / 255) * alpha);
  c.fill();
  c.strokeStyle = rgba([255, Math.round(150 + 60 * k), Math.round(140 + 40 * k)], (200 / 255) * alpha);
  c.lineWidth = 2;
  for (let j = 0; j < fibers; j++) { path(side(-0.8 + (1.6 * j) / (fibers - 1))); c.stroke(); }
  c.restore();
}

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
  // When the bar reaches each point (easeOut's inverse); points above y0 are there from the start.
  const times = pts.map(([, py]) => (py < y0 ? at - 1 : at + dur * (1 - (1 - clamp((py - y0) / (y1 - y0))) ** (1 / 3))));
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
