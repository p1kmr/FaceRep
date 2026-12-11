// A soft lo-fi bed for the explainer reels (made in code, like page/sound.js, nothing recorded or downloaded): warm
// chords (Am7, Fmaj7, C, G), a round bass, a soft kick and snare, quiet hats, a light whoosh into each cut and a ding
// where the reel's cues ask. Quiet on purpose: the voice carries the reel (page/voice.js ducks it further under each
// line). Use it with REEL.makeSound = softBed. Returns one stereo AudioBuffer as long as the reel.

const RATE = 48000;
const CHORDS = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 67]]; // MIDI notes, one bar each
const ROOTS = [45, 41, 36, 43];
const hz = (m) => 440 * 2 ** ((m - 69) / 12);

export async function softBed(reel) {
  const bpm = reel.bedBpm ?? 84, beat = 60 / bpm, bar = beat * 4;
  const ctx = new OfflineAudioContext(2, Math.ceil(reel.seconds * RATE), RATE);
  const master = ctx.createGain();
  master.gain.value = 0.9;
  const warm = ctx.createBiquadFilter();
  warm.type = 'lowpass';
  warm.frequency.value = 5200;
  master.connect(warm).connect(ctx.destination);
  const s = { ctx, out: master, noise: noise(ctx) };
  const end = reel.cues.end ?? reel.seconds;
  for (let b = 0; b * bar < end; b++) {
    const t0 = b * bar, chord = CHORDS[b % 4];
    pad(s, t0, Math.min(bar, reel.seconds - t0) + 0.4, chord);
    bass(s, t0, hz(ROOTS[b % 4]), beat * 1.6);
    bass(s, t0 + beat * 2.5, hz(ROOTS[b % 4]), beat * 1.2);
    for (let i = 0; i < 8; i++) {
      const t = t0 + (i * beat) / 2;
      if (t >= end) break;
      if (i === 0 || i === 5) kick(s, t);
      if (i === 2 || i === 6) snare(s, t);
      hat(s, t + (i % 2 ? beat * 0.04 : 0), i % 2 ? 0.035 : 0.05);
    }
  }
  for (const t of reel.cues.cuts ?? []) whoosh(s, t);
  for (const t of reel.cues.dings ?? []) ding(s, t);
  return level(await ctx.startRendering());
}

function noise(ctx) {
  const b = ctx.createBuffer(1, RATE * 2, RATE), d = b.getChannelData(0);
  let x = 2024;
  for (let i = 0; i < d.length; i++) {
    x = (Math.imul(x, 1103515245) + 12345) | 0;
    d[i] = ((x >>> 0) / 2 ** 32) * 2 - 1;
  }
  return b;
}

// Peak at 0.5 (a bed, not a beat), a short fade in and a 1 s fade out.
function level(buffer) {
  let peak = 0;
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) for (const v of buffer.getChannelData(ch)) peak = Math.max(peak, Math.abs(v));
  const gain = peak > 0 ? 0.5 / peak : 1, n = buffer.length, fadeIn = 0.02 * RATE, fadeOut = 1 * RATE;
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    const d = buffer.getChannelData(ch);
    for (let i = 0; i < n; i++) d[i] *= gain * Math.min(1, i / fadeIn, (n - 1 - i) / fadeOut);
  }
  return buffer;
}

function pad({ ctx, out }, t, len, notes) {
  const f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = 'lowpass';
  f.frequency.setValueAtTime(900, t);
  f.frequency.linearRampToValueAtTime(1600, t + len * 0.5);
  f.frequency.linearRampToValueAtTime(900, t + len);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.11, t + 0.35);
  g.gain.setValueAtTime(0.11, t + len - 0.45);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  f.connect(g).connect(out);
  notes.forEach((m, i) => {
    for (const [type, detune, pan] of [['triangle', -6, -0.4], ['sine', 7, 0.4]]) {
      const o = ctx.createOscillator(), p = ctx.createStereoPanner();
      o.type = type;
      o.frequency.value = hz(m);
      o.detune.value = detune + i;
      p.pan.value = pan;
      o.connect(p).connect(f);
      o.start(t);
      o.stop(t + len + 0.05);
    }
  });
}

function bass({ ctx, out }, t, freq, len) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine';
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.32, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + len + 0.05);
}

function kick({ ctx, out }, t) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(110, t);
  o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.5, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + 0.4);
}

function burst({ ctx, out, noise: buf }, t, { type, freq, q = 1, peak, decay }) {
  const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = buf;
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + 0.003);
  g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
  src.connect(f).connect(g).connect(out);
  src.start(t, (t * 7.3) % 1.5);
  src.stop(t + decay + 0.05);
}

const snare = (s, t) => burst(s, t, { type: 'bandpass', freq: 1700, q: 0.7, peak: 0.16, decay: 0.16 });
const hat = (s, t, peak) => burst(s, t, { type: 'highpass', freq: 8000, peak, decay: 0.04 });

function whoosh({ ctx, out, noise: buf }, cut) {
  const t = cut - 0.28, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = buf;
  f.type = 'bandpass';
  f.Q.value = 1.1;
  f.frequency.setValueAtTime(400, t);
  f.frequency.exponentialRampToValueAtTime(4200, cut);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.14, cut - 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, cut + 0.08);
  src.connect(f).connect(g).connect(out);
  src.start(t, 0.3);
  src.stop(cut + 0.12);
}

function ding({ ctx, out }, t) {
  for (const [m, peak] of [[1, 0.12], [2, 0.05], [3.01, 0.025]]) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = 1318.5 * m;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.65);
  }
}
