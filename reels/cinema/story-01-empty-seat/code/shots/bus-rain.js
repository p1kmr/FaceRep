// 0 s. Every seat is taken but one. A woman looks at it, then at him, and turns away. A man nearly sits down. Nearly.
import { blend, keys, mix, ramp } from '../engine/ease.js';
import { ANNA, BEN, JAY, MARK, ROSA, TESS, WALTER, dressed, trousers } from '../cast/crowd.js';
import { FACES } from '../cast/designs.js';
import { figure } from '../cast/figure.js';
import { HOODIE, MOODS, faceLight, man } from '../cast/man.js';
import { knit } from '../cast/skin.js';
import { AISLE, FAR, ROW, SEAT, WINDOW, bus, rainLight } from '../sets/bus.js';

const PACK = knit('#8C6A4A', '#6A4E34', { scale: 1.4, bump: 0.3 }), PACK2 = knit('#6E5238', '#533C28');
/** His backpack, on his lap. */
export function backpack(S) {
  S.melt(2, () => { S.egg(PACK, [0, 0, 0], [13.5, 15.5, 8.4]); S.box(PACK, [0, -4, 0], [13, 11, 7.6], 5); });
  S.melt(1, () => { S.box(PACK2, [0, -5.5, -7.8], [8.6, 6.4, 2.2], 2); });
  S.bow({ color: '#D9B36A', rough: 0.4, shine: 0.2 }, [-7.6, -1.2, -9.6], [0, -2.0, -11.2], [7.6, -1.2, -9.6], [0.4, 0.4, 0.4]);
  S.bow(PACK2, [-4, 14, 0], [0, 21, 0], [4, 14, 0], [1.0, 1.0, 1.0]);
}
const CALM = MOODS.calm;
const sit = (S, who, c, x, n, more = {}) => figure(S, who, c, { at: [x, SEAT, n * ROW + 2], legs: 'sit', slump: 0.3, face: { ...CALM, look: [0.2, -0.5] }, arms: { l: null, r: null }, ...more });
/** Somebody on their feet in the aisle, one hand on the bar, the other with a phone, looking anywhere else. */
export const stand = (S, who, c, x, z, turn, { sway = 0, face = {}, head = [-0.2, 0, 0], bar = 'r', phone = true } = {}) => figure(S, who, c, { at: [x, 74, z], turn, head, slump: 0.2, lean: [0, 0, sway], face: { ...CALM, look: [0.1, -0.55], open: 0.85, ...face },
  arms: { [bar]: { hand: [bar === 'r' ? 12 : -12, 80, -8], fingers: [0, 1, 0.1], palm: [0, 0, -1], curl: 0.92, thumb: 0.9, up: 0.9, out: 0.9 }, [bar === 'r' ? 'l' : 'r']: { hand: [bar === 'r' ? -7 : 7, 26, -21], fingers: [bar === 'r' ? 0.5 : -0.5, 0.85, -0.2], palm: [0, 0.3, 1], curl: 0.55, thumb: 0.5 } },
  holds: () => phone && S.in({ at: [bar === 'r' ? -5 : 5, 33, -22], turn: [-0.5, 0, 0] }, () => { S.box({ color: '#16181C', rough: 0.3 }, [0, 0, 0], [3.6, 7.4, 0.5], 0.5); S.box({ color: '#DDE9FF', rough: 0.4, glow: [0.7, 0.8, 1.0] }, [0, 0, 0.5], [3.2, 6.9, 0.15], 0.1); }) });
export function passengers(S, t, { sway = 0, mood = {} } = {}) {
  sit(S, WALTER, dressed('grey', { collar: 'round', cords: false }), AISLE, 1, { head: [-0.2, -0.3, 0.05], face: { ...CALM, look: [0.2, -0.5], ...mood } });
  sit(S, BEN, dressed('brick'), AISLE + 1, 2, { head: [-0.05, 0.2, 0], face: { ...CALM, look: [0.4, -0.2], ...mood } });
  sit(S, ROSA, dressed('rose'), FAR[0], 1, { head: [-0.15, 0.4, 0], face: { ...CALM, look: [0.2, -0.4], ...mood } });
  stand(S, JAY, dressed('plum', { pants: trousers.grey }), 66, 62, 0.55, { sway });
  stand(S, TESS, dressed('cream', { pants: trousers.denim }), 90, 122, 0.2, { sway, bar: 'l', phone: false, head: [0, -0.5, 0], face: { look: [-0.6, 0.1] } });
}
export function rain(S, t) {
  const push = ramp(t, 0, 3.4, (k) => k), sway = 0.02 * Math.sin(t * 2.2);
  rainLight(S);
  bus(S, t, { rows: [0, 1, 2], other: [1, 2], sway });
  S.camera = { at: [mix(-2, -10, push), mix(114, 111, push), mix(-158, -128, push)], to: [mix(-4, -13, push), mix(100, 101, push), 0], roll: sway * 0.3, f: 1.10 };
  Object.assign(S.look, { lens: 0.022, focus: mix(150, 120, push), shutter: 0.5, paint: 1, ink: 0.75, grain: 0.010 });
  faceLight(S, [WINDOW, 107, -7], 1);
  // Leo
  const down = { ...FACES.before, open: 0.98, pupil: 0.36, look: [0.18, -0.14] }, up = { ...MOODS.hopeful, pupil: 0.38, look: [0.62, 0.34] };
  const mood = keys(t, [[0, down], [1.25, down], [1.55, up], [2.15, { ...up, smile: [0.35, 0.6] }], [2.6, { ...FACES.before, look: [0.5, 0.0], open: 1.0, pupil: 0.36 }], [3.2, { ...FACES.before, open: 0.96, pupil: 0.36, look: [0.02, -0.14], brow: { up: 0.05, sad: 0.8 } }]]);
  const head = keys(t, [[0, [-0.15, -0.26, -0.03]], [1.25, [-0.15, -0.26, -0.03]], [1.6, [0.04, -0.44, 0.04]], [2.2, [0.06, -0.46, 0.05]], [2.65, [-0.04, -0.34, 0]], [3.3, [-0.17, -0.20, -0.04]]]);
  const near = keys(t, [[1.3, 0], [1.7, 1], [2.3, 1], [2.9, 0]]);
  figure(S, man(0), HOODIE, { at: [WINDOW - 3 * near, SEAT, 0], turn: -0.10, legs: 'sit', slump: 1 - 0.35 * near, head, face: mood, lean: [0, 0, sway * 0.5],
    arms: { l: { hand: [-9 - 2 * near, 20 + near, -21], fingers: [0.75, 0.3, -0.45], palm: [0.3, 0, 1], curl: 0.45, thumb: 0.25 }, r: { hand: [9 - 5 * near, 21 + near, -22], fingers: [-0.8, 0.25, -0.4], palm: [-0.3, 0, 1], curl: 0.45, thumb: 0.25 } },
    holds: () => S.in({ at: [-1 - 4 * near, 15, -21], turn: [0.12, 0, 0.04] }, () => backpack(S)) });
  passengers(S, t, { sway });
  // She has the best place to sit down right in front of her. She looks at it, at him, and turns her back.
  const she = ramp(t, 0.42, 0.55), off = ramp(t, 0.95, 0.8);
  figure(S, ANNA, dressed('coat', { pants: trousers.black }), { at: [27 + 34 * off, 74, 42 + 10 * off], turn: 0.42 - 2.7 * she, head: [-0.10 * (1 - she), 0.12 * (1 - she) - 0.30 * she, 0], face: blend({ ...MOODS.calm, open: 0.95, look: [-0.35, -0.22], brow: { up: 0.4 }, smile: [-0.1, -0.2] }, { ...MOODS.calm, look: [0, 0.1], open: 0.8, smile: [-0.3, -0.25] }, ramp(t, 0.2, 0.3)),
    arms: { r: { hand: [12, 80, -8], fingers: [0, 1, 0.1], palm: [0, 0, -1], curl: 0.92, thumb: 0.9, up: 0.9, out: 0.9 }, l: { hand: [-8, 30, -17], fingers: [0.9, 0.4, -0.2], palm: [0, 0, 1], curl: 0.5 } } });
  if (t < 1.2) faceLight(S, [27, 136, 38], -1, { k: 1.0, f: 0.5, r: 1.5, angle: 0.15 });
  // He sees the free seat, bends his knees, looks up, and remembers that he likes to stand.
  const bow = keys(t, [[0.85, 0], [1.40, 1], [1.80, 1], [2.35, 0]]), step = keys(t, [[0.65, 1], [1.25, 0], [1.9, 0], [2.6, 0.9]]), sees = ramp(t, 1.66, 0.22);
  if (t > 0.7) faceLight(S, [36, 122, -34], -1, { k: 1.5, f: 0.8, r: 2.0, angle: 0.16 });
  figure(S, MARK, dressed('mustard', { pants: trousers.grey }), { at: [48 + 44 * step - 16 * bow, 74 - 13 * bow, -26 + 6 * step], turn: 1.15 - 0.5 * bow + 1.5 * ramp(t, 1.95, 0.6), lean: [-0.34 * bow, 0, 0.10 * bow], head: [0.15 * bow, 0.25 * bow, 0],
    face: blend({ ...MOODS.calm, look: [0.3, -0.5] }, { open: 1.2, smile: [-0.5, -0.35], brow: { up: 0.8, sad: 0.2 }, look: [0.6, -0.1] }, sees), legs: { l: [-9, -69 + 13 * bow, -4], r: [9, -69 + 13 * bow, 3], bend: [0, 0, -1] },
    arms: { l: { hand: [-20, 4 + 6 * bow, -16 * bow], fingers: [0, -1, -0.4], palm: [0, 0, 1] }, r: { hand: [20, 2, -4], fingers: [0, -1, -0.1], palm: [-1, 0, 0] } } });
}
