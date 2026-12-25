// Comic sound effects made in code (no recordings, no AI). Each is (s, t, options): s is { ctx, out, noise }, t the second it starts.

const env = (p, t, peak, attack, decay) => { p.setValueAtTime(0.0001, t); p.exponentialRampToValueAtTime(peak, t + attack); p.exponentialRampToValueAtTime(0.0001, t + attack + decay); };
// A tone: from freq to `to` in `glide` s, at `peak`, dying out in `decay` s.
function tone(s, t, { type = 'sine', freq, to = freq, glide = 0.1, peak = 0.3, attack = 0.004, decay = 0.3, pan = 0, out = s.out }) {
  const o = s.ctx.createOscillator(), g = s.ctx.createGain(), p = s.ctx.createStereoPanner();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to !== freq) o.frequency.exponentialRampToValueAtTime(to, t + glide);
  env(g.gain, t, peak, attack, decay);
  p.pan.value = pan;
  o.connect(g).connect(p).connect(out);
  o.start(t);
  o.stop(t + attack + decay + 0.02);
  return o;
}
// Noise through a filter that may move.
function hiss(s, t, { type = 'bandpass', freq, to = freq, glide = 0.1, q = 1, peak = 0.3, attack = 0.002, decay = 0.2, from = (t * 5.7) % 1.4, pan = 0 }) {
  const n = s.ctx.createBufferSource(), f = s.ctx.createBiquadFilter(), g = s.ctx.createGain(), p = s.ctx.createStereoPanner();
  n.buffer = s.noise;
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(freq, t);
  if (to !== freq) f.frequency.exponentialRampToValueAtTime(to, t + glide);
  env(g.gain, t, peak, attack, decay);
  p.pan.value = pan;
  n.connect(f).connect(g).connect(p).connect(s.out);
  n.start(t, from);
  n.stop(t + attack + decay + 0.02);
}

/** A bubble bursts. */
export function pop(s, t) {
  tone(s, t, { freq: 420, to: 1500, glide: 0.05, peak: 0.825, decay: 0.07 });
  hiss(s, t + 0.03, { type: 'highpass', freq: 3000, peak: 0.45, decay: 0.05 });
}
/** Wrong answer: two buzzing notes, the second lower. low: one deep one. */
export function buzzer(s, t, { low = false } = {}) {
  for (const [d, f, len] of low ? [[0, 98, 0.34]] : [[0, 150, 0.12], [0.15, 112, 0.26]]) for (const m of [1, 1.013, 2.01]) {
    tone(s, t + d, { type: 'square', freq: f * m, peak: 0.187, attack: 0.006, decay: len });
  }
}
/** One tick with a marker: a short scratch in two strokes and a small note, higher each time (up). */
export function marker(s, t, { up = 0 } = {}) {
  hiss(s, t, { freq: 2600, to: 3600, glide: 0.04, q: 3, peak: 0.672, decay: 0.035 });
  hiss(s, t + 0.045, { freq: 3400, to: 5200, glide: 0.05, q: 3, peak: 0.8, decay: 0.055 });
  tone(s, t + 0.05, { type: 'triangle', freq: 660 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26][up % 12] / 12), peak: 0.208, decay: 0.12 });
}
/** Asleep: in through the nose, out with a whistle. */
export function snore(s, t, { len = 1.3 } = {}) {
  const half = len / 2, o = s.ctx.createOscillator(), trem = s.ctx.createOscillator(), depth = s.ctx.createGain(), g = s.ctx.createGain(), f = s.ctx.createBiquadFilter();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(74, t);
  o.frequency.linearRampToValueAtTime(96, t + half);
  trem.frequency.value = 23;
  depth.gain.value = 0.16;
  f.type = 'lowpass';
  f.frequency.value = 900;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.26, t + half * 0.75);
  g.gain.linearRampToValueAtTime(0.0001, t + half);
  trem.connect(depth).connect(g.gain);
  o.connect(f).connect(g).connect(s.out);
  for (const x of [o, trem]) { x.start(t); x.stop(t + half); }
  tone(s, t + half + 0.02, { freq: 1500, to: 820, glide: half * 0.8, peak: 0.12, attack: 0.08, decay: half * 0.8 });
  hiss(s, t + half + 0.02, { freq: 1600, to: 900, glide: half * 0.8, q: 2, peak: 0.12, attack: 0.08, decay: half * 0.8 });
}
/** A funeral on a small church organ: one minor chord in the rhythm of a slow march (long, long, short, long), as long as len. */
export function funeral(s, t, { len = 2 } = {}) {
  const b = len / 4.1, notes = [[0, 0.82], [1, 0.58], [1.75, 0.17], [2, 1.95]];
  for (const [at, dur] of notes) for (const [m, level] of [[1, 0.15], [2, 0.1], [3, 0.045], [4, 0.05], [1.189, 0.07], [1.498, 0.07], [0.5, 0.17]]) {
    const o = s.ctx.createOscillator(), g = s.ctx.createGain(), a = t + at * b, z = a + dur * b;
    o.type = m === 0.5 ? 'triangle' : 'sine';
    o.frequency.value = 233.08 * m;
    g.gain.setValueAtTime(0.0001, a);
    g.gain.linearRampToValueAtTime(level * 1.35, a + 0.012);
    g.gain.linearRampToValueAtTime(level, a + 0.05);
    g.gain.setValueAtTime(level, Math.max(a + 0.055, z - 0.03));
    g.gain.linearRampToValueAtTime(0.0001, z);
    o.connect(g).connect(s.out);
    o.start(a);
    o.stop(z + 0.01);
  }
}
/** A church bell, once. */
export function bell(s, t) {
  for (const [m, peak, decay] of [[0.5, 0.2, 1.6], [1, 0.26, 1.2], [1.19, 0.15, 0.9], [1.5, 0.1, 0.8], [2, 0.12, 0.7], [2.74, 0.07, 0.4], [3.76, 0.05, 0.25]]) tone(s, t, { freq: 294 * m, peak, attack: 0.003, decay });
}
/** A shovelful of earth lands. */
export function dirt(s, t) {
  tone(s, t, { freq: 120, to: 48, glide: 0.12, peak: 0.75, decay: 0.2 });
  hiss(s, t, { type: 'lowpass', freq: 1500, to: 300, glide: 0.18, peak: 0.75, decay: 0.2 });
  for (let i = 0; i < 6; i++) hiss(s, t + 0.05 + i * 0.035, { freq: 1200 + (i * 700) % 1900, q: 4, peak: 0.24, decay: 0.03, pan: i % 2 ? 0.5 : -0.5 });
}
/** Lightning close by. */
export function thunder(s, t) {
  hiss(s, t, { type: 'highpass', freq: 1800, peak: 0.5, decay: 0.12 });
  hiss(s, t + 0.03, { type: 'lowpass', freq: 900, to: 120, glide: 0.9, peak: 0.85, attack: 0.02, decay: 1.15 });
  hiss(s, t + 0.22, { type: 'lowpass', freq: 500, to: 90, glide: 0.8, peak: 0.6, attack: 0.05, decay: 0.9, from: 0.4 });
}
/** The ground breaks open: a thump, stones, and something shooting up. */
export function burst(s, t) {
  tone(s, t, { freq: 190, to: 34, glide: 0.3, peak: 1, decay: 0.5 });
  tone(s, t, { type: 'sawtooth', freq: 170, to: 760, glide: 0.24, peak: 0.16, attack: 0.02, decay: 0.26 });
  hiss(s, t, { type: 'lowpass', freq: 4200, to: 500, glide: 0.35, peak: 0.8, decay: 0.42 });
  for (let i = 0; i < 12; i++) hiss(s, t + 0.16 + i * 0.05, { freq: 900 + (i * 830) % 2600, q: 5, peak: 0.3 * (1 - i / 14), decay: 0.035, pan: ((i * 7) % 5) / 2.5 - 0.8 });
}
/** A spring. */
export function boing(s, t) {
  const o = s.ctx.createOscillator(), wob = s.ctx.createOscillator(), depth = s.ctx.createGain(), g = s.ctx.createGain();
  o.type = 'triangle';
  o.frequency.setValueAtTime(190, t);
  o.frequency.exponentialRampToValueAtTime(430, t + 0.5);
  wob.frequency.setValueAtTime(24, t);
  wob.frequency.exponentialRampToValueAtTime(9, t + 0.5);
  depth.gain.setValueAtTime(95, t);
  depth.gain.exponentialRampToValueAtTime(8, t + 0.5);
  env(g.gain, t, 0.5, 0.004, 0.52);
  wob.connect(depth).connect(o.frequency);
  o.connect(g).connect(s.out);
  for (const x of [o, wob]) { x.start(t); x.stop(t + 0.56); }
}
/** A rubber sole. */
export function squeak(s, t) {
  tone(s, t, { type: 'triangle', freq: 1150, to: 1900, glide: 0.06, peak: 0.384, decay: 0.09 });
  tone(s, t + 0.11, { type: 'triangle', freq: 1500, to: 1050, glide: 0.08, peak: 0.288, decay: 0.09 });
}
/** Ticks that get faster and higher over len seconds: a counter running up. */
export function roll(s, t, { len = 0.8, soft = false } = {}) {
  const n = Math.round(len * 24);
  for (let i = 0; i < n; i++) {
    const x = i / n, at = t + len * (1 - (1 - x) ** 0.8);
    tone(s, at, { type: 'square', freq: 500 + 900 * x, peak: soft ? 0.09 : 0.18, attack: 0.001, decay: 0.025, pan: i % 2 ? 0.25 : -0.25 });
  }
  if (!soft) tone(s, t, { type: 'sawtooth', freq: 160, to: 640, glide: len, peak: 0.18, attack: len * 0.9, decay: 0.08 });
}
/** A loaded barbell hits the floor. */
export function clang(s, t) {
  tone(s, t, { freq: 130, to: 36, glide: 0.2, peak: 1, decay: 0.45 });
  hiss(s, t, { type: 'lowpass', freq: 2400, to: 300, glide: 0.2, peak: 0.6, decay: 0.22 });
  for (const [f, peak, decay] of [[523, 0.16, 0.7], [817, 0.13, 0.55], [1244, 0.1, 0.45], [1893, 0.08, 0.3], [2731, 0.05, 0.2]]) for (const d of [0, 0.17]) tone(s, t + d, { type: 'triangle', freq: f * (1 + d * 0.02), peak: peak * (d ? 0.45 : 1), attack: 0.001, decay });
}
/** A slide whistle, down (or up). */
export function slide(s, t, { len = 0.4, up = false } = {}) {
  const [a, b] = up ? [620, 1900] : [1900, 520];
  tone(s, t, { freq: a, to: b, glide: len, peak: 0.42, attack: 0.02, decay: len });
  tone(s, t, { freq: a * 2, to: b * 2, glide: len, peak: 0.06, attack: 0.02, decay: len });
  hiss(s, t, { freq: a, to: b, glide: len, q: 6, peak: 0.12, attack: 0.02, decay: len });
}
/** One short ring of an alarm clock, a step higher each time (up). */
export function ring(s, t, { up = 0 } = {}) {
  const f = 1240 * 2 ** ([0, 2, 4, 5, 7, 9, 12][up % 7] / 12);
  for (let i = 0; i < 4; i++) for (const [m, peak] of [[1, 0.16], [2.76, 0.07]]) tone(s, t + i * 0.034, { freq: f * m, peak, attack: 0.001, decay: 0.09 });
}
/** A flame catches. */
export function flame(s, t) {
  hiss(s, t, { type: 'lowpass', freq: 300, to: 2600, glide: 0.25, peak: 0.924, attack: 0.18, decay: 0.45 });
}
/** A crow says something about it. */
export function caw(s, t) {
  for (const d of [0, 0.26]) {
    tone(s, t + d, { type: 'sawtooth', freq: 640, to: 430, glide: 0.18, peak: 0.2, attack: 0.02, decay: 0.19 });
    tone(s, t + d, { type: 'square', freq: 655, to: 455, glide: 0.18, peak: 0.1, attack: 0.02, decay: 0.17 });
    hiss(s, t + d, { freq: 1700, to: 1100, glide: 0.18, q: 2.5, peak: 0.75, attack: 0.02, decay: 0.18 });
  }
}
/** Wings, going away. */
export function wings(s, t) {
  for (let i = 0; i < 6; i++) hiss(s, t + i * 0.095, { type: 'lowpass', freq: 1500, to: 380, glide: 0.07, peak: 0.6 * (1 - i / 7), attack: 0.012, decay: 0.07, pan: -0.5 });
}
/** A tongue over the lips: a small wet flick, up and off. (050) */
export function lick(s, t) {
  tone(s, t, { freq: 260, to: 760, glide: 0.16, peak: 0.5, attack: 0.03, decay: 0.17 });
  tone(s, t, { type: 'triangle', freq: 520, to: 1500, glide: 0.16, peak: 0.14, attack: 0.03, decay: 0.16 });
  hiss(s, t + 0.02, { freq: 900, to: 2600, glide: 0.16, q: 3, peak: 0.4, attack: 0.04, decay: 0.13 });
  tone(s, t + 0.2, { freq: 980, to: 460, glide: 0.05, peak: 0.4, decay: 0.06 });
}
/** Something drops into water. (050) */
export function splash(s, t) {
  tone(s, t, { freq: 300, to: 90, glide: 0.12, peak: 0.5, decay: 0.16 });
  hiss(s, t, { freq: 1800, to: 700, glide: 0.3, q: 0.8, peak: 0.9, attack: 0.01, decay: 0.34 });
  for (let i = 0; i < 5; i++) tone(s, t + 0.14 + i * 0.07, { freq: 620 + ((i * 370) % 640), to: 1300 + ((i * 210) % 500), glide: 0.05, peak: 0.24, decay: 0.06, pan: i % 2 ? 0.4 : -0.4 });
}
/** Water on a hot stone, for len seconds. (050) */
export function sizzle(s, t, { len = 0.8 } = {}) {
  hiss(s, t, { type: 'highpass', freq: 2600, to: 5200, glide: len, peak: 0.42, attack: 0.05, decay: len });
  for (let i = 0; i < len * 16; i++) hiss(s, t + 0.04 + i / 16, { freq: 3000 + ((i * 1700) % 3600), q: 6, peak: 0.34, decay: 0.02, pan: ((i * 3) % 5) / 2.5 - 0.8 });
}
/** Nobody for miles: wind, and a lonely whistle of three notes, for len seconds. (050) */
export function desert(s, t, { len = 2 } = {}) {
  hiss(s, t, { freq: 380, to: 760, glide: len * 0.45, q: 1.6, peak: 0.6, attack: len * 0.4, decay: len * 0.55, from: 0 });
  for (const [at, f, dur, peak] of [[0, 1046.5, 0.2, 0.26], [0.17, 1244.5, 0.2, 0.26], [0.34, 932.3, 0.6, 0.32]]) {
    const a = t + at * len, o = s.ctx.createOscillator(), wob = s.ctx.createOscillator(), depth = s.ctx.createGain(), g = s.ctx.createGain();
    o.frequency.setValueAtTime(f * 0.94, a);
    o.frequency.exponentialRampToValueAtTime(f, a + 0.05);
    wob.frequency.value = 6;
    depth.gain.value = f * 0.012;
    env(g.gain, a, peak, 0.04, dur * len);
    wob.connect(depth).connect(o.frequency);
    o.connect(g).connect(s.out);
    for (const x of [o, wob]) { x.start(a); x.stop(a + dur * len + 0.06); }
  }
}
/** Dry earth cracks, for len seconds. (050) */
export function crackle(s, t, { len = 0.5 } = {}) {
  const n = Math.max(3, Math.round(len * 18));
  for (let i = 0; i < n; i++) {
    const at = t + (len * (i + ((i * 7) % 5) / 9)) / n, f = 700 + ((i * 910) % 1900);
    hiss(s, at, { freq: f, q: 2, peak: i % 3 ? 0.55 : 0.95, decay: 0.035, pan: ((i * 7) % 5) / 2.5 - 0.8 });
    tone(s, at, { type: 'square', freq: f * 0.32, to: f * 0.16, glide: 0.03, peak: 0.16, attack: 0.001, decay: 0.035 });
  }
}
/** A referee's whistle, short; up makes it a step higher each time. (050) */
export function referee(s, t, { up = 0, len = 0.26 } = {}) {
  const f = 2350 * 2 ** ((up * 2) / 12);
  for (const [m, peak] of [[1, 0.22], [1.06, 0.18], [2, 0.05]]) {
    const o = s.ctx.createOscillator(), trill = s.ctx.createOscillator(), depth = s.ctx.createGain(), g = s.ctx.createGain();
    o.type = 'triangle';
    o.frequency.value = f * m;
    trill.frequency.value = 38;
    depth.gain.value = 130;
    env(g.gain, t, peak, 0.012, len);
    trill.connect(depth).connect(o.frequency);
    o.connect(g).connect(s.out);
    for (const x of [o, trill]) { x.start(t); x.stop(t + len + 0.03); }
  }
  hiss(s, t, { freq: f, q: 2, peak: 0.4, attack: 0.012, decay: len });
}
/** Something smooth slides over something smooth, up or down. (050) */
export function glide(s, t, { len = 0.5, up = true } = {}) {
  const [a, b] = up ? [420, 980] : [980, 420];
  tone(s, t, { type: 'triangle', freq: a, to: b, glide: len, peak: 0.3, attack: 0.05, decay: len });
  hiss(s, t, { freq: a * 3, to: b * 3, glide: len, q: 2.5, peak: 0.42, attack: 0.05, decay: len });
}
/** Mwah. (050) */
export function kiss(s, t) {
  tone(s, t, { type: 'triangle', freq: 640, to: 1250, glide: 0.13, peak: 0.36, attack: 0.03, decay: 0.11 });
  hiss(s, t + 0.13, { freq: 2300, to: 1200, glide: 0.04, q: 1.4, peak: 1, decay: 0.05 });
  tone(s, t + 0.13, { freq: 1500, to: 520, glide: 0.06, peak: 0.55, decay: 0.09 });
}
/** Little feet run away, for len seconds. (050) */
export function feet(s, t, { len = 0.6 } = {}) {
  for (let i = 0; i < len * 14; i++) tone(s, t + i / 14, { type: 'triangle', freq: i % 2 ? 620 : 780, to: 300, glide: 0.03, peak: 0.42 * (1 - (0.5 * i) / (len * 14)), attack: 0.001, decay: 0.04, pan: -0.6 * (i / (len * 14)) });
}
/** Something rubber is squeezed: a creak that climbs over len seconds. */
export function stretch(s, t, { len = 0.3 } = {}) {
  const n = Math.max(4, Math.round(len * 46));
  for (let i = 0; i < n; i++) { const x = i / n; tone(s, t + len * x, { type: 'sawtooth', freq: 260 + 620 * x * x, to: 300 + 760 * x * x, glide: 0.018, peak: 0.34 + 0.16 * x, attack: 0.002, decay: 0.022 }); }
  hiss(s, t, { freq: 900, to: 2600, glide: len, q: 5, peak: 0.5, attack: len * 0.6, decay: len * 0.4 });
}
/** A muscle pops up: a thump and a proud brass note, a step higher each time (up). */
export function flex(s, t, { up = 0 } = {}) {
  const f = 146.83 * 2 ** ([0, 3, 7, 12][up % 4] / 12);
  tone(s, t, { freq: 170, to: 46, glide: 0.14, peak: 0.9, decay: 0.26 });
  for (const [m, peak] of [[1, 0.27], [2, 0.2], [3, 0.13], [4, 0.07]]) tone(s, t + 0.01, { type: 'sawtooth', freq: f * m * 0.94, to: f * m, glide: 0.05, peak, attack: 0.02, decay: 0.34 });
}
/** A lift arrives: ding, dong. */
export function lift(s, t) {
  for (const [d, f] of [[0, 1318.5], [0.17, 1046.5]]) for (const [m, peak] of [[1, 0.34], [2.76, 0.08]]) tone(s, t + d, { freq: f * m, peak, attack: 0.002, decay: 0.5 });
}
/** Teeth that chatter with cold. */
export function chatter(s, t, { len = 0.7 } = {}) {
  for (let i = 0; i * 0.052 < len; i++) { hiss(s, t + i * 0.052, { freq: i % 2 ? 2300 : 1800, q: 5, peak: 1.9, attack: 0.001, decay: 0.03, pan: i % 2 ? 0.25 : -0.25 }); tone(s, t + i * 0.052, { type: 'square', freq: i % 2 ? 720 : 610, peak: 0.3, attack: 0.001, decay: 0.024 }); }
}
/** A post is knocked into the ground, twice. */
export function hammer(s, t) {
  for (const [d, k] of [[0, 1], [0.16, 0.8]]) { tone(s, t + d, { freq: 210, to: 90, glide: 0.06, peak: 0.8 * k, decay: 0.12 }); tone(s, t + d, { type: 'triangle', freq: 980, to: 760, glide: 0.04, peak: 0.3 * k, attack: 0.001, decay: 0.06 }); hiss(s, t + d, { freq: 2200, q: 1.5, peak: 0.5 * k, attack: 0.001, decay: 0.04 }); }
}
/** Small steps, one every gap seconds. */
export function steps(s, t, { len = 0.8, gap = 0.13 } = {}) {
  for (let i = 0; i * gap < len; i++) tone(s, t + i * gap, { type: 'triangle', freq: i % 2 ? 520 : 430, to: i % 2 ? 330 : 280, glide: 0.04, peak: 0.42, attack: 0.002, decay: 0.06, pan: -0.5 * ((i * gap) / len) });
}

// ---- Ice and water, for 051 ----
/** Ice cracks: dry snaps that run away. big: a deep one under them. */
export function iceCrack(s, t, { big = false } = {}) {
  for (const [d, f, peak] of [[0, 3400, 0.95], [0.035, 5200, 0.7], [0.06, 2600, 0.8], [0.11, 4300, 0.5], [0.17, 6100, 0.4]]) {
    hiss(s, t + d, { freq: f, q: 2.2, peak, attack: 0.001, decay: 0.03, pan: d * 6 - 0.4 });
    tone(s, t + d, { type: 'triangle', freq: f * 0.42, to: f * 0.2, glide: 0.03, peak: peak * 0.35, attack: 0.001, decay: 0.04 });
  }
  if (big) { tone(s, t, { freq: 210, to: 52, glide: 0.14, peak: 0.8, decay: 0.24 }); hiss(s, t, { type: 'lowpass', freq: 1500, to: 260, glide: 0.2, peak: 0.6, decay: 0.24 }); }
}
/** A big block of ice flies apart: a thump, the crash, and splinters that ring as they land. */
export function iceBreak(s, t) {
  tone(s, t, { freq: 170, to: 38, glide: 0.25, peak: 0.75, decay: 0.42 });
  hiss(s, t, { type: 'highpass', freq: 2200, peak: 0.7, decay: 0.3 });
  hiss(s, t + 0.02, { freq: 5200, to: 2600, glide: 0.4, q: 0.8, peak: 0.6, decay: 0.45 });
  for (let i = 0; i < 20; i++) { const f = 2100 + (i * 1373) % 4200, d = 0.05 + i * 0.034; tone(s, t + d, { freq: f, to: f * 0.97, peak: 0.2 * (1 - i / 26), attack: 0.001, decay: 0.13, pan: ((i * 7) % 9) / 4.5 - 0.9 }); }
}
/** Something big goes into the water, or comes out of it. out: brighter, with drops falling back. */
export function dunk(s, t, { out = false, k = 1 } = {}) {
  tone(s, t, { freq: out ? 130 : 240, to: out ? 260 : 60, glide: 0.16, peak: 0.6 * k, decay: 0.2 });
  hiss(s, t, { freq: out ? 900 : 2600, to: out ? 2800 : 700, glide: 0.3, q: 0.7, peak: 1 * k, attack: 0.012, decay: 0.42 });
  hiss(s, t + 0.05, { type: 'highpass', freq: 3800, peak: 0.4 * k, attack: 0.03, decay: 0.34 });
  for (let i = 0; i < 6; i++) tone(s, t + 0.22 + i * 0.055, { freq: 620 + (i * 410) % 900, to: 1150 + (i * 410) % 900, glide: 0.035, peak: 0.2 * k, attack: 0.002, decay: 0.05, pan: i % 2 ? 0.5 : -0.5 });
}
/** One small thing drops into the water. */
export function plop(s, t) {
  tone(s, t, { freq: 300, to: 1100, glide: 0.07, peak: 0.6, attack: 0.003, decay: 0.09 });
  hiss(s, t + 0.02, { freq: 2200, q: 1, peak: 0.45, decay: 0.12 });
}
/** Teeth that chatter. */
export function teeth(s, t, { len = 0.6 } = {}) {
  for (let i = 0; i * 0.052 < len; i++) { hiss(s, t + i * 0.052, { freq: i % 2 ? 2500 : 1900, q: 5, peak: 0.95, attack: 0.001, decay: 0.022 }); tone(s, t + i * 0.052, { type: 'triangle', freq: i % 2 ? 1250 : 980, peak: 0.3, attack: 0.001, decay: 0.022 }); }
}
/** Bubbles from somebody whose head is in the water. */
export function bubbling(s, t, { len = 0.7 } = {}) {
  for (let i = 0; i * 0.062 < len; i++) { const f = 240 + (i * 173) % 330; tone(s, t + i * 0.062, { freq: f, to: f * 2.3, glide: 0.045, peak: 0.5, attack: 0.003, decay: 0.05, pan: i % 2 ? 0.3 : -0.3 }); }
}
/** Cheeks (or a balloon) fill up in one go. */
export function inflate(s, t, { len = 0.4 } = {}) {
  tone(s, t, { type: 'sawtooth', freq: 150, to: 520, glide: len, peak: 0.3, attack: len * 0.3, decay: len * 0.7 });
  tone(s, t, { type: 'triangle', freq: 460, to: 1500, glide: len, peak: 0.35, attack: len * 0.4, decay: len * 0.6 });
  hiss(s, t, { freq: 900, to: 2600, glide: len, q: 1.5, peak: 0.55, attack: len * 0.4, decay: len * 0.6 });
}
/** An egg timer runs, for len seconds. */
export function ticking(s, t, { len = 0.8 } = {}) {
  for (let i = 0; i * 0.09 < len; i++) { hiss(s, t + i * 0.09, { freq: i % 2 ? 3600 : 2700, q: 6, peak: 1.6, attack: 0.001, decay: 0.02 }); tone(s, t + i * 0.09, { type: 'square', freq: i % 2 ? 1900 : 1500, peak: 0.1, attack: 0.001, decay: 0.015 }); }
}
/** A star on something shiny. */
export function ting(s, t) {
  for (const [d, f, peak] of [[0, 2093, 0.32], [0, 3136, 0.2], [0.07, 4186, 0.24], [0.07, 6272, 0.08]]) tone(s, t + d, { freq: f, peak, attack: 0.001, decay: 0.5 });
}
/** Lips: one kiss in the air. */
export function smack(s, t) {
  tone(s, t, { freq: 700, to: 2100, glide: 0.05, peak: 0.55, attack: 0.003, decay: 0.06 });
  hiss(s, t + 0.035, { freq: 3300, q: 2, peak: 0.7, attack: 0.001, decay: 0.035 });
}
/** Cloth through the air, and it lands. */
export function swish(s, t, { len = 0.22 } = {}) {
  hiss(s, t, { freq: 700, to: 2600, glide: len, q: 1.2, peak: 1.5, attack: len * 0.7, decay: len * 0.4 });
  hiss(s, t + len, { type: 'lowpass', freq: 900, to: 300, glide: 0.08, peak: 0.6, decay: 0.09 });
}
/** Uh-uh: no, from somebody small. */
export function uhuh(s, t) {
  for (const [d, f] of [[0, 520], [0.17, 390]]) { tone(s, t + d, { type: 'square', freq: f, to: f * 0.9, glide: 0.1, peak: 0.2, attack: 0.012, decay: 0.12 }); tone(s, t + d, { freq: f * 2, to: f * 1.8, glide: 0.1, peak: 0.2, attack: 0.012, decay: 0.12 }); }
}
/** Everything freezes over: glass notes that climb, over len seconds. */
export function freeze(s, t, { len = 0.7 } = {}) {
  for (let i = 0; i < 12; i++) { const f = 1318 * 2 ** ([0, 2, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28][i] / 12); tone(s, t + (i / 12) * len, { freq: f, peak: 0.17, attack: 0.002, decay: 0.24, pan: i % 2 ? 0.6 : -0.6 }); }
  hiss(s, t, { freq: 3000, to: 8000, glide: len, q: 2, peak: 0.32, attack: len * 0.7, decay: len * 0.35 });
}

/** Something soft lands on a head. soft: a small tap. (052) */
export function thud(s, t, { soft = false } = {}) {
  const k = soft ? 0.5 : 1;
  tone(s, t, { freq: 240, to: 70, glide: 0.09, peak: 0.95 * k, decay: 0.16 });
  tone(s, t, { type: 'triangle', freq: 620, to: 260, glide: 0.05, peak: 0.42 * k, attack: 0.001, decay: 0.07 });
  hiss(s, t, { type: 'lowpass', freq: 2600, to: 500, glide: 0.08, peak: 0.75 * k, decay: 0.09 });
}
/** Somebody small knocks from inside, three times. (052) */
export function knock(s, t) {
  for (let i = 0; i < 3; i++) { const a = t + i * 0.157 + 0.07; tone(s, a, { type: 'triangle', freq: 840, to: 520, glide: 0.03, peak: 0.6, attack: 0.001, decay: 0.06 }); hiss(s, a, { freq: 1700, q: 2, peak: 0.8, attack: 0.001, decay: 0.035 }); }
}
/** A police camera: click, flash, and the bulb that charges again. (052) */
export function shutter(s, t) {
  hiss(s, t, { type: 'highpass', freq: 2400, peak: 1, attack: 0.001, decay: 0.045 });
  hiss(s, t + 0.075, { freq: 1500, q: 1.2, peak: 1.2, attack: 0.001, decay: 0.06 });
  tone(s, t, { freq: 180, to: 60, glide: 0.06, peak: 0.6, decay: 0.1 });
  tone(s, t + 0.16, { freq: 1900, to: 5200, glide: 0.5, peak: 0.11, attack: 0.1, decay: 0.42 });
}
/** Air is let out: pfff. (052) */
export function steam(s, t, { len = 0.5 } = {}) {
  hiss(s, t, { type: 'highpass', freq: 1500, to: 3800, glide: len, peak: 0.85, attack: 0.02, decay: len });
  hiss(s, t, { freq: 900, to: 420, glide: len, q: 1.2, peak: 0.6, attack: 0.01, decay: len * 0.8 });
}
/** A very small creature says something: hi (hello!), yay, aah (relief, or for the doctor), aww (sad). (052) */
export function squeal(s, t, { mood = 'hi' } = {}) {
  const say = { hi: [[0, 760, 1240, 0.1, 0.08], [0.13, 1240, 820, 0.2, 0.16]], yay: [[0, 700, 1400, 0.16, 0.2], [0.24, 900, 1700, 0.16, 0.24]], aah: [[0, 980, 640, 0.42, 0.42]], aww: [[0, 780, 700, 0.14, 0.12], [0.2, 700, 440, 0.4, 0.36]] }[mood];
  for (const [d, a, b, glide, decay] of say) {
    const o = s.ctx.createOscillator(), wob = s.ctx.createOscillator(), depth = s.ctx.createGain(), g = s.ctx.createGain(), mouth = [s.ctx.createBiquadFilter(), s.ctx.createBiquadFilter()], x = t + d;
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(a, x);
    o.frequency.exponentialRampToValueAtTime(b, x + glide);
    wob.frequency.value = 9;
    depth.gain.value = a * 0.025;
    wob.connect(depth).connect(o.frequency);
    env(g.gain, x, 0.85, 0.02, decay);
    mouth.forEach((f, i) => { f.type = 'bandpass'; f.Q.value = 2.4; f.frequency.setValueAtTime(i ? 2700 : 1050, x); f.frequency.exponentialRampToValueAtTime(i ? 2100 : 1500, x + glide); o.connect(f).connect(g); });
    g.connect(s.out);
    for (const q of [o, wob]) { q.start(x); q.stop(x + decay + 0.05); }
  }
}
/** A kettle boils over: steam that climbs into a whistle, for len seconds. (054) */
export function kettle(s, t, { len = 0.9 } = {}) {
  hiss(s, t, { type: 'highpass', freq: 1800, to: 4200, glide: len, peak: 0.5, attack: 0.08, decay: len });
  for (const [m, peak] of [[1, 0.24], [1.012, 0.18], [2, 0.06]]) tone(s, t + 0.06, { freq: 900 * m, to: 2350 * m, glide: len * 0.45, peak, attack: len * 0.3, decay: len * 0.68 });
}
/** Steel scrapes over something dry, for len seconds. (054) */
export function scrape(s, t, { len = 0.7 } = {}) {
  const n = Math.round(len * 40);
  for (let i = 0; i < n; i++) hiss(s, t + (i / n) * len, { freq: 2100 + 1500 * Math.sin(i * 0.5) + ((i * 610) % 700), q: 3.5, peak: 0.8, attack: 0.002, decay: 0.03, pan: -0.5 + i / n });
  for (const m of [1, 1.07]) tone(s, t, { type: 'sawtooth', freq: 1700 * m, to: 1080 * m, glide: len, peak: 0.13, attack: 0.02, decay: len });
}
/** A shower for len seconds. (054) */
export function shower(s, t, { len = 1, peak = 0.42 } = {}) {
  hiss(s, t, { freq: 3400, q: 0.5, peak, attack: 0.05, decay: len * 1.6 });
  for (let i = 0; i < len * 18; i++) tone(s, t + i / 18, { freq: 900 + ((i * 530) % 1300), to: 1500 + ((i * 330) % 900), glide: 0.03, peak: 0.13, decay: 0.035, pan: ((i * 3) % 5) / 2.5 - 0.8 });
}
/** Shaving foam comes out of its can. (054) */
export function foam(s, t, { len = 0.4 } = {}) {
  hiss(s, t, { freq: 5200, to: 1500, glide: len, q: 0.8, peak: 0.9, attack: 0.02, decay: len });
  tone(s, t + len * 0.8, { freq: 240, to: 640, glide: 0.08, peak: 0.5, decay: 0.1 });
}
/** Curtain rings along a rail. (054) */
export function rings(s, t, { len = 0.26 } = {}) {
  for (let i = 0; i < 9; i++) for (const [m, peak] of [[1, 0.2], [1.51, 0.14]]) tone(s, t + (i / 9) * len, { type: 'triangle', freq: (1900 + 130 * i) * m, peak, attack: 0.001, decay: 0.05, pan: 0.4 - i * 0.1 });
  hiss(s, t, { freq: 900, to: 2400, glide: len, q: 1, peak: 0.7, attack: 0.03, decay: len });
}
/** A small steel creature gets a fright: a yelp that jumps up and shakes. (054) */
export function yelp(s, t, { len = 0.5 } = {}) {
  for (const [type, m, peak] of [['sawtooth', 1, 0.2], ['triangle', 2, 0.24]]) {
    const o = s.ctx.createOscillator(), wob = s.ctx.createOscillator(), depth = s.ctx.createGain(), g = s.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(380 * m, t);
    o.frequency.exponentialRampToValueAtTime(940 * m, t + 0.09);
    o.frequency.exponentialRampToValueAtTime(620 * m, t + len);
    wob.frequency.value = 17;
    depth.gain.value = 55 * m;
    env(g.gain, t, peak, 0.015, len);
    wob.connect(depth).connect(o.frequency);
    o.connect(g).connect(s.out);
    for (const x of [o, wob]) { x.start(t); x.stop(t + len + 0.04); }
  }
}
/** An old one mumbles: soft low syllables for len seconds. (054) */
export function mumble(s, t, { len = 0.9 } = {}) {
  const n = Math.round(len * 7);
  for (let i = 0; i < n; i++) { const f = [150, 190, 135, 172, 210, 128][i % 6]; for (const [m, peak] of [[1, 0.42], [2, 0.26], [3, 0.12]]) tone(s, t + (i / n) * len, { type: 'triangle', freq: f * m, to: f * m * 0.86, glide: 0.09, peak, attack: 0.015, decay: 0.095 }); }
}

/** A steel brush on a pan, there and back, for len seconds; rate: strokes a second. (053) */
export function scour(s, t, { len = 0.8, rate = 9.5, peak = 1 } = {}) {
  for (let i = 0; i < len * rate; i++) {
    const a = t + i / rate, up = i % 2;
    hiss(s, a, { freq: up ? 3100 : 2200, to: up ? 4300 : 1500, glide: 0.8 / rate, q: 1.6, peak: 1.15 * peak, attack: 0.012, decay: 0.75 / rate, pan: up ? 0.3 : 0.1 });
    tone(s, a, { type: 'sawtooth', freq: up ? 1720 : 1480, to: up ? 1900 : 1360, glide: 0.8 / rate, peak: 0.07 * peak, attack: 0.012, decay: 0.7 / rate });
  }
}
/** A kettle: it boils and starts to whistle, for len seconds. (053) */
export function boil(s, t, { len = 0.8 } = {}) {
  hiss(s, t, { type: 'lowpass', freq: 500, to: 1500, glide: len, peak: 0.6, attack: len * 0.3, decay: len * 0.7 });
  const o = s.ctx.createOscillator(), wob = s.ctx.createOscillator(), depth = s.ctx.createGain(), g = s.ctx.createGain();
  o.frequency.setValueAtTime(900, t);
  o.frequency.exponentialRampToValueAtTime(2250, t + len * 0.55);
  wob.frequency.value = 17;
  depth.gain.value = 45;
  env(g.gain, t, 0.36, len * 0.5, len * 0.5);
  wob.connect(depth).connect(o.frequency);
  o.connect(g).connect(s.out);
  for (const x of [o, wob]) { x.start(t); x.stop(t + len + 0.03); }
}
/** Water runs from the tap for len seconds. (053) */
export function pour(s, t, { len = 1 } = {}) {
  hiss(s, t, { freq: 1300, to: 1700, glide: len, q: 0.7, peak: 0.6, attack: 0.05, decay: len });
  for (let i = 0; i < len * 14; i++) tone(s, t + i / 14, { freq: 420 + ((i * 290) % 620), to: 700 + ((i * 330) % 800), glide: 0.04, peak: 0.15, decay: 0.05, pan: i % 2 ? 0.3 : -0.3 });
}
/** Two claws clack. (053) */
export function claws(s, t, { n = 3 } = {}) {
  for (let i = 0; i < n; i++) { tone(s, t + i * 0.09, { type: 'square', freq: i % 2 ? 1500 : 1250, to: 700, glide: 0.02, peak: 0.34, attack: 0.001, decay: 0.03, pan: 0.4 }); hiss(s, t + i * 0.09, { freq: 2600, q: 3, peak: 0.8, attack: 0.001, decay: 0.025, pan: 0.4 }); }
}
/** A power drill, for len seconds, and it runs down. (053) */
export function drill(s, t, { len = 0.7 } = {}) {
  for (const [m, type, peak] of [[1, 'sawtooth', 0.26], [2.02, 'square', 0.1], [7, 'sawtooth', 0.07]]) {
    const o = s.ctx.createOscillator(), g = s.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(70 * m, t);
    o.frequency.exponentialRampToValueAtTime(215 * m, t + 0.09);
    o.frequency.setValueAtTime(215 * m, t + len);
    o.frequency.exponentialRampToValueAtTime(45 * m, t + len + 0.28);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.03);
    g.gain.setValueAtTime(peak, t + len);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.3);
    o.connect(g).connect(s.out);
    o.start(t);
    o.stop(t + len + 0.32);
  }
  hiss(s, t, { freq: 4200, q: 1.2, peak: 0.75, attack: 0.05, decay: len });
}
/** A rubber glove comes off. (053) */
export function snap(s, t) {
  tone(s, t, { type: 'sawtooth', freq: 300, to: 900, glide: 0.09, peak: 0.24, attack: 0.02, decay: 0.08 });
  hiss(s, t + 0.1, { freq: 1900, q: 0.8, peak: 1.3, attack: 0.001, decay: 0.05 });
  tone(s, t + 0.1, { freq: 520, to: 160, glide: 0.05, peak: 0.6, attack: 0.001, decay: 0.08 });
}
/** Soft circles in foam, and a tail that thumps, for len seconds. (053) */
export function lather(s, t, { len = 0.8 } = {}) {
  for (let i = 0; i < len * 6; i++) hiss(s, t + i / 6, { freq: i % 2 ? 1500 : 1100, to: i % 2 ? 1100 : 1600, glide: 0.14, q: 1.4, peak: 1, attack: 0.05, decay: 0.12 });
  for (let i = 0; i < len * 7.6; i++) tone(s, t + i / 7.6, { freq: 230, to: 110, glide: 0.05, peak: 0.9, attack: 0.002, decay: 0.08, pan: -0.4 });
}
/** A wet cloth lands. (053) */
export function splat(s, t) {
  hiss(s, t, { type: 'lowpass', freq: 3800, to: 500, glide: 0.12, peak: 1.4, attack: 0.001, decay: 0.16 });
  tone(s, t, { freq: 210, to: 62, glide: 0.09, peak: 0.9, attack: 0.002, decay: 0.16 });
  for (let i = 0; i < 5; i++) tone(s, t + 0.12 + i * 0.06, { freq: 700 + ((i * 410) % 700), to: 1300, glide: 0.03, peak: 0.24, decay: 0.05, pan: i % 2 ? 0.5 : -0.5 });
}
/** A towel pulled left and right, for len seconds. (053) */
export function towel(s, t, { len = 0.7, rate = 14 } = {}) {
  for (let i = 0; i < len * rate; i++) hiss(s, t + i / rate, { freq: i % 2 ? 1900 : 1300, to: i % 2 ? 2500 : 900, glide: 0.8 / rate, q: 1.1, peak: 1.9, attack: 0.015, decay: 0.8 / rate, pan: i % 2 ? 0.5 : -0.5 });
}
/** One soft pat with a towel, a note higher each time (up). (053) */
export function pat(s, t, { up = 0 } = {}) {
  tone(s, t, { freq: 190, to: 88, glide: 0.06, peak: 0.7, attack: 0.004, decay: 0.12 });
  hiss(s, t, { type: 'lowpass', freq: 1300, to: 400, glide: 0.08, peak: 0.5, attack: 0.004, decay: 0.09 });
  tone(s, t + 0.02, { type: 'triangle', freq: 523.25 * 2 ** ([0, 4, 7, 12][up % 4] / 12), peak: 0.26, attack: 0.004, decay: 0.2 });
}
/** So clean that it squeaks, then it shines. (053) */
export function shine(s, t) {
  tone(s, t, { type: 'triangle', freq: 1250, to: 2300, glide: 0.09, peak: 0.42, attack: 0.01, decay: 0.1 });
  tone(s, t + 0.13, { type: 'triangle', freq: 1500, to: 2700, glide: 0.09, peak: 0.42, attack: 0.01, decay: 0.11 });
  [1046.5, 1318.5, 1568, 2093, 2637].forEach((f, i) => { tone(s, t + 0.24 + i * 0.045, { freq: f * 1.5, peak: 0.24, attack: 0.003, decay: 0.55, pan: i % 2 ? 0.4 : -0.4 }); tone(s, t + 0.24 + i * 0.045, { freq: f * 3.01, peak: 0.07, attack: 0.002, decay: 0.3 }); });
}
/** The pump of a soap bottle: down, and up with a bubble. (053) */
export function squirt(s, t) {
  hiss(s, t, { freq: 900, to: 2800, glide: 0.1, q: 2.2, peak: 0.9, attack: 0.02, decay: 0.1 });
  tone(s, t, { freq: 360, to: 150, glide: 0.08, peak: 0.5, decay: 0.1 });
  tone(s, t + 0.15, { freq: 420, to: 1250, glide: 0.07, peak: 0.5, decay: 0.08 });
}

// ---- A taped mouth, a court and a sheep, for 056 ----
/** Somebody argues through tape: n muffled syllables, one every gap seconds. up: it ends on a high one (angry). */
export function mmph(s, t, { n = 3, gap = 0.15, up = false, pan = 0 } = {}) {
  for (let i = 0; i < n; i++) {
    const last = up && i === n - 1, x = t + i * gap, f = (last ? 205 : [132, 158, 120, 146, 172][i % 5]), len = last ? gap * 1.7 : gap * 0.86;
    const o = s.ctx.createOscillator(), g = s.ctx.createGain(), p = s.ctx.createStereoPanner(), shut = [[330, 3, 1.5], [900, 4, 0.5]].map(([freq, q, level]) => { const b = s.ctx.createBiquadFilter(), l = s.ctx.createGain(); b.type = 'bandpass'; b.frequency.value = freq; b.Q.value = q; l.gain.value = level; o.connect(b).connect(l).connect(g); return b; });
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(f * 1.12, x);
    o.frequency.exponentialRampToValueAtTime(f * (last ? 1.25 : 0.88), x + len * 0.8);
    shut[0].frequency.setValueAtTime(270, x);
    shut[0].frequency.linearRampToValueAtTime(470, x + len * 0.5);
    env(g.gain, x, 1.7, 0.018, len);
    p.pan.value = pan;
    g.connect(p).connect(s.out);
    o.start(x);
    o.stop(x + len + 0.05);
    hiss(s, x + len * 0.72, { freq: 1300, q: 1.4, peak: 0.3, attack: 0.005, decay: 0.045, pan }); // the ph
  }
}
/** Tape comes off in one go. */
export function rip(s, t, { len = 0.26 } = {}) {
  hiss(s, t, { freq: 1500, to: 5200, glide: len, q: 0.7, peak: 1.5, attack: 0.008, decay: len });
  for (let i = 0; i < 16; i++) hiss(s, t + (i / 16) * len, { type: 'highpass', freq: 2600 + 180 * i, peak: 0.75, attack: 0.001, decay: 0.014, pan: i / 10 - 0.7 });
  tone(s, t + len, { freq: 520, to: 90, glide: 0.07, peak: 0.8, attack: 0.002, decay: 0.12 });
  hiss(s, t + len, { type: 'lowpass', freq: 3200, to: 600, glide: 0.06, peak: 0.9, attack: 0.001, decay: 0.08 });
}
/** Ow: one short, flat word. */
export function ow(s, t) {
  const o = s.ctx.createOscillator(), g = s.ctx.createGain();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(210, t);
  o.frequency.exponentialRampToValueAtTime(238, t + 0.06);
  o.frequency.exponentialRampToValueAtTime(128, t + 0.4);
  for (const [a, b, q, level] of [[780, 420, 4, 1.4], [1250, 780, 5, 0.9], [2600, 2400, 6, 0.25]]) { const f = s.ctx.createBiquadFilter(), l = s.ctx.createGain(); f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(a, t); f.frequency.exponentialRampToValueAtTime(b, t + 0.3); l.gain.value = level; o.connect(f).connect(l).connect(g); }
  env(g.gain, t, 1.3, 0.02, 0.42);
  g.connect(s.out);
  o.start(t);
  o.stop(t + 0.5);
}
/** A judge's hammer, n times. */
export function gavel(s, t, { n = 1 } = {}) {
  for (let i = 0; i < n; i++) { const x = t + i * 0.17; tone(s, x, { type: 'triangle', freq: 460, to: 190, glide: 0.04, peak: 1, attack: 0.001, decay: 0.12 }); hiss(s, x, { freq: 1500, q: 1.2, peak: 1, attack: 0.001, decay: 0.05 }); }
}
/** A sheep has an opinion. */
export function baa(s, t, { len = 0.42, f = 330 } = {}) {
  const o = s.ctx.createOscillator(), trem = s.ctx.createOscillator(), depth = s.ctx.createGain(), am = s.ctx.createGain(), g = s.ctx.createGain();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(f, t);
  o.frequency.linearRampToValueAtTime(f * 0.84, t + len);
  trem.frequency.value = 15;
  depth.gain.value = 0.42;
  am.gain.value = 0.6;
  trem.connect(depth).connect(am.gain);
  for (const [freq, q, level] of [[720, 4, 1.2], [1750, 6, 1]]) { const b = s.ctx.createBiquadFilter(), l = s.ctx.createGain(); b.type = 'bandpass'; b.frequency.value = freq; b.Q.value = q; l.gain.value = level; o.connect(b).connect(l).connect(am); }
  env(g.gain, t, 1.1, 0.03, len);
  am.connect(g).connect(s.out);
  for (const x of [o, trem]) { x.start(t); x.stop(t + len + 0.06); }
}

// ---- Bad breath, a fly and a toothbrush, for 055 ----
/** Haaah: warm air out of a mouth, for len seconds. (055) */
export function breath(s, t, { len = 0.7 } = {}) {
  hiss(s, t, { freq: 620, to: 1150, glide: len * 0.5, q: 1.1, peak: 1.3, attack: len * 0.3, decay: len * 0.7 });
  hiss(s, t, { freq: 2100, to: 1500, glide: len, q: 1.6, peak: 0.6, attack: len * 0.25, decay: len * 0.75 });
}
/** A fly, for len seconds. dies: its motor stutters and it goes down. (055) */
export function flybuzz(s, t, { len = 0.6, dies = false, pan = 0.2 } = {}) {
  const n = Math.round(len / 0.05);
  for (let i = 0; i < n; i++) {
    if (dies && (i % 4 === 3 || i % 7 === 5)) continue;
    const x = i / n, f = dies ? 236 * (1 - 0.72 * x * x) : 222 + 16 * Math.sin(i * 1.7);
    tone(s, t + i * 0.05, { type: 'sawtooth', freq: f, to: f * (dies ? 0.94 : 1.02), glide: 0.05, peak: 0.5, attack: 0.008, decay: 0.055, pan });
    tone(s, t + i * 0.05, { type: 'square', freq: f * 2.02, peak: 0.22, attack: 0.008, decay: 0.05, pan });
  }
}
/** One press on a perfume bottle: tss. (055) */
export function spritz(s, t) {
  hiss(s, t, { type: 'highpass', freq: 3600, to: 6200, glide: 0.16, peak: 1.1, attack: 0.012, decay: 0.19 });
  tone(s, t, { type: 'square', freq: 1500, to: 900, glide: 0.02, peak: 0.16, attack: 0.001, decay: 0.025 });
}
/** A toothbrush at work, for len seconds. (055) */
export function scrub(s, t, { len = 0.5 } = {}) {
  for (let i = 0; i * 0.068 < len; i++) hiss(s, t + i * 0.068, { freq: i % 2 ? 2500 : 1750, to: i % 2 ? 3300 : 1300, glide: 0.05, q: 1.3, peak: 1.25, attack: 0.014, decay: 0.05, pan: i % 2 ? 0.25 : -0.25 });
}
/** A tight string lets go. (055) */
export function twang(s, t) {
  for (const [m, peak, decay] of [[1, 0.5, 0.42], [2.01, 0.3, 0.3], [3.02, 0.18, 0.2], [4.05, 0.1, 0.14]]) tone(s, t, { type: 'triangle', freq: 330 * m * 1.12, to: 330 * m, glide: 0.07, peak, attack: 0.001, decay });
  hiss(s, t, { freq: 3200, q: 2, peak: 0.9, attack: 0.001, decay: 0.03 });
}
/** Somebody is ticklish: hee hee hee hee, for len seconds. (055) */
export function giggle(s, t, { len = 0.6 } = {}) {
  for (let i = 0; i * 0.115 < len; i++) {
    const f = [620, 700, 660, 590][i % 4], a = t + i * 0.115;
    for (const [type, m, peak] of [['sawtooth', 1, 0.2], ['triangle', 2, 0.3]]) tone(s, a, { type, freq: f * m * 0.9, to: f * m * 1.12, glide: 0.04, peak, attack: 0.012, decay: 0.075 });
    hiss(s, a, { freq: 2600, q: 1.5, peak: 0.35, attack: 0.004, decay: 0.03 });
  }
}
/** Eww: from somebody small behind a peg. (055) */
export function eww(s, t) {
  for (const [type, m, peak] of [['sawtooth', 1, 0.24], ['square', 2, 0.1], ['triangle', 3, 0.14]]) tone(s, t, { type, freq: 520 * m, to: 330 * m, glide: 0.3, peak, attack: 0.03, decay: 0.34 });
}

// ---- On the slope, for 057 ----
/** Elastic snaps onto a head. (057) */
export function elastic(s, t) {
  hiss(s, t, { freq: 2100, q: 1.2, peak: 1, attack: 0.001, decay: 0.05 });
  tone(s, t, { freq: 260, to: 80, glide: 0.07, peak: 0.7, decay: 0.12 });
  for (let i = 0; i < 9; i++) tone(s, t + 0.02 + i * 0.034, { type: 'sawtooth', freq: i % 2 ? 196 : 262, to: i % 2 ? 180 : 240, glide: 0.03, peak: 0.4 * (1 - i / 10), attack: 0.002, decay: 0.034 });
}
/** A tennis ball on the strings. (057) */
export function tock(s, t) {
  tone(s, t, { type: 'triangle', freq: 760, to: 420, glide: 0.04, peak: 0.95, attack: 0.001, decay: 0.09 });
  tone(s, t, { freq: 230, to: 120, glide: 0.05, peak: 0.6, attack: 0.001, decay: 0.1 });
  hiss(s, t, { freq: 1900, q: 1.5, peak: 1.1, attack: 0.001, decay: 0.04 });
}
/** Somebody big and smug laughs: heh heh heh. short: two. (057) */
export function laugh(s, t, { short = false } = {}) {
  for (let i = 0; i < (short ? 2 : 4); i++) {
    const a = t + i * 0.125, o = s.ctx.createOscillator(), g = s.ctx.createGain(), f = [820, 1250].map((x) => { const b = s.ctx.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = 2.2; b.frequency.value = x; return b; });
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(225 - i * 14, a);
    o.frequency.exponentialRampToValueAtTime(165 - i * 12, a + 0.09);
    env(g.gain, a, 1, 0.012, 0.085);
    f.forEach((b) => o.connect(b).connect(g));
    g.connect(s.out);
    o.start(a);
    o.stop(a + 0.12);
    hiss(s, a, { freq: 1500, q: 1, peak: 0.35, attack: 0.004, decay: 0.03 });
  }
}
/** A doorman: nuh-uh, two low notes. (057) */
export function nope(s, t) {
  for (const [d, a, b, len] of [[0, 150, 158, 0.13], [0.2, 128, 92, 0.26]]) {
    const o = s.ctx.createOscillator(), g = s.ctx.createGain(), f = [520, 1050].map((x) => { const q = s.ctx.createBiquadFilter(); q.type = 'bandpass'; q.Q.value = 2; q.frequency.value = x; return q; });
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(a, t + d);
    o.frequency.exponentialRampToValueAtTime(b, t + d + len);
    env(g.gain, t + d, 1.2, 0.018, len);
    f.forEach((q) => o.connect(q).connect(g));
    g.connect(s.out);
    o.start(t + d);
    o.stop(t + d + len + 0.04);
    tone(s, t + d, { freq: a, to: b, glide: len, peak: 0.4, attack: 0.018, decay: len });
  }
}
/** A yawn: a breath in, then a long "aaah" that rises a little and falls. pitch: 1 is a man; a dog is higher, a statue lower. (058) */
export function yawn(s, t, { len = 0.8, pitch = 1, pan = 0, level = 1 } = {}) {
  hiss(s, t, { freq: 700, to: 1900, glide: len * 0.28, q: 1.1, peak: 0.4 * level, attack: len * 0.18, decay: len * 0.14, pan });
  const a = t + len * 0.2, d = len * 0.8, o = s.ctx.createOscillator(), g = s.ctx.createGain(), p = s.ctx.createStereoPanner(), f0 = 205 * pitch;
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(f0 * 0.86, a);
  o.frequency.exponentialRampToValueAtTime(f0 * 1.22, a + d * 0.3);
  o.frequency.exponentialRampToValueAtTime(f0 * 0.5, a + d);
  for (const [x, y, z, q, l] of [[420, 860, 380, 3, 1.5], [900, 1320, 760, 4, 0.8], [2500, 2700, 2200, 6, 0.2]]) {
    const b = s.ctx.createBiquadFilter(), v = s.ctx.createGain(), w = pitch ** 0.4;
    b.type = 'bandpass'; b.Q.value = q; v.gain.value = l;
    b.frequency.setValueAtTime(x * w, a); b.frequency.linearRampToValueAtTime(y * w, a + d * 0.32); b.frequency.linearRampToValueAtTime(z * w, a + d);
    o.connect(b).connect(v).connect(g);
  }
  env(g.gain, a, 1.25 * level, d * 0.22, d * 0.76);
  p.pan.value = pan;
  g.connect(p).connect(s.out);
  o.start(a);
  o.stop(a + d + 0.05);
  hiss(s, a + d * 0.4, { freq: 1100, to: 500, glide: d * 0.5, q: 0.9, peak: 0.28 * level, attack: d * 0.1, decay: d * 0.45, pan });
}
/** An alarm: two notes, over and over. (059) */
export function siren(s, t, { len = 0.8, level = 1 } = {}) {
  const n = Math.max(2, Math.round(len / 0.17));
  for (let i = 0; i < n; i++) for (const [m, q] of [[1, 0.26], [1.007, 0.2], [2, 0.08]]) tone(s, t + i * 0.17, { type: 'square', freq: (i % 2 ? 622 : 830) * m, peak: q * level, attack: 0.008, decay: 0.16, pan: i % 2 ? 0.4 : -0.4 });
}
/** Somebody on tiptoe: n small high plucks, two by two. (059) */
export function tiptoe(s, t, { n = 4, gap = 0.16 } = {}) {
  for (let i = 0; i < n; i++) { tone(s, t + i * gap, { type: 'triangle', freq: [392, 466, 440, 523][i % 4], peak: 0.62, attack: 0.003, decay: 0.09, pan: -0.5 + i * 0.12 }); hiss(s, t + i * gap, { freq: 1800, q: 2, peak: 0.24, decay: 0.03, pan: -0.5 }); }
}
/** A Viking blows his horn: one low note that swells, then a fifth up. (060) */
export function horn(s, t, { len = 0.9, level = 1 } = {}) {
  const f = s.ctx.createBiquadFilter(), g = s.ctx.createGain(), a = len * 0.55;
  f.type = 'lowpass'; f.Q.value = 2.5;
  f.frequency.setValueAtTime(380, t); f.frequency.linearRampToValueAtTime(1500, t + a * 0.6); f.frequency.linearRampToValueAtTime(1900, t + len);
  env(g.gain, t, 0.95 * level, 0.07, len - 0.07);
  for (const m of [1, 1.006, 2.003]) {
    const o = s.ctx.createOscillator(), v = s.ctx.createGain();
    o.type = 'sawtooth'; v.gain.value = m > 2 ? 0.16 : 0.36;
    o.frequency.setValueAtTime(139 * m, t); o.frequency.linearRampToValueAtTime(147 * m, t + 0.09); o.frequency.setValueAtTime(147 * m, t + a); o.frequency.exponentialRampToValueAtTime(220 * m, t + a + 0.05);
    o.connect(v).connect(f); o.start(t); o.stop(t + len + 0.05);
  }
  f.connect(g).connect(s.out);
}
/** Something pumped up loses its air: a long wet flutter that sinks. (060) */
export function deflate(s, t, { len = 0.5 } = {}) {
  const o = s.ctx.createOscillator(), b = s.ctx.createBiquadFilter(), g = s.ctx.createGain(), n = Math.round(len * 34);
  o.type = 'sawtooth'; b.type = 'bandpass'; b.Q.value = 1.1;
  o.frequency.setValueAtTime(330, t); o.frequency.exponentialRampToValueAtTime(95, t + len);
  b.frequency.setValueAtTime(1500, t); b.frequency.exponentialRampToValueAtTime(520, t + len);
  g.gain.setValueAtTime(0.0001, t);
  for (let i = 0; i < n; i++) { const x = t + (i / n) ** 0.9 * len; g.gain.linearRampToValueAtTime(1.1 * (1 - 0.45 * (i / n)), x + 0.006); g.gain.linearRampToValueAtTime(0.12, x + 0.02); }
  g.gain.linearRampToValueAtTime(0.0001, t + len + 0.03);
  o.connect(b).connect(g).connect(s.out); o.start(t); o.stop(t + len + 0.05);
  hiss(s, t, { freq: 2600, to: 900, glide: len, q: 0.8, peak: 0.42, attack: 0.01, decay: len });
}
/** Fingers in a bag of chips: dry little cracks, n of them. far: 0 next to you, 1 miles away. (061) */
export function crinkle(s, t, { len = 0.5, far = 0, pan = 0 } = {}) {
  const n = Math.round(len * 46);
  for (let i = 0; i < n; i++) { const r = Math.sin(i * 91.7 + t * 13) * 43758.5, u = r - Math.floor(r); hiss(s, t + (i / n) * len + u * 0.012, { type: far ? 'bandpass' : 'highpass', freq: 2600 + 4200 * u, q: 0.9, peak: (0.35 + 0.75 * u) * (1 - 0.45 * far), attack: 0.001, decay: 0.012 + 0.02 * u, pan: pan + 0.2 * (u - 0.5) }); }
}
/** A cat says so. (061) */
export function meow(s, t, { len = 0.5, level = 1, pan = 0 } = {}) {
  const o = s.ctx.createOscillator(), g = s.ctx.createGain(), p = s.ctx.createStereoPanner();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(520, t); o.frequency.linearRampToValueAtTime(860, t + len * 0.35); o.frequency.exponentialRampToValueAtTime(480, t + len);
  for (const [a, b, z, q, l] of [[700, 1500, 800, 4, 1.4], [2300, 2900, 2100, 6, 0.7]]) { const f = s.ctx.createBiquadFilter(), v = s.ctx.createGain(); f.type = 'bandpass'; f.Q.value = q; v.gain.value = l; f.frequency.setValueAtTime(a, t); f.frequency.linearRampToValueAtTime(b, t + len * 0.4); f.frequency.linearRampToValueAtTime(z, t + len); o.connect(f).connect(v).connect(g); }
  env(g.gain, t, 1.1 * level, len * 0.18, len * 0.8);
  p.pan.value = pan; g.connect(p).connect(s.out); o.start(t); o.stop(t + len + 0.05);
}
/** A rotor starts up and flies away: beats of air, faster and faster. (061) */
export function rotor(s, t, { len = 1.2, level = 1 } = {}) {
  let a = 0, i = 0;
  while (a < len) { const u = a / len, on = Math.min(1, 0.45 + u * 1.4) * (u > 0.72 ? (1 - u) / 0.28 : 1); hiss(s, t + a, { freq: 420 + 500 * u, to: 180 + 260 * u, glide: 0.05, q: 0.8, peak: 1.15 * on * level + 0.001, attack: 0.006, decay: 0.05, pan: i % 2 ? 0.3 : -0.3 }); tone(s, t + a, { type: 'triangle', freq: 92 + 70 * u, to: 60 + 50 * u, glide: 0.04, peak: 0.5 * on * level + 0.001, decay: 0.05 }); a += 0.13 - 0.075 * Math.min(1, u * 1.6); i++; }
}
