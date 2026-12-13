// The camera reels' sound (reels/page/camera): page/sound.js's phonk beat and its cues, plus a camera's own noises,
// all made in code: a double focus beep (cues.beeps), the shutter's double click (cues.shutters), a digital glitch
// (cues.glitches) and a print crumpled into the bin (cues.crumples). Use it as REEL.makeSound; the voice goes on top
// as usual (page/voice.js ducks all of this under each line).

import { makeSound } from '/page/sound.js';

function noise(ctx) {
  const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0);
  let x = 24680;
  for (let i = 0; i < d.length; i++) {
    x = (Math.imul(x, 1103515245) + 12345) | 0;
    d[i] = ((x >>> 0) / 2 ** 32) * 2 - 1;
  }
  return b;
}

function env(param, t, peak, attack, decay) {
  param.setValueAtTime(0.0001, t);
  param.exponentialRampToValueAtTime(peak, t + attack);
  param.exponentialRampToValueAtTime(0.0001, t + attack + decay);
}

function burst(s, t, { type, freq, q = 1, peak, decay }) {
  const src = s.ctx.createBufferSource(), f = s.ctx.createBiquadFilter(), g = s.ctx.createGain();
  src.buffer = s.noise;
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  env(g.gain, t, peak, 0.001, decay);
  src.connect(f).connect(g).connect(s.out);
  src.start(t, (t * 3.7) % 0.8);
  src.stop(t + decay + 0.03);
}

function tone(s, t, { type = 'sine', freq, to = freq, peak, decay, attack = 0.002 }) {
  const o = s.ctx.createOscillator(), g = s.ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to !== freq) o.frequency.exponentialRampToValueAtTime(to, t + decay);
  env(g.gain, t, peak, attack, decay);
  o.connect(g).connect(s.out);
  o.start(t);
  o.stop(t + attack + decay + 0.02);
}

const beep = (s, t) => [0, 0.11].forEach((d) => tone(s, t + d, { freq: 2650, peak: 0.22, decay: 0.06, attack: 0.004 }));

// The shutter: two clicks 70 ms apart, a bright tick on a short low knock.
function shutter(s, t) {
  for (const [d, k, f] of [[0, 1, 2600], [0.07, 0.8, 3400]]) {
    burst(s, t + d, { type: 'bandpass', freq: f, q: 0.9, peak: 0.95 * k, decay: 0.035 });
    burst(s, t + d, { type: 'highpass', freq: 7000, peak: 0.45 * k, decay: 0.014 });
    tone(s, t + d, { freq: 240, to: 110, peak: 0.5 * k, decay: 0.045 });
  }
}

// The glitch: a stutter of square-wave blips and noise for 0.32 s.
function glitch(s, t) {
  [1800, 320, 2500, 610, 1250, 3300, 460, 930].forEach((f, i) => {
    tone(s, t + i * 0.04, { type: 'square', freq: f, peak: 0.16, decay: 0.03 });
    if (i % 3 === 0) burst(s, t + i * 0.04, { type: 'bandpass', freq: 1100, q: 0.7, peak: 0.4, decay: 0.035 });
  });
}

// A print crumpled into the bin: ten quick crackles.
function crumple(s, t) {
  [4200, 1900, 3100, 2500, 5200, 1500, 3700, 2200, 4600, 2900].forEach((f, i) => {
    burst(s, t + i * 0.032 + (i % 3) * 0.006, { type: 'bandpass', freq: f, q: 1.4, peak: 0.42, decay: 0.022 });
  });
}

export async function cameraSound(reel) {
  const beat = await makeSound(reel);
  const ctx = new OfflineAudioContext(2, beat.length, beat.sampleRate);
  const bed = ctx.createBufferSource();
  bed.buffer = beat;
  bed.connect(ctx.destination);
  bed.start(0);
  const s = { ctx, out: ctx.destination, noise: noise(ctx) };
  for (const t of reel.cues.beeps ?? []) beep(s, t);
  for (const t of reel.cues.shutters ?? []) shutter(s, t);
  for (const t of reel.cues.glitches ?? []) glitch(s, t);
  for (const t of reel.cues.crumples ?? []) crumple(s, t);
  const out = await ctx.startRendering();
  let peak = 0;
  for (let ch = 0; ch < out.numberOfChannels; ch++) for (const v of out.getChannelData(ch)) peak = Math.max(peak, Math.abs(v));
  if (peak > 0.9) for (let ch = 0; ch < out.numberOfChannels; ch++) {
    const d = out.getChannelData(ch);
    for (let i = 0; i < d.length; i++) d[i] *= 0.9 / peak;
  }
  return out;
}
