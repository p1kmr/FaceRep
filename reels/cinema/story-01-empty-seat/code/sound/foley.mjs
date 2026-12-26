// Everything that isn't music: glass, paws, motors, breath. Each gives back a mono sound.
import { SR, TAU, dice, drive, env, fall, filter, fresh, len, mix, mul, noise, pink, saws, tone, wave } from './dsp.mjs';

export const whoosh = (s, { v = 1, lo = 260, hi = 2600, peak = 0.5, q = 1.1 } = {}) => mul(filter(pink(s), 'band', (t) => lo + (hi - lo) * Math.exp(-(((t / s - peak) / 0.23) ** 2)), q), (t) => v * 1.5 * Math.exp(-(((t / s - peak) / 0.2) ** 2)));
export const thud = ({ v = 1, f = 70, s = 0.5 } = {}) => mul(mix(mul(tone(s, (t) => f * (1 + 0.9 * Math.exp(-t * 40))), fall(0.07, 0.002)), mul(filter(pink(0.12), 'low', 620, 0.8), fall(0.018, 0.001))), v * 0.9);
/** Thick amber glass, tapped. */
export const glass = ({ v = 1, f = 1480, s = 0.7, dull = 0 } = {}) => mul(mix(wave(s, (t) => [[1, 1, 16], [2.32, 0.6, 26], [3.83, 0.35, 40], [5.9, 0.2, 60]].reduce((a, [m, g, d]) => a + g * Math.sin(TAU * f * m * t) * Math.exp(-t * d * (1 + dull * 2)), 0) * Math.min(1, t / 0.0006)), mul(tone(0.12, 230), fall(0.02, 0.001))), v * 0.24);
export const scrape = (s, { v = 1, f = 900 } = {}) => { const r = fresh(), j = r() * 9; return mul(filter(noise(s), 'band', (t) => f * (1 + 0.3 * Math.sin(t * 40 + j)), 2.5), (t) => v * 0.8 * env(s, 0.05, 0.08)(t) * (0.6 + 0.4 * Math.sin(t * 91))); };
export const click = ({ v = 1, f = 2200 } = {}) => mul(mix(mul(filter(noise(0.05), 'band', f, 2), fall(0.004, 0.0004)), mul(tone(0.05, f * 0.42), fall(0.006, 0.0005))), v * 0.8);
/** The clock on the wall: tick, or a lower tock. */
export const tick = ({ v = 1, low = false } = {}) => mul(mix(mul(tone(0.09, low ? 1320 : 1760), fall(0.008, 0.0004)), mul(filter(noise(0.05), 'band', low ? 2600 : 3600, 2.4), fall(0.004, 0.0003)), mul(tone(0.09, low ? 320 : 420), fall(0.012, 0.0005))), v * 0.34);
export const heart = ({ v = 1 } = {}) => mix(mul(thud({ f: 48, s: 0.4 }), v), (() => { const o = new Float32Array(len(0.62)), b = mul(thud({ f: 42, s: 0.36 }), v * 0.7), k = len(0.21); o.set(b.subarray(0, Math.min(b.length, o.length - k)), k); return o; })());
export const drip = ({ v = 1, f = 900 } = {}) => mul(tone(0.16, (t) => f * (1 + 1.1 * Math.min(1, t / 0.05))), (t) => v * 0.4 * Math.min(1, t / 0.002) * Math.exp(-t * 32));
/** A big cat being happy, s seconds; it comes and goes with his breath. */
export const purr = (s, { v = 1 } = {}) => { const x = mix(pink(s), mul(saws(s, 26, { voices: 2, vib: 0, spread: 0.01 }), 0.7)); filter(x, 'low', 420, 0.8); return mul(x, (t) => { const c = (t * 25) % 1; return v * 0.8 * env(s, 0.4, 0.4)(t) * (0.55 + 0.45 * Math.sin(t * TAU * 0.55)) * Math.min(1, c / 0.16) * Math.exp(-c * 4) * 1.35; }); };
/** The robot: a motor at speed(t) 0 to 1. */
export function motor(s, speed, { v = 1 } = {}) {
  const f = (t) => 58 + 92 * speed(t), hum = saws(s, f, { voices: 3, spread: 0.008, vib: 0 }), whine = tone(s, (t) => f(t) * 7.02 + 22 * Math.sin(t * 31)), air = filter(noise(s), 'band', (t) => 900 + 2300 * speed(t), 0.8);
  filter(hum, 'low', (t) => 320 + 900 * speed(t), 0.9);
  return mul(mix(mul(hum, 0.5), mul(whine, 0.07), mul(air, 0.28)), (t) => v * 0.5 * Math.min(1, speed(t) * 2) * env(s, 0.03, 0.05)(t));
}
export const servo = (s, from, to, { v = 1 } = {}) => mul(filter(saws(s, (t) => from * (to / from) ** (t / s), { voices: 2, spread: 0.004, vib: 0 }), 'low', (t) => 700 + 2600 * (from < to ? t / s : 1 - t / s), 1.4), (t) => v * 0.34 * env(s, 0.02, 0.09)(t));
export const beep = (f, s, { v = 1 } = {}) => mul(tone(s, f), (t) => v * 0.3 * env(s, 0.004, 0.02)(t));
export const buzz = (s, { v = 1 } = {}) => mul(filter(saws(s, 156, { voices: 1, vib: 0 }), 'band', 420, 0.8), (t) => v * 0.8 * env(s, 0.01, 0.03)(t) * (0.8 + 0.2 * Math.sin(t * TAU * 38)));
/** Paper: many tiny cracks. */
export const paper = (s, { v = 1, busy = 90, seed = 5 } = {}) => { const r = dice(seed), o = new Float32Array(len(s)); for (let k = 0; k < busy * s; k++) { const c = mul(filter(noise(0.03), 'high', 1400 + r() * 2600, 0.8), fall(0.003 + r() * 0.006, 0.0005)), at = Math.floor(r() * (o.length - c.length - 1)), g = 0.25 + r() * 0.75; for (let i = 0; i < c.length && at + i < o.length; i++) o[at + i] += c[i] * g; } return mul(filter(o, 'low', 6500, 0.6), (t) => v * 0.42 * env(s, 0.02, 0.06)(t)); };
export const step = ({ v = 1, heavy = 1 } = {}) => mix(thud({ v: v * 0.75, f: 58 + 40 / heavy, s: 0.22 }), mul(filter(noise(0.05), 'band', 2100, 1.4), (t) => v * 0.22 * Math.exp(-t * 120))); // a paw with claws, on wood
/** Wood that gives in: a lamp, a plant, a table. */
export function smash({ v = 1, s = 1.1, seed = 3 } = {}) {
  const r = dice(seed), parts = [mul(thud({ f: 82 }), 1)];
  const o = new Float32Array(len(s));
  for (let k = 0; k < 22; k++) { const f = 260 + r() * 1500, c = mul(tone(0.16, f), fall(0.012 + r() * 0.02, 0.0006)), at = Math.floor(r() ** 2 * (o.length - c.length)), g = 0.35 * (1 - at / o.length); for (let i = 0; i < c.length; i++) o[at + i] += c[i] * g; }
  parts.push(o, mul(filter(noise(s), 'band', 1500, 0.6), (t) => 0.5 * Math.exp(-t * 9)));
  return mul(drive(mix(...parts), 1.4), v * 0.75);
}
/** A sleeping mountain. in: the wind goes in (a rattle), else it goes out (a long blow). */
export function snore(s, { v = 1, inward = true } = {}) {
  const x = mix(pink(s), mul(saws(s, inward ? 47 : 38, { voices: 2, vib: 0.02, spread: 0.02 }), inward ? 0.9 : 0.25));
  filter(x, 'band', (t) => (inward ? 210 + 160 * (t / s) : 620 - 300 * (t / s)), 1.1);
  return mul(x, (t) => v * 1.5 * Math.sin(Math.min(1, t / s) * Math.PI) ** 0.8 * (inward ? 0.45 + 0.55 * Math.abs(Math.sin(t * TAU * 11.5)) : 1));
}
/** Woof: he wants to play. */
export function bark({ v = 1, f = 150 } = {}) {
  const s = 0.34, x = saws(s, (t) => f * (1 + 1.5 * Math.exp(-(((t - 0.055) / 0.05) ** 2))) * (1 - 0.5 * t), { voices: 3, spread: 0.02, vib: 0 }), rough = mul(filter(noise(s), 'band', 1100, 0.8), 0.5), b = mix(x, rough);
  const a = filter(Float32Array.from(b), 'band', (t) => 520 + 500 * Math.exp(-t * 16), 1.6), c = filter(b, 'band', (t) => 1250 + 500 * Math.exp(-t * 14), 2.2);
  return mul(drive(mix(a, mul(c, 0.7)), 2.4), (t) => v * 0.9 * Math.min(1, t / 0.012) * Math.exp(-t * 9));
}
export const pant = (s, { v = 1 } = {}) => mul(filter(noise(s), 'band', (t) => (Math.sin(t * TAU * 3.6) > 0 ? 1700 : 1100), 1.1), (t) => v * 0.5 * env(s, 0.05, 0.1)(t) * Math.abs(Math.sin(t * TAU * 3.6)) ** 1.4);
/** Sluuurp. */
export const slurp = (s, { v = 1 } = {}) => mix(mul(filter(noise(s), 'band', (t) => 700 + 2500 * (t / s) ** 1.6, 3.2), (t) => v * 1.5 * env(s, 0.05, 0.04)(t) * (0.55 + 0.45 * Math.sin(t * TAU * (24 + 30 * t)))), mul(tone(s, (t) => 420 + 900 * (t / s) ** 2), (t) => v * 0.05 * env(s, 0.1, 0.03)(t)));
export const pop = ({ v = 1, f = 420 } = {}) => mul(tone(0.12, (t) => f * (1 + 2.2 * Math.min(1, t / 0.03))), (t) => v * 0.6 * Math.min(1, t / 0.0015) * Math.exp(-t * 44));
/** A tiny scared thing. */
export const eep = ({ v = 1, f = 1900 } = {}) => mul(tone(0.16, (t) => f * (1 + 0.5 * Math.sin(Math.min(1, t / 0.12) * Math.PI)) + 60 * Math.sin(t * TAU * 38)), (t) => v * 0.16 * env(0.16, 0.012, 0.06)(t));
export const sparkle = (s, { v = 1, seed = 8, lo = 2400, hi = 6200, n = 26 } = {}) => { const r = dice(seed), o = new Float32Array(len(s + 0.5)); for (let k = 0; k < n; k++) { const f = lo + (hi - lo) * r(), at = len(r() * s), c = mul(tone(0.4, f), fall(0.06, 0.002)); for (let i = 0; i < c.length && at + i < o.length; i++) o[at + i] += c[i] * 0.12 * r(); } return mul(o, v); };
export const wind = (s, { v = 1, lo = 220, hi = 900 } = {}) => { const j = fresh()() * 9; return mul(filter(pink(s), 'band', (t) => lo + (hi - lo) * (0.5 + 0.5 * Math.sin(t * 1.7 + j)) * Math.min(1, t / (s * 0.6)), 0.9), (t) => v * env(s, s * 0.4, 0.1)(t)); };
export const air = (s, { v = 1, f = 500 } = {}) => mul(filter(pink(s), 'low', f, 0.7), (t) => v * 0.16 * env(s, 0.3, 0.3)(t));
export const hiss = (s, { v = 1 } = {}) => mul(filter(noise(s), 'band', 4200, 0.8), (t) => v * 0.4 * env(s, 0.04, 0.15)(t));
/** Mrrrow, low and pleased. */
export const mrow = (s, { v = 1, f = 210 } = {}) => { const x = saws(s, (t) => f * (1 + 0.55 * Math.sin(Math.min(1, t / s) * Math.PI)), { voices: 2, spread: 0.01, vib: 0.02, vibHz: 24 }), a = filter(Float32Array.from(x), 'band', (t) => 500 + 900 * Math.sin((t / s) * Math.PI), 2.4), b = filter(x, 'band', 2300, 3); return mul(mix(a, mul(b, 0.3)), (t) => v * 0.8 * env(s, 0.08, 0.18)(t)); };
void SR;
/** Rain on a roof and a window: a soft bed, and single drops. */
export const rain = (s, { v = 1, near = 60, seed = 21 } = {}) => { const r = dice(seed), bed = mul(mix(mul(filter(noise(s), 'high', 2600, 0.6), 0.10), mul(filter(pink(s), 'band', 900, 0.5), 0.34)), 1), o = new Float32Array(len(s)); for (let k = 0; k < near * s; k++) { const f = 900 + r() * 2600, c = mul(filter(noise(0.03), 'band', f, 3.5), fall(0.004 + r() * 0.005, 0.0005)), at = Math.floor(r() * (o.length - c.length - 1)), g = r() ** 2 * 0.55; for (let i = 0; i < c.length; i++) o[at + i] += c[i] * g; } return mul(mix(bed, o), (t) => v * env(s, 0.04, 0.1)(t)); };
/** The bus itself: a diesel that idles and rolls. */
export const engine = (s, { v = 1, f = 41 } = {}) => { const x = mix(saws(s, (t) => f * (1 + 0.05 * Math.sin(t * 1.3)), { voices: 3, spread: 0.01, vib: 0 }), mul(pink(s), 0.8)); filter(x, 'low', 190, 0.8); return mul(x, (t) => v * 0.55 * env(s, 0.05, 0.12)(t) * (0.85 + 0.15 * Math.sin(t * TAU * 9.7))); };
/** A phone takes a picture. */
export const shutter = ({ v = 1 } = {}) => mix(click({ v, f: 3100 }), (() => { const o = new Float32Array(len(0.2)), a = click({ v: v * 0.8, f: 1700 }), n = mul(filter(noise(0.07), 'band', 2600, 1), (t) => v * 0.25 * Math.sin((t / 0.07) * Math.PI)); o.set(a, len(0.085)); for (let i = 0; i < n.length; i++) o[len(0.02) + i] += n[i]; return o; })());
/** Two blades. */
export const snip = ({ v = 1 } = {}) => mul(mix(mul(filter(noise(0.09), 'band', (t) => 3800 + 30000 * t, 3), (t) => Math.sin(Math.min(1, t / 0.07) * Math.PI) * 0.9), (() => { const o = new Float32Array(len(0.12)); o.set(mul(wave(0.05, (t) => Math.sin(TAU * 5200 * t) + 0.6 * Math.sin(TAU * 7900 * t)), fall(0.006, 0.0004)), len(0.066)); return o; })()), v * 0.5);
/** Hands full of water, thrown. */
export const splash = (s, { v = 1, seed = 9 } = {}) => { const r = dice(seed), o = new Float32Array(len(s)); for (let k = 0; k < 34; k++) { const c = drip({ v: 0.5 * r() + 0.15, f: 500 + r() * 1500 }), at = Math.floor(r() ** 1.5 * (o.length - c.length - 1)); for (let i = 0; i < c.length; i++) o[at + i] += c[i]; } return mul(mix(mul(filter(noise(s), 'band', (t) => 2400 - 1300 * (t / s), 0.7), (t) => 0.55 * Math.min(1, t / 0.02) * Math.exp(-t * 6)), mul(o, 0.8)), v); };
export const crunch = ({ v = 1, seed = 4 } = {}) => mul(filter(paper(0.16, { v: 1, busy: 330, seed }), 'band', 1900, 0.6), v * 2.2);
/** Cloth: a towel, a jacket, a shoulder. */
export const cloth = (s, { v = 1 } = {}) => { const j = fresh()() * 7; return mul(filter(pink(s), 'band', (t) => 800 + 700 * Math.sin(t * 17 + j), 0.7), (t) => v * 1.1 * Math.sin(Math.min(1, t / s) * Math.PI) ** 1.3 * (0.75 + 0.25 * Math.sin(t * 57 + j))); };
/** Rubber on a gym floor. */
export const squeak = (s, { v = 1, f = 900 } = {}) => mul(filter(saws(s, (t) => f * (1 + 0.55 * Math.sin((t / s) * 2.6)) + 40 * Math.sin(t * TAU * 47), { voices: 2, spread: 0.01, vib: 0 }), 'band', f * 2, 2), (t) => v * 0.3 * env(s, 0.01, 0.05)(t));
/** Air brakes, or a door that opens. */
export const door = (s, { v = 1 } = {}) => mul(filter(noise(s), 'band', (t) => 5200 - 2600 * (t / s), 0.8), (t) => v * 0.55 * Math.min(1, t / 0.02) * Math.exp(-t * 4.5));
