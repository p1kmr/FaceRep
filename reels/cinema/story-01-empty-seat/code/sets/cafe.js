// A small cafe in the evening, a table for two by the window. The table's middle is x 0, z 0; the floor is y 0.
import { PLANKS } from '../engine/scene.js';
import { dice } from '../engine/ease.js';
import { hex } from '../engine/vec.js';
const FLOOR = { pattern: PLANKS, scale: 9, b: 9, color: '#8A5B38', second: '#5E3A22', rough: 0.4 }, WALL = { color: '#3E5A54', rough: 0.9 }, PANEL = { color: '#2F4742', rough: 0.7 }, WOOD = { color: '#9A6238', rough: 0.4, shine: 0.05 }, BRASS = { color: '#D8A548', rough: 0.25, shine: 0.4 }, GLASS = { color: '#F2F0EA', rough: 0.2, shine: 0.05 }, LAMP = { color: '#C8503A', rough: 0.5 };
export const TOP = 74;
export function chair(S, x, s) { S.box(WOOD, [x, 45, 0], [17, 2, 17], 1.6); for (const [a, b] of [[-14, -14], [14, -14], [-14, 14], [14, 14]]) S.limb(WOOD, [x + a, 44, b], [x + a * 1.1, 0, b * 1.1], 1.7, 1.4); for (const b of [-13, 0, 13]) S.limb(WOOD, [x + s * 16, 45, b], [x + s * 21, 92, b], 1.5, 1.4); S.box(WOOD, [x + s * 21, 92, 0], [2, 6, 16], 1.8, { turn: [0, 0, -s * 0.1] }); }
export function cafe(S) {
  S.flat(FLOOR, [0, 0, 60], [400, 300]);
  const back = { turn: [-Math.PI / 2, 0, 0] };
  S.flat(WALL, [0, 170, 120], [400, 170], back); S.box(PANEL, [0, 42, 119], [400, 42, 2], 1); S.box(WOOD, [0, 85, 117], [400, 1.6, 3], 1);
  // the window: the street in the evening, all soft lights
  S.flat({ color: '#141D30', rough: 0.3, glow: [0.02, 0.035, 0.07] }, [0, 168, 118], [64, 62], back);
  for (const [x, y, w, h] of [[0, 231, 68, 3], [0, 105, 68, 3], [-66, 168, 3, 64], [66, 168, 3, 64], [0, 168, 1.8, 62]]) S.box(WOOD, [x, y, 116], [w, h, 3], 1);
  const d = dice(9); for (let i = 0; i < 26; i++) S.dust.push({ at: [(d() - 0.5) * 112, 116 + d() * 104, 114], r: 3 + 6 * d(), color: hex(['#FFC27A', '#FF8A5C', '#9CC4FF', '#FFE2A8'][i % 4]), alpha: 0.26 * (0.4 + d()), soft: 0.3, kind: 0 });
  // the lamp over the table
  S.limb(BRASS, [0, 330, 6], [0, 196, 6], 0.6); S.cone(LAMP, [0, 188, 6], 20, 6, 9, 1); S.ball({ color: '#FFF', glow: [2.6, 2.1, 1.4] }, [0, 180, 6], 5.4);
  chair(S, -33, -1); chair(S, 33, 1);
  S.can(WOOD, [0, TOP - 1.4, -10], 22, 1.4, 1); S.limb(BRASS, [0, TOP - 2, -10], [0, 4, -10], 2.4); S.can(BRASS, [0, 2, -10], 18, 1.6, 1);
  S.can(GLASS, [9, TOP + 4, 10], 3.6, 4, 0.8); S.can(GLASS, [9, TOP + 0.6, 10], 6.4, 0.5, 0.4); S.ring(GLASS, [13.4, TOP + 4.4, 10], 2, 0.6);
  S.can({ color: '#E8DCC0', rough: 0.7, glow: [0.5, 0.34, 0.14] }, [-8, TOP + 3.4, 12], 2.4, 3.4, 0.5); S.egg({ color: '#FFF', glow: [3, 2, 0.8] }, [-8, TOP + 8.6, 12], [0.7, 1.7, 0.7]);
}
export function eveningLight(S) {
  Object.assign(S.look, { sky: '#7C8CB8', ground: '#5A3E30', skyK: 0.34, groundK: 0.24, back: '#141D30', ao: 1, exposure: 1.08, bloom: 0.75, vignette: 0.6, saturation: 1.06, contrast: 1.06, lift: [0.004, 0.002, 0.014], gain: [1.02, 1, 0.98], box: { from: [-0.1, 0.8, -0.5], size: [0.3, 0.2], color: '#FFD9A0', k: 7 }, paint: 1, ink: 0.72, grain: 0.012, lens: 0.026, shutter: 0.5 });
  S.lamp({ at: [0, 172, -14], color: '#FFC88A', k: 2.1, ref: 80, range: 420, soft: 4 });
  S.spot({ at: [-120, 190, -150], to: [0, 105, 0], color: '#A9BDE8', k: 1.5, ref: 150, range: 600, angle: 0.5, edge: 0.4, soft: 4 });
  for (const s of [-1, 1]) S.spot({ at: [s * 130, 190, 90], to: [s * 40, 110, 0], color: '#FFB060', k: 2.2, ref: 110, range: 420, angle: 0.5, edge: 0.4, soft: 6, shadow: false });
}
