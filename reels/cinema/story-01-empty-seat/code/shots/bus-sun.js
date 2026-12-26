// The same bus, months later, in the morning. Now everybody makes room. He walks past them and sits down next to the one nobody sits next to.
import { blend, keys, mix, ramp } from '../engine/ease.js';
import { ANNA, BEN, JAY, MARK, ROSA, SAM, TESS, dressed, trousers } from '../cast/crowd.js';
import { dogSits } from '../cast/dog.js';
import { figure } from '../cast/figure.js';
import { FACES } from '../cast/designs.js';
import { MOODS, NAVY, faceLight, man } from '../cast/man.js';
import { knit } from '../cast/skin.js';
import { AISLE, FAR, ROW, SEAT, WINDOW, bus, sunLight } from '../sets/bus.js';
import { backpack } from './bus-rain.js';

const LOOK = { paint: 1, ink: 0.7, grain: 0.010, lens: 0.030, shutter: 0.5 }, SAMS = dressed('grey', { collar: 'hood', main: knit('#7C6A52', '#5E4F3C'), rib: knit('#6E5D47', '#524433'), tee: knit('#D8D2C4', '#BDB6A6') });
const seated = { l: { hand: [-9, 20, -21], fingers: [0.75, 0.3, -0.45], palm: [0.3, 0, 1], curl: 0.45, thumb: 0.25 }, r: { hand: [9, 21, -22], fingers: [-0.8, 0.25, -0.4], palm: [-0.3, 0, 1], curl: 0.45, thumb: 0.25 } };
const HIS = FAR[0], WINDOWS = FAR[1];
/** He is there. t from 0. Then the dog makes it three. */
export function sits(S, t) {
  const push = ramp(t, 0, 2.6, (k) => k), down = keys(t, [[0, 0], [0.50, 1]]), sway = 0.012 * Math.sin(t * 2.2), rise = ramp(t, 2.55, 0.9);
  sunLight(S);
  bus(S, t, { rows: [1, 2], other: [0, 1, 2], sun: 1, sway, pole: false });
  S.camera = { at: [mix(134, 135, push), mix(114, 112, push) + 5 * rise, mix(-150, -132, push) - 14 * rise], to: [mix(136, 137, push), mix(102, 103, push) + 13 * rise, 0], roll: sway * 0.3, f: 1.10 };
  Object.assign(S.look, LOOK, { lens: 0.022, focus: mix(145, 126, push) + 14 * rise });
  const sees = ramp(t, 0.70, 0.4), warms = ramp(t, 1.40, 0.5), y = 6 * (1 - down), pop = ramp(t, 1.95, 0.30), joy = ramp(t, 2.1, 0.35), lean = ramp(t, 2.45, 0.4);
  faceLight(S, [HIS, 110 + y, -3], 1, { key: '#FFF1DE', k: 1.12, fill: '#D8CBD8', f: 0.36, rim: '#FFC884', r: 4.4 });
  faceLight(S, [WINDOWS, 107, -7], -1, { key: '#FFF2E2', k: 1.6, fill: '#E6D2D6', f: 0.9, rim: '#FFD09A', r: 3.4 });
  figure(S, SAM, SAMS, { at: [WINDOWS, SEAT, 0], turn: 0.10, legs: 'sit', slump: 1 - 0.3 * sees - 0.2 * joy, head: blend(blend([-0.22, -0.05, -0.03], [0.0, 0.40, 0.04], sees), [-0.10, 0.30, 0.08], joy), face: blend(blend(blend({ ...MOODS.hurt, open: 0.95, look: [0, -0.25] }, { ...MOODS.hopeful, look: [-0.60, 0.12], open: 1.0 }, sees), { ...MOODS.glad, open: 0.95, low: 0.35, look: [-0.60, 0.08], smile: [0.42, 0.38] }, warms), { ...MOODS.glad, open: 0.90, low: 0.45, look: [-0.40, -0.30], smile: [0.85, 0.85], grin: 0.4 }, joy),
    arms: seated, holds: () => S.in({ at: [-1, 15, -21], turn: [0.12, 0, 0.04] }, () => backpack(S)) });
  figure(S, man(1), NAVY, { at: [HIS, SEAT + y, 0], turn: -0.16, legs: 'sit', slump: 0.08, head: blend([-0.05, 0.02, 0.0], [-0.05, -0.24, 0.05], ramp(t, 0.45, 0.45)), face: blend(blend({ ...FACES.drama, open: 0.95, look: [0, 0.04] }, { ...FACES.drama, open: 0.95, look: [0.30, 0.04], smile: [0.72, 0.40] }, ramp(t, 0.55, 0.4)), { ...FACES.drama, open: 0.92, look: [0.28, -0.04], smile: [0.95, 0.75] }, joy),
    arms: { l: { hand: [-10, 17, -24], fingers: [0.35, 0.05, -1], palm: [0, -1, 0], curl: 0.35, thumb: 0.3 }, r: { hand: [10, 19, -23], fingers: [-0.8, 0.0, -0.6], palm: [0, -1, 0], curl: 0.4, thumb: 0.3 } } });
  if (pop > 0.01) S.in({ at: [138 + 1.5 * lean, mix(46, 82, pop) + 3 * Math.sin(pop * Math.PI) - 43, -28], k: 0.92 }, () => dogSits(S, { head: { at: [1.1 * lean, 47, -4], turn: [0.03, 0.02 - 0.25 * lean, -0.05 - 0.26 * lean], smile: 1, open: 0.32 + 0.08 * Math.sin(t * 16), tongue: 0.45, ears: 0.3, lid: 0.08 + 0.3 * lean, brow: { up: 0.7 }, look: [0.3 * lean, 0.1] }, tail: Math.sin(t * 12) }));
  group(S, t, { sway });
}
/** We walk down the aisle as him. Everybody makes room now. And then, all the way at the back, we see that seat. */
export function room(S, t) {
  const go = ramp(t, 0, 2.0, (k) => k), step = Math.sin(t * 10), sway = 0.012 * Math.sin(t * 2.2), sees = ramp(t, 0.92, 0.48);
  sunLight(S);
  bus(S, t, { rows: [-1, 0, 1, 2], other: [0, 1, 2], sun: 1, sway, pole: false });
  S.camera = { at: [mix(48, 84, sees) + 0.6 * step, 126 + 0.8 * Math.abs(step), mix(-240, -168, go)], to: [mix(8, 150, sees), mix(110, 101, sees), mix(-78, 0, sees)], roll: 0.006 * step, f: mix(1.06, 1.42, sees) };
  Object.assign(S.look, LOOK, { lens: 0.030, focus: mix(155, 185, sees) });
  const glad = { ...MOODS.glad, open: 0.98, low: 0.35, smile: [0.85, 0.85], grin: 0.45 }, pat = Math.abs(Math.sin(t * 11)), z = -ROW + 2;
  figure(S, TESS, dressed('rose'), { at: [WINDOW + 2, SEAT, z], turn: -0.30, legs: 'sit', slump: 0.05, head: [-0.02, -0.14, 0.06], face: { ...glad, look: [0.12, 0.05] }, arms: { l: { hand: [-11, 20, -22], fingers: [0.4, 0, -1], palm: [0, -1, 0], curl: 0.3 }, r: { hand: [31, 8 + 7 * pat, -12], fingers: [0.5, -0.1, -0.8], palm: [0, -1, 0], curl: 0.08, thumb: 0.2 } } });
  figure(S, BEN, dressed('teal'), { at: [WINDOW, SEAT, 2], turn: -0.2, legs: 'sit', slump: 0.05, head: [-0.02, -0.15, -0.05], face: { ...glad, look: [0.15, 0.05] }, arms: { r: null, l: null } });
  figure(S, MARK, dressed('mustard', { pants: trousers.grey }), { at: [38, 74, -34], turn: -0.12, head: [0, -0.06, 0.05], face: { ...glad, look: [0.1, 0.0] }, arms: { r: { hand: [21, 74 + 3 * Math.sin(t * 12), -10], fingers: [0.2 * Math.sin(t * 12), 1, 0], palm: [0, 0, -1], curl: 0.06, thumb: 0.1, up: 0.6, out: 0.9 }, l: { hand: [-20, 6, -8] } } });
  figure(S, SAM, SAMS, { at: [WINDOWS, SEAT, 0], turn: 0.10, legs: 'sit', slump: 1, head: [-0.20, 0.12, -0.03], face: { ...FACES.before, open: 0.95, look: [0, -0.16] }, arms: seated, holds: () => S.in({ at: [-1, 15, -21], turn: [0.12, 0, 0.04] }, () => backpack(S)) });
  faceLight(S, [WINDOWS, 107, -6], -1, { key: '#FFF2E2', k: 1.4, fill: '#E6D2D6', f: 0.8, rim: '#FFD09A', r: 3.4 });
  void JAY;
}
/** The ones who had room for him this time. */
export function group(S, t, { sway = 0 } = {}) {
  const sit = (who, c, x, n, more = {}) => figure(S, who, c, { at: [x, SEAT, n * ROW + 2], legs: 'sit', slump: 0.15, face: { ...MOODS.glad }, arms: { l: null, r: null }, ...more });
  sit(BEN, dressed('brick'), WINDOWS + 6, 2, { head: [0.02, 0.3, 0.05], face: { ...MOODS.glad, look: [-0.2, 0.1] } });
  sit(ROSA, dressed('rose'), WINDOW, 1, { head: [0, -0.35, 0], face: { ...MOODS.glad, look: [0.5, 0.1] } });
  figure(S, ANNA, dressed('coat', { pants: trousers.black }), { at: [72, 74, 66], turn: -0.5, head: [-0.04, -0.05, 0], face: { ...MOODS.glad, look: [0.4, -0.2] }, arms: { r: { hand: [12, 78, -8], fingers: [0, 1, 0.1], palm: [0, 0, -1], curl: 0.92, thumb: 0.9, up: 0.9, out: 0.9 }, l: { hand: [-10, 26, -16], fingers: [1, 0.2, 0], palm: [0, 0, 1], curl: 0.5 } } });
  void JAY; void TESS; void MARK; void sway;
}
