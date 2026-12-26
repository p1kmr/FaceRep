// Hair that grows. Every strand has a root on the skull and finds its way step by step: it follows the way the hair is combed there,
// keeps the height that the cut wants, and draws near to its lock toward the tip. A cut says only: how long, which way, how high.
import { clamp, dice, mix, smooth } from '../engine/ease.js';
import { SKULL, skullOf } from './head.js';
import { once } from './skin.js';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const { sin, cos, atan2, asin, hypot, abs, max, min, PI, sqrt } = Math;
const line = (pts) => (x) => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const k = (x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]), s = k * k * (3 - 2 * k); return mix(pts[i - 1][1], pts[i][1], s); } return pts.at(-1)[1]; };
/** Where hair begins: the lowest place for each way round the head (0: front, pi: back). */
const HAIRLINE = line([[0, 0.41], [0.30, 0.44], [0.52, 0.51], [0.74, 0.50], [0.90, 0.36], [1.00, 0.20], [1.08, 0.02], [1.14, -0.20], [1.20, -0.32], [1.33, -0.33], [1.40, -0.10], [1.62, -0.02], [1.84, -0.10], [1.98, -0.42], [2.25, -0.68], [PI, -0.76]]);
/** Soft noise over places, -1 to 1. */
function field(seed, f) {
  const h = (x, y, z) => { let n = (x * 374761393 + y * 668265263 + z * 1274126177 + seed * 69069) | 0; n = Math.imul(n ^ (n >>> 13), 1103515245); n ^= n >>> 16; return (n & 0xffffff) / 0x7fffff - 1; };
  return (p) => { const X = p[0] * f + 100, Y = p[1] * f + 100, Z = p[2] * f + 100, x = X | 0, y = Y | 0, z = Z | 0, s = (t) => t * t * (3 - 2 * t), a = s(X - x), b = s(Y - y), c = s(Z - z); let o = 0; for (let i = 0; i < 8; i++) o += h(x + (i & 1), y + ((i >> 1) & 1), z + (i >> 2)) * (i & 1 ? a : 1 - a) * (i & 2 ? b : 1 - b) * (i & 4 ? c : 1 - c); return o; };
}
const P = 16; // places on a strand

/** cut: { count, side(root): 0 long to 1 clippered, long(root, lock), way(root, p, s, lock): where to, high(root, s, lock), ... } */
function grow(who, cut) {
  const w = who.f?.w ?? 1, skull = skullOf(who), d = dice(cut.seed ?? 5), rnd = () => d() * 2 - 1, C = SKULL;
  const polar = (x, y, z) => { const l = hypot(x, y, z); return [atan2(x, -z), asin(y / l), l]; };
  const n1 = field(3, 0.35), n2 = field(8, 0.16), n3 = field(12, 0.9);
  // roots, spread evenly by the golden angle; thinner and shorter where the hair begins
  const roots = [], N = who.hairs ?? cut.count ?? 52000, G = PI * (3 - sqrt(5));
  for (let i = 0; i < N * 1.75; i++) {
    const y = 1 - (2 * (i + 0.5)) / (N * 1.75), r = sqrt(1 - y * y), t = i * G, v = [cos(t) * r + rnd() * 0.004, y, sin(t) * r + rnd() * 0.004], [a, e] = polar(...v);
    const edge = HAIRLINE(abs(a)) + (cut.edge?.(a) ?? 0) + 0.030 * n3([v[0] * 9, v[1] * 9, v[2] * 9]), into = (e - edge) / mix(0.09, 0.17, smooth(clamp((abs(a) - 0.7) / 0.4)));
    if (into < 0 || d() > 0.05 + 0.95 * into ** 1.1) continue;
    const R = skull(a, e), p = [C[0] + v[0] * R, C[1] + v[1] * R, C[2] + v[2] * R];
    if (abs(a) > 1.28 && abs(a) < 1.92 && e < 0.02 && hypot((abs(a) - 1.60) / 0.27, (e + 0.36) / 0.34) < 1) continue; // the ear
    const q = { p, n: v, a, e, into: clamp(into, 0, 1), x: p[0], y: p[1], z: p[2] }, near0 = (cut.side?.(q) ?? 0) * smooth(clamp((0.42 - e) / 0.62)); // the clippers went closer and closer toward the ear
    q.bare = near0;
    if (d() < near0 * 0.62) continue;
    roots.push(q);
  }
  // locks: some roots lead, the others follow the nearest
  const lead = (every, seed) => { const D = dice(seed), out = []; for (const q of roots) if (out.length < 1400 && D() < 0.05 && !out.some((o) => hypot(o.x - q.x, o.y - q.y, o.z - q.z) < every)) out.push(q); return out; };
  const L1 = lead(cut.lock ?? 1.15, 31), L2 = lead((cut.lock ?? 1.15) * 2.6, 77);
  const D = dice(cut.seed2 ?? 91), life = (q, big) => ({ q, big, r: [D() * 2 - 1, D() * 2 - 1, D() * 2 - 1, D()], tone: D() * 2 - 1 });
  const bigs = L2.map((q) => life(q)), locks = L1.map((q) => life(q, near(bigs, q)));
  function near(list, q) { let b = null, m = 1e9; const g = cut.split?.(q); for (const o of list) { const k = (g !== undefined && g !== cut.split(o.q) ? 9 : 0) + (o.q.x - q.x) ** 2 + (o.q.y - q.y) ** 2 + (o.q.z - q.z) ** 2; if (k < m) { m = k; b = o; } } return b; }
  // the way of one strand
  const walk = (root, lock, own) => {
    const len = max(0.12, cut.long(root, lock) * own.len), ds = len / (P - 1), out = new Float32Array(P * 3), p = [...root.p], up0 = cut.lift?.(root, lock) ?? 0.5;
    let dir = null;
    out.set(p, 0);
    for (let k = 1; k < P; k++) {
      const s = k / (P - 1), v = [p[0] - C[0], p[1] - C[1], p[2] - C[2]], [a, e, l] = polar(...v), R = skull(a, e), h = l - R, n = [v[0] / l, v[1] / l, v[2] / l];
      let g = cut.way(root, p, s, lock, { a, e, h });
      const free = cut.free?.(root, s, lock, p) ?? 0, gn = (g[0] * n[0] + g[1] * n[1] + g[2] * n[2]) * (1 - free);
      g = [g[0] - n[0] * gn, g[1] - n[1] * gn, g[2] - n[2] * gn];
      const gl = hypot(...g) || 1, want = (cut.high(root, s, lock) + own.high) * min(1, 0.35 + len * 0.25), pull = clamp((want - h) * (cut.stiff ?? 0.55), -1.1, 1.6) * (1 - free);
      g = [g[0] / gl + n[0] * pull + own.bend[0] * s, g[1] / gl + n[1] * pull + own.bend[1] * s, g[2] / gl + n[2] * pull + own.bend[2] * s];
      const g2 = hypot(...g); g = g.map((x) => x / g2);
      if (!dir) { dir = [0, 1, 2].map((i) => mix(g[i], n[i], up0)); }
      const turn = clamp((cut.turn ?? 0.34) * (P / 16) * max(1, 6 / len * 0.4), 0, 0.9);
      dir = dir.map((x, i) => mix(x, g[i], turn)); const dl = hypot(...dir); dir = dir.map((x) => x / dl);
      for (let i = 0; i < 3; i++) p[i] += dir[i] * ds;
      const u = [p[0] - C[0], p[1] - C[1], p[2] - C[2]], [a1, e1, l1] = polar(...u), low = skull(a1, e1) + 0.05 + own.low * min(1, s * 3); // never into the skull
      if (l1 < low) for (let i = 0; i < 3; i++) p[i] = C[i] + (u[i] / l1) * low;
      out.set(p, k * 3);
    }
    return out;
  };
  const wave = (path, root, lock, amp) => { if (!amp) return; const ph = (lock.big ?? lock).r[3] * 6.28 + lock.r[3] * 1.3, f = cut.waves ?? 1.6, was = Float32Array.from(path); for (let k = 1; k < P; k++) { const s = k / (P - 1), i = k * 3, t = [was[i] - was[i - 3], was[i + 1] - was[i - 2], was[i + 2] - was[i - 1]], v = [path[i] - C[0], path[i + 1] - C[1], path[i + 2] - C[2]], c = [t[1] * v[2] - t[2] * v[1], t[2] * v[0] - t[0] * v[2], t[0] * v[1] - t[1] * v[0]], l = hypot(...c) || 1, q = amp * s * sin(ph + s * f * 6.28); for (let j = 0; j < 3; j++) path[i + j] += (c[j] / l) * q; } };
  const calm = { len: 1, high: 0, bend: [0, 0, 0], low: 0 };
  for (const o of locks) { o.path = walk(o.q, o, calm); wave(o.path, o.q, o, cut.wave?.(o.q, o) ?? 0); }
  const pos = new Float32Array(roots.length * P * 3), wide = new Float32Array(roots.length), tint = new Float32Array(roots.length);
  const order = roots.map((q) => [d(), q]).sort((a, b) => a[0] - b[0]).map((q) => q[1]); // in no order, so that fewer of them still cover the head
  order.forEach((root, i) => {
    const lock = near(locks, root), loose = d() < (cut.loose ?? 0.02), short = cut.side?.(root) ?? 0;
    const own = { len: (loose ? 1.05 : 1) * (1 + (cut.vary ?? 0.10) * rnd()) * mix(0.45 + 0.55 * root.into, 1, smooth(clamp(root.into * 1.4, 0, 1))), high: (loose ? 0.15 + 0.5 * d() : 0.24 * rnd()) * (1 - 0.8 * short), bend: [0, 0, 0].map(() => 0.10 * rnd() * (loose ? 2.2 : 1) * (1 - 0.6 * short)), low: 0.35 * d() };
    const path = walk(root, lock, own), hold = (loose ? 0.15 : (cut.hold?.(root, lock) ?? 0.72)) * (1 - short);
    if (!loose || cut.wave) wave(path, root, lock, (cut.wave?.(root, lock) ?? 0) * (1 - 0.0 * hold));
    const o = [root.x - lock.q.x, root.y - lock.q.y, root.z - lock.q.z], c = lock.path;
    for (let k = 0; k < P; k++) { const s = k / (P - 1), g = hold * smooth(clamp(s * 1.25, 0, 1)), q = 1 - (cut.pinch ?? 0.72) * s; for (let j = 0; j < 3; j++) pos[(i * P + k) * 3 + j] = mix(path[k * 3 + j], c[k * 3 + j] + o[j] * q, g); }
    wide[i] = (cut.thick ?? 0.062) * (who.hairs ? Math.sqrt((cut.count ?? 52000) / who.hairs) : 1) * (0.8 + 0.4 * d()) * mix(0.62, 1, root.into) * (loose ? 0.75 : 1) * mix(1, 0.85, short) * mix(1, 0.5, root.bare);
    tint[i] = clamp(0.5 + 0.20 * rnd() + 0.20 * lock.tone + 0.14 * lock.big.tone + 0.08 * n1(root.p), 0, 1);
  });
  void n2; void w;
  return { n: roots.length, P, cloudy: true, pos, wide, tint, roots };
}

// ---------------------------------------------------------------- the cuts
/** Clippered sides: 1 at the ear, 0 where the long hair starts. top: how high the long hair begins. */
const taper = (top = 0.62, soft = 0.30) => (q) => { const a = abs(q.a), t = a < 0.8 ? 0 : a < 2.2 ? smooth(clamp((a - 0.8) / 0.25, 0, 1)) : mix(1, 0.75, clamp((a - 2.2) / 0.9, 0, 1)); return t * smooth(clamp((top - q.e) / soft, 0, 1)); };
const clipped = (q, k, lo = 0.22, hi = 1.5) => mix(hi, lo, smooth(clamp((0.45 - q.e) / 0.70, 0, 1))) * k;
const DOWN = [0, -1, 0.42];

export const CUTS = {
  /** 1. Parted on one side, swept over to the other, short tapered sides. */
  sweep: (() => { const side = taper(0.66, 0.26), part = 3.8, wander = (q) => sin(q.z * 0.9 + 1) * 0.5 + sin(q.z * 2.3) * 0.5, right = (l) => l.q.x > part + 0.7 * wander(l.q); return { seed: 4, side, edge: () => -0.07, split: (q) => q.x > part + 0.7 * wander(q), lock: 1.05, stiff: 0.6, turn: 0.30, loose: 0.012, pinch: 0.66,
    long: (q, l) => mix(mix(8.6, 5.4, clamp((q.z + 6) / 14, 0, 1)) * (right(l) ? 0.45 : 1) * (1 + 0.12 * l.r[0]), clipped(q, 1), side(q)),
    lift: (q, l) => mix(right(l) ? 0.55 : mix(0.86, 0.6, clamp((q.z + 7) / 9, 0, 1)), 0.25, side(q)),
    way: (q, p, s, l) => { const k = side(q); if (k > 0.5) return DOWN; if (right(l)) return [0.8, -0.35, 0.55 + 0.2 * l.r[1]]; const f = clamp((-2 - q.z) / 6, 0, 1); return [-1 + 0.18 * l.r[0], -0.10 - 0.4 * s, mix(0.55, mix(0.10, 0.85, s), f) + 0.22 * l.r[1]]; },
    high: (q, s, l) => mix((right(l) ? 1.1 : mix(1.5, 2.9, clamp((-q.z + 1) / 8, 0, 1)) * (1 - 0.35 * clamp((-q.x - 3) / 5, 0, 1))) * (0.35 + 0.65 * sin(PI * min(1, 0.18 + s * 0.62))) * (1 + 0.14 * l.r[2]) , 0.22, side(q)),
    hold: (q) => 0.74 }; })(),
  /** 2. Short, cut in layers, pushed forward with the fingers; a small broken fringe. */
  crop: (() => { const side = taper(0.60, 0.28); return { seed: 9, side, edge: () => -0.07, lock: 0.85, stiff: 0.5, turn: 0.36, loose: 0.015, pinch: 0.60, vary: 0.16,
    long: (q, l) => mix(mix(3.6, 3.0, clamp((q.z + 6) / 12, 0, 1)) * (1 + 0.24 * l.r[0]), clipped(q, 1), side(q)),
    lift: (q, l) => mix(0.62 + 0.18 * l.r[2], 0.25, side(q)),
    way: (q, p, s, l) => { if (side(q) > 0.5) return DOWN; return [0.16 + 0.36 * l.r[0] + 0.34 * l.big.r[0] - 0.05 * q.x, -0.25, -1 + 0.25 * l.r[1]]; },
    high: (q, s, l) => mix((1.15 + 0.45 * l.r[2] + 0.25 * l.big.r[1]) * mix(1, 0.55, clamp((-q.z - 4) / 4, 0, 1) * s) * (1 - 0.45 * s), 0.22, side(q)),
    hold: () => 0.70 }; })(),
  /** 3. Medium length, pushed back off the forehead, high in front. */
  back: (() => { const side = taper(0.34, 0.34); return { seed: 6, side, edge: () => -0.07, lock: 1.15, stiff: 0.62, turn: 0.28, loose: 0.012,
    long: (q, l) => mix(mix(9.5, 6.0, clamp((q.z + 7) / 14, 0, 1)) * (1 + 0.12 * l.r[0]), clipped(q, 1.2), side(q)),
    lift: (q) => mix(mix(0.92, 0.45, clamp((q.z + 7) / 7, 0, 1)), 0.25, side(q)),
    way: (q, p, s, l) => { if (side(q) > 0.6) return DOWN; return [0.10 * q.x * (1 - s) * 0.5 + 0.16 * l.r[0] + 0.12, -0.12 * abs(q.x) * 0.25, 1 + 0.12 * l.r[1]]; },
    high: (q, s, l) => mix(mix(1.3, 2.7, clamp((-q.z) / 7, 0, 1)) * (1 - 0.45 * clamp((abs(q.x) - 3) / 5, 0, 1)) * (0.40 + 0.60 * sin(PI * min(1, 0.22 + s * 0.6))) * (1 + 0.12 * l.r[2]), 0.25, side(q)),
    hold: () => 0.74 }; })(),
  /** 4. Loose waves: they rise at the front and roll over to one side as they like, with no parting. */
  waves: (() => { const side = taper(0.60, 0.30); return { seed: 13, side, edge: () => -0.07, lock: 1.0, stiff: 0.55, turn: 0.28, loose: 0.018, waves: 0.9, pinch: 0.62, vary: 0.24,
    long: (q, l) => mix(mix(7.4, 5.4, clamp((q.z + 6) / 12, 0, 1)) * (1 + 0.22 * l.r[0]) * (1 - 0.42 * smooth(clamp((l.q.x - 1.5) / 5, 0, 1))) * (1 - 0.30 * smooth(clamp((-l.q.x - 3.5) / 4, 0, 1))), clipped(q, 1.25), side(q)),
    lift: (q, l) => mix(mix(0.90, 0.6, clamp((q.z + 6) / 8, 0, 1)), 0.28, side(q)),
    way: (q, p, s, l) => {
      if (side(q) > 0.55) return DOWN;
      const k = smooth(clamp((l.q.x - 3.4) / 2.4, 0, 1)), f = clamp((0 - l.q.z) / 7, 0, 1); // most of it goes to our left, only the edge over his other temple falls outward
      return [mix(-0.95 + 0.16 * l.r[0] + 0.2 * l.big.r[0], 0.75, k), -0.10 - 0.55 * s, mix(0.65, mix(0.25, 0.05, s) - 0.28 * l.big.r[1], f) + 0.18 * l.r[1] + 0.25 * l.big.r[2]];
    },
    high: (q, s, l) => mix(mix(1.6, 2.7, clamp((1 - q.z) / 8, 0, 1)) * (0.42 + 0.58 * sin(PI * min(1, 0.2 + s * 0.76))) * (1 + 0.20 * l.r[2] + 0.18 * l.big.r[2]), 0.24, side(q)),
    wave: (q, l) => (1 - side(q)) * (0.80 + 0.30 * l.big.r[1]),
    hold: () => 0.64 }; })(),
  /** Swept to one side with a part that hardly shows; the front falls over the forehead in long soft locks. */
  drama: (() => { const side = taper(0.60, 0.30), part = -3.0, wander = (q) => sin(q.z * 0.9 + 1) * 0.5 + sin(q.z * 2.3) * 0.5, small = (l) => l.q.x < part + 0.8 * wander(l.q); return { seed: 21, side, split: (q) => q.x < part + 0.8 * wander(q), lock: 1.0, stiff: 0.5, turn: 0.30, loose: 0.006, pinch: 0.72, vary: 0.20, waves: 0.55, edge: () => -0.05,
    front: (q) => smooth(clamp((-3.2 - q.z) / 3.2)),
    long: (q, l) => mix(mix(6.6, 8.2, smooth(clamp((-3.2 - l.q.z) / 3.2))) * (small(l) ? 0.62 : 1) * (1 + 0.16 * l.r[0]), clipped(q, 1.1), side(q)),
    lift: (q, l) => mix(mix(0.6, 0.95, smooth(clamp((-3.2 - q.z) / 3.2))), 0.25, side(q)),
    way: (q, p, s, l) => {
      if (side(q) > 0.5) return DOWN;
      const f = smooth(clamp((-3.0 - l.q.z) / 3.0)), d = small(l) ? -1 : 1, fall = s * s;
      return [d * mix(0.95, mix(0.62, 0.50, s) + 0.10 * clamp((l.q.x + 3) / 8), f) + 0.14 * l.r[0], mix(-0.15 - 0.45 * s, 0.75 - 2.4 * s, f), mix(0.62, mix(-0.85, 0.35, fall), f) + 0.16 * l.r[1]];
    },
    high: (q, s, l) => mix(mix(1.7, 2.7, smooth(clamp((1 - l.q.z) / 7))) * (small(l) ? 0.8 : 1) * (0.42 + 0.58 * sin(PI * min(1, 0.22 + s * 0.70))) * (1 + 0.16 * l.r[2]), 0.22, side(q)),
    wave: (q, l) => (1 - side(q)) * (0.40 + 0.2 * l.big.r[1]),
    hold: () => 0.74 }; })(),
  /** Nobody cut or washed it for a while: flat and heavy, it has grown into his eyes and falls to one side. */
  tired: (() => { const front = (z) => smooth(clamp((-1.5 - z) / 4.5)); return { seed: 17, count: 74000, thick: 0.060, lock: 1.05, stiff: 0.7, turn: 0.40, loose: 0.030, pinch: 0.62, vary: 0.26, waves: 0.55, edge: () => -0.03,
    long: (q, l) => { const f = front(q.z), b = clamp((q.z - 3) / 6); return mix(mix(8.2 + 0.35 * abs(q.x), 8.3 + 0.10 * q.x + 0.05 * q.x * q.x, f), 8.6, b) * (1 + 0.16 * l.r[0]) * mix(0.62, 1, clamp((q.e + 0.1) / 0.9)); },
    lift: () => 0.32,
    way: (q, p, s, l) => { const x = l.q.x - 0.8, z = l.q.z - 5.5, r = hypot(x, z) + 0.8, f = front(l.q.z); return [x / r + 0.16 * l.r[0] + f * (0.34 + 0.42 * s + 0.16 * l.r[2]), -0.35 - 0.9 * s, z / r + 0.10 * l.r[1]]; },
    high: (q, s, l) => 0.60 + 0.30 * l.r[2] * (1 - s) + 0.40 * sin(PI * s) * 0.6 + 0.35 * front(l.q.z) * sin(PI * min(1, s * 1.2)),
    wave: (q, l) => front(l.q.z) * 0.28 * l.r[1],
    hold: (q, l) => 0.66 + 0.12 * l.r[1] }; })(),
  /** Chin long, parted, smooth. */
  bob: falls({ seed: 31, part: -2.2, to: -8.0, high: 0.75 }),
  /** Over the shoulders, in slow waves. */
  long: falls({ seed: 33, part: 1.6, to: -18, high: 0.8, wave: 0.6 }),
  /** Combed back to a bun or a tail. */
  pulled: { seed: 35, count: 40000, lock: 1.0, stiff: 0.8, turn: 0.45, loose: 0.02, pinch: 0.55, vary: 0.08, edge: () => -0.02, long: (q) => 0.9 * hypot(q.x, q.y - 9, q.z - 11) * 1.12, lift: () => 0.2, way: (q, p) => [-p[0], 9 - p[1], 11 - p[2]], high: (q, s, l) => 0.55 + 0.2 * l.r[2], hold: () => 0.6 },
  /** Curls, cut round. */
  curls: { seed: 37, count: 52000, lock: 0.95, stiff: 0.45, turn: 0.40, loose: 0.03, pinch: 0.50, vary: 0.25, waves: 2.6, edge: () => -0.03, long: (q, l) => (6.5 + 1.8 * l.r[0]) * mix(0.55, 1, clamp((q.e + 0.5) / 1.1)), lift: () => 0.95,
    way: (q, p, s, l) => [0.6 * l.r[0] + 0.05 * q.x, -0.75 * s + 0.35 + 0.4 * l.r[1], 0.7 * l.r[2] + (q.z < -3 ? -0.25 : 0.25)], high: (q, s, l) => (2.3 + 0.8 * l.r[2]) * sin(PI * min(1, 0.15 + s * 0.8)) + 0.4, wave: (q, l) => 0.85 + 0.3 * l.r[1], hold: () => 0.80 },
  /** A few millimeters all over. */
  buzz: { seed: 39, count: 60000, lock: 1.0, stiff: 0.5, turn: 0.4, loose: 0, vary: 0.2, edge: () => -0.02, side: taper(0.5, 0.5), long: (q) => mix(0.9, 0.35, smooth(clamp((0.6 - q.e) / 0.9))), lift: () => 0.5, way: () => [0, -0.4, 0.6], high: () => 0.4, hold: () => 0.2 },
};
function falls({ seed, part, to, high, wave = 0 }) {
  const right = (q) => q.x > part;
  return { seed, count: 60000, thick: 0.066, split: right, lock: 1.35, stiff: 0.8, turn: 0.55, loose: 0.010, pinch: 0.42, vary: 0.05, waves: 1.3, edge: () => -0.02,
    long: (q, l) => max(2.5, max(0, q.e) * 9.6 + min(q.y, 3.2) - to) * (1 + 0.05 * l.r[0]), lift: () => 0.35,
    way: (q, p, s, l) => { const d = right(l.q) ? 1 : -1, back = smooth(clamp((q.z - 1) / 5)), side = smooth(clamp((abs(p[0]) - 4.6) / 3.0)), low = smooth(clamp((3 - p[1]) / 4)), k = max(side * (1 - back), low); return [mix(mix(d, 0.12 * q.x, back), -0.035 * p[0] * low, k), mix(-0.30, -1, k), mix(mix(0.42, 1, back), 0.03, k) + 0.05 * l.r[1]]; },
    free: (q, s, l, p) => smooth(clamp((1.5 - p[1]) / 4)),
    high: (q, s, l) => high + 0.25 * l.r[2], wave: (q, l) => wave * (0.8 + 0.4 * l.r[1]), hold: () => 0.55 };
}
/** What the renderer needs to put this hair on. Grown hair is kept on the disk: it takes seconds to grow and is always the same. */
const SOURCE = ['./locks.js', './head.js'].map((f) => readFileSync(new URL(f, import.meta.url))).join(''), KEPT = join(tmpdir(), 'story-wigs');
function kept(who, name) {
  const { f, cut, look, w } = who, id = createHash('sha1').update(SOURCE).update(JSON.stringify([f, cut, look, w, who.chub, who.wide, who.hairs, name])).digest('hex').slice(0, 20), file = join(KEPT, id);
  if (existsSync(file)) {
    const b = readFileSync(file), raw = b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), [n, Q, m] = new Int32Array(raw, 0, 3), v = new Float32Array(raw, 12), a = n * Q * 3, r = v.subarray(a + 2 * n), roots = [];
    for (let i = 0; i < m; i++) roots.push({ x: r[i * 5], y: r[i * 5 + 1], z: r[i * 5 + 2], into: r[i * 5 + 3], bare: r[i * 5 + 4] });
    return { n, P: Q, cloudy: true, pos: v.subarray(0, a), wide: v.subarray(a, a + n), tint: v.subarray(a + n, a + 2 * n), roots };
  }
  const h = grow(who, CUTS[name]), m = h.roots.length, r = new Float32Array(m * 5);
  h.roots.forEach((q, i) => r.set([q.x, q.y, q.z, q.into, q.bare], i * 5));
  mkdirSync(KEPT, { recursive: true });
  const tmp = `${file}.${process.pid}`;
  writeFileSync(tmp, Buffer.concat([Buffer.from(Int32Array.of(h.n, h.P, m).buffer), ...[h.pos, h.wide, h.tint, r].map((q) => Buffer.from(q.buffer, q.byteOffset, q.byteLength))]));
  renameSync(tmp, file);
  return h;
}
export const wigOf = (who, name) => { const key = `${name} ${who.name} ${who.look ?? ''}`; return { key, grow: () => once(`wig ${key}`, () => kept(who, name)) }; };
export const rootsOf = (who, name) => wigOf(who, name).grow().roots;

/** Brows, hair by hair, on the skin. at(x, y): the skin; path(u, side): a place in the brow. */
export function browWig(key, at, path, { n = 460, thick = 0.058, long = 1.15 } = {}) {
  return { key, grow: () => {
    const d = dice(23), Q = 5, pos = new Float32Array(2 * n * Q * 3), wide = new Float32Array(2 * n), tint = new Float32Array(2 * n);
    const known = new Map(), node = (i, j) => { const k = i * 1000 + j; if (!known.has(k)) known.set(k, at(i * 0.4, j * 0.4)); return known.get(k); };
    const on = (x, y, h) => { const i = Math.floor(x / 0.4), j = Math.floor(y / 0.4), u = x / 0.4 - i, v = y / 0.4 - j, q = [node(i, j), node(i + 1, j), node(i, j + 1), node(i + 1, j + 1)], z = mix(mix(q[0].at[2], q[1].at[2], u), mix(q[2].at[2], q[3].at[2], u), v), N = q[0].n; return [x + N[0] * h, y + N[1] * h, z + N[2] * h]; };
    for (let i = 0; i < 2 * n; i++) {
      const s = i % 2 ? 1 : -1, u = d() ** 0.9 * 0.93, v = (d() + d() + d() - 1.5) * 1.12 - 0.10, soft = u < 0.16 ? u / 0.16 : 1; // few hairs where it begins
      if (d() > 0.22 + 0.78 * soft) { i--; continue; }
      const a = path(s, u, v), b = path(s, Math.min(1.08, u + 0.10), v * 0.4), up = mix(0.42, -0.05, clamp(u * 3.2)) - 0.42 * v * clamp(u * 3), t = [b[0] - a[0], b[1] - a[1]], tl = Math.hypot(...t), dir = [t[0] / tl, t[1] / tl + up], dl = Math.hypot(...dir), len = long * (0.65 + 0.5 * d()) * (1 - 0.40 * u) * (1 - 0.25 * Math.min(1, Math.abs(v)));
      for (let k = 0; k < Q; k++) { const q = k / (Q - 1), x = a[0] + (dir[0] / dl) * len * q + (t[0] / tl) * len * 0.25 * q * q, y = a[1] + (dir[1] / dl) * len * q * (1 - 0.30 * q); pos.set(on(x, y, 0.02 + 0.13 * Math.sin(q * 2.6) * (0.6 + 0.6 * d() * 0)), (i * Q + k) * 3); }
      wide[i] = thick * (0.75 + 0.5 * d()) * mix(0.7, 1, soft); tint[i] = 0.25 + 0.4 * d();
    }
    return { n: 2 * n, P: Q, cloudy: false, pos, wide, tint };
  } };
}
