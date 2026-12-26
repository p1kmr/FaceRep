// Makes the film's sound:  node sound/make.mjs [--out=out]
//   music.wav + effects.wav, both 3 dB louder, = sound.wav, sample by sample: a voice can be laid over them later.
import { mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { SECONDS } from '../times.js';
import { Desk, SR, filter, len, wav } from './dsp.mjs';
import { cues } from './cues.mjs';
import { score } from './score.mjs';

const out = resolve(process.argv.find((a) => a.startsWith('--out='))?.slice(6) ?? 'out'), LUFS = -14, STEM = 10 ** (-3 / 20), CEILING = 10 ** (-2.3 / 20);
mkdirSync(out, { recursive: true });
const music = new Desk(SECONDS), effects = new Desk(SECONDS);
score(music); music.room({ size: 1.1, tail: 2.9, dark: 4800, gain: 0.95 });
cues(effects); effects.room({ size: 0.72, tail: 1.5, dark: 5600, gain: 0.8 });

/** How loud a stretch is: [from, to, gain], melting over 0.03 s. */
function shape(d, list, melt = 0.03) { for (const [a, b, g] of list) for (let i = Math.max(0, len(a) - len(melt)); i < Math.min(d.n, len(b) + len(melt)); i++) { const t = i / SR, m = Math.min(1, Math.max(0, (t - a + melt) / melt), Math.max(0, (b + melt - t) / melt)); d.L[i] *= 1 + (g - 1) * m; d.R[i] *= 1 + (g - 1) * m; } }
// the sofa is a pause; the park and the menu stay small; the last chord may ring
shape(music, [[0, 3.55, 1.35], [3.6, 8.38, 1.25], [8.4, 9.9, 0.7], [10.1, 11.78, 1.45], [23.0, 24.35, 1.2], [24.4, 27.7, 1.3]]);
shape(effects, [[0, 3.55, 0.85], [8.4, 11.8, 1.25]]);
/** A little more light on top, where a phone's speaker lives. */
function air(x, k) { const mid = filter(filter(Float32Array.from(x), 'high', 700, 0.6), 'low', 3200, 0.6), top = filter(Float32Array.from(x), 'high', 2400, 0.6); for (let i = 0; i < x.length; i++) x[i] += mid[i] * 0.35 * k + top[i] * 0.6 * k; }
for (const d of [music, effects]) for (const k of ['L', 'R']) { filter(d[k], 'high', 34, 0.7); air(d[k], d === music ? 1 : 0.4); for (let i = d.n - len(0.25); i < d.n; i++) d[k][i] *= (d.n - i) / len(0.25); }

/** The very highest peaks are rounded, like tape does it: then the hand below has less to do. */
function tape(x, from = 0.62, top = 1.08) { for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > from) x[i] = Math.sign(x[i]) * (from + (top - from) * Math.tanh((a - from) / (top - from))); } }
for (const d of [music, effects]) { tape(d.L); tape(d.R); }

const loud = (L, R) => { const f = join(out, 'measure.wav'); writeFileSync(f, wav(L, R)); const text = execFileSync('sh', ['-c', `ffmpeg -hide_banner -nostats -i '${f}' -af ebur128=peak=true -f null - 2>&1 | tail -20; rm '${f}'`]).toString(); return { lufs: +/I:\s+(-?[\d.]+) LUFS/.exec(text)[1], peak: +/Peak:\s+(-?[\d.]+) dBFS/.exec(text)[1], range: +/LRA:\s+(-?[\d.]+) LU/.exec(text)[1] }; };
/** A soft hand on the volume: it looks 4 ms ahead, and turns both down together, so that nothing clips. */
function hands(gain) {
  const n = music.n, need = new Float32Array(n), look = len(0.004), back = Math.exp(-1 / (SR * 0.11));
  for (let i = 0; i < n; i++) { const p = Math.max(Math.abs(music.L[i] + effects.L[i]), Math.abs(music.R[i] + effects.R[i])) * gain; need[i] = p > CEILING ? CEILING / p : 1; }
  const g = new Float32Array(n), low = new Float32Array(n); let hold = 1; const q = [];
  for (let i = 0; i < n + look; i++) { if (i < n) { while (q.length && need[q.at(-1)] >= need[i]) q.pop(); q.push(i); } if (q[0] < i - look * 2) q.shift(); if (i >= look) low[i - look] = need[q[0]]; }
  for (let i = 0; i < n; i++) { hold = low[i] < hold ? low[i] : 1 - (1 - hold) * back; hold = Math.min(hold, low[i]); g[i] = hold; }
  let sum = 0; const w = look, s = new Float32Array(n); // smooth the steps
  for (let i = 0; i < n; i++) { sum += g[i]; if (i >= w) sum -= g[i - w]; s[Math.max(0, i - (w >> 1))] = sum / Math.min(w, i + 1); }
  for (let i = n - (w >> 1); i < n; i++) s[i] = g[i];
  return s;
}
const both = (gain, g) => [0, 1].map((c) => { const a = c ? music.R : music.L, b = c ? effects.R : effects.L, o = new Float32Array(a.length); for (let i = 0; i < o.length; i++) o[i] = (a[i] + b[i]) * gain * g[i]; return o; });
const ones = new Float32Array(music.n).fill(1);
let gain = 0.4 * 10 ** ((LUFS - loud(...both(0.4, ones)).lufs) / 20), g, m;
for (let k = 0; k < 6; k++) { g = hands(gain); m = loud(...both(gain, g)); if (Math.abs(m.lufs - LUFS) < 0.1) break; gain *= 10 ** ((LUFS - m.lufs) / 20); }
for (const [name, d] of [['music', music], ['effects', effects]]) { const [L, R] = [d.L, d.R].map((x) => x.map((v, i) => v * gain * g[i] * STEM)); writeFileSync(join(out, `${name}.wav`), wav(L, R)); console.log(name, JSON.stringify(loud(L, R))); }
writeFileSync(join(out, 'sound.wav'), wav(...both(gain, g)));
let most = 1, when = 0; g.forEach((v, i) => { if (v < most) { most = v; when = i / SR; } });
console.log(`sound ${JSON.stringify(m)}  gain ${gain.toFixed(3)}, the most it was turned down: ${(20 * Math.log10(most)).toFixed(1)} dB, at ${when.toFixed(2)} s`);
const hard = []; for (let s = 0; s < SECONDS; s += 0.25) { let low = 1; for (let i = len(s); i < len(s + 0.25) && i < g.length; i++) low = Math.min(low, g[i]); if (low < 0.63) hard.push(`${s}:${(20 * Math.log10(low)).toFixed(1)}`); }
console.log(`more than 4 dB down at ${hard.join(' ') || 'no moment'}`);
