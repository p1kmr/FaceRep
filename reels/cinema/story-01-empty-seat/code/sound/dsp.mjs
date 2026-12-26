// The little sound workshop: numbers in, sound out. Everything is made here, nothing is recorded or borrowed.
export const SR = 48000, TAU = Math.PI * 2;
export const len = (s) => Math.max(1, Math.round(s * SR));
const NAMES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** 'F#4' to hertz; numbers stay what they are. */
export function hz(n) {
  if (typeof n === 'number') return n;
  const [, a, b, o] = /^([A-G])([#b]?)(-?\d)$/.exec(n);
  return 440 * 2 ** ((NAMES[a] + (b === '#' ? 1 : b === 'b' ? -1 : 0) + (Number(o) + 1) * 12 - 69) / 12);
}
/** Chance that is the same every time. */
export function dice(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
let count = 1;
export const fresh = () => dice(count++);

/** fn(t, i) for every sample. */
export function wave(s, fn) { const n = len(s), o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = fn(i / SR, i); return o; }
export function noise(s) { const r = fresh(); return wave(s, () => r() * 2 - 1); }
/** Pink-ish noise: softer on top. */
export function pink(s) { const r = fresh(); let a = 0, b = 0, c = 0; return wave(s, () => { const w = r() * 2 - 1; a = 0.99765 * a + w * 0.099; b = 0.963 * b + w * 0.2965; c = 0.57 * c + w * 1.0527; return (a + b + c + w * 0.1848) * 0.22; }); }
/** A sine that follows f(t). */
export function tone(s, f) { let p = 0; const at = typeof f === 'function' ? f : () => f; return wave(s, (t) => { p += at(t) / SR; return Math.sin(p * TAU); }); }
/** Several sawtooth voices a little apart, without harsh edges. f: hertz or f(t). */
export function saws(s, f, { voices = 5, spread = 0.005, vib = 0.0025, vibHz = 5.3, drift = 0.0015 } = {}) {
  const n = len(s), o = new Float32Array(n), r = fresh(), at = typeof f === 'function' ? f : () => f;
  for (let v = 0; v < voices; v++) {
    let p = r(); const d = 1 + spread * (voices > 1 ? (v / (voices - 1)) * 2 - 1 : 0) + (r() - 0.5) * drift, vh = vibHz * (0.9 + r() * 0.2), vp = r() * TAU;
    let step = 0;
    for (let i = 0; i < n; i++) {
      if (i % 16 === 0) { const t = i / SR; step = (at(t) * d * (1 + vib * Math.min(1, t * 3) * Math.sin(t * vh * TAU + vp))) / SR; }
      p += step; if (p >= 1) p -= 1;
      let x = 2 * p - 1;
      if (p < step) { const q = p / step; x -= q + q - q * q - 1; } else if (p > 1 - step) { const q = (p - 1) / step; x -= q * q + q + q + 1; }
      o[i] += x / Math.sqrt(voices);
    }
  }
  return o;
}
/** Every kind of filter in one. f: hertz or f(t). kind: low, high, band. Works in place. */
export function filter(x, kind, f, q = 0.7) {
  const at = typeof f === 'function' ? f : () => f;
  let a = 0, b = 0, g = 0, a1 = 0, a2 = 0, a3 = 0; const k = 1 / q;
  for (let i = 0; i < x.length; i++) {
    if (i % 32 === 0) { g = Math.tan(Math.PI * Math.min(0.45, Math.max(10, at(i / SR)) / SR)); a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2; }
    const v3 = x[i] - b, v1 = a1 * a + a2 * v3, v2 = b + a2 * a + a3 * v3;
    a = 2 * v1 - a; b = 2 * v2 - b;
    x[i] = kind === 'low' ? v2 : kind === 'band' ? v1 * k : x[i] - k * v1 - v2;
  }
  return x;
}
export function mul(x, fn) { for (let i = 0; i < x.length; i++) x[i] *= typeof fn === 'number' ? fn : fn(i / SR); return x; }
export function mix(...parts) { const n = Math.max(...parts.map((p) => p.length)), o = new Float32Array(n); for (const p of parts) for (let i = 0; i < p.length; i++) o[i] += p[i]; return o; }
export const drive = (x, k = 2) => { for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * k) / Math.tanh(k); return x; };
/** Up in a, down in r at the end of s seconds; hold in between (or falling with d). */
export const env = (s, a, r, d = 0) => (t) => Math.min(1, t / a) * Math.min(1, Math.max(0, (s - t) / r)) * (d ? Math.exp(-t * d) : 1);
/** Up in a, then dying away: at `half` seconds half is left. */
export const fall = (half, a = 0.002) => (t) => Math.min(1, t / a) * 0.5 ** (t / half);
/** The end never clicks. */
export function soften(x, s = 0.004) { const n = Math.min(x.length, len(s)); for (let i = 0; i < n; i++) x[x.length - 1 - i] *= i / n; return x; }

/** Two sides, and what goes to the hall. */
export class Desk {
  constructor(seconds) { const n = len(seconds); Object.assign(this, { n, L: new Float32Array(n), R: new Float32Array(n), hL: new Float32Array(n), hR: new Float32Array(n) }); }
  /** pan: -1 left to 1 right. hall: how much of it the hall hears. */
  put(x, at, { gain = 1, pan = 0, hall = 0.2 } = {}) {
    soften(x);
    const o = Math.round(at * SR), p = (Math.max(-1, Math.min(1, pan)) + 1) * Math.PI / 4, l = Math.cos(p) * gain * 1.1, r = Math.sin(p) * gain * 1.1;
    for (let i = Math.max(0, -o); i < x.length && i + o < this.n; i++) { const v = x[i], j = i + o; this.L[j] += v * l; this.R[j] += v * r; this.hL[j] += v * l * hall; this.hR[j] += v * r * hall; }
    return this;
  }
  /** Two takes, wide apart: an orchestra is never in the middle. */
  wide(make, at, { gain = 1, width = 0.7, pan = 0, hall = 0.35 } = {}) { this.put(make(), at, { gain: gain * 0.72, pan: pan - width, hall }); return this.put(make(), at, { gain: gain * 0.72, pan: pan + width, hall }); }
  /** The hall answers. */
  room({ size = 1, tail = 2.6, dark = 5200, gain = 1 } = {}) {
    const [a, b] = hallOf(this.hL, this.hR, { size, tail, dark });
    for (let i = 0; i < this.n; i++) { this.L[i] += a[i] * gain; this.R[i] += b[i] * gain; }
    return this;
  }
}
function hallOf(L, R, { size, tail, dark }) {
  const times = [1557, 1617, 1491, 1422, 1277, 1356, 1188, 1116].map((v) => Math.round(v * 1.55 * size)), lines = times.map((n) => new Float32Array(n)), at = times.map(() => 0), low = times.map(() => 0), g = times.map((n) => 10 ** ((-3 * n) / SR / tail)), k = Math.exp((-TAU * dark) / SR), n = L.length, a = new Float32Array(n), b = new Float32Array(n), pre = len(0.018), v = new Float32Array(8);
  // four small rooms first, so that it doesn't rattle
  const passes = [[341, 0.62], [613, 0.6], [1009, 0.55]].map(([m, q]) => [new Float32Array(m), new Float32Array(m), 0, m, q]);
  for (let i = 0; i < n; i++) {
    let x = i >= pre ? L[i - pre] : 0, y = i >= pre ? R[i - pre] : 0;
    for (const p of passes) { const j = p[2], q = p[4], u = p[0][j], w = p[1][j], nx = x - q * u, ny = y - q * w; x = u + q * nx; y = w + q * ny; p[0][j] = nx; p[1][j] = ny; p[2] = (j + 1) % p[3]; }
    let sum = 0;
    for (let c = 0; c < 8; c++) { const o = lines[c][at[c]]; low[c] = o * (1 - k) + low[c] * k; v[c] = low[c] * g[c]; sum += v[c]; }
    a[i] = (v[0] - v[2] + v[4] - v[6]) * 0.5; b[i] = (v[1] - v[3] + v[5] - v[7]) * 0.5;
    sum *= 0.25;
    for (let c = 0; c < 8; c++) { lines[c][at[c]] = (c % 2 ? y : x) * 0.5 + v[c] - sum; at[c] = (at[c] + 1) % times[c]; }
  }
  return [a, b];
}
export function wav(L, R) {
  const n = L.length, b = Buffer.alloc(44 + n * 6);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 6, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 6, 28); b.writeUInt16LE(6, 32); b.writeUInt16LE(24, 34); b.write('data', 36); b.writeUInt32LE(n * 6, 40);
  const q = (v) => Math.max(-8388608, Math.min(8388607, Math.round(v * 8388607)));
  for (let i = 0; i < n; i++) { b.writeIntLE(q(L[i]), 44 + i * 6, 3); b.writeIntLE(q(R[i]), 47 + i * 6, 3); }
  return b;
}
