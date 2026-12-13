// Moving his own pixels: 023's lifted(), made general.

import { clamp } from '/page/explain.js';

// Soft bumps (picture px): [cx, cy, rx, ry, ux, uy]; what sits at a bump's centre moves by (-ux, -uy) at full amount.
// bumped(pic, bumps, k) is the picture at amount k (0 to 1, in `steps` steps, each made once): every pixel takes its
// colour from where the bumps push it (bilinear). over(ctx, k) may draw on top (a crease, a sheen), blurred 4 px.
// Nothing is painted from nothing: at 0 it is the picture itself.
const canvasOf = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
export function shiftAt(bumps, x, y) {
  let ux = 0, uy = 0;
  for (const [cx, cy, rx, ry, dx, dy] of bumps) {
    const g = Math.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2));
    ux += dx * g;
    uy += dy * g;
  }
  return [ux, uy];
}
// A point of the picture at amount k (where it ends up on the moved picture).
export const movedBy = (bumps, p, k) => { const [ux, uy] = shiftAt(bumps, ...p); return [p[0] - ux * k, p[1] - uy * k]; };
const BUMPED = new Map();
export function bumped(pic, bumps, k, { steps = 12, over = null } = {}) {
  const step = Math.round(clamp(k) * steps);
  if (step === 0) return pic;
  if (!BUMPED.has(bumps)) BUMPED.set(bumps, { field: null, cache: new Map() });
  const entry = BUMPED.get(bumps);
  if (entry.cache.has(step)) return entry.cache.get(step);
  const w = pic.naturalWidth || pic.width, h = pic.naturalHeight || pic.height, kk = step / steps;
  if (!entry.field) {
    entry.field = { ux: new Float32Array(w * h), uy: new Float32Array(w * h) };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) [entry.field.ux[y * w + x], entry.field.uy[y * w + x]] = shiftAt(bumps, x, y);
  }
  const F = entry.field;
  const src = canvasOf(w, h).getContext('2d', { willReadFrequently: true });
  src.drawImage(pic, 0, 0);
  const a = src.getImageData(0, 0, w, h).data, out = src.createImageData(w, h), o = out.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const sx = clamp(x + F.ux[i] * kk, 0, w - 1.001), sy = clamp(y + F.uy[i] * kk, 0, h - 1.001);
      const x0 = Math.floor(sx), y0 = Math.floor(sy), fx = sx - x0, fy = sy - y0;
      const p00 = 4 * (y0 * w + x0), p10 = p00 + 4, p01 = p00 + 4 * w, p11 = p01 + 4;
      for (let ch = 0; ch < 3; ch++) {
        o[4 * i + ch] = a[p00 + ch] * (1 - fx) * (1 - fy) + a[p10 + ch] * fx * (1 - fy) + a[p01 + ch] * (1 - fx) * fy + a[p11 + ch] * fx * fy;
      }
      o[4 * i + 3] = 255;
    }
  }
  const cv = canvasOf(w, h), d = cv.getContext('2d');
  d.putImageData(out, 0, 0);
  if (over) {
    const layer = canvasOf(w, h), v = layer.getContext('2d');
    v.lineJoin = 'round';
    v.lineCap = 'round';
    over(v, kk);
    d.filter = 'blur(4px)';
    d.drawImage(layer, 0, 0);
    d.filter = 'none';
  }
  entry.cache.set(step, cv);
  return cv;
}

// 023's cheek lift on 01-front (864 x 1536), as it was: cheeks up, mouth corners up and out, the lower lip a touch,
// the lower lids squeeze a little: a closed-lip smile with the cheeks raised. Its crease and sheen drawn on top.
export const CHEEK_LIFT = [[300, 710, 100, 85, 0, 30], [566, 710, 100, 85, 0, 30], [333, 842, 46, 36, 18, 26],
  [532, 842, 46, 36, -18, 26], [433, 860, 70, 30, 0, 6], [310, 606, 58, 22, 0, 9], [556, 606, 58, 22, 0, 9]];
export function cheekLiftOver(v, kk) {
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
}
export const lifted = (pic, k) => bumped(pic, CHEEK_LIFT, k, { over: cheekLiftOver });
