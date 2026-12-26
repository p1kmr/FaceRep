// The night on the bathroom floor, and the one who sits down next to him after all. Then the towel comes off the mirror.
import { blend, clamp, keys, mix, ramp } from '../engine/ease.js';
import { dogHead, dogSits } from '../cast/dog.js';
import { FACES } from '../cast/designs.js';
import { figure } from '../cast/figure.js';
import { HOODIE, MOODS, NAVY, TEE, faceLight, man } from '../cast/man.js';
import { TOWEL, bath, mirrorWall, morningLight, nightLight } from '../sets/bath.js';

/** He sits under the covered mirror. The dog comes, in three small hops, and leans on him. */
export function floor(S, t) {
  nightLight(S); mirrorWall(S);
  const push = ramp(t, 0, 3.4, (k) => k), hop = clamp((t - 0.55) / 1.05), n = Math.min(2.999, hop * 3), h = n - Math.floor(n), go = (Math.floor(n) + clamp(h * 1.5)) / 3, lean = ramp(t, 1.75, 0.45), sees = ramp(t, 1.05, 0.35), soft = ramp(t, 2.15, 0.5);
  S.camera = { at: [mix(5, 8, push), mix(80, 73, push), mix(-180, -150, push)], to: [mix(3, 7, push), mix(74, 65, push), 0], f: 1.12 }; Object.assign(S.look, { focus: mix(180, 150, push), exposure: 1.32 });
  S.lamp({ at: [80, 90, -110], color: '#FFC890', k: 0.7, ref: 80, range: 260, shadow: false });
  faceLight(S, [-14, 68, -8], 1, { key: '#FFD9B0', k: 1.35, fill: '#7F98CC', f: 0.75, rim: '#8FB4F0', r: 2.6 });
  figure(S, man(0), HOODIE, { at: [-14, 10, 6], turn: -0.14, slump: 0.95 - 0.35 * sees, lean: [0, 0, -0.05 * lean], head: blend([-0.24, -0.10, -0.05], [-0.04, -0.34, -0.10 - 0.06 * soft], sees),
    face: blend(blend({ ...FACES.before, pupil: 0.38, open: 0.92, brow: { up: 0.05, sad: 0.9 }, look: [0.05, -0.18] }, { ...MOODS.hopeful, pupil: 0.40, open: 1.02, smile: [-0.05, 0.0], look: [0.42, 0.02] }, sees), { ...MOODS.glad, pupil: 0.40, open: 0.92, low: 0.35, smile: [0.42, 0.50], brow: { up: 0.2, sad: 0.35 }, look: [0.35, -0.02] }, soft),
    legs: { l: [-9, -5, -35], r: [9, -5, -37], knees: [[-10.5, 24, -21], [10.5, 24, -21]] },
    arms: { l: { hand: [9, 15 + 3 * sees, -29], fingers: [0.95, -0.2, -0.2], palm: [0, 0.1, 1], curl: 0.5, thumb: 0.4 }, r: { hand: [-8, 12 + 3 * sees, -31], fingers: [-0.95, -0.2, -0.2], palm: [0, 0.1, 1], curl: 0.5, thumb: 0.4 } } });
  const x = mix(84, 29, go), up = 7 * Math.sin(Math.PI * clamp(h * 1.5)) * (hop > 0 && hop < 1 ? 1 : 0);
  S.in({ at: [x, up, 0], turn: [0, 0.10 + 0.12 * lean, 0.05 * lean] }, () => dogSits(S, { head: { at: [-5 * lean, 47 - 1.5 * lean, -4], turn: [0.02 - 0.05 * lean, 0.30 - 0.05 * lean, 0.10 + 0.24 * lean], look: [-0.7 + 0.4 * lean, 0.25], brow: { up: 0.4 * (1 - lean), sad: 0.7 }, lid: 0.05 + 0.32 * soft, ears: -0.2 + 0.3 * hop, smile: 0.4 * soft }, tail: Math.sin(t * 10) * (0.4 + 0.6 * hop) }));
}
/** We are the mirror. The towel comes off, and he looks at himself. */
export function towel(S, t) {
  nightLight(S); bath(S, t, { day: 0, sink: false });
  const push = ramp(t, 0.6, 1.8, (k) => k), off = Math.max(0, t - 0.34), y = -820 * off * off, up = ramp(t, 0.78, 0.5), sure = ramp(t, 1.45, 0.45), breath = Math.sin(Math.max(0, t - 1.1) * 2.4);
  S.camera = { at: [0, 139, -104 + 12 * push], to: [1, 131.5, 0], f: 1.34 }; Object.assign(S.look, { focus: mix(38, 98 - 12 * push, ramp(t, 0.36, 0.2)) });
  S.lamp({ at: [14, 152, -100], color: '#FFE2B0', k: 1.7 * (1 - ramp(t, 0.4, 0.2)), ref: 34, range: 70, shadow: false });
  faceLight(S, [0, 135, -5], 1, { key: '#FFE2C2', k: 1.55, fill: '#9FB4DC', f: 1.05, rim: '#8FB4F0', r: 3.2 });
  const pull = 1 - ramp(t, 0.62, 0.5);
  figure(S, man(0), HOODIE, { at: [0, 74, 0], turn: -0.12, slump: 0.42 - 0.30 * sure, breath: breath * 0.5, head: blend([-0.16, -0.22, -0.03], [-0.03, -0.20, 0.02], up),
    face: blend(blend({ ...FACES.before, pupil: 0.38, look: [0.0, -0.25], brow: { up: 0.05, sad: 0.8 } }, { ...FACES.before, pupil: 0.38, open: 1.0, low: 0.1, look: [0.12, 0.05], brow: { up: 0.35, sad: 0.6 } }, up), { ...FACES.before, pupil: 0.36, open: 0.94, low: 0.35, smile: [0.12, 0.26], brow: { up: 0.05, sad: 0.10, mad: 0.10 }, look: [0.12, 0.04] }, sure),
    arms: { r: { hand: [mix(16, 13, pull), mix(6, 40, pull), mix(-12, -30, pull)], fingers: [0, mix(-0.6, 0.8, pull), -0.6], palm: [-0.4, 0, 0.9], curl: 0.8, thumb: 0.8 }, l: { hand: [-19, 0, -4] } } });
  if (y > -90) S.in({ at: [0, 139 + y, -66 + 6 * off], turn: [0.25 * off, 0, 0] }, () => {
    const F = { color: '#D9A545', dark: '#B9822A', rough: 0.95, wrap: 0.4 }, W = { color: '#F4EBD8', rough: 0.95, wrap: 0.4 }, wob = (i) => Math.sin(i * 2.3 + t * 5) * (0.4 + off * 5);
    S.melt(1.2, () => { S.box(F, [0, 6, 0], [21, 24, 0.5], 0.5); for (let i = -5; i < 6; i++) S.bow(F, [i * 3.7, 29, -0.3], [i * 3.7 + wob(i), 4, -1.5 - (i % 2) * 0.6], [i * 3.6, -17, -0.3], [0.6, 1.3, 1.1]); });
    for (const at of [-10.5, -13.2]) for (let i = -5; i < 6; i++) S.limb(W, [i * 3.65 - 1.2, at, -1.75 - (i % 2) * 0.3], [i * 3.65 + 1.2, at, -1.75 - (i % 2) * 0.3], 0.55, 0.55);
  });
}
/** The same mirror, months later. */
export function after(S, t) {
  morningLight(S); bath(S, t, { season: 'green', sink: false });
  const push = ramp(t, 0, 1.5, (k) => k), grin = ramp(t, 0.35, 0.4), dog = ramp(t, 0.42, 0.26);
  S.camera = { at: [3, 138, -108 + 5 * push], to: [4, 130.5, 0], f: 1.34 }; Object.assign(S.look, { focus: 100 - 5 * push });
  faceLight(S, [0, 136, -3], 1, { key: '#FFF6EA', k: 0.85, fill: '#D6DCE4', f: 0.3, rim: '#FFD09A', r: 4.2 });
  figure(S, man(1), NAVY, { at: [0, 74, 0], turn: -0.12, slump: 0.02, head: blend([-0.05, -0.20, 0.02], [-0.06, -0.18, 0.06], grin), face: blend({ ...FACES.drama, open: 0.94, look: [0.10, 0.05], smile: [0.2, 0.05] }, { ...FACES.drama, open: 0.94, look: [0.12, 0.05], smile: [0.78, 0.32], brow: { up: 0.08, mad: 0.06, one: 0.12 } }, grin), arms: { l: { hand: [-18, 2, -4] }, r: { hand: [18, 2, -4] } } });
  S.in({ at: [14.5, mix(66, 109, dog) + 2 * Math.sin(dog * Math.PI), -8], turn: [0.02, 0.24, 0.10], k: 0.84 }, () => { dogHead(S, { smile: 1, open: 0.30, tongue: 0.35, ears: 0.4 * dog, brow: { up: 0.8 }, look: [-0.1, 0.1] }); });
  void clamp; void keys; void TEE;
}
