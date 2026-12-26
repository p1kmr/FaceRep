// A city bus, seen from the front to the back. The floor is y 0; people face us (-z). The left wall with its windows is at x -54.
// The seats of row n are at z = n * 78: the window seat at x -29, the aisle seat at x 13. The aisle runs from x 38 to 92, then come the other seats.
import { BANDS } from '../engine/scene.js';
import { knit } from '../cast/skin.js';
import { street } from './weather.js';

export const ROW = 78, WINDOW = -29, AISLE = 13, SEAT = 49, FAR = [118, 160], WALL = -54, OTHER = 184;
const FLOOR = { color: '#4A4F58', rough: 0.35, shine: 0.05, mirror: 0.10, bump: 0.04, bumpFine: 1.4 }, SHELL = { color: '#C9CDD0', rough: 0.45 }, SIDE = { color: '#B9BEC2', rough: 0.55 }, TRIM = { color: '#6E757C', rough: 0.4 }, ROOF = { color: '#D8DADB', rough: 0.6 }, RUBBER = { color: '#1D2024', rough: 0.6 };
const FABRIC = knit('#9A5040', '#74382C', { scale: 1.1, a: 0.5, bump: 0.2 }), YELLOW = { color: '#E8B21E', rough: 0.3, shine: 0.05 }, STEEL = { color: '#AEB4B8', rough: 0.22, shine: 0.3, mirror: 0.05 }, STRAP = { color: '#2A2C31', rough: 0.7 };
void BANDS;

export function seat(S, x, z) {
  S.in({ at: [x, 0, z] }, () => {
    S.melt(1.5, () => { S.box(FABRIC, [0, 40.5, -3], [19.6, 4.6, 20.5], 4); S.box(FABRIC, [0, 73, 18.5], [19.2, 28, 4.2], 4.2, { turn: [0.10, 0, 0] }); S.egg(FABRIC, [0, 99, 20.6], [15.5, 6, 4.4]); });
    S.melt(1, () => { S.box(SHELL, [0, 71, 23.4], [21, 34, 2.4], 2.4, { turn: [0.10, 0, 0] }); S.box(SHELL, [0, 35.5, 1], [20.6, 2.4, 22], 2.2); });
    S.box(TRIM, [0, 17, 4], [5, 17, 10], 2);
  });
}
/** rows: which rows of double seats there are. sun: 0 rain, 1 morning. */
export function bus(S, t, { rows = [0, 1, 2, 3], other = [0, 1, 2, 3], sun = 0, go = t * 60, handles = true, sway = 0, pole = true } = {}) {
  S.flat(FLOOR, [60, 0, 150]);
  S.flat(ROOF, [60, 214, 150], [200, 400]);
  for (const [x, s] of [[WALL, 1], [OTHER, -1]]) {
    const wall = { turn: [0, 0, s * -Math.PI / 2] };
    S.flat(SIDE, [x, 38, 150], [44, 400], wall);
    S.flat(SIDE, [x, 197, 150], [17, 400], wall);
    // the panes: one long picture of the street, cut by the posts
    S.flat({ color: '#000000', rough: 0.2, tex: street({ key: x < 0 ? 'left' : 'right', t, sun, go: go * (x < 0 ? 1 : -1), rect: [-62, -400, 124, 800], glow: sun ? 0.95 : 1.35, w: 260, h: 1200 / 2 }) }, [x - s * 1.2, 118, 150], [62, 400], wall);
    for (let i = -1; i < 5; i++) S.box(RUBBER, [x, 130, 116 * i + 36], [1.6, 52, 3.6], 1.2);
    S.box(TRIM, [x, 81.5, 150], [1.8, 1.8, 400], 1);
    S.box(TRIM, [x, 180, 150], [1.8, 1.8, 400], 1);
  }
  S.flat({ color: '#0A0C10', rough: 0.3, tex: street({ key: 'back', t, sun, go: go * 0.2, rect: [-70, -32, 140, 64], glow: sun ? 1.0 : 1.3, drops: 0 }) }, [65, 146, 372], [70, 34], { turn: [-Math.PI / 2, 0, 0] });
  S.flat(SIDE, [65, 107, 374], [130, 110], { turn: [-Math.PI / 2, 0, 0] });
  for (const n of rows) { seat(S, WINDOW, n * ROW); seat(S, AISLE, n * ROW); S.ring(YELLOW, [AISLE + 17.5, 100, n * ROW + 23], 4.6, 1.15, { turn: [0, 0, -0.6], half: 1.9 }); }
  for (const n of other) for (const x of FAR) seat(S, x, n * ROW);
  if (pole) for (const n of [1, 2]) { S.can(YELLOW, [40, 106, n * ROW + 22], 1.7, 108, 0.5); }
  for (const x of [46, 92]) S.can(YELLOW, [x, 193, 150], 1.5, 400, 0.5, { turn: [Math.PI / 2, 0, 0] });
  if (handles) for (const x of [46, 92]) for (let i = 0; i < 6; i++) { const a = sway * (0.8 + 0.4 * Math.sin(i * 2.1)) + 0.05 * Math.sin(t * 3 + i); S.in({ at: [x, 192, i * 52 - 10], turn: [0, 0, a] }, () => { S.box(STRAP, [0, -9, 0], [1.5, 8.6, 0.35], 0.3); S.ring(STRAP, [0, -23.4, 0], 5.6, 1.1); }); }
  S.box({ color: '#FFFFFF', rough: 0.4, glow: sun ? [0.5, 0.46, 0.4] : [1.6, 1.75, 1.95] }, [69, 212.5, 150], [7, 1.2, 400], 1);
}
/** Cold light through wet glass, a tired lamp over the aisle. */
export function rainLight(S) {
  Object.assign(S.look, { sky: '#9DB4D2', ground: '#4A5470', skyK: 0.56, groundK: 0.33, back: '#1B232E', backTop: '#33404F', ao: 1, fog: '#5C6E84', fogDensity: 0.00055, exposure: 1.0, bloom: 0.7, vignette: 0.5, grain: 0.012, saturation: 1.0, contrast: 1.04, lift: [0.0, 0.006, 0.02], gain: [0.97, 1.0, 1.06], box: { from: [0.5, 0.55, -0.66], size: [0.34, 0.42], color: '#FFFFFF', k: 6 } });
  S.spot({ at: [-120, 210, -60], to: [AISLE + 4, 62, 2], color: '#D6E8FF', k: 3.4, ref: 120, range: 500, angle: 0.13, edge: 0.07, soft: 9 }); // it falls on the empty seat
  S.lamp({ at: [34, 150, -200], color: '#C4D6F0', k: 1.15, ref: 130, range: 520, shadow: false });
  S.lamp({ at: [66, 204, -30], color: '#DCE8F4', k: 1.3, ref: 90, range: 420, soft: 4 });
  S.lamp({ at: [66, 204, 170], color: '#CFE0F2', k: 1.35, ref: 90, range: 420, shadow: false });
  S.spot({ at: [70, 190, 140], to: [-10, 105, 0], color: '#FFC890', k: 1.6, ref: 90, range: 500, angle: 0.6, edge: 0.4, soft: 7 });
}
/** Morning, in the seats on the other side: the sun comes in from our right. */
export function sunLight(S) {
  Object.assign(S.look, { sky: '#C4D4EE', ground: '#A08468', skyK: 0.40, groundK: 0.26, back: '#E8C48A', backTop: '#FFF0CF', ao: 1, fog: '#FFD9A0', fogDensity: 0.0003, exposure: 1.06, bloom: 0.6, vignette: 0.5, grain: 0.010, saturation: 1.18, contrast: 1.07, lift: [0.004, 0.004, 0.010], gain: [1.02, 1.0, 0.98], box: { from: [0.5, 0.55, -0.66], size: [0.34, 0.42], color: '#FFFFFF', k: 8 } });
  S.sun({ from: [0.80, 0.80, 0.10], color: '#FFC98E', k: 1.6, soft: 20, haze: 0.016, windows: [-1, 0, 1, 2, 3].map((i) => ({ at: [OTHER, 130, 116 * i + 94], half: [54, 49], side: [0, 0, 1], soft: 2 })) });
  S.lamp({ at: [120, 150, -200], color: '#F2E4DC', k: 0.45, ref: 130, range: 520, shadow: false });
  S.lamp({ at: [66, 204, 150], color: '#FFE2BC', k: 0.9, ref: 90, range: 420, shadow: false });
}
