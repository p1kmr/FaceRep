// The mirror shots: we are the mirror.
import { blend, keys, mix, ramp, smooth } from '../engine/ease.js';
import { figure } from '../cast/figure.js';
import { dogSits } from '../cast/dog.js';
import { FACES } from '../cast/designs.js';
import { MOODS, NAVY, TEE, faceLight, man } from '../cast/man.js';
import { SINK, TOWEL, bath, morningLight, nightLight } from '../sets/bath.js';

const LOW = { l: { hand: [-20, 14, -20], fingers: [0.2, -0.2, -1], palm: [0, -1, 0], curl: 0.3, thumb: 0.3 }, r: { hand: [20, 14, -20], fingers: [-0.2, -0.2, -1], palm: [0, -1, 0], curl: 0.3, thumb: 0.3 } };
const STOOL = { color: '#A9774A', rough: 0.5 };
/** Face reps in the mirror; the dog beside him copies every one. */
export function reps(S, t, { k = 0.62, season = 'green' } = {}) {
  morningLight(S); bath(S, t, { season });
  S.camera = { at: [7, 136, -152], to: [7, 126, 0], f: 1.16 }; Object.assign(S.look, { focus: 150 });
  faceLight(S, [-15, 136, -3], 1, { key: '#FFF6EA', k: 0.95, fill: '#D6DCE4', f: 0.35, rim: '#FFD09A', r: 3.4 });
  const beat = (at) => 0.5 - 0.5 * Math.cos((t - at) * Math.PI * 2 / 0.72), up = beat(0), late = beat(0.12);
  figure(S, man(k, true), TEE, { at: [-14, 74, 0], turn: -0.12, head: [-0.04, -0.16, 0.04], slump: 0.06, face: { ...FACES.drama, open: mix(1.0, 0.96, up), low: mix(0.15, 0.34, up), smile: [mix(0.05, 1, up), mix(0.05, 1, up)], brow: { up: 0.55 * up }, look: [0.14, 0.02], pupil: 0.40 }, arms: LOW });
  S.can(STOOL, [28, 55, 4], 17, 2, 1); for (const [x, z] of [[-11, -9], [11, -9], [-11, 13], [11, 13]]) S.limb(STOOL, [28 + x, 54, 4 + z], [28 + x * 1.3, 0, 4 + z * 1.2], 1.6, 1.4);
  S.in({ at: [28, 57, 0], turn: [0, 0.08, 0] }, () => dogSits(S, { head: { at: [0, 47, -4], turn: [-0.02, 0.16 - 0.1 * late, 0.10 * late], smile: late, puff: 0.5 * late, lid: 0.06 + 0.16 * late, brow: { up: 0.9 * late }, open: 0.22 * late, tongue: 0.5 * late, look: [-0.3 * (1 - late), 0], ears: 0.3 * late }, tail: Math.sin(t * 9) }));
}
