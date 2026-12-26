// Hair. Big soft shapes that flow, each made of many strands with thin ends, and a few loose ones on top.
// A strand is a list of places; it never sinks into the skull. The part, the hairline and the way it is combed make the style.
import { clamp, dice, mix } from '../engine/ease.js';

const C = [0, 3.2, 1.6], R = [8.9, 9.5, 10.5];
const spread = (n, a, b) => Array.from({ length: n }, (_, i) => mix(a, b, n > 1 ? i / (n - 1) : 0.5));
/** Not nearer than d to the skull. */
export const outside = (p, d, w = 1) => { const v = [(p[0] - C[0]) / (R[0] * w), (p[1] - C[1]) / R[1], (p[2] - C[2]) / R[2]], l = Math.hypot(...v), k = 1 + d / 9.6; return l >= k ? p : [C[0] + (v[0] / l) * k * R[0] * w, C[1] + (v[1] / l) * k * R[1], C[2] + (v[2] / l) * k * R[2]]; };
const up = (p, w) => [(p[0] - C[0]) / w, p[1] - C[1], p[2] - C[2]];
/** The skull's front at height y, or its top over x and z. */
const brow = (x, y, w) => [x, y, C[2] - R[2] * Math.sqrt(Math.max(0.01, 1 - ((y - C[1]) / R[1]) ** 2 - (x / (R[0] * w)) ** 2))];
const crown = (x, z, w) => [x, C[1] + R[1] * Math.sqrt(Math.max(0.01, 1 - ((z - C[2]) / R[2]) ** 2 - (x / (R[0] * w)) ** 2)), z];
const plus = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const half = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];

let count = 99; // from 100 on: the marcher joins the pieces of one lock without a bulge
/** One lock through its places. r: how thick in its middle; hug: how near it may come to the skull; tip, root: how thin it ends and starts. */
function strand(S, m, pts, r, { w = 1, hug = 0.35, flat = 1.7, tip = 0.04, root = 0.55, k } = {}) {
  count = 100 + ((count - 99) % 900);
  const p = pts.map((q, i) => outside(q, i === 0 ? -0.15 : hug, w)), n = p.length - 2, th = (u) => r * (u < 0.35 ? mix(root, 1, u / 0.35) : mix(1, tip, ((u - 0.35) / 0.65) ** 1.7));
  for (let i = 1; i <= n; i++) {
    const a = i === 1 ? p[0] : half(p[i - 1], p[i]), b = i === n ? p[n + 1] : half(p[i], p[i + 1]), u0 = (i - 1) / n, u1 = i / n;
    if (flat < 1.55) { S.bow(m, a, p[i], b, [th(u0), th((u0 + u1) / 2) * 1.02, th(u1)], { flat, face: up(p[i], w), k, id: count + (i - 1) / 10 }); continue; }
    // a flat one turns with the skull, so it goes in two halves: the same line, but its flat side follows better
    const l = half(a, p[i]), q = half(p[i], b), c = half(l, q), um = (u0 + u1) / 2;
    S.bow(m, a, l, c, [th(u0), th((u0 + um) / 2), th(um)], { flat, face: up(l, w), k, id: count + (i - 1) / 10 });
    S.bow(m, c, q, b, [th(um), th((um + u1) / 2), th(u1)], { flat, face: up(q, w), k, id: count + (i - 1) / 10 + 0.05 });
  }
}
/** Many strands side by side with a little life in them, then finer ones lying on top. */
function comb(S, m, roots, path, { r = 1.0, w = 1, seed = 1, wild = 0.25, fine = 0.6, lift = 0.25, ...opt }) {
  const d = dice(seed), j = (k) => (d() - 0.5) * 2 * k;
  for (const q of roots) { const b = [j(wild), j(wild), j(wild)], s = 1 + j(0.12); strand(S, m, path(q).map((p, i) => plus(p, b.map((v) => v * i * 0.4))), r * s, { w, ...opt }); }
  const extra = Math.round(roots.length * fine);
  for (let i = 0; i < extra; i++) { const a = roots[Math.floor(d() * (roots.length - 1))], t = d(), z = roots[Math.min(roots.length - 1, roots.indexOf(a) + 1)], q = a.map((v, n) => mix(v, z[n], t)), b = [j(wild * 2.2), j(wild) + 0.2, j(wild * 2.2)]; strand(S, m, path(q).map((p, n) => plus(p, [b[0] * n * 0.4, b[1] * n * 0.4 + (n ? lift + 0.25 * r : 0), b[2] * n * 0.4 - (n ? 0.1 : 0)])), r * (0.26 + 0.16 * d()), { w, ...opt, flat: 1.2 }); }
}
const cover = (S, M, w, { y = 4.6, z = 2.4, r = [9.0, 8.7, 10.0], low = true } = {}) => { S.egg(M.cap, [0, y, z], [r[0] * w, r[1], r[2]]); if (low) { S.egg(M.cap, [0, -1.0, 6.6], [6.9 * w, 6.0, 5.6], { k: 2 }); for (const s of [-1, 1]) S.egg(M.cap, [s * 7.6 * w, 1.4, 3.4], [1.5, 5.0, 4.6], { k: 1 }); } };

const STYLES = {
  /** Not washed, not cut: it lies flat on his forehead and over his ears. */
  flat(S, M, who, p) {
    const w = who.f?.w ?? 1, H = p.hood ?? 0, d = dice(11), j = (k) => (d() - 0.5) * 2 * k;
    S.melt(0.28, () => {
      cover(S, M, w, { y: 4.4, z: 2.2, r: [9.35, 9.1, 10.4] });
      if (H < 0.5) {
        for (const s of [-1, 1]) for (const z of spread(8, -3.2, 9.0)) { const a = crown(s * 3.0, z * 0.75 + 1, w); strand(S, M.hair, [a, [s * 7.6 * w, 9.2, z * 0.92 + 0.6], [s * 9.7 * w, 4.5, z], [s * 9.7 * w, 0.6, z + 0.2 + j(0.4)], [s * (9.2 + j(0.4)) * w, -2.6 + j(0.9) - 0.12 * z, z + 0.5 + j(0.5)]], 1.7 + j(0.2), { w, flat: 2.4, hug: 0.35, tip: 0.22 }); }
        for (const x of spread(9, -6, 6)) { const a = crown(x * 0.5, 5, w); strand(S, M.hair, [a, [x * 1.1, 8.6, 10.4], [x * 1.25, 2.5, 12.6], [x * 1.2, -3.2 + j(0.8), 11.6], [x * 1.15, -6.0 + j(1.0), 9.6]], 1.9, { w, flat: 2.2, hug: 0.3 }); }
      }
      // a heavy fringe in greasy strings
      for (const x of spread(12, -6.3, 6.3)) { const a = crown(x * 0.40 + 1.0, 4.5, w), e = 4.3 + 0.05 * x * x * 0.3 + j(0.5); strand(S, M.hair, [a, plus(crown(x * 0.62 + 0.8, -1.0, w), [0, 0.5, 0]), plus(brow(x * 0.8 + 0.6, 10.4, w), [0, 0.6, -0.5]), plus(brow(x * 0.98, 7.6, w), [0, 0, -0.55]), plus(brow(clamp(x * 1.04 - 0.4, -7.6, 7.6), e, w), [j(0.35), 0, -0.45])], 1.5 + j(0.15), { w, flat: 2.3, hug: 0.3, tip: 0.30 }); }
      for (const x of [-4.6, -2.2, 0.4, 2.7, 5.0]) { const a = crown(x * 0.5 + 1, -0.8, w); strand(S, M.hair, [a, plus(brow(x * 0.86 + 0.5, 10.2, w), [0, 0.9, -0.9]), plus(brow(x, 7.0, w), [0, 0, -1.0]), plus(brow(x - 0.7, 3.4 + j(0.6), w), [0, 0, -0.75])], 0.7, { w, flat: 1.6, hug: 0.5, tip: 0.2 }); }
    });
  },
  /** A side part and one soft wave over it; short, faded sides. */
  wave(S, M, who) {
    const w = who.f?.w ?? 1, P = 3.3, up0 = who.volume ?? 1;
    S.melt(0.26, () => {
      cover(S, M, w, { y: 5.7, z: 1.9, r: [8.75, 7.8, 9.9], low: false });
      // from the part line over the top, to our left and back
      comb(S, M.hair, spread(13, -7.0, 7.5).map((z) => crown(P - 0.05 * (z + 7), z, w)), (a) => { const back = (a[2] + 7) / 14; return [a, plus(a, [-0.9, 1.7 * up0, -0.7]), [a[0] - 5.2, a[1] + (2.3 - 0.9 * back) * up0, a[2] - 0.2 + 1.2 * back], [a[0] - 9.6, a[1] - 0.8 - 1.4 * back, a[2] + 1.0 + 1.2 * back], [-8.9 * w, 5.8 - 0.9 * back, a[2] + 2.6 + 0.8 * back]]; }, { r: 1.55, w, seed: 4, wild: 0.24, fine: 1.1, hug: 0.7, tip: 0.16, flat: 2.0 });
      // the front: it leaves the forehead upward, rolls over and runs back
      comb(S, M.hair, spread(15, P, -7.5).map((x) => brow(x, 8.5 - 0.034 * (x - 0.6) ** 2, w)), (a) => { const f = (P - a[0]) / 10.8, L = (3.5 - 1.7 * f) * up0; return [a, plus(a, [0.3, 0.52 * L, -1.25 * up0]), plus(a, [-1.3, 1.10 * L, -0.9 * up0]), plus(a, [-3.4, 1.12 * L, 2.0]), plus(a, [-5.0 + 2.6 * f, 0.62 * L - 0.6 * f, 5.4])]; }, { r: 1.18, w, seed: 9, wild: 0.2, fine: 1.5, hug: 0.6, tip: 0.10, flat: 1.7, root: 0.3 });
      // the other side of the part, short
      comb(S, M.hair, spread(11, -6.6, 8).map((z) => crown(P + 0.1, z, w)), (a) => [a, plus(a, [1.3, 0.6, 0.0]), [a[0] + 3.6, a[1] - 1.2, a[2] + 0.8], [8.75 * w, 5.8, a[2] + 1.8]], { r: 1.35, w, seed: 6, wild: 0.18, fine: 0.8, hug: 0.4, tip: 0.2, flat: 2.0 });
      // the back
      comb(S, M.hair, spread(11, -6.5, 6.5).map((x) => crown(x * 0.6, 6.5, w)), (a) => [a, plus(a, [a[0] * 0.25, 0.4, 2.4]), [a[0] * 1.6, 7.4, 11.6], [a[0] * 1.75, 3.4, 12.4]], { r: 1.7, w, seed: 7, wild: 0.2, fine: 0.5, hug: 0.3, tip: 0.2, flat: 2.0 });
    });
  },
  /** Short, cut in layers, pushed forward with the fingers. */
  crop(S, M, who) {
    const w = who.f?.w ?? 1, d = dice(12), j = (k) => (d() - 0.5) * 2 * k;
    S.melt(0.22, () => {
      cover(S, M, w, { y: 5.6, z: 1.9, r: [8.8, 7.9, 10.0], low: false });
      for (const [row, z] of spread(8, 8.5, -5.4).entries()) for (const x of spread(9, -6.6, 6.6)) { const f = 1 - 0.022 * x * x; if (((z - C[2]) / R[2]) ** 2 + (x / R[0]) ** 2 > 0.9) continue; const a = crown(x + j(0.5), z + j(0.5), w), t = j(1.1) + 0.5; strand(S, M.hair, [a, plus(a, [t * 0.25, (1.05 + 0.10 * row) * f, -1.1]), plus(a, [t * 0.8, (0.95 + 0.12 * row) * f, -2.9]), plus(a, [t * 1.3 + j(0.3), (0.1 + 0.05 * row) * f, -4.3 + j(0.5)])], 0.95 + j(0.15), { w, flat: 1.6, hug: 0.45, tip: 0.05 }); }
      for (const x of spread(13, -6.2, 6.2)) { const a = crown(x * 0.95, -5.2 + 0.05 * x * x, w), t = j(0.8) + 0.6; strand(S, M.hair, [a, plus(a, [t * 0.2, 1.1, -1.5]), plus(brow(clamp(x + t * 0.5, -7, 7), 9.7 - 0.03 * x * x, w), [0, 0.3, -1.3]), plus(brow(clamp(x + t, -7, 7), 7.7 - 0.028 * x * x + j(0.55), w), [0, 0, -0.75])], 0.92 + j(0.12), { w, flat: 1.6, hug: 0.4, tip: 0.05 }); }
    });
  },
  /** A soft middle part: two curtains that lift at the root, run along the forehead and end at the temples. Every strand runs beside its neighbor. */
  curtain(S, M, who) {
    const w = who.f?.w ?? 1, V = who.volume ?? 1, o = who.partX ?? 0.6, d = dice(21), j = (k) => (d() - 0.5) * 2 * k;
    S.melt(0.5, () => {
      cover(S, M, w, { y: 6.1, z: 2.2, r: [8.75, 7.4, 9.9], low: false });
      for (const s of [-1, 1]) {
        // u: 0 the edge over the forehead, 1 the crown at the back; v: 0 lies on the skull, 1 the outside
        const path = (u, v, a = 0, b = 0) => {
          const e = (1 - u) ** 4, g = Math.max(0, 1 - u * 2.2) ** 1.2, h = Math.sin(Math.min(1, u * 1.3) * 1.5); // e: only the front edge, which follows the hairline
          return [
            [o + s * 0.1, 10.6 + 2.0 * h - 1.7 * e, -7.2 + 14.5 * u],
            [o + s * (1.7 + a * 0.3), 11.6 + 2.0 * h + 2.1 * V * v - 1.3 * e * (1 - 0.6 * v), -8.7 + 15 * u - 0.9 * V * (1 - u) * v],
            [s * (5.4 + 0.6 * v) * w + a * 0.4, 10.7 + 1.5 * u + 2.0 * V * v - 1.5 * e * (1 - 0.6 * v) + b * 0.3, -8.5 + 15.5 * u - 0.6 * v],
            [s * (8.1 + 1.1 * v) * w, 7.9 + 0.8 * u + 1.2 * v - 0.9 * e + b * 0.4, -6.0 + 14.5 * u + a * 0.4],
            [s * (8.9 + 0.9 * v) * w + a * 0.3, 5.3 + 0.6 * u + 0.7 * v + b - 1.2 * g, -3.6 + 13.0 * u + a * 0.7 - 1.0 * g],
            [s * (9.0 + 0.5 * v) * w + a * 0.5, 3.7 + 0.5 * v + b * 1.5 - 2.6 * g, -1.8 + 12.0 * u + a * 1.2 - 1.9 * g],
          ];
        };
        for (const v of [0.0, 0.35, 0.7]) for (const u of spread(12, 0, 0.94)) strand(S, M.hair, path(u + j(0.012), v + j(0.05), j(0.3), j(0.5)), 1.25, { w, flat: 1.35, hug: 0.3, tip: 0.10, root: 0.6 });
        for (const u of spread(17, 0, 0.96)) strand(S, M.hair, path(u + j(0.03), 1.0 + j(0.07), j(0.4), j(0.8)), 0.72 + j(0.2), { w, flat: 1.4, hug: 0.4, tip: 0.04, root: 0.4 });
        for (let i = 0; i < 34; i++) strand(S, M.hair, path(d() ** 1.4 * 0.9, 1.08 + d() * 0.12, j(0.8), j(1.3)), 0.17 + 0.13 * d(), { w, flat: 1.1, hug: 0.4, tip: 0.03, root: 0.5 }); // the loose ones
        // two or three locks fall out of it, over the forehead and past the temple
        for (const [x, y, z, r, q] of s > 0 ? [[6.3, 3.6, 0.5, 0.62, 0], [6.9, 2.6, 0.4, 0.5, 1]] : [[-6.4, 3.4, 0.5, 0.6, 1]]) strand(S, M.hair, [[o + s * 0.4, 11.2, -7.6], [o + s * (1.6 + 0.3 * q), 13.2 - 0.2 * q, -10.2], plus(brow(x * 0.82 * w, 9.6, w), [0, 0.6, -1.9]), plus(brow(x * 1.04 * w, y + 1.8, w), [s * 0.4, 0, -1.3]), plus(brow(x * w, y, w), [0, 0, -z])], r, { w, flat: 1.5, hug: 0.5, tip: 0.03, root: 0.5 });
      }
      for (const x of spread(9, -6.6, 6.6)) strand(S, M.hair, [crown(x * 0.4, 5.5, w), [x * 0.9, 11.6, 10.2], [x * 1.3, 7.4, 12.4], [x * 1.25, 3.6, 11.2]], 1.8, { w, flat: 1.8, hug: 0.4, tip: 0.12 });
    });
  },
  /** Combed straight back from the forehead, in a few big shapes. */
  swept(S, M, who) {
    const w = who.f?.w ?? 1, V = who.volume ?? 1;
    S.melt(0.4, () => {
      cover(S, M, w, { y: 5.7, z: 1.9, r: [8.75, 7.8, 9.9], low: false });
      comb(S, M.hair, spread(9, -6.6, 6.6).map((x) => brow(x, 8.5 - 0.034 * x * x, w)), (a) => { const u = Math.abs(a[0]) / 7, L = (4.0 - 1.5 * u) * V; return [a, plus(a, [0.2, 0.55 * L, -1.4]), plus(a, [0.9 + a[0] * 0.06, 1.12 * L, -0.4]), plus(a, [1.4 + a[0] * 0.10, 1.2 * L, 3.8]), plus(a, [1.2 + a[0] * 0.10, 0.95 * L, 8.6]), plus(a, [0.6, 0.3 * L, 12.5])]; }, { r: 1.75, w, seed: 2, wild: 0.2, fine: 1.2, hug: 0.8, tip: 0.12, flat: 1.5, root: 0.3 });
      comb(S, M.hair, spread(11, -6.5, 6.5).map((x) => crown(x * 0.6, 6.5, w)), (a) => [a, plus(a, [a[0] * 0.25, 0.4, 2.4]), [a[0] * 1.6, 7.4, 11.6], [a[0] * 1.75, 3.4, 12.4]], { r: 1.7, w, seed: 7, wild: 0.2, fine: 0.5, hug: 0.3, tip: 0.2, flat: 2.0 });
    });
  },
  buzz() {},
};
export function hairOf(S, M, who, p) { STYLES[p.hair ?? who.style]?.(S, M, who, p); }
