// The hoodie. 0, 0, 0 is the middle of the head, as in head.js; the shoulders are about 22 under it.
import { mix } from '../engine/ease.js';
import { Scene } from '../engine/scene.js';
import { front } from '../engine/sdf.js';
import { knit, once, ribs } from './skin.js';

export const GREEN = { main: knit('#83A08B', '#69866F'), rib: ribs('#789680', '#58735F'), cord: { color: '#E9E4D6', rough: 0.8, wrap: 0.3 }, tee: knit('#F1EEE6', '#DAD6CC') };
export const cloth = (a, b, more) => ({ tee: GREEN.tee, main: knit(a, b, more), rib: ribs(b, b), cord: { color: '#E9E4D6', rough: 0.8 } });

/** The trunk. slump 0 upright to 1 folded in on himself; big: how wide he is; fit: 1 shoulders wide, waist narrow. */
export function trunk(S, c, { slump = 0, big = 1, hood = 0, cords = true, collar = 'hood', breath = 0, neck = 0, fit = 0 } = {}) {
  const y = -20.5 - neck + slump * 2.6, sh = (17.0 + 2.2 * fit) * big, drop = 2.6 + slump * 2.8 - 0.4 * fit, z = 4.2 + slump * 1.8;
  const bulk = (T, m) => {
    T.egg(m, [0, y - 15.5, z + 0.4], [(14.9 + 1.6 * fit) * big + breath * 0.3, 17, (9.7 + 0.8 * fit) * big + breath * 0.5 + slump]);
    T.egg(m, [0, y - 35, z + 0.5], [(14.4 - 1.4 * fit) * big, 17, (10.6 - 1.4 * fit) * big + slump * 1.8]);
    for (const s of [-1, 1]) T.limb(m, [s * 5.0, y - 0.6 + 0.6 * fit, z + 0.6], [s * (sh - 1.5), y - drop - 1.6, z - slump * 2.2], 4.4, 5.6);
  };
  // folds: the cloth is pulled from the arms to the middle, and lies on itself at the waist
  const at = once(`trunk ${big} ${fit} ${Math.round(slump * 20)} ${neck}`, () => { const T = new Scene(); T.melt(3.0, () => bulk(T, c.main)); const known = new Map(); return (x, v) => { const k = `${x.toFixed(1)} ${v.toFixed(1)}`; if (!known.has(k)) known.set(k, front(T.prims, x, y + v, -40).at); return known.get(k); }; });
  const fold = (a, m, b, r) => { const [A, M, B] = [a, m, b].map(([x, v]) => at(x, v)).map(([X, Y, Z]) => [X, Y, Z + r * 0.35]); S.bow(c.main, A, M.map((v, i) => 2 * v - (A[i] + B[i]) / 2), B, [r * 0.25, r, r * 0.12], { k: 1.1 }); };
  S.melt(3.0, () => {
    bulk(S, c.main);
    for (const s of [-1, 1]) for (const [a, m, b, r] of [[[13.5, -7], [9.5, -11], [5, -12.6], 0.9], [[14, -10.6], [10, -16], [4, -19], 1.05], [[13.4, -16], [10, -21.6], [5.4, -24.4], 0.9], [[13, -25], [7, -28.6], [-1, -28.4], 1.0], [[12.6, -33], [6, -35.6], [-2, -34.2], 1.1]]) fold([s * a[0] * big, a[1]], [s * m[0] * big, m[1]], [s * b[0] * big, b[1]], r);
    if (collar === 'hood' && hood < 0.5) S.limb(c.main, [0, y + 5, z - 9], [0, y - 9.0, at(0, -9)[2] - 0.6], 9.5, 0.4, { cut: true, k: 0.5 });
    if (collar === 'jacket') S.limb(c.main, [0, y + 5, z - 10], [0, y - 44, at(0, -20)[2] - 2.5], 9.6, 5.6, { cut: true, k: 0.4 });
  });
  // the open front shows his white shirt
  const open = (collar === 'hood' && hood < 0.5) || collar === 'jacket';
  if (open) S.melt(2.0, () => { if (collar === 'jacket') S.egg(c.tee, [0, y - 34, z + 0.5], [(13.8 - 1.4 * fit) * big, 17, (10.6 - 1.4 * fit) * big + slump * 1.8 - 0.35]); S.egg(c.tee, [0, y - 15.5, z + 0.4], [14.2 * big, 16.4, (9.7 + 0.8 * fit) * big + slump - 0.55]); for (const s of [-1, 1]) S.limb(c.tee, [s * 5.0, y - 0.8 + 0.6 * fit, z + 0.8], [s * (sh - 3), y - drop - 1.6, z - slump * 2.2], 3.9, 5.0); S.egg(c.tee, [0, y - 1.4 - 3.4 * slump, z - 0.6 - 2.2 * slump], [7.2, 2.6 + slump, 5.6], { k: 1.5, turn: [-0.6, 0, 0] }); });
  if (collar === 'round') S.ring(c.rib, [0, y + 1.4, z - 1.0], 6.0, 1.0, { turn: [Math.PI / 2 - 0.45, 0, 0] });
  if (collar === 'jacket') {
    S.ring(c.tee, [0, y + 2.3 - 4.6 * slump, z - 0.9 - 3.3 * slump], 5.9 - 0.5 * slump, 0.75, { turn: [Math.PI / 2 - 0.68, 0, 0] });
    for (const s of [-1, 1]) { // a collar that stands a little and folds over, then the two edges
      S.melt(0.8, () => {
        S.bow(c.main, [0, y + 4.6, z + 6.0], [s * 7.4, y + 5.2, z + 5.4], [s * 8.2, y + 2.6, z - 1.0], [2.2, 2.3, 2.2], { flat: 3.2, face: [s * 0.8, 0.45, 0.45] });
        S.bow(c.main, [s * 8.2, y + 2.6, z - 1.0], [s * 8.8, y - 0.2, z - 6.6], [s * 6.6, y - 4.6, at(6.6, -4.6)[2] - 0.7], [2.2, 2.2, 0.25], { flat: 3.4, face: [s * 0.55, 0.45, -0.7] });
      });
      S.bow(c.rib, [s * 7.0, y - 3.0, at(7, -3)[2] - 0.5], [s * 5.4, y - 14, at(5.4, -14)[2] - 1.0], [s * 4.6, y - 34, at(4.6, -28)[2] - 0.6], [0.7, 0.85, 0.8], { flat: 1.8, face: [0, 0, -1] });
    }
    return;
  }
  if (collar !== 'hood') return;
  if (hood < 0.5) { // the hood lies open on his shoulders: a soft roll behind the neck, two edges that meet low on the chest
    S.ring(c.tee ?? c.rib, [0, y + 2.3 - 4.6 * slump, z - 0.9 - 3.3 * slump], 5.9 - 0.5 * slump, 0.6, { turn: [Math.PI / 2 - 0.68, 0, 0] });
    const F = at(0, -9.5)[2];
    S.melt(1.1, () => {
      S.egg(c.main, [0, y - 1.5, z + 9.5], [9.6, 7.4, 4.6], { turn: [-0.35, 0, 0] });
      for (const s of [-1, 1]) {
        S.bow(c.main, [0, y + 4.0, z + 8.6], [s * 7.6, y + 4.6, z + 8.4], [s * 9.4, y + 2.4, z + 0.8], [3.0, 2.9, 2.7], { flat: 1.75, face: [s * 0.55, 0.6, 0.7] });
        S.bow(c.main, [s * 9.4, y + 2.4, z + 0.8], [s * 9.8, y - 0.8, z - 8.2], [s * 0.7, y - 9.4, F - 0.1], [2.7, 2.5, 1.2], { flat: 1.9, face: [s * 0.5, 0.65, -0.55] });
      }
    });
    // the seam that runs along its edge
    for (const s of [-1, 1]) S.bow(c.rib, [s * 7.5, y + 3.6, z + 0.2], [s * 7.8, y + 0.6, z - 7.6], [s * 0.5, y - 7.8, F - 0.6], [0.26, 0.26, 0.2]);
  }
  if (cords) for (const s of [-1, 1]) { const a = [s * 2.6, y - 8.2, at(2.6, -8.2)[2] - 1.0], b = at(3.4, -14), e = at(3.0, -21 - s); S.bow(c.cord, a, [s * 3.6, b[1], b[2] - 1.0], [s * 3.1, e[1], e[2] - 0.5], [0.34, 0.34, 0.34]); S.limb(c.cord, [s * 3.1, e[1], e[2] - 0.5], [s * 3.1, e[1] - 1.7, e[2] - 0.5], 0.5, 0.44); }
}
/** The hood up over the hair. open: how far back it sits. */
export function hoodUp(S, c, { open = 0.4, w = 1 } = {}) {
  const f = -4.6 + 4.2 * open;
  S.melt(1.3, () => {
    S.egg(c.main, [0, 3.6, 3.4], [12.6 * w, 13.0, 13.0]);
    S.egg(c.main, [0, -6, 4.8], [11.6 * w, 11.6, 11.6]);
    S.egg(c.main, [0, 3.0, 1.6], [11.0 * w, 11.5, 12.5], { cut: true, k: 0.6 });
    S.egg(c.main, [0, -6.0, 1.6], [9.9 * w, 12.0, 11.6], { cut: true, k: 0.8 });
    S.box(c.main, [0, 0, f - 20], [30, 40, 20], 0.5, { cut: true, k: 0.9, turn: [-0.10, 0, 0] });
  });
  S.melt(2, () => { S.bow(c.main, [-8.0, -12.5, 1.8], [0, -25.0, -9.5], [8.0, -12.5, 1.8], [2.4, 2.0, 2.4]); });
  // its hem, round the face
  const zz = f + 0.3, P = (a) => { const s = Math.sin(a), k = Math.cos(a); return [s * 11.4 * w, k > 0 ? 2.2 + k * 13.0 : 2.2 + k * 17.6, zz + (2.6 + k * 13) * 0.10 - 0.3]; };
  S.melt(0.5, () => { for (let i = -5; i < 5; i++) { const a = (i / 5) * 2.55, b = ((i + 1) / 5) * 2.55, m = P((a + b) / 2), A = P(a), B = P(b); S.bow(c.main, A, m.map((v, n) => 2 * v - (A[n] + B[n]) / 2), B, [0.95, 0.95, 0.95]); } });
}
/** A sleeve from shoulder over elbow to wrist, with its ribbed cuff and the folds at the elbow. */
export function sleeve(S, c, a, e, w, { r = 5.0, cuff = true, folds = 1 } = {}) {
  const d = w.map((v, i) => v - e[i]), l = Math.hypot(...d), u = d.map((v) => v / l), at = (k, o = 0) => w.map((v, i) => v + u[i] * k + (i === 1 ? o : 0));
  S.melt(2.0, () => {
    S.bend(c.main, [[a, r * 1.18], [e, r * 0.98], [at(-3.6), r * 0.80]]);
    if (folds) for (const k of [0.25, 0.5, 0.78]) { const p = mix(e, w, k), q = mix(a, e, 1 - k * 0.5); S.ball(c.main, p.map((v, i) => v + (i === 1 ? 0.7 : 0.3)), r * (0.86 - k * 0.12), { k: 1.0 }); S.ball(c.main, q.map((v, i) => v + (i === 1 ? -0.5 : -0.3)), r * 1.02, { k: 1.2 }); }
    S.ring(c.main, at(-3.3), r * 0.62, r * 0.24, { m: along(u), k: 0.8 });
  });
  if (cuff) S.limb(c.rib, at(-3.0), at(0.2), r * 0.68, r * 0.62);
}
/** The turn that lays a ring's hole along u. */
export function along(u) {
  const z = u, h = Math.abs(z[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], x0 = [h[1] * z[2] - h[2] * z[1], h[2] * z[0] - h[0] * z[2], h[0] * z[1] - h[1] * z[0]], n = Math.hypot(...x0), x = x0.map((v) => v / n), y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
  return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
}
