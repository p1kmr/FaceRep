// The man of the film. man(0): nobody has taken care of him for a while; man(1): somebody has. In between it is a slow, honest change.
import { mix } from '../engine/ease.js';
import { DESIGNS } from './designs.js';
import { cloth } from './hoodie.js';
import { knit, once, ribs } from './skin.js';

export const man = (k, groomed = k >= 0.5) => once(`man ${k} ${groomed}`, () => ({ ...DESIGNS.E(k, groomed), eyeLight: 0.42, big: mix(1.04, 1.0, k), neckLong: mix(0, -1.6, k), fit: k, name: `leo` }));
export const NAVY = { ...cloth('#2F4C80', '#203662'), rib: ribs('#294270', '#1B2F56', 0.9), tee: knit('#D9C6A4', '#C2AC88'), collar: 'jacket' };
export const HOODIE = { ...cloth('#62769A', '#4A5C80'), tee: knit('#B9BCC0', '#9EA2A8') };
export const TEE = { ...cloth('#D9C6A4', '#C2AC88'), collar: 'round', rib: ribs('#CDB894', '#B39E78', 0.9) };
/** What his face does. */
export const MOODS = {
  calm: { open: 0.84, low: 0.30, smile: [0.08, 0.02], brow: {}, look: [0, 0], pupil: 0.42 },
  hurt: { open: 0.80, low: 0.10, smile: [-0.20, -0.12], brow: { up: 0.10, sad: 0.62 }, look: [0.05, -0.5], pupil: 0.44 },
  hopeful: { open: 1.0, low: 0.12, smile: [0.20, 0.30], brow: { up: 0.55, sad: 0.30 }, look: [0.8, 0.2], pupil: 0.46 },
  sad: { open: 0.66, low: 0.16, smile: [-0.24, -0.18], brow: { up: 0.05, sad: 0.85 }, look: [0, -0.4], pupil: 0.46 },
  sure: { open: 0.82, low: 0.40, smile: [0.30, 0.10], brow: { mad: 0.10 }, look: [0, 0], pupil: 0.40 },
  glad: { open: 0.82, low: 0.55, smile: [0.70, 0.55], brow: { up: 0.15 }, look: [0, 0], pupil: 0.42 },
  work: { open: 0.80, low: 0.45, smile: [-0.05, -0.05], brow: { mad: 0.35 }, look: [0, 0], pupil: 0.38 },
};

/** The light he was picked in, set up round his head wherever he is: a soft key from the side he looks to, a fill, and a rim behind him.
 *  head: the middle of his head; m: 1 he looks to our right, -1 to our left. */
export function faceLight(S, head, m, { key = '#D6E3F6', k = 1.30, fill = '#A3B8DA', f = 0.75, rim = '#9FC0EC', r = 3.0, angle = 0.17 } = {}) {
  const at = (x, y, z) => [head[0] + x, head[1] + y, head[2] + z];
  S.spot({ at: at(62 * m, 60, -80), to: at(0, -4, 0), color: key, k, ref: 110, range: 260, angle, edge: angle * 0.55, soft: 1.9, haze: -16 });
  S.spot({ at: at(-60 * m, 0, -70), to: at(0, -2, 0), color: fill, k: f, ref: 80, range: 220, angle: angle * 1.5, edge: angle, shadow: false });
  S.spot({ at: at(-42 * m, 60, 88), to: head, color: rim, k: r, ref: 80, range: 240, angle: angle * 1.2, edge: angle * 0.7, soft: 5 });
}
