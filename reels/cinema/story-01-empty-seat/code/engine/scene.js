// A scene is a list of round shapes, lights and a camera, made new for every frame by a function of the time.
// All sizes are centimeters. The renderer (render/march.cpp) draws it with real light and shadow.
//
//   const S = new Scene();
//   S.in({ at: [0, 10, 0], turn: [0, 0.3, 0], k: 2 }, () => { ... });   moves, turns and scales what is drawn inside
//   S.ball(mat, at, r) egg(mat, at, [rx, ry, rz]) box(mat, at, [half sizes], round) limb(mat, from, to, r0, r1)
//   S.can(mat, at, r, half height, round) ring(mat, at, R, r, { half }) dome(mat, at, r, cut) cone(mat, at, r0, r1, half height, round)
//   S.flat(mat, at, [half x, half z], { turn, round })      a wall, a floor, a rug
//   S.melt(k, () => { ... })                                everything inside flows together; { cut: true } cuts out of it
// Options of every shape: turn [pitch, yaw, roll], cut, fluff [how much, how fine], ghost (no shadow).

import { ONE, add, apply, color, cross, len, mul, sub, times, turned, unit, upTo } from './vec.js';

const SPHERE = 1, ELLIPSOID = 2, BOX = 3, CONE = 4, CYLINDER = 5, TORUS = 6, DOME = 7, FRUSTUM = 8, BEZIER = 9;
export const TILES = 1, PLANKS = 2, BANDS = 3, FUR = 4, EYE = 5, PILL = 6, CLOTH = 7, PAPER = 8, HAIR = 9, IRIS = 10, RIBS = 11;
export const MATERIAL = { pattern: 0, scale: 1, a: 0, b: 0, color: '#FFFFFF', second: '#000000', rough: 0.5, shine: 0.04, mirror: 0, glow: [0, 0, 0], sheen: 0, wrap: 0.1, bump: 0, bumpFine: 1, tex: null, c: 0, d: 0, melt: 0, weight: 1, flesh: 0, space: -1, ink: 0 };

function sized(m, k) {
  if (k === 1) return m;
  if ([TILES, PLANKS, BANDS, PAPER, RIBS].includes(m.pattern)) m.scale *= k;
  if ([FUR, CLOTH].includes(m.pattern)) m.scale /= k;
  if (m.pattern === PILL) { m.a *= k; m.b *= k; }
  m.bumpFine /= k;
  m.melt *= k;
  if (m.tex) { const [x, y, w, h] = m.tex.rect; m.tex = { ...m.tex, rect: m.tex.mode === 2 ? [x, y * k, w, h * k] : [x * k, y * k, w * k, h * k] }; }
  return m;
}

export class Scene {
  constructor(t = 0, pictures = null) {
    Object.assign(this, { t, pictures, prims: [], quads: [], glass: [], mats: [], lights: [], beams: [], dust: [], spaces: [], wigs: [], known: new Map(), here: { m: ONE, o: [0, 0, 0], k: 1 }, group: 0, soft: 0, groups: 0, words: [] });
    this.look = { sky: '#8090B0', ground: '#403830', skyK: 0.3, groundK: 0.2, back: '#000000', backTop: null, ao: 1, fog: '#000000', fogDensity: 0, fogFloor: 0, fogFall: 0, paint: 0, ink: 0, exposure: 1, bloom: 0.6, streak: 0, vignette: 0.55, grain: 0.03,
      saturation: 1.08, contrast: 1.06, lift: [0, 0, 0], gain: [1, 1, 1], box: null, beamHaze: 0, lens: 0, focus: 100, shutter: 0.5 };
    this.camera = { at: [0, 20, -100], to: [0, 10, 0], roll: 0, f: 1 };
  }
  // where things go
  in({ at = [0, 0, 0], turn, m, k = 1 }, fn) {
    const was = this.here, r = m ?? (turn ? turned(turn) : ONE);
    this.here = { m: times(was.m, r), o: add(was.o, mul(apply(was.m, at), was.k)), k: was.k * k };
    const back = fn();
    this.here = was;
    return back;
  }
  /** A place of the current space, in the world. */
  world(p) { return add(this.here.o, mul(apply(this.here.m, p), this.here.k)); }
  way(d) { return apply(this.here.m, d); }
  melt(k, fn) {
    if (this.group) return fn(); // already flowing together with something bigger
    this.group = ++this.groups;
    this.soft = k * this.here.k;
    fn();
    this.group = 0;
    this.soft = 0;
  }
  /** A material at the size of the place where it is used: patterns and pictures grow with what they lie on. */
  mat(m) {
    const k = this.here.k, sizes = this.known.get(m) ?? this.known.set(m, new Map()).get(m), key = Math.round(k * 200);
    if (!sizes.has(key)) { sizes.set(key, this.mats.length); this.mats.push(sized({ ...MATERIAL, ...m }, k)); }
    return sizes.get(key);
  }
  put(list, type, mat, at, sizes, r, { turn, m, cut = false, fluff = [0, 1], ghost = false, c = [0, 0, 0], k, id } = {}) {
    const H = this.here, own = m ?? (turn ? turned(turn) : null), R = own ? times(H.m, own) : H.m, o = add(H.o, mul(apply(H.m, at), H.k)), s = H.k;
    list.push({ type, op: cut ? 1 : 0, group: this.group, mat: mat === null ? -1 : this.mat(mat), k: k !== undefined ? k * s : this.soft, R, o, p: sizes, r: r * s + Math.max(k !== undefined ? k * s : this.soft, (mat?.melt ?? 0) * s) + fluff[0] * s * 1.2, c: add(o, mul(apply(R, c), s)), disp: fluff[0] * s, fine: id ?? fluff[1] / s, ghost, tight: r * s * 1.002 + fluff[0] * s * 1.3 });
  }
  ball(mat, at, r, opt) { this.put(this.prims, SPHERE, mat, at, [r * this.here.k], r, opt); }
  egg(mat, at, [x, y, z], opt) { const k = this.here.k; this.put(this.prims, ELLIPSOID, mat, at, [x * k, y * k, z * k], Math.max(x, y, z), opt); }
  box(mat, at, [x, y, z], round = 0.5, opt) { const k = this.here.k; this.put(this.prims, BOX, mat, at, [x * k, y * k, z * k, Math.min(round, x, y, z) * k], Math.hypot(x, y, z), opt); }
  limb(mat, from, to, r0, r1 = r0, opt) {
    const d = sub(to, from), h = len(d), k = this.here.k;
    if (h <= Math.abs(r0 - r1) + 1e-3) return this.ball(mat, r0 > r1 ? from : to, Math.max(r0, r1), opt);
    this.put(this.prims, CONE, mat, from, [r0 * k, r1 * k, h * k], h / 2 + Math.max(r0, r1), { ...opt, m: upTo(d), c: [0, h / 2, 0] });
  }
  /** A bent line from a over b (it is pulled there, not touched) to c. r: [start, middle, end]. flat: how much thinner on `face`, the way its flat side looks. */
  bow(mat, a, b, c, r, { flat = 1, face, ...opt } = {}) {
    const k = this.here.k, [r0, r1, r2] = Array.isArray(r) ? r : [r, r, r], B = sub(b, a), C = sub(c, a);
    let m = opt.m ?? ONE;
    if (flat > 1 && face) { // its own z is the thin way, made square to the line
      const y = unit(len(C) > 1e-4 ? C : B), z = unit(sub(face, mul(y, face[0] * y[0] + face[1] * y[1] + face[2] * y[2]))), x = cross(y, z);
      m = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
    }
    const own = (v) => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]], P = own(B), Q = own(C);
    const mid = [0, 1, 2].map((i) => (Math.min(0, P[i], Q[i]) + Math.max(0, P[i], Q[i])) / 2), R = Math.max(len(mid), len(sub(P, mid)), len(sub(Q, mid))) + Math.max(r0, r1, r2);
    this.put(this.prims, BEZIER, mat, a, [...P.map((v) => v * k), ...Q.map((v) => v * k), r0 * k, r1 * k, r2 * k, flat], R, { ...opt, m, c: mid });
  }
  /** Remembers this place as a head's own space, for skin that is painted round it. */
  space() { this.spaces.push({ R: this.here.m, o: this.here.o }); return this.spaces.length - 1; }
  /** Real hair (cast/locks.js) in the space where we are. hair: { key, grow }. */
  wig(hair, { root, tip, shine = 1, shineA = [1, 1, 1], shineB, wide = 1 }) { this.wigs.push({ hair, R: this.here.m, o: this.here.o, k: this.here.k, root, tip, shine, shineA, shineB: shineB ?? [1, 1, 1], wide }); }
  /** A bent limb through points: [[at, r], ...]. */
  bend(mat, points, opt) { for (let i = 1; i < points.length; i++) this.limb(mat, points[i - 1][0], points[i][0], points[i - 1][1], points[i][1], opt); }
  can(mat, at, r, h, round = 0.3, opt) { const k = this.here.k; this.put(this.prims, CYLINDER, mat, at, [r * k, h * k, Math.min(round, r, h) * k], Math.hypot(r, h), opt); }
  ring(mat, at, R, r, { half = Math.PI, ...opt } = {}) { const k = this.here.k; this.put(this.prims, TORUS, mat, at, [R * k, r * k, Math.sin(half), Math.cos(half)], R + r, opt); }
  dome(mat, at, r, cut, opt) { const k = this.here.k; this.put(this.prims, DOME, mat, at, [r * k, cut * k], r, opt); }
  cone(mat, at, r0, r1, h, round = 0.2, opt) { const k = this.here.k; this.put(this.prims, FRUSTUM, mat, at, [r0 * k, r1 * k, h * k, round * k], Math.hypot(Math.max(r0, r1), h) + round, opt); }
  flat(mat, at, half, { round = 0, ...opt } = {}) { const k = this.here.k; this.put(this.quads, 0, mat, at, [half ? half[0] * k : 0, half ? half[1] * k : 0, round * k], 0, opt); }
  /** A can of clear, colored glass. mat: { color: its glow, second: what it takes out of the light, a: how much it bends }. */
  clear(mat, at, r, h, round, opt) { const k = this.here.k; this.put(this.glass, CYLINDER, mat, at, [r * k, h * k, round * k], Math.hypot(r, h), opt); }

  // light: color, k (how bright), ref (at this distance half is left), range (nothing after it), soft (bigger: sharper shadows), haze (the air shines)
  lamp({ at, color: c = '#FFFFFF', k = 1, ref = 30, range = 400, shadow = true, soft = 10, haze = 0 }) { this.lights.push({ type: 1, shadow, cookie: 0, pos: this.world(at), dir: [0, -1, 0], color: color(c, k), ref: ref * this.here.k, range: range * this.here.k, inner: 1, outer: 0, soft, haze }); }
  spot({ at, to, color: c = '#FFFFFF', k = 1, ref = 60, range = 600, angle = 0.5, edge = 0.15, shadow = true, soft = 14, haze = 0 }) {
    const p = this.world(at), d = unit(sub(this.world(to), p));
    this.lights.push({ type: 2, shadow, cookie: 0, pos: p, dir: d, color: color(c, k), ref: ref * this.here.k, range: range * this.here.k, inner: Math.cos(Math.max(0.01, angle - edge)), outer: Math.cos(angle), soft, haze });
  }
  /** The sun. from: the direction it comes from. windows: [{ at, half: [w, h], soft, gain }] in a wall that faces z (or x): only there it comes in. haze: beams in the air. */
  sun({ from, color: c = '#FFFFFF', k = 1, soft = 24, shadow = true, windows, haze = 0 }) {
    const d = mul(unit(from), -1), u = unit(cross([0, 1, 0], d)), v = cross(d, u);
    this.lights.push({ type: 0, shadow, cookie: windows ? 1 : 0, pos: [0, 0, 0], dir: d, color: color(c, k), ref: 1, range: 1, inner: 1, outer: 0, soft, haze: 0 });
    if (!windows) return;
    this.sunU = u;
    this.sunV = v;
    this.look.beamHaze = haze;
    for (const { at, half: [w, h], side = [1, 0, 0], soft: s = 1, gain = 1 } of windows) {
      const p = [-1, 1].flatMap((a) => [-1, 1].map((b) => add(at, add(mul(side, a * w), [0, b * h, 0])))), us = p.map((q) => q[0] * u[0] + q[1] * u[1] + q[2] * u[2]), vs = p.map((q) => q[0] * v[0] + q[1] * v[1] + q[2] * v[2]);
      this.beams.push([Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs), s, gain]);
    }
  }
  /** A speck that shines (kind 'light') or a puff that covers ('smoke'). */
  speck(at, r, c, { k = 1, soft = 0.8, alpha = 1, smoke = false } = {}) { this.dust.push({ at: this.world(at), r: r * this.here.k, color: color(c, k), alpha, soft, kind: smoke ? 1 : 0 }); }
}
