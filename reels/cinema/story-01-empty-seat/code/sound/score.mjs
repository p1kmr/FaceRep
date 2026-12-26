// The music, written for this film. One small tune on a piano: alone at the window, brave in the training part, and at home in the end.
import { bass, bell, boom, brass, celesta, choir, clap, crash, drone, hat, kick, piano, pizz, riser, spic, strings, swell, taiko } from './instruments.mjs';
import { BEAT, CUT, DRUMS } from '../times.js';

const on = (n) => DRUMS + n * BEAT;
const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], FLAT = { Db: 'C#', Eb: 'D#', Gb: 'F#', Ab: 'G#', Bb: 'A#' };
/** A note some half tones higher. */
export function shift(n, k) { const [, a, o] = /^([A-G][#b]?)(-?\d)$/.exec(n), i = NOTES.indexOf(FLAT[a] ?? a) + (+o) * 12 + k; return NOTES[((i % 12) + 12) % 12] + Math.floor(i / 12); }
export function score(d) {
  const keys = (n, at, v = 0.55, o = {}) => d.put(piano(n, { v, ...o }), at, { gain: 0.9, pan: o.pan ?? ((parseInt(n.at(-1), 10) - 4) * 0.16), hall: o.hall ?? 0.42 });
  const str = (n, at, s, o = {}) => d.wide(() => strings(n, s, { bright: 0.45, ...o }), at, { gain: o.g ?? 0.4, width: 0.7, hall: 0.4 });
  const horn = (n, at, s, o = {}) => d.wide(() => brass(n, s, o), at, { gain: o.g ?? 0.6, width: 0.35, hall: 0.4 });
  const sing = (n, at, s, o = {}) => d.wide(() => choir(n, s, o), at, { gain: o.g ?? 0.6, width: 0.8, hall: 0.6 });
  const pluck = (n, at, v = 0.7, pan = 0) => d.put(pizz(n, { v }), at, { gain: 0.6, pan, hall: 0.3 });
  const hit = (at, v = 1, o = {}) => d.put(boom({ v, ...o }), at, { gain: 0.95, hall: 0.3 });
  const drum = (at, v = 1, n = 'D2') => d.put(taiko(n, { v }), at, { gain: 0.7, pan: Math.sin(at * 77) * 0.3, hall: 0.3 });
  const chord = (list, at, s, how, o = {}) => list.forEach((n) => how(n, at, s, { ...o, g: ((o.g ?? 0.5) / Math.sqrt(list.length)) * 1.5 }));

  // 0: the window, the rain, one hand on a piano
  keys('A2', 0.02, 0.5); keys('E3', 0.03, 0.34);
  [['E5', 0.04, 0.62], ['D5', 0.78, 0.5], ['C5', 1.15, 0.52], ['A4', 1.86, 0.5], ['B4', 2.55, 0.4], ['G4', 2.94, 0.44]].forEach(([n, at, v]) => keys(n, at, v));
  keys('F2', 1.86, 0.46); keys('C3', 1.87, 0.32); keys('E2', 2.95, 0.36);
  str('A3', 0.6, 2.9, { g: 0.12, a: 1.2, bright: 0.2 }); str('E4', 1.7, 1.8, { g: 0.10, a: 0.9, bright: 0.2 });
  // 3.6: they wave: the sun, and a little hope
  [['C3', 0], ['G3', 0.18], ['C4', 0.36], ['E4', 0.54], ['F3', 0.75], ['C4', 0.93], ['F4', 1.11], ['A4', 1.29]].forEach(([n, at], i) => pluck(n, CUT.friends + 0.02 + at, 0.62, i % 2 ? 0.25 : -0.25));
  [['E5', 0.02, 0.5], ['G5', 0.38, 0.5], ['A5', 0.76, 0.56], ['C6', 1.14, 0.5]].forEach(([n, at, v]) => keys(n, CUT.friends + at, v));
  // 5.1: oh. The tune stops with its foot in the air, and falls after the flash
  keys('G3', CUT.picture + 0.02, 0.4); keys('F4', CUT.picture + 0.03, 0.36); keys('B4', CUT.picture + 0.04, 0.4);
  [['G4', 1.02], ['E4', 1.20], ['C#4', 1.38]].forEach(([n, at], i) => keys(n, CUT.picture + at, 0.42 - i * 0.05));
  // 6.6: dinner for two: a tango that nobody dances
  [['A2', 0.02], ['E3', 0.30], ['C4', 0.30], ['E3', 0.44], ['C4', 0.44], ['E2', 0.58]].forEach(([n, at]) => pluck(n, CUT.menu + at, 0.62, -0.1));
  [['C5', 0.02], ['B4', 0.16], ['A4', 0.30], ['E5', 0.44]].forEach(([n, at]) => pluck(n, CUT.menu + at, 0.6, 0.3));
  pluck('G#2', CUT.menu + 1.0, 0.7, -0.1); pluck('G#4', CUT.menu + 1.02, 0.5, 0.3); pluck('E2', CUT.menu + 1.36, 0.55, -0.1);
  // 8.4: the bathroom floor. Only the drip; then somebody sits down
  d.put(drone('A1', 3.3, { v: 0.35, open: 170, a: 0.8, r: 0.9 }), CUT.floor, { gain: 0.7, hall: 0.2 });
  keys('C4', 10.16, 0.42); keys('A4', 10.17, 0.40); keys('F2', 10.15, 0.38); keys('G4', 10.72, 0.38); keys('C5', 11.1, 0.42);
  str('F3', 10.15, 1.5, { g: 0.16, a: 0.7, r: 0.5, bright: 0.25 }); str('A3', 10.15, 1.5, { g: 0.14, a: 0.8, r: 0.5, bright: 0.25 }); str('C4', 10.6, 1.05, { g: 0.12, a: 0.6, r: 0.5, bright: 0.25 });
  // 11.8: the towel comes off
  hit(12.14, 1.15, { s: 3.0 }); d.put(drone('A1', 1.95, { v: 0.6, open: 260, a: 0.05, r: 0.2 }), 12.14, { gain: 0.8, hall: 0.25 });
  str('A2', 12.3, 1.6, { g: 0.30, a: 0.8, swell: 1, r: 0.1 }); str('E3', 12.5, 1.42, { g: 0.26, a: 0.7, swell: 1, r: 0.1 }); str('B3', 12.7, 1.24, { g: 0.22, a: 0.6, swell: 1, r: 0.08 }); str('D4', 12.9, 1.05, { g: 0.22, a: 0.5, swell: 1.2, r: 0.06 });
  [['E5', 12.62, 0.42], ['D5', 13.16, 0.46], ['C5', 13.43, 0.5]].forEach(([n, at, v]) => keys(n, at, v));
  d.put(riser(0.98, { v: 0.9, from: 165, to: 660 }), 13.0, { gain: 0.65, hall: 0.25 }); d.put(swell(0.95, { v: 0.9 }), 13.03, { gain: 0.8, hall: 0.3 });
  for (let i = 0; i < 4; i++) drum(on(-2 + i * 0.5), 0.35 + i * 0.16);

  // 14.0: work. Four beats a chord: Am, F, then C to catch his breath, and G
  hit(on(0), 1.0, { s: 1.6 }); d.put(crash({ v: 0.9 }), on(0), { gain: 0.7, hall: 0.3 });
  const plays = (b) => (b < 8.7 || (b >= 12 && b < 14)); // he falls off at 8.8; the sofa is quiet
  for (let b = 0; b < 14; b += 0.5) {
    if (!plays(b)) continue;
    const whole = b % 1 === 0;
    if (whole) d.put(kick({ v: b % 2 === 0 ? 1 : 0.82 }), on(b), { gain: 0.95, hall: 0.04 });
    if (b % 2 === 1) d.put(clap({ v: 0.8 }), on(b), { gain: 0.62, hall: 0.25 });
    d.put(hat({ v: whole ? 0.5 : 0.9, open: b % 4 === 3.5 ? 1 : 0 }), on(b), { gain: 0.6, pan: 0.25, hall: 0.05 });
    if (b % 4 === 2.5) d.put(kick({ v: 0.6 }), on(b), { gain: 0.9, hall: 0.04 });
  }
  const ROOTS = { 0: ['A1', ['A3', 'C4', 'E4']], 4: ['F1', ['A3', 'C4', 'F4']], 8: ['C2', ['G3', 'C4', 'E4']], 12: ['G1', ['B3', 'D4', 'G4']] };
  for (let b = 0; b < 14; b += 0.5) { const [low, up] = ROOTS[Math.floor(b / 4) * 4]; if (!plays(b)) continue; d.put(bass(b % 2 === 1.5 ? shift(low, 12) : low, BEAT * 0.42, { v: b % 1 ? 0.6 : 0.95 }), on(b), { gain: 0.95, hall: 0.03 }); for (const [i, q] of [0, 0.25].entries()) { const n = up[(b * 2 + i) % 3]; for (const s of [-1, 1]) d.put(spic(n, { v: i ? 0.6 : 0.9 }), on(b + q) + (s > 0 ? 0.006 : 0), { gain: 0.42, pan: s * 0.45, hall: 0.2 }); } }
  // the tune again, now with both hands
  const tune = [['E5', 0, 1.4], ['D5', 1.5, 0.45], ['C5', 2, 1.4], ['G4', 3.5, 0.45], ['A4', 4, 1.4], ['C5', 5.5, 0.45], ['F5', 6, 0.95], ['E5', 7, 0.95], ['G5', 8, 0.7]];
  for (const [n, b, l] of tune) { keys(n, on(b), 0.85, { hall: 0.25, s: 1.6 }); keys(shift(n, -12), on(b), 0.7, { hall: 0.25, s: 1.6 }); str(n, on(b), l * BEAT, { g: 0.34, a: 0.03, r: 0.12, bright: 0.8 }); if (b >= 4) horn(shift(n, -12), on(b), l * BEAT, { v: 0.62, g: 0.5 }); }
  for (const b of [0, 4]) chord(ROOTS[b][1], on(b), BEAT * 3.8, str, { g: 0.34, a: 0.04, r: 0.15, bright: 0.55 });
  chord(ROOTS[8][1], on(8), BEAT * 0.7, str, { g: 0.34, a: 0.04, r: 0.1, bright: 0.55 });
  drum(on(7.5), 0.7); drum(on(7.75), 0.8);
  // he falls off: the band slides down with him, and one bassoon-like pluck says it all
  for (const [n, k] of [['E4', -9], ['G4', -9], ['C5', -9]]) str(n, on(8.72), 0.42, { g: 0.24, slide: k, a: 0.01, r: 0.05, bright: 0.6 });
  // the sofa: a radio in the next room
  [['C3', 10, -0.1], ['G3', 10.5, 0.1], ['E3', 11, 0], ['G3', 11.5, 0.1]].forEach(([n, b, p]) => pluck(n, on(b), 0.42, p));
  d.put(riser(BEAT * 0.9, { v: 0.6, from: 220, to: 660 }), on(11.1), { gain: 0.6, hall: 0.2 });
  // push, run: louder, because he came back
  hit(on(12), 0.9, { s: 1.2 }); d.put(crash({ v: 0.8 }), on(12), { gain: 0.6, hall: 0.3 });
  [['D5', 12, 0.95], ['G5', 13, 0.45], ['A5', 13.5, 0.45]].forEach(([n, b, l]) => { keys(n, on(b), 0.9, { hall: 0.25, s: 1.4 }); str(n, on(b), l * BEAT, { g: 0.40, a: 0.03, r: 0.1, bright: 0.9 }); horn(shift(n, -12), on(b), l * BEAT, { v: 0.8, g: 0.66 }); });
  chord(ROOTS[12][1], on(12), BEAT * 1.9, str, { g: 0.36, a: 0.03, r: 0.1, bright: 0.6 }); chord(['G3', 'B3', 'D4'], on(12), BEAT * 1.9, sing, { g: 0.36, v: 0.6, a: 0.08, r: 0.2 });
  for (const b of [13, 13.25, 13.5, 13.75]) drum(on(b), 0.5 + (b - 13) * 0.6); d.put(swell(BEAT * 1.7, { v: 1 }), on(12.3), { gain: 0.7, hall: 0.4 });

  // 21.6: the mirror, in the morning: the whole orchestra opens its arms, once
  const A = CUT.after;
  hit(A, 0.95, { s: 2.4 }); d.put(crash({ v: 0.9 }), A, { gain: 0.75, hall: 0.6 });
  str('C2', A, 1.25, { g: 0.55, a: 0.06, r: 0.5 }); str('G2', A, 1.25, { g: 0.4, a: 0.06, r: 0.5 });
  chord(['E4', 'G4', 'C5'], A, 1.2, str, { g: 0.5, a: 0.08, r: 0.6, bright: 0.7 }); chord(['G3', 'C4', 'E4'], A, 1.15, sing, { g: 0.6, v: 0.8, a: 0.12, r: 0.6 }); horn('C3', A, 0.9, { v: 0.55, g: 0.5, r: 0.4 });
  [['G5', 0, 0.8], ['C6', 0.02, 0.6], ['E5', 0.54, 0.6], ['D5', 0.95, 0.5], ['C5', 1.15, 0.5]].forEach(([n, at, v]) => keys(n, A + at, v)); keys('C3', A, 0.7);
  ['C6', 'E6', 'G6', 'C7'].forEach((n, i) => d.put(bell(n, { v: 0.2 }), A + 0.1 + i * 0.09, { gain: 0.5, pan: 0.3 - i * 0.2, hall: 0.8 }));
  // 23: the same bus, in the sun: they make room, and the pluckers from the park are back
  const R = CUT.room;
  [['F3', 0], ['C4', 0.2], ['F4', 0.4], ['A4', 0.6], ['F3', 0.8]].forEach(([n, at], i) => pluck(n, R + 0.02 + at, 0.6, i % 2 ? 0.25 : -0.25));
  str('F2', R, 0.9, { g: 0.3, a: 0.15, r: 0.2 }); str('A3', R, 0.9, { g: 0.22, a: 0.15, r: 0.2 }); keys('A5', R + 0.02, 0.5); keys('C6', R + 0.42, 0.46);
  // 24.4: he sees that seat. Everybody stops; the tune from the rain, one hand
  keys('A2', R + 1.42, 0.42); keys('E5', R + 1.44, 0.52); keys('D5', R + 1.78, 0.42);
  str('E4', R + 1.4, 0.9, { g: 0.12, a: 0.4, r: 0.4, bright: 0.2 });
  // 25: and he sits down. The same notes, and now they are at home
  const Z = CUT.sits;
  keys('C5', Z + 0.36, 0.52); keys('F2', Z + 0.36, 0.5); keys('C3', Z + 0.37, 0.36); keys('A3', Z + 0.38, 0.34);
  [['A4', 0.95, 0.48], ['C5', 1.32, 0.5]].forEach(([n, at, v]) => keys(n, Z + at, v));
  keys('C3', Z + 1.6, 0.52); keys('G3', Z + 1.61, 0.38); keys('E4', Z + 1.62, 0.36); keys('E5', Z + 1.6, 0.62); keys('D5', Z + 2.18, 0.5); keys('G5', Z + 2.55, 0.6);
  chord(['F2', 'C3', 'A3'], Z + 0.36, 1.2, str, { g: 0.24, a: 0.5, r: 0.3, bright: 0.3 });
  chord(['C2', 'G3', 'E4'], Z + 1.6, 1.15, str, { g: 0.34, a: 0.25, r: 0.3, bright: 0.4 });
  chord(['F2', 'C4', 'A4'], Z + 2.8, 0.95, str, { g: 0.44, a: 0.15, r: 0.25, bright: 0.55 }); chord(['A3', 'C4', 'F4'], Z + 2.8, 0.9, sing, { g: 0.36, v: 0.55, a: 0.2, r: 0.3 });
  keys('F2', Z + 2.8, 0.55); keys('A5', Z + 2.82, 0.6); keys('G5', Z + 3.3, 0.5); keys('C5', Z + 3.55, 0.46);
  chord(['C2', 'G2', 'E4', 'G4', 'C5'], Z + 3.85, 1.0, str, { g: 0.5, a: 0.12, r: 0.9, bright: 0.55 }); chord(['G3', 'C4', 'E4'], Z + 3.85, 0.7, sing, { g: 0.4, v: 0.55, a: 0.2, r: 0.7 });
  keys('C2', Z + 3.85, 0.62); keys('G3', Z + 3.86, 0.45); keys('E5', Z + 3.87, 0.62); keys('C6', Z + 3.9, 0.5);
  [['G6', 4.15], ['C7', 4.4]].forEach(([n, at]) => d.put(celesta(n, { v: 0.35 }), Z + at, { gain: 0.5, pan: 0.2, hall: 0.8 }));
}
