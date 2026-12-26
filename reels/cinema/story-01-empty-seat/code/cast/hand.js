// A real hand: a palm, four fingers with three bones each, a thumb and nails. 0, 0, 0 is the wrist; the fingers point up (+y), the palm looks at -z.
// s: 1 the thumb is on our right (+x). curl: one number or [index, middle, ring, little], 0 straight to 1 a fist. thumb: 0 out to the side, 1 across the palm.
import { stuff } from './skin.js';

const LONG = [6.0, 6.7, 6.2, 4.9], AT = [2.75, 0.95, -0.85, -2.5], THICK = [1.02, 1.06, 1.0, 0.86];
export function hand(S, who, { s = 1, curl = 0.15, thumb = 0.3, fan = 0.1, nails = true } = {}) {
  const M = stuff(who), c = Array.isArray(curl) ? curl : [curl, curl, curl, curl], tips = [];
  S.melt(0.9, () => {
    S.box(M.skin, [0, 4.4, 0.1], [3.45, 3.7, 1.35], 1.3);
    S.egg(M.nose, [s * 2.0, 3.0, -0.8], [1.9, 2.7, 1.4]); // the ball of the thumb
    S.egg(M.skin, [-s * 2.1, 3.2, -0.7], [1.5, 2.8, 1.2]);
    S.limb(M.skin, [0, 2.6, 0.1], [0, -1.0, 0.2], 2.35, 2.2);
    for (let i = 0; i < 4; i++) {
      const l = LONG[i], r = THICK[i], side = s * fan * (1.5 - i) * 0.55, k = c[i], bends = [0.05 + k * 1.35, 0.08 + k * 1.55, 0.05 + k * 1.0], part = [0.46, 0.31, 0.23];
      let p = [s * AT[i], 7.6 - 0.18 * (i === 3 ? 4 : i === 0 ? 1 : 0), 0.1], a = 0;
      const line = [[p, r * 1.05]];
      for (let n = 0; n < 3; n++) { a += bends[n]; const d = l * part[n]; p = [p[0] + Math.sin(side) * Math.cos(a) * d, p[1] + Math.cos(side) * Math.cos(a) * d, p[2] - Math.sin(a) * d]; line.push([p, r * [0.98, 0.9, 0.8][n]]); }
      S.bend(M.skin, line, { k: 0.45 });
      S.ball(M.nose, p, r * 0.84, { k: 0.4 });
      tips.push([p, a, r, side]);
    }
    const q = thumb, t0 = [s * 2.7, 2.2, -0.4], t1 = [s * (5.0 - 2.0 * q), 4.6 + 0.4 * q, -0.9 - 1.9 * q], t2 = [s * (6.3 - 4.6 * q), 7.0 - 0.6 * q, -1.3 - 2.4 * q], t3 = [s * (6.9 - 6.6 * q), 8.7 - 1.0 * q, -1.7 - 2.3 * q];
    S.bend(M.skin, [[t0, 1.5], [t1, 1.28], [t2, 1.18], [t3, 0.98]], { k: 0.7 });
    if (nails) S.egg(M.nail, [t3[0] + s * 0.25 * (1 - q), t3[1] + 0.1, t3[2] + (q > 0.5 ? -0.72 : 0.62)], [0.6, 0.75, 0.3], { k: 0.12 });
  });
  if (nails) for (const [p, a, r, side] of tips) { const n = [0, Math.sin(a), Math.cos(a)], f = [Math.sin(side), Math.cos(a), -Math.sin(a)]; S.in({ at: [p[0] + f[0] * 0.15, p[1] + n[1] * r * 0.62 + f[1] * 0.2, p[2] + n[2] * r * 0.62 + f[2] * 0.2], turn: [-a, 0, 0] }, () => S.egg(M.nail, [0, 0, 0], [r * 0.56, r * 0.74, 0.22])); }
}
/** Puts a hand somewhere by its own directions: where the fingers point and where the palm looks. */
export function handAt(S, who, at, fingers, palm, o = {}) {
  const u = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }, y = u(fingers), d = palm[0] * y[0] + palm[1] * y[1] + palm[2] * y[2], z = u(palm.map((v, i) => -(v - d * y[i]))), x = [y[1] * z[2] - y[2] * z[1], y[2] * z[0] - y[0] * z[2], y[0] * z[1] - y[1] * z[0]];
  S.in({ at, m: [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]], k: o.k ?? 1 }, () => hand(S, who, o));
}
