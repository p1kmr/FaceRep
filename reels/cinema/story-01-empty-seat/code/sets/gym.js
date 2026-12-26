// A small gym with big windows. The floor is y 0.
import { picture } from '../engine/pictures.js';
import { dice } from '../engine/ease.js';
const RUBBER = { color: '#4A4F58', rough: 0.8, bump: 0.1, bumpFine: 2 }, WALL = { color: '#B9B2A6', rough: 0.95 }, BRICK = { color: '#A8644A', rough: 0.95 }, STEEL = { color: '#AEB6BC', rough: 0.22, shine: 0.35, mirror: 0.05 }, IRON = { color: '#2A2D33', rough: 0.45, shine: 0.05 }, FRAME = { color: '#2E333A', rough: 0.5 }, BELT = { color: '#23262B', rough: 0.7 }, BODY = { color: '#3A4048', rough: 0.35 }, RED = { color: '#D8493A', rough: 0.4 }, YELLOW = { color: '#E8B21E', rough: 0.4 };
export function gym(S, t, { season = 'green' } = {}) {
  S.flat(RUBBER, [0, 0, 60], [400, 300]);
  const back = { turn: [-Math.PI / 2, 0, 0] };
  S.flat(BRICK, [0, 150, 190], [400, 150], back);
  S.flat({ color: '#000000', rough: 0.3, tex: view({ season, t }) }, [20, 170, 188], [170, 82], back);
  for (const x of [-150, -66, 20, 106, 190]) S.box(FRAME, [x, 170, 186], [2.6, 84, 3], 1); for (const y of [86, 170, 254]) S.box(FRAME, [20, y, 186], [172, 2.4, 3], 1);
  // the rack with its dumbbells
  for (const y of [40, 72]) { S.box(IRON, [110, y - 9, 160], [70, 2, 13], 1); for (let i = 0; i < 5; i++) { const x = 56 + i * 27; S.can(STEEL, [x, y, 158], 1.7, 8, 0.4, { turn: [Math.PI / 2, 0, 0] }); for (const s of [-1, 1]) S.can([IRON, RED, IRON, YELLOW, IRON][i], [x, y, 158 + s * 9], 6 + i * 0.5, 3.4, 1, { turn: [Math.PI / 2, 0, 0] }); } }
  for (const x of [42, 178]) S.box(IRON, [x, 42, 160], [2, 42, 14], 1);
}
/** The treadmill; 0, 0, 0 is the floor under its middle, he runs to -z. go: how far the belt has run. */
export const DECK = 19;
export function treadmill(S, go) {
  S.melt(1.5, () => { S.box(BODY, [0, 9, 4], [30, 6, 74], 3); S.box(BODY, [0, 12, -62], [30, 10, 12], 5); });
  S.box(BELT, [0, 15.4, 8], [22, 2.0, 66], 1.4);
  for (let i = 0; i < 5; i++) { const z = ((i * 28 + go) % 140 + 140) % 140 - 60; S.box({ color: '#F2F0EA', rough: 0.6 }, [0, 17.3, z], [5, 0.22, 1.4], 0.1); }
  for (const s of [-1, 1]) { S.box(STEEL, [s * 26.5, 17, 6], [3, 1.6, 66], 1); S.limb(BODY, [s * 27, 14, -62], [s * 27, 98, -66], 3, 2.6); S.limb(STEEL, [s * 27, 90, -64], [s * 27, 86, -24], 1.8); }
  S.melt(1.5, () => S.box(BODY, [0, 102, -68], [29, 9, 4], 3.5, { turn: [-0.35, 0, 0] })); S.box(RED, [0, 98, -61], [3, 1.4, 1.4], 0.8);
}
function view({ season, t }) { return picture({ key: `gym view ${season} ${season === 'snow' ? t.toFixed(2) : 0}`, w: 520, h: 250, rect: [-170, -82, 340, 164], mode: 'floor', glow: 0.95, draw: (c) => {
  const g = c.createLinearGradient(0, 0, 0, 250), k = season === 'snow' ? ['#CBD8E6', '#EEF2F6'] : season === 'dawn' ? ['#7FA0CC', '#FFC79A'] : ['#A9D2F0', '#FFF0CC']; g.addColorStop(0, k[0]); g.addColorStop(1, k[1]); c.fillStyle = g; c.fillRect(0, 0, 520, 250);
  const d = dice(6); for (let i = 0; i < 12; i++) { const w = 26 + d() * 50, x = d() * 520, h = 40 + d() * 90; c.fillStyle = season === 'dawn' ? `rgba(120,112,140,${0.5 + 0.3 * d()})` : `rgba(170,176,186,${0.5 + 0.3 * d()})`; c.fillRect(x, 250 - h, w, h); }
  if (season === 'snow') for (let i = 0; i < 110; i++) { c.fillStyle = 'rgba(255,255,255,0.95)'; c.beginPath(); c.arc((i * 71 + Math.sin(t * 2 + i) * 8) % 520, (i * 43 + t * 70) % 250, 1.6 + (i % 3), 0, 7); c.fill(); }
} }); }
export function gymLight(S) {
  Object.assign(S.look, { sky: '#C4D6EC', ground: '#7E766C', skyK: 0.44, groundK: 0.26, back: '#A8644A', ao: 1, exposure: 1.0, bloom: 0.6, vignette: 0.48, saturation: 1.06, contrast: 1.05, lift: [0, 0.004, 0.012], gain: [1.02, 1, 0.98], box: { from: [0.45, 0.6, -0.66], size: [0.5, 0.35], color: '#FFFFFF', k: 7 }, paint: 1, ink: 0.72, grain: 0.010, lens: 0.024, shutter: 0.5 });
  S.spot({ at: [140, 260, -160], to: [0, 90, 0], color: '#FFF0D8', k: 1.5, ref: 200, range: 800, angle: 0.6, edge: 0.4, soft: 5 });
  S.spot({ at: [-120, 240, 170], to: [0, 110, 0], color: '#FFD09A', k: 2.6, ref: 160, range: 700, angle: 0.6, edge: 0.4, soft: 7 });
  S.lamp({ at: [-120, 140, -150], color: '#BDD0EC', k: 0.6, ref: 140, range: 520, shadow: false });
}
