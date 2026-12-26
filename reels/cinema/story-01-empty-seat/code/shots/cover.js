// The cover: him, months later, and the seat beside him.
import { figure } from '../cast/figure.js';
import { FACES } from '../cast/designs.js';
import { NAVY, faceLight, man } from '../cast/man.js';
import { FAR, SEAT, bus, sunLight } from '../sets/bus.js';
export function cover(S) {
  const HIS = FAR[0]; sunLight(S); bus(S, 0.4, { rows: [1, 2], other: [0, 1, 2], sun: 1, sway: 0, pole: false });
  S.camera = { at: [HIS + 13.5, 119, -114], to: [HIS + 12, 112, 0], f: 1.22 };
  Object.assign(S.look, { paint: 1, ink: 0.72, grain: 0.008, lens: 0.02, shutter: 0, focus: 106, exposure: 1.0 });
  faceLight(S, [HIS, 110, -3], 1, { key: '#FFF1DE', k: 1.35, fill: '#D8CBD8', f: 0.42, rim: '#FFC884', r: 4.4 });
  figure(S, man(1), NAVY, { at: [HIS, SEAT, 0], turn: -0.16, legs: 'sit', slump: 0.05, head: [-0.05, -0.20, 0.05], face: { ...FACES.drama, open: 0.94, look: [0.14, 0.05], smile: [0.72, 0.32], brow: { mad: 0.05, one: 0.10 } }, arms: { l: { hand: [-10, 17, -24], fingers: [0.35, 0.05, -1], palm: [0, -1, 0], curl: 0.35, thumb: 0.3 }, r: { hand: [10, 19, -23], fingers: [-0.8, 0.0, -0.6], palm: [0, -1, 0], curl: 0.4, thumb: 0.3 } } });
}
