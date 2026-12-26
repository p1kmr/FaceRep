// The places where there was no room for him: a photo, and a table for two.
import { blend, keys, mix, ramp } from '../engine/ease.js';
import { ANNA, BEN, JAY, MARK, MIA, TESS, dressed, trousers } from '../cast/crowd.js';
import { figure } from '../cast/figure.js';
import { FACES } from '../cast/designs.js';
import { HOODIE, MOODS, faceLight, man } from '../cast/man.js';
import { SEAT } from '../sets/bus.js';
import { cafe, eveningLight, TOP } from '../sets/cafe.js';
import { goldLight, park } from '../sets/park.js';

const DARK = { color: '#17191D', rough: 0.3, shine: 0.05 }, LENS = { color: '#0A0C10', rough: 0.05, shine: 0.08, mirror: 0.05 };
/** A phone; 0, 0, 0 is its middle, the screen looks at -z (screen: a material) and its cameras at +z. */
export function phone(S, screen = { color: '#0B0D12', rough: 0.1, mirror: 0.05 }) {
  S.box(DARK, [0, 0, 0], [4.0, 8.2, 0.5], 0.5); S.box(screen, [0, 0, -0.46], [3.65, 7.8, 0.14], 0.1);
  S.box({ color: '#23262C', rough: 0.3 }, [1.8, 5.4, 0.6], [1.7, 2.2, 0.35], 0.3); for (const [x, y] of [[1.1, 6.4], [1.1, 4.4], [2.6, 5.4]]) S.can(LENS, [x, y, 0.95], 0.62, 0.16, 0.1, { turn: [Math.PI / 2, 0, 0] });
}
const wave = (t, s, n) => ({ hand: [s * 19 + 5 * Math.sin(t * 11 + n), 80 + 2 * Math.cos(t * 11 + n), -9], fingers: [0.28 * Math.sin(t * 11 + n), 1, 0], palm: [0, 0, -1], curl: 0.06, thumb: 0.1, up: 0.7, out: 0.9, fan: 0.2 });
const come = (t, s) => { const k = 0.5 - 0.5 * Math.cos(t * 12); return { hand: [s * 13, 44 + 9 * k, -26 + 7 * k], fingers: [-s * 0.1, 0.5 + 0.5 * k, -1 + 1.1 * k], palm: [0, 1 - 0.7 * k, 0.8 * k], curl: 0.15 + 0.35 * k, thumb: 0.2 }; };
/** We are him: friends wave us over. Then one of them holds out a phone. */
export function friends(S, t) {
  goldLight(S); park(S);
  const go = ramp(t, 0, 1.5, (k) => k), step = Math.sin(t * 9.5), give = ramp(t, 0.78, 0.36);
  S.camera = { at: [4 + 0.6 * step, 134 + 1.3 * Math.abs(step), -214 + 50 * go], to: [4, 121, 0], f: 1.12, roll: 0.006 * step };
  Object.assign(S.look, { focus: mix(214 - 50 * go, 128, give) });
  const glad = { ...MOODS.glad, open: 0.98, low: 0.35, smile: [0.95, 0.95], grin: 0.55, look: [0, 0.02] };
  figure(S, TESS, dressed('rose', { pants: trousers.denim }), { at: [-32, 74, 12], turn: -0.12, head: [0, -0.1, -0.08], face: glad, arms: { l: wave(t, -1, 0), r: { hand: [19, 40, -6], fingers: [1, 0, 0], palm: [0, 0, 1], curl: 0.3 } } });
  figure(S, BEN, dressed('teal', { pants: trousers.khaki }), { at: [-7, 74, 30], turn: 0, head: [0, 0.05, 0.05], face: glad, arms: { l: { hand: [-22, 38, 2], fingers: [-1, 0, 0], palm: [0, 0, 1] }, r: { hand: [22, 38, 2], fingers: [1, 0, 0], palm: [0, 0, 1] } } });
  figure(S, JAY, dressed('mustard', { pants: trousers.black }), { at: [41, 74, 16], turn: 0.16, head: [0, 0.1, 0.08], face: glad, arms: { r: wave(t, 1, 1.4), l: { hand: [-19, 40, -4], fingers: [-1, 0, 0], palm: [0, 0, 1], curl: 0.3 } } });
  const far = [6, 40, -40], hold = blend(come(t, -1), { ...come(t, -1), hand: [-15, 6, -14] }, give);
  figure(S, MARK, dressed('navy', { pants: trousers.grey }), { at: [16, 74, 0 - 22 * give], turn: 0.06, lean: [-0.10 * give, 0, 0], head: [0, 0, 0.04], face: glad,
    arms: { l: hold, r: { hand: [mix(16, far[0], give), mix(8, far[1], give), mix(-12, far[2], give)], fingers: [0, 0.35 * give, -1], palm: [-0.7, 0.4, 0], curl: 0.72, thumb: 0.85 } },
    holds: () => S.in({ at: [mix(16, far[0], give), mix(8, far[1], give) + 7, mix(-12, far[2], give) - 7.5], turn: [0.14, Math.PI, 0.08 - 0.3 * (1 - give)] }, () => phone(S)) });
  void ANNA;
}
/** He takes it. The smile goes first, then the flash. */
export function picture(S, t) {
  goldLight(S, { sun: 0.42 }); park(S);
  const push = ramp(t, 0, 1.5, (k) => k), gone = ramp(t, 0.20, 0.45), flash = t > 0.80 ? Math.exp(-(t - 0.80) * 9) : 0, low = ramp(t, 1.0, 0.45);
  S.camera = { at: [-2, 126, -112 + 12 * push], to: [1, 124 - 1 * push, 0], f: 1.30 }; Object.assign(S.look, { focus: 108 - 12 * push, exposure: 1.02 + 0.9 * flash });
  faceLight(S, [0, 133, -6], 1, { key: '#FFE9C8', k: 1.15, fill: '#C9D4EA', f: 0.5, rim: '#FFC27A', r: 3.2 });
  const y = 33 - 6 * low, z = -30, x = 7;
  figure(S, man(0), HOODIE, { at: [0, 74, 0], slump: 0.35 + 0.35 * low, turn: -0.10, head: [-0.06 - 0.10 * low, -0.20 + 0.06 * low, -0.03], face: blend({ ...MOODS.hopeful, pupil: 0.38, look: [0.16, 0.06], smile: [0.5, 0.65] }, { ...FACES.before, pupil: 0.38, brow: { up: 0.1, sad: 0.8 }, look: [0.12, 0.02 - 0.24 * low], open: 0.96 }, gone),
    arms: { l: { hand: [x - 9.5, y - 7, z + 5], fingers: [0.35, 0.9, -0.2], palm: [1, 0, 0.35], curl: 0.55, thumb: 0.8 }, r: { hand: [x + 9.5, y - 7, z + 5], fingers: [-0.35, 0.9, -0.2], palm: [-1, 0, 0.35], curl: 0.55, thumb: 0.8 } },
    holds: () => S.in({ at: [x, y, z], turn: [-0.10, Math.PI, 0] }, () => phone(S)) });
  if (flash > 0.02) S.speck([x + 2.4, 74 + y + 5.4, z - 3], 4 + 5 * flash, '#FFFFFF', { k: 4 * flash, soft: 0.9, alpha: 1 });
}
/** A table for two. She sees him, and the menu goes up. */
export function menu(S, t) {
  eveningLight(S); cafe(S);
  const push = ramp(t, 0, 1.9, (k) => k), up = ramp(t, 0.72, 0.42), sees = ramp(t, 0.30, 0.30), sink = ramp(t, 1.15, 0.5);
  S.camera = { at: [-4 + 5 * push, 118, -164 + 14 * push], to: [0, 104, 0], f: 1.16 }; Object.assign(S.look, { focus: 158 - 14 * push });
  figure(S, man(0), HOODIE, { at: [-29, SEAT - 1, 2], turn: -0.62, legs: 'sit', slump: 0.2 + 0.4 * sink, head: [0.02 - 0.24 * sink, -0.12 + 0.45 * sink, 0], face: blend({ ...MOODS.hopeful, pupil: 0.38, look: [0.10, 0.04], smile: [0.45, 0.55] }, { ...FACES.before, pupil: 0.38, look: [-0.10, -0.16], open: 0.96, brow: { up: 0.1, sad: 0.85 } }, ramp(t, 1.0, 0.4)),
    arms: { l: { hand: [-11, 27, -25], fingers: [0.9, 0, -0.4], palm: [0, -1, 0], curl: 0.3, thumb: 0.3 }, r: { hand: [9, 34 - 5 * sink, -27], fingers: [-0.6, 0.5, -0.6], palm: [-0.6, 0, 0.6], curl: 0.85, thumb: 0.9 } },
    holds: () => S.in({ at: [6, 35 - 5 * sink, -31], turn: [-0.25 - 1.15 * sink, 0, 0.10] }, () => flower(S)) });
  faceLight(S, [-30, 109, -2], 1, { key: '#FFE2B8', k: 1.25, fill: '#A9BDE8', f: 0.7, rim: '#FFB060', r: 2.6 });
  faceLight(S, [30, 111, -2], -1, { key: '#FFD8A8', k: 0.42, fill: '#A9BDE8', f: 0.6, rim: '#FFB060', r: 2.6 });
  const m = [0, mix(33, 52, up), mix(-27, -23, up)], tip = mix(-1.0, -0.05, up);
  figure(S, MIA, dressed('plum', { pants: trousers.black }), { at: [29, SEAT + 1, 2], turn: 0.66, legs: 'sit', slump: 0.05, head: [mix(-0.26, 0.02, sees) - 0.10 * up, 0.10 * sees, 0], face: blend({ ...MOODS.calm, look: [0, -0.5], smile: [0.3, 0.3] }, { ...MOODS.calm, look: [0.12, 0.02], open: 1.15, smile: [-0.35, -0.30], brow: { up: 0.8, sad: 0.1 } }, sees),
    arms: { l: { hand: [-14.5, m[1] - 2, m[2] + 1], fingers: [0.5, 0.75, -0.3], palm: [0.8, 0, 0.6], curl: 0.6, thumb: 0.8, out: 0.7 }, r: { hand: [14.5, m[1] - 2, m[2] + 1], fingers: [-0.5, 0.75, -0.3], palm: [-0.8, 0, 0.6], curl: 0.6, thumb: 0.8, out: 0.7 } },
    holds: () => S.in({ at: m, turn: [tip, 0, 0] }, () => card(S)) });
  void TOP;
}
function card(S) { const C = { color: '#7E2F2A', rough: 0.6 }, G = { color: '#E3B75C', rough: 0.4, shine: 0.2 }; for (const s of [-1, 1]) S.in({ turn: [0, s * 0.16, 0] }, () => { S.box(C, [s * 7.4, 4, 0], [7.4, 11.5, 0.45], 0.4); S.box({ color: '#F3E8D0', rough: 0.8 }, [s * 7.2, 4, 0.5], [6.8, 10.8, 0.1], 0.05); }); S.ring(G, [7.2, 6.4, -1.8], 2.6, 0.22); S.box(G, [7.2, 0.4, -1.8], [3.4, 0.3, 0.12], 0.1); S.box(G, [7.2, -1.2, -1.8], [2.4, 0.25, 0.12], 0.1); }
export function flower(S) { const P = { color: '#F2D256', rough: 0.6, wrap: 0.4 }, W = { color: '#FBF6EA', rough: 0.7, wrap: 0.4 }, G = { color: '#5C8A48', rough: 0.6 }; S.bow(G, [0, -9, 0], [1.4, 2, 0], [0, 12, 0], [0.38, 0.36, 0.34]); S.bow(G, [0.6, -1, 0], [4, 1, -1], [6, 4, -1], [0.3, 1.2, 0.1], { flat: 2.4, face: [0, 0.5, -1] }); S.in({ at: [0, 12.6, 0], turn: [0.45, 0, 0] }, () => { S.ball(P, [0, 0, -0.5], 1.5); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; S.egg(W, [Math.cos(a) * 3, Math.sin(a) * 3, 0], [1.9, 0.95, 0.45], { turn: [0, 0, a] }); } }); }
