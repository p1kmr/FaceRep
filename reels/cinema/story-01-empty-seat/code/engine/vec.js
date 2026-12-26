// Small vector and turning helpers. x goes right, y up, z away from us. Characters look at us: their front is -z.

export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a) => Math.hypot(a[0], a[1], a[2]);
export const unit = (a) => mul(a, 1 / (len(a) || 1));
export const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
/** The smooth way through points, [[time, value], ...]; values are numbers or lists. No stop at each point, unlike track(). */
export function glide(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  if (t >= keys.at(-1)[0]) return keys.at(-1)[1];
  const i = keys.findIndex(([k]) => k > t) - 1, get = (n) => keys[Math.min(keys.length - 1, Math.max(0, n))];
  const [t1, b] = get(i), [t2, c] = get(i + 1), [t0, a] = get(i - 1), [t3, d] = get(i + 2), h = t2 - t1, k = (t - t1) / h;
  const one = (p0, p1, p2, p3) => {
    const m1 = i > 0 ? ((p2 - p0) / (t2 - t0)) * h : (p2 - p1), m2 = i + 2 < keys.length ? ((p3 - p1) / (t3 - t1)) * h : (p2 - p1);
    return (2 * k ** 3 - 3 * k * k + 1) * p1 + (k ** 3 - 2 * k * k + k) * m1 + (3 * k * k - 2 * k ** 3) * p2 + (k ** 3 - k * k) * m2;
  };
  return Array.isArray(b) ? b.map((_, n) => one(a[n], b[n], c[n], d[n])) : one(a, b, c, d);
}

// Turns are 3 x 3 lists by rows; m * v moves a thing's own directions into the world.
export const times = (a, b) => { const o = Array(9); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]; return o; };
export const apply = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
export const ONE = [1, 0, 0, 0, 1, 0, 0, 0, 1];
/** pitch (nods; + looks up for a thing that faces us), yaw (+ turns its front to our left), roll (+ leans to our left). */
export function turned([p = 0, y = 0, r = 0]) {
  const cp = Math.cos(p), sp = Math.sin(p), cy = Math.cos(y), sy = Math.sin(y), cr = Math.cos(r), sr = Math.sin(r);
  return times([cy, 0, sy, 0, 1, 0, -sy, 0, cy], times([1, 0, 0, 0, cp, -sp, 0, sp, cp], [cr, -sr, 0, sr, cr, 0, 0, 0, 1]));
}
/** The turn that brings "up" (y) onto direction d. */
export function upTo(d) {
  const y = unit(d), h = Math.abs(y[1]) > 0.98 ? [1, 0, 0] : [0, 1, 0], x = unit(cross(h, y)), z = cross(x, y);
  return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
}
/** '#rrggbb' to light, as numbers 0 to 1. k: brighter or darker. */
export const hex = (h, k = 1) => [1, 3, 5].map((i) => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4) * k; });
export const color = (c, k = 1) => (typeof c === 'string' ? hex(c, k) : mul(c, k));
