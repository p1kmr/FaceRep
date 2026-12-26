// Ways to get from 0 to 1.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k);
export const smooth = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
export const outCubic = (k) => 1 - (1 - clamp(k)) ** 3;
export const inCubic = (k) => clamp(k) ** 3;
export const inOut = (k) => { k = clamp(k); return k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; };
export const outBack = (k, s = 1.6) => { k = clamp(k) - 1; return 1 + (s + 1) * k ** 3 + s * k * k; };
/** 0 before `at`, 1 after `at + long`. */
export const ramp = (t, at, long, ease = smooth) => ease(clamp((t - at) / long));
/** Up at `a`, down at `b`; each takes `soft`. */
export const during = (t, a, b, soft = 0.3) => Math.min(ramp(t, a, soft), 1 - ramp(t, b - soft, soft));
/** Steps through keys [[time, value, ease?], ...]; it rests at every key. Values are numbers, lists or objects of them. */
export function keys(t, list) {
  if (t <= list[0][0]) return list[0][1];
  for (let i = 1; i < list.length; i++) if (t < list[i][0]) { const [a, x] = list[i - 1], [b, y, e = smooth] = list[i]; return blend(x, y, e((t - a) / (b - a))); }
  return list.at(-1)[1];
}
export function blend(x, y, k) {
  if (typeof x === 'number') return typeof y === 'number' ? x + (y - x) * k : k < 0.5 ? x : y;
  if (Array.isArray(x)) return x.map((v, i) => blend(v, y[i], k));
  if (x && typeof x === 'object') return Object.fromEntries([...new Set([...Object.keys(x), ...Object.keys(y)])].map((n) => [n, blend(x[n] ?? y[n], y[n] ?? x[n], k)]));
  return k < 0.5 ? x : y;
}
/** A steady list of random numbers, the same every time. */
export const dice = (seed) => { let s = seed * 2654435761 >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
