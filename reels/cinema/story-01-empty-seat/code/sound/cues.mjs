// Every noise of the film on its moment.
import { BEAT, CUT } from '../times.js';
import * as F from './foley.mjs';

export function cues(d) {
  const p = (x, at, gain = 0.6, pan = 0, hall = 0.16) => d.put(x, at, { gain, pan, hall });
  // the wet bus
  p(F.rain(3.62, { v: 0.9 }), 0, 0.62, -0.3, 0.1); p(F.rain(3.62, { v: 0.9, seed: 33 }), 0, 0.55, 0.45, 0.1); p(F.engine(3.62, { v: 1 }), 0, 0.8, 0.1, 0.05);
  for (const at of [0.5, 0.86]) p(F.step({ v: 0.5, heavy: 1.8 }), at, 0.5, 0.4); // she looks, and turns away
  p(F.cloth(0.34, { v: 0.8 }), 0.48, 0.55, 0.35);
  p(F.step({ v: 0.55, heavy: 2 }), 0.98, 0.5, 0.6); p(F.cloth(0.5, { v: 0.9 }), 1.12, 0.6, 0.4); p(F.cloth(0.3, { v: 1 }), 1.86, 0.65, 0.4); p(F.step({ v: 0.6, heavy: 2 }), 2.12, 0.5, 0.55); p(F.step({ v: 0.45, heavy: 2 }), 2.42, 0.45, 0.8);
  for (const [at, f] of [[1.0, 620], [2.75, 700], [3.2, 560]]) p(F.drip({ v: 0.35, f }), at, 0.5, -0.6, 0.3);
  // the park
  const G = CUT.friends;
  p(F.air(3.0, { v: 0.6, f: 900 }), G, 0.55);
  for (const [at, f] of [[0.12, 3300], [0.24, 3700], [0.33, 3400], [1.0, 3600], [1.1, 3900], [1.9, 3500], [2.72, 3800], [2.8, 3500]]) p(F.eep({ v: 0.55, f }), G + at, 0.5, Math.sin(at * 7) * 0.8, 0.4); // birds
  for (const at of [0.10, 0.38, 0.66, 0.94, 1.22]) p(F.step({ v: 0.5, heavy: 1.6 }), G + at, 0.45, at % 0.5 > 0.2 ? 0.15 : -0.15, 0.05);
  p(F.whoosh(0.36, { v: 0.6, lo: 400, hi: 1800 }), G + 0.78, 0.6, 0.1);
  p(F.thud({ v: 0.35, f: 150, s: 0.14 }), G + 1.14, 0.6, 0.1);
  p(F.shutter({ v: 1.2 }), CUT.picture + 0.79, 0.95, 0.1, 0.12);
  // the menu: a wall made of paper
  const N = CUT.menu;
  p(F.air(1.8, { v: 1, f: 420 }), N, 0.7);
  p(F.glass({ v: 0.28, f: 2100 }), N + 0.12, 0.6, 0.6, 0.4); p(F.glass({ v: 0.22, f: 2500 }), N + 1.55, 0.6, -0.7, 0.4);
  p(F.whoosh(0.4, { v: 0.9, lo: 300, hi: 1900, peak: 0.6 }), N + 0.66, 0.75, 0.3); p(F.paper(0.2, { v: 0.9 }), N + 0.72, 0.6, 0.35); p(F.thud({ v: 0.6, f: 115, s: 0.25 }), N + 1.02, 0.8, 0.3); p(F.paper(0.28, { v: 0.45, seed: 8 }), N + 1.3, 0.5, 0.35);
  // the bathroom floor: a drip, and a friend with claws
  const L = CUT.floor;
  p(F.air(5.6, { v: 0.6, f: 300 }), L, 0.6, 0, 0.3); p(F.rain(5.55, { v: 0.22, near: 20, seed: 5 }), L, 0.5, -0.5, 0.3);
  for (const [at, f] of [[0.22, 880], [3.0, 820], [4.55, 860], [5.2, 900]]) p(F.drip({ v: 0.75, f }), L + at, 0.6, -0.35, 0.7);
  for (let i = 0; i < 3; i++) { const at = L + 0.55 + i * 0.35 + 0.23; p(F.step({ v: 0.8, heavy: 0.9 }), at, 0.7, 0.5 - i * 0.12, 0.4); p(F.step({ v: 0.55, heavy: 0.9 }), at + 0.05, 0.6, 0.52 - i * 0.12, 0.4); p(F.beep(3150 + i * 120, 0.05, { v: 0.25 }), at + 0.01, 0.4, 0.4, 0.5); } // and a small bell on his collar
  p(F.cloth(0.42, { v: 0.9 }), L + 1.72, 0.65, 0.2, 0.3); p(F.hiss(0.5, { v: 0.16 }), L + 2.15, 0.5, 0.15, 0.3); // he leans, and breathes out
  // the towel
  const W = CUT.towel;
  p(F.cloth(0.30, { v: 1.5 }), W + 0.06, 0.8, 0, 0.3); p(F.whoosh(0.5, { v: 1.2, lo: 220, hi: 2000, peak: 0.55 }), W + 0.10, 0.95, 0, 0.3); p(F.thud({ v: 0.8, f: 70 }), W + 0.62, 0.8, 0, 0.35);
  for (const at of [0.95, 1.45]) p(F.heart({ v: 0.7 }), W + at, 0.9, 0, 0.05);
  // seven o'clock
  const B = CUT.buzz;
  p(F.buzz(0.24, { v: 0.9 }), B + 0.10, 0.6, 0.1); p(F.buzz(0.22, { v: 0.9 }), B + 0.42, 0.6, 0.1); p(F.click({ v: 0.9, f: 1500 }), B + 0.85, 0.7, 0.1); p(F.beep(880, 0.07, { v: 0.6 }), B + 0.86, 0.5); p(F.beep(1320, 0.12, { v: 0.6 }), B + 0.94, 0.5);
  // the barber
  const H = CUT.barber;
  for (const at of [0.05, 0.19, 0.72, 0.86]) p(F.snip({ v: 0.9 }), H + at, 0.7, 0.3 - at * 0.4, 0.15); p(F.whoosh(0.4, { v: 1, lo: 700, hi: 4200, peak: 0.5 }), H + 0.26, 0.75, 0.1);
  // water and sunscreen
  p(F.splash(0.56, { v: 1.1 }), CUT.wash, 0.8, -0.1); p(F.splash(0.3, { v: 0.7, seed: 14 }), CUT.wash + 0.26, 0.7, 0.2);
  for (const [i, at] of [0.03, 0.17, 0.34].entries()) p(F.pop({ v: 0.7, f: 460 + i * 90 }), CUT.cream + at, 0.7, -0.2 + i * 0.25);
  // the face reps: his cheeks, and then the dog's
  p(F.pop({ v: 0.6, f: 300 }), CUT.reps + 0.10, 0.65, -0.2); p(F.pop({ v: 0.6, f: 520 }), CUT.reps + 0.62, 0.65, 0.35);
  p(F.sparkle(0.3, { v: 0.5, n: 9 }), CUT.reps + 0.74, 0.5, 0.2, 0.4);
  // the treadmill has its own plans
  const T = CUT.falls;
  p(F.motor(1.08, (t) => 0.62 + 0.25 * Math.min(1, t * 1.4), { v: 0.8 }), T, 0.55); for (const at of [0.04, 0.18, 0.32]) p(F.step({ v: 0.9, heavy: 2.2 }), T + at, 0.7);
  p(F.squeak(0.22, { v: 1.2, f: 760 }), T + 0.40, 0.8); p(F.whoosh(0.4, { v: 1, lo: 300, hi: 1800, peak: 0.5 }), T + 0.44, 0.8); p(F.thud({ v: 1.4, f: 74, s: 0.6 }), T + 0.70, 1.1, 0, 0.3); p(F.smash({ v: 0.35, s: 0.4 }), T + 0.72, 0.6, 0.1, 0.3); p(F.motor(0.36, () => 0.85, { v: 0.4 }), T + 0.72, 0.4);
  // the sofa, and a small, patient buzz
  const O = CUT.sofa;
  p(F.air(1.08, { v: 0.8, f: 700 }), O, 0.5); p(F.crunch({ v: 1 }), O + 0.06, 0.75, -0.3); p(F.buzz(0.26, { v: 1 }), O + 0.30, 0.7, 0.4); p(F.buzz(0.26, { v: 1 }), O + 0.66, 0.7, 0.4); p(F.crunch({ v: 0.6, seed: 9 }), O + 0.86, 0.6, -0.3);
  // back up, with a passenger
  p(F.hiss(0.22, { v: 0.5 }), CUT.push + 0.02, 0.6); p(F.bark({ v: 0.75, f: 190 }), CUT.push + 0.27, 0.6, 0.2, 0.2);
  p(F.motor(0.56, (t) => 0.75 + 0.1 * t, { v: 0.7 }), CUT.runs, 0.5); for (const at of [0.05, 0.19, 0.33, 0.47]) p(F.step({ v: 0.95, heavy: 2.2 }), CUT.runs + at, 0.75);
  // the morning mirror: up he comes
  const A = CUT.after;
  p(F.step({ v: 0.8, heavy: 1 }), A + 0.40, 0.7, 0.4, 0.3); p(F.step({ v: 0.7, heavy: 1 }), A + 0.47, 0.6, 0.45, 0.3); p(F.pant(0.85, { v: 0.6 }), A + 0.55, 0.55, 0.4); for (const [at, f] of [[0.7, 3300], [0.8, 3700], [1.12, 3500]]) p(F.eep({ v: 0.5, f }), A + at, 0.45, -0.7, 0.4);
  // the sunny bus
  const R = CUT.room;
  p(F.door(0.6, { v: 0.9 }), R, 0.65, 0.2); p(F.engine(7, { v: 0.75, f: 46 }), R, 0.6, 0, 0.05); p(F.air(7, { v: 0.6, f: 800 }), R, 0.5);
  p(F.cloth(0.4, { v: 0.9 }), R + 0.2, 0.6, 0.2); for (const at of [0.34, 0.62]) p(F.thud({ v: 0.4, f: 130, s: 0.16 }), R + at, 0.65, 0.2); // they pat the seat
  p(F.whoosh(0.5, { v: 1, lo: 240, hi: 1700, peak: 0.5 }), R + 0.90, 0.8, -0.1);
  // he sits down
  const Z = CUT.sits;
  p(F.step({ v: 0.6, heavy: 2 }), Z - 0.18, 0.5, -0.4); p(F.cloth(0.5, { v: 1.1 }), Z + 0.05, 0.7, -0.2); p(F.thud({ v: 0.55, f: 88, s: 0.3 }), Z + 0.46, 0.85, -0.2);
  p(F.cloth(0.24, { v: 0.6 }), Z + 0.72, 0.5, 0.35);
  p(F.pop({ v: 0.35, f: 330 }), Z + 1.95, 0.6, 0.05); p(F.cloth(0.3, { v: 0.8 }), Z + 1.93, 0.6, 0.05); p(F.pant(1.5, { v: 0.6 }), Z + 2.12, 0.5, 0.05); p(F.cloth(0.36, { v: 0.7 }), Z + 2.44, 0.55, 0.3);
  void BEAT;
}
