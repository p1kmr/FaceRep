// Biscuit, Leo's dog: cream, one brown ear, a brown patch round one eye, eyebrows like brushes. He copies everything Leo does.
// dogHead: 0, 0, 0 is the middle of the skull, about 12 to each side, his face is -z.
import { CLOTH, HAIR, IRIS } from '../engine/scene.js';
import { dice, mix } from '../engine/ease.js';
import { add, sub, unit } from '../engine/vec.js';
import { MOUTH, TEETH, TONGUE, iris } from './skin.js';

const fur = (color, second) => ({ pattern: CLOTH, color, second, scale: 0.7, a: 0.35, rough: 0.9, shine: 0.02, sheen: 0.4, wrap: 0.32, bump: 0.5, bumpFine: 2.2, melt: 1.6 });
const CREAM = fur('#EBDCC2', '#D9C4A2'), BROWN = fur('#8A5532', '#6B3E22'), WHITE = fur('#F6EFE2', '#E9DCC6'), NOSE = { color: '#1B1416', rough: 0.2, shine: 0.06, bump: 0.12, bumpFine: 4 };
const TUFT = (a, b) => ({ pattern: HAIR, color: a, second: b, scale: 2.6, a: 0.5, b: 0.9, c: 0.2, d: 0.5, rough: 0.8, wrap: 0.35, sheen: 0.3 }), LIGHT = TUFT('#F3E8D3', '#D5C09C'), DARK = TUFT('#94603A', '#64391F');
const LOOK = { pattern: IRIS, color: '#8A5526', second: '#3A1D0A', a: 0.86, b: 0.6, c: 1, d: 0.6, rough: 0.05, shine: 0.05, wrap: 0.3 }, COLLAR = { color: '#D8493A', rough: 0.5, wrap: 0.2 }, TAG = { color: '#F2C24A', rough: 0.25, shine: 0.35 };

/** open: his mouth, tongue: how far it hangs, ears: -1 back to 1 up, brow { up, sad }, puff: cheeks, smile: the corners. */
export function dogHead(S, { look = [0, 0], lid = 0.1, low = 0, open = 0, tongue = 0, ears = 0, brow = {}, smile = 0, puff = 0, sniff = 0 } = {}) {
  const { up = 0, sad = 0 } = brow, d = dice(3);
  S.melt(2.6, () => {
    S.egg(CREAM, [0, 2.2, 0.4], [11.2, 10.2, 10.6]);
    for (const s of [-1, 1]) S.egg(CREAM, [s * (5.0 + puff), -3.6 + smile * 0.8, -4], [6.0 + puff * 1.4, 5.6 + puff, 6.6]);
    S.egg(BROWN, [5.2, 3.6, -6.8], [4.7, 4.9, 3.8], { k: 1.0 }); // the patch
    S.egg(WHITE, [0, 1.6, -8.8], [2.4, 7.6, 3.2], { k: 1.4 });
    S.egg(WHITE, [0, -3.8, -10.6], [5.7, 4.4, 7.0], { k: 1.5 });
    for (const s of [-1, 1]) S.egg(WHITE, [s * (3.4 + puff * 0.5), -5.6 + smile * 0.7, -12.4], [3.9 + puff * 0.8, 3.5 + puff * 0.5, 4.9], { k: 1.1 });
    if (open > 0.03) S.egg(MOUTH, [0, -8.4 - open * 2.0, -12.2], [4.0, 0.5 + open * 3.2, 5.4], { cut: true, k: 0.4 });
  });
  S.melt(1.4, () => { S.egg(WHITE, [0, -8.8 - open * 5.0, -9.4 + open * 1.2], [4.0, 1.6, 5.4], { turn: [-open * 0.45, 0, 0] }); S.limb(WHITE, [0, -7.6, -5], [0, -8.6 - open * 4.6, -5.5], 4.0, 3.2); for (const [x, z] of [[-1.4, -13], [0.2, -13.8], [1.6, -12.8]]) S.bow(LIGHT, [x, -9.4 - open * 5.2, z + 2], [x * 1.1, -11.4 - open * 5.2, z], [x * 1.4, -12.8 - open * 5.2, z + 0.4], [1.2, 0.9, 0.1]); });
  if (open > 0.03) {
    S.egg(MOUTH, [0, -7.9 - open * 4.2, -9.4], [3.5, 0.9, 4.6], { turn: [-open * 0.45, 0, 0] });
    if (tongue > 0) S.melt(1.2, () => S.bend(TONGUE, [[[0.6, -7.2 - open * 3.4, -8.6], 1.7], [[0.9, -7.1 - open * 3.2, -15], 1.8], [[1.4, -7.6 - open * 3.4 - tongue * 4.6, -17.2], 1.7]]));
    for (const s of [-1, 1]) S.cone(TEETH, [s * 2.8, -7.6, -14.8], 0.1, 0.6, 0.8, 0.08);
  }
  S.egg(NOSE, [0, -1.5 + sniff * 0.3, -17.2], [2.7, 2.0, 1.8]);
  for (const s of [-1, 1]) {
    const m = s > 0 ? BROWN : CREAM, t = s > 0 ? DARK : LIGHT;
    S.in({ at: [s * 8.6, 9.2, 1.2], turn: [0, 0, s * (0.35 + ears * 0.5)] }, () => { S.melt(2.2, () => { S.egg(m, [s * 1.6, 0.4, 0], [3.2, 3.6, 4.2]); S.egg(m, [s * 4.4, -4.6, -1.0], [2.2, 6.4, 4.8], { turn: [0, 0, s * 0.35] }); }); S.melt(0.5, () => { for (let i = 0; i < 4; i++) S.bow(t, [s * (4.4 + i * 0.4), -6 - i * 0.6, -3.4 + i * 1.9], [s * 6.6, -10 - i * 0.4, -4 + i * 2.0], [s * (5.8 + d()), -12.6 - d() * 1.6, -4 + i * 2.2], [1.7, 1.4, 0.1]); }); });
    const at = [s * 4.7, 3.0, -8.4], r = 2.95;
    S.ball(iris(LOOK, 0.6), at, r, { turn: [look[1] * 0.45, -look[0] * 0.45 - s * 0.05, 0] });
    S.dome(m, at, r + 0.26, 0, { turn: [mix(0.98, -0.6, lid), -s * 0.2, -s * 0.12 * (1 + sad)] });
    if (low > 0) S.dome(m, at, r + 0.2, 0, { turn: [Math.PI + mix(-0.9, 0.2, low), 0, 0] });
    S.melt(0.5, () => { for (let i = 0; i < 4; i++) { const x = s * (2.6 + i * 1.35), y = 7.0 + up * 1.7 + (i < 2 ? sad * 1.2 : -sad * 0.9), z = -9.6 + i * 0.5; S.bow(t, [x, y, z], [x + s * 0.7, y + 1.6, z - 2.0], [x + s * (1.8 + 0.2 * i), y + 0.6 - i * 0.3, z - 2.9], [1.0, 0.85, 0.08]); } });
  }
  S.melt(0.6, () => { for (const [x, l, b] of [[-3, 2.6, -1.6], [-0.6, 4.0, 0.8], [1.8, 3.0, 2.6], [4.0, 2.2, 3.4]]) S.bow(LIGHT, [x, 11.6, -1.5], [x + b * 0.3, 14.4 + l * 0.3, -4], [x + b, 12.6 + l * 0.6, -7], [2.0, 1.6, 0.1]); });
}

function leg(S, from, knee, to, r) {
  S.melt(1.8, () => {
    S.bend(CREAM, [[from, r * 1.35], [knee, r], [to, r * 0.82]]);
    S.egg(WHITE, [to[0], to[1] - 0.4, to[2] - 1.6], [r * 1.15, r * 0.8, r * 1.5], { k: 0.9 });
    for (const i of [-1, 0, 1]) S.ball(WHITE, [to[0] + i * r * 0.62, to[1] - 0.6, to[2] - 1.8 - r], r * 0.5, { k: 0.5 });
  });
}
function neckAndHead(S, base, at, turn, head) {
  const n = add(at, [0, -7, 4]), m = [0, 1, 2].map((i) => mix(base[i], n[i], 0.62));
  S.melt(3, () => S.limb(CREAM, base, n, 9.6, 7.8));
  S.in({ at: m, m: ringOn(sub(n, base)) }, () => S.ring(COLLAR, [0, 0, 0], 8.9, 1.25));
  S.ball(TAG, add(m, [0, -7.2, -6.6]), 1.7);
  S.in({ at, turn }, () => dogHead(S, head));
}
function ringOn(d) { const z = unit(d), x = [1, 0, 0], y = [0, z[2], -z[1]]; return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; }
function chest(S, at) { S.melt(0.8, () => { for (const [x, y] of [[-4, 0], [0, 1], [4, 0], [-2.2, -4], [2.4, -4.4], [0, -8]]) S.bow(LIGHT, add(at, [x, y, 0]), add(at, [x * 1.1, y - 4, -2.4]), add(at, [x * 1.2, y - 7.5, -0.6]), [2.4, 2.0, 0.2]); }); }

/** Sitting, seen from the front: 0, 0, 0 is the floor under his front paws. head: { at, turn, ...face }. paw: [x, y, z] of a lifted left paw. */
export function dogSits(S, { head = {}, tail = 0, breath = 0, paw } = {}) {
  S.melt(5, () => {
    S.egg(CREAM, [0, 13, 17], [13.5, 13, 13]);
    S.egg(CREAM, [0, 24, 9], [11.4 + breath * 0.4, 14, 10.5 + breath * 0.4], { turn: [0.35, 0, 0] });
    for (const s of [-1, 1]) S.egg(CREAM, [s * 10.5, 9, 13], [6.4, 9, 10.5], { k: 3 });
  });
  chest(S, [0, 30, -1.5]);
  for (const s of [-1, 1]) {
    if (s < 0 && paw) leg(S, [s * 6.5, 26, 3], [s * 7.5, 17, -4], paw, 3.7); else leg(S, [s * 6.5, 25, 4], [s * 6.6, 13, 0.5], [s * 6.4, 3.4, -0.6], 3.7);
    S.egg(WHITE, [s * 12, 2.8, 1.5], [3.9, 2.8, 6.4]);
  }
  S.melt(1.5, () => { const a = [0, 6, 28], e = [tail * 17, 11 + 5 * Math.abs(tail), 35]; S.bow(CREAM, a, [tail * 9, 5, 38], e, [3.6, 3.4, 2.2]); S.bow(LIGHT, e, add(e, [tail * 4, 4, 0]), add(e, [tail * 7, 6.5, -1]), [2.6, 2.2, 0.2]); });
  neckAndHead(S, [0, 30, 5], head.at ?? [0, 48, -4], head.turn ?? [0, 0, 0], head);
}
/** On his feet: 0, 0, 0 is the middle of his body, the floor is 32 under it. legs: [knee, foot] x 4 (front left, front right, back left, back right). */
export function dogStands(S, { legs, head = {}, tail = 0, tailUp = 1, breath = 0 } = {}) {
  S.melt(5, () => { S.egg(CREAM, [0, 0, -13], [12, 13 + breath, 12.5]); S.egg(CREAM, [0, 0, 5], [11.2, 11.4 + breath, 16]); S.egg(CREAM, [0, -0.5, 20], [11.6, 12, 11]); });
  chest(S, [0, 3, -24]);
  const hips = [[-7, -5, -16], [7, -5, -16], [-7.6, -4, 21], [7.6, -4, 21]], rest = [[[-7, -17, -15], [-7, -29, -17]], [[7, -17, -15], [7, -29, -17]], [[-8, -16, 18], [-8, -29, 24]], [[8, -16, 18], [8, -29, 24]]];
  (legs ?? rest).forEach(([k, f], i) => leg(S, hips[i], k, f, i > 1 ? 4.0 : 3.7));
  const e = [tail * 17, 8 + 13 * tailUp, 38];
  S.melt(1.5, () => { S.bow(CREAM, [0, 3, 28], [tail * 5, 6 + 3 * tailUp, 38], e, [3.6, 3.4, 2.2]); S.bow(LIGHT, e, add(e, [tail * 4, 5, 0]), add(e, [tail * 7, 8, -2]), [2.6, 2.2, 0.2]); });
  neckAndHead(S, [0, 5, -18], head.at ?? [0, 20, -31], head.turn ?? [0, 0, 0], head);
}
