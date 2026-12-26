// Where is the skin? The same distances as render/shapes.h, for one point, so that a mouth, a brow or a freckle can be laid exactly on a face.
import { apply, sub, unit } from './vec.js';
const len = Math.hypot, back = (R, v) => [R[0] * v[0] + R[3] * v[1] + R[6] * v[2], R[1] * v[0] + R[4] * v[1] + R[7] * v[2], R[2] * v[0] + R[5] * v[1] + R[8] * v[2]];
function one(q, w) {
  const [x, y, z] = back(q.R, sub(w, q.o)), s = q.p;
  if (q.type === 1) return len(x, y, z) - s[0];
  if (q.type === 2) { const k0 = len(x / s[0], y / s[1], z / s[2]), k1 = len(x / s[0] ** 2, y / s[1] ** 2, z / s[2] ** 2); return k0 < 0.05 ? -Math.min(...s) : (k0 * (k0 - 1)) / k1; }
  if (q.type === 4) { const r = len(x, z), b = (s[0] - s[1]) / s[2], a = Math.sqrt(1 - b * b), k = y * a - r * b; return k < 0 ? len(r, y) - s[0] : k > a * s[2] ? len(r, y - s[2]) - s[1] : r * a + y * b - s[0]; }
  if (q.type === 9) { // a bent line: look along it, then closer round the best place
    const r = (t) => (1 - t) ** 2 * s[6] + 2 * (1 - t) * t * s[7] + t * t * s[8], d = (t) => len(x - 2 * (1 - t) * t * s[0] - t * t * s[3], y - 2 * (1 - t) * t * s[1] - t * t * s[4], z - 2 * (1 - t) * t * s[2] - t * t * s[5]);
    let b = 0, m = 1e9;
    for (let i = 0; i <= 8; i++) { const v = d(i / 8); if (v < m) { m = v; b = i / 8; } }
    for (let h = 1 / 16; h > 0.004; h /= 2) for (const t of [b - h, b + h]) if (t >= 0 && t <= 1) { const v = d(t); if (v < m) { m = v; b = t; } }
    return m - r(b);
  }
  if (q.type === 7) return Math.max(len(x, y, z) - s[0], s[1] - y);
  return 1e9;
}
const soft = (a, b, k) => { if (k <= 0) return Math.min(a, b); const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export function distance(prims, p) {
  let g = 1e9;
  for (const q of prims) { const d = one(q, p); g = q.op ? -soft(-g, d, q.k) : soft(g, d, q.k); }
  return g;
}
/** The skin at (x, y), seen from the front (from -z): { at, n }. */
export function front(prims, x, y, from = -26) {
  let z = from;
  for (let i = 0; i < 60; i++) { const d = distance(prims, [x, y, z]); if (d < 0.004) break; z += d * 0.9; if (z > 12) break; }
  return { at: [x, y, z], n: normal(prims, [x, y, z]) };
}
/** The skin in direction d from `c`. */
export function toward(prims, d, c = [0, 0, 0], from = 30) {
  const u = unit(d); let t = from;
  for (let i = 0; i < 60; i++) { const e = distance(prims, c.map((v, j) => v + u[j] * t)); if (e < 0.004) break; t -= e * 0.9; if (t < 0) break; }
  const at = c.map((v, j) => v + u[j] * t);
  return { at, n: normal(prims, at) };
}
export function normal(prims, p, e = 0.02) {
  const d = (a, b, c) => distance(prims, [p[0] + a * e, p[1] + b * e, p[2] + c * e]);
  return unit([d(1, 0, 0) - d(-1, 0, 0), d(0, 1, 0) - d(0, -1, 0), d(0, 0, 1) - d(0, 0, -1)]);
}
void apply;
