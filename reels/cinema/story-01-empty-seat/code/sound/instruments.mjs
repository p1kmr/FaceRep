// The orchestra. Each player gives back one note as a mono sound; the desk puts it left or right and sends it to the hall.
import { SR, TAU, drive, env, fall, filter, fresh, hz, len, mix, mul, noise, pink, saws, tone, wave } from './dsp.mjs';

/** Long strings. a: how slowly they come in. swell: louder toward the end. bright: 0 to 1. */
export function strings(n, s, { a = 0.12, r = 0.25, bright = 0.5, trem = 0, swell = 0, slide = 0 } = {}) {
  const f = hz(n), total = s + r, at = slide ? (t) => f * 2 ** ((slide / 12) * Math.min(1, t / s)) : f;
  const x = saws(total, at, { voices: 6, spread: 0.0055, vib: 0.0035 }), cut = 900 + 3800 * bright;
  filter(x, 'low', (t) => cut * (0.55 + 0.45 * Math.min(1, t / (a + 0.2)) + swell * 0.6 * Math.min(1, t / s)), 0.6);
  filter(x, 'high', Math.max(60, f * 0.7), 0.6);
  const e = env(total, a, r), j = fresh()() * 6;
  return mul(x, (t) => 0.34 * e(t) * (1 + swell * (Math.min(1, t / s) - 0.5)) * (trem ? 0.62 + 0.38 * Math.sin(t * TAU * 13.3 + j) : 1));
}
/** Short strings: the engine of every chase. */
export function spic(n, { v = 1, s = 0.17 } = {}) {
  const f = hz(n), x = saws(s + 0.08, f, { voices: 5, spread: 0.006, vib: 0 });
  filter(x, 'low', (t) => (700 + 4200 * v) * Math.exp(-t * 9) + 500, 0.9);
  const bow = mul(filter(noise(0.05), 'band', 2600, 0.8), fall(0.012, 0.001));
  return mix(mul(x, (t) => 0.5 * v * Math.min(1, t / 0.006) * Math.exp(-t * 11)), mul(bow, 0.16 * v));
}
export function pizz(n, { v = 1, s = 0.9, damp = 0.994 } = {}) {
  const f = hz(n), m = Math.max(2, Math.round(SR / f)), r = fresh(), ring = Float32Array.from({ length: m }, () => r() * 2 - 1), o = new Float32Array(len(s));
  for (let k = 0; k < 2; k++) for (let i = 0; i < m; i++) ring[i] = (ring[i] + ring[(i + 1) % m]) / 2;
  for (let i = 0, j = 0; i < o.length; i++) { const nx = (j + 1) % m; o[i] = ring[j]; ring[j] = damp * 0.5 * (ring[j] + ring[nx]); j = nx; }
  return mul(o, (t) => 1.1 * v * Math.min(1, t / 0.001) * Math.exp(-t * 3.2));
}
/** Horns and trombones: the louder, the brighter. */
export function brass(n, s, { v = 0.7, a = 0.05, r = 0.16, scoop = 0.4, growl = 0 } = {}) {
  const f = hz(n), total = s + r, x = saws(total, (t) => f * 2 ** ((-scoop * Math.exp(-t * 26)) / 12), { voices: 3, spread: 0.0032, vib: 0.002, vibHz: 4.8 }), e = env(total, a, r);
  filter(x, 'low', (t) => 240 + (f * 1.6 + 4200 * v * v) * (0.35 + 0.65 * Math.min(1, t / (a * 2.4))) * (0.75 + 0.25 * e(t)), 0.85);
  if (growl) drive(x, 1 + growl * 3);
  return mul(x, (t) => 0.42 * v * e(t) * (0.82 + 0.18 * Math.exp(-t * 5)));
}
/** A choir without words: "ah" or "oh". */
export function choir(n, s, { a = 0.35, r = 0.6, vowel = 'ah', v = 0.7 } = {}) {
  const f = hz(n), total = s + r, src = saws(total, f, { voices: 7, spread: 0.009, vib: 0.007, vibHz: 5.0, drift: 0.004 }), forms = vowel === 'ah' ? [[730, 1, 5], [1150, 0.55, 6], [2700, 0.22, 8], [3400, 0.12, 8]] : [[430, 1, 5], [820, 0.5, 6], [2600, 0.12, 8]];
  const parts = forms.map(([c, g, q]) => mul(filter(Float32Array.from(src), 'band', c, q), g)), air = mul(filter(noise(total), 'band', 3200, 1.2), 0.018), body = mul(filter(src, 'low', 420, 0.7), 0.35), e = env(total, a, r);
  return mul(mix(...parts, air, body), (t) => 0.75 * v * e(t));
}
export function bell(n, { v = 1, s = 2.4, soft = 0.4 } = {}) { const f = hz(n); return wave(s, (t) => v * 0.34 * (Math.sin(TAU * f * t) * Math.exp(-t * 2.2) + soft * Math.sin(TAU * f * 2.756 * t) * Math.exp(-t * 6) + 0.25 * soft * Math.sin(TAU * f * 5.4 * t) * Math.exp(-t * 14)) * Math.min(1, t / 0.0015)); }
export function celesta(n, { v = 1, s = 1.4 } = {}) { const f = hz(n); return wave(s, (t) => v * 0.36 * Math.min(1, t / 0.002) * (Math.sin(TAU * f * t) * Math.exp(-t * 3.4) + 0.22 * Math.sin(TAU * f * 4 * t) * Math.exp(-t * 9))); }
/** A wooden reed: s seconds, sliding by `slide` half tones. It also speaks for the two of them. */
export function reed(n, s, { v = 0.7, slide = 0, a = 0.02, r = 0.07, hollow = 1, wah = 0, vib = 0.006 } = {}) {
  const f = hz(n), total = s + r, at = (t) => f * 2 ** ((slide * Math.min(1, t / s)) / 12) * (1 + vib * Math.min(1, t * 4) * Math.sin(t * TAU * 5.4)), e = env(total, a, r);
  let p = 0;
  const x = wave(total, (t) => { p += at(t) / SR; let o = 0; for (let h = 1; h <= 11; h++) o += (Math.sin(p * TAU * h) / h ** 1.15) * (h % 2 ? 1 : 1 - hollow * 0.85); return o; });
  filter(x, 'low', (t) => (900 + f * 2.5 + 1800 * v) * (wah ? 0.45 + 0.55 * Math.sin(Math.min(1, t / total) * Math.PI) : 1), 1.1);
  return mul(x, (t) => 0.3 * v * e(t));
}

// what is hit
export function boom({ v = 1, s = 2.6, from = 165, to = 43, dirt = 0.6 } = {}) {
  const x = tone(s, (t) => to + (from - to) * Math.exp(-t * 13)), hit = mul(filter(pink(0.5), 'low', 1500, 0.7), fall(0.045, 0.001)), knock = mul(tone(0.4, (t) => 95 + 160 * Math.exp(-t * 30)), fall(0.05, 0.001));
  return mul(drive(mix(mul(x, fall(s * 0.15, 0.003)), mul(hit, 1.6 * dirt), mul(knock, 0.6)), 2.2), v * 0.6); // a phone can't play the lowest part, so there is a knock above it
}
export function taiko(n = 'D2', { v = 1, s = 0.9 } = {}) {
  const f = hz(n), x = tone(s, (t) => f * (1 + 0.75 * Math.exp(-t * 34))), skin = mul(filter(noise(0.09), 'band', 420 + 500 * v, 0.7), fall(0.014, 0.0008)), rim = mul(filter(noise(0.03), 'band', 2400, 1), fall(0.005, 0.0005));
  return mul(drive(mix(mul(x, fall(0.13, 0.002)), mul(skin, 1.1), mul(rim, 0.35 * v)), 1.5), v * 0.8);
}
export function snare({ v = 1, s = 0.2 } = {}) { return mul(mix(mul(filter(noise(s), 'high', 1700, 0.7), fall(0.045, 0.001)), mul(tone(s, 190), (t) => 0.5 * Math.exp(-t * 32))), v * 0.4); }
export function crash({ v = 1, s = 2.6 } = {}) { const x = noise(s); filter(x, 'high', 3200, 0.6); return mul(x, (t) => v * 0.26 * Math.min(1, t / 0.002) * (0.5 * Math.exp(-t * 9) + 0.5 * Math.exp(-t * 1.7))); }
/** A cymbal that swells to a point. */
export function swell(s, { v = 1 } = {}) { const x = noise(s); filter(x, 'high', (t) => 5200 - 2600 * (t / s), 0.6); return mul(x, (t) => v * 0.26 * (t / s) ** 2.6); }
/** Tension that climbs: air and a tone together. */
export function riser(s, { v = 1, from = 110, to = 880 } = {}) {
  const u = (t) => (t / s) ** 1.6, air = filter(noise(s), 'band', (t) => 300 + 5200 * u(t), 1.6), cry = saws(s, (t) => from * (to / from) ** u(t), { voices: 5, spread: 0.012, vib: 0 });
  filter(cry, 'low', (t) => 500 + 3400 * u(t), 0.8);
  return mul(mix(mul(air, 0.75), mul(cry, 0.3)), (t) => v * 0.5 * (t / s) ** 2);
}
/** The big low horn of every trailer: several notes, one growl. */
export function braam(notes, s, { v = 1 } = {}) {
  const parts = notes.map((n) => { const x = saws(s, (t) => hz(n) * (1 - 0.012 * Math.exp(-t * 7)), { voices: 5, spread: 0.009, vib: 0.001 }); return filter(x, 'low', (t) => 180 + 2500 * v * Math.min(1, t / 0.05) * Math.exp(-t * 1.5), 1.1); });
  return mul(drive(mul(mix(...parts), 0.7), 2.2), (t) => 0.5 * v * Math.min(1, t / 0.018) * Math.min(1, (s - t) / (s * 0.6)));
}
/** What lies under everything. */
export function drone(n, s, { v = 0.5, a = 1.2, r = 1.2, open = 260 } = {}) { const x = mix(saws(s, hz(n), { voices: 4, spread: 0.004, vib: 0 }), mul(saws(s, hz(n) * 1.5, { voices: 3, spread: 0.005, vib: 0 }), 0.35)); filter(x, 'low', (t) => open * (1 + 0.4 * Math.sin(t * 0.9)), 0.9); return mul(mix(x, mul(tone(s, hz(n)), 0.25)), (t) => 0.42 * v * env(s, a, r)(t)); }
/** An old upright piano, played softly in the next room. v: how hard. */
export function piano(n, { v = 0.6, s = 3.2, felt = 0.5 } = {}) {
  const f = hz(n), r = fresh(), parts = [];
  for (let h = 1; h <= 14 && f * h < 9000; h++) { const st = Math.sqrt(1 + 0.00042 * h * h), g = Math.exp(-(h - 1) * (0.42 + felt * 0.5 - v * 0.28)) * (h === 7 ? 0.4 : 1); for (const d of [-0.0006, 0.0007]) parts.push([f * h * st * (1 + d * (0.6 + r() * 0.8)), g * 0.5, 0.55 + 0.28 * h + f / 700, r() * TAU]); }
  const x = wave(s, (t) => { let o = 0; for (const [fr, g, d, p] of parts) { const e = g * (0.72 * Math.exp(-t * d * 2.1) + 0.28 * Math.exp(-t * d * 0.55)); if (e > 1e-4) o += e * Math.sin(TAU * fr * t + p); } return o * Math.min(1, t / 0.004); });
  const hammer = mul(filter(noise(0.08), 'band', 900 + 700 * v, 1.1), fall(0.009, 0.001));
  return mul(mix(x, mul(hammer, 0.22)), (t) => 0.5 * v * Math.min(1, (s - t) / 0.25));
}
/** A warm electric bass, short. */
export function bass(n, s, { v = 0.8 } = {}) { const f = hz(n), x = saws(s + 0.06, f, { voices: 2, spread: 0.002, vib: 0 }); filter(x, 'low', (t) => 260 + 900 * v * Math.exp(-t * 7), 0.9); return mul(drive(mix(x, mul(tone(s + 0.06, f), 0.7)), 1.5), (t) => 0.5 * v * env(s + 0.06, 0.008, 0.06)(t)); }
/** The kick, the clap and the hat of the training part. */
export const kick = ({ v = 1 } = {}) => mul(drive(mix(mul(tone(0.34, (t) => 46 + 130 * Math.exp(-t * 34)), fall(0.075, 0.001)), mul(tone(0.03, 1500), fall(0.004, 0.0003))), 1.8), v * 0.8);
export const clap = ({ v = 1 } = {}) => mul(filter(noise(0.26), 'band', 1500, 0.8), (t) => v * 0.75 * (t < 0.011 ? Math.exp(-t * 260) : t < 0.022 ? Math.exp(-(t - 0.011) * 260) : Math.exp(-(t - 0.022) * 26)));
export const hat = ({ v = 1, open = 0 } = {}) => mul(filter(noise(0.05 + open * 0.2), 'high', 7200, 0.7), (t) => v * 0.3 * Math.exp(-t * (open ? 16 : 70)) * Math.min(1, t / 0.001));
