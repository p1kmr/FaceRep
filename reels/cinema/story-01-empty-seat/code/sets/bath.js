// His bathroom, seen from inside the mirror: we are the mirror. The floor is y 0, he stands at z 0 and looks at us (-z); the sink is between us.
import { TILES } from '../engine/scene.js';
import { knit } from '../cast/skin.js';
import { picture } from '../engine/pictures.js';

const PAINT = { color: '#C9D3CB', rough: 0.9 }, TILE = { pattern: TILES, scale: 15, a: 0.030, color: '#6FA79C', second: '#5E968C', rough: 0.25, shine: 0.05 }, GROUND = { pattern: TILES, scale: 22, a: 0.02, color: '#B9B2A4', second: '#8C8678', rough: 0.4 };
const WHITE = { color: '#EEF1EF', rough: 0.14, shine: 0.05, mirror: 0.03 }, STEEL = { color: '#B8BEC2', rough: 0.2, shine: 0.4, mirror: 0.06 }, WOOD = { color: '#A9774A', rough: 0.5 }, DOOR = { color: '#D9D4C6', rough: 0.6 };
export const TOWEL = knit('#E3B04E', '#C28E30', { scale: 1.1, bump: 0.5, bumpFine: 2.4 });
const LEAF = { color: '#4F8A56', rough: 0.5, wrap: 0.35 }, POT = { color: '#C9694A', rough: 0.7 };
export const SINK = 88;

/** day: 0 night, 1 morning; season: what the window shows ('rain', 'snow', 'green'). towel: his towel hangs on the wall. */
export function bath(S, t, { day = 1, season = 'green', sink = true, curtain = true, things = true } = {}) {
  S.flat(GROUND, [0, 0, 40], [200, 200]);
  S.flat(PAINT, [0, 240, 40], [200, 200]);
  const back = { turn: [-Math.PI / 2, 0, 0] };
  S.flat(TILE, [0, 75, 98], [200, 75], back);
  S.flat(PAINT, [0, 196, 98], [200, 46], back);
  S.box(WHITE, [0, 150.5, 97], [200, 1.6, 1.6], 1);
  for (const s of [-1, 1]) { S.flat(TILE, [s * 105, 75, 40], [75, 140], { turn: [0, 0, s * Math.PI / 2] }); S.flat(PAINT, [s * 105, 196, 40], [46, 140], { turn: [0, 0, s * Math.PI / 2] }); }
  // the window behind him
  S.flat({ color: '#000000', rough: 0.4, tex: outside({ day, season, t }) }, [-46, 178, 96.6], [27, 33], back);
  for (const [x, y, w, h] of [[-46, 212, 30, 2.4], [-46, 144, 32, 2.4], [-74, 178, 2.4, 36], [-18, 178, 2.4, 36], [-46, 178, 1.3, 34], [-46, 178, 28, 1.3]]) S.box(WHITE, [x, y, 95.4], [w, h, 2], 0.8);
  if (things) {
    S.in({ at: [-60, 147, 90] }, () => { S.cone(POT, [0, 4, 0], 4.6, 5.6, 4.2, 0.5); for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 6 + (i % 3) * 3; S.bow(LEAF, [0, 7, 0], [Math.cos(a) * r * 0.5, 17 + (i % 4) * 2, Math.sin(a) * 3], [Math.cos(a) * r, 13 + (i % 3) * 4, Math.sin(a) * 4 - 2], [0.7, 1.9, 0.2], { flat: 2.6, face: [0, 0.4, -1] }); } });
    // his towel on its hook
    S.can(STEEL, [52, 176, 92], 0.9, 24, 0.4, { turn: [0, 0, Math.PI / 2] }); for (const x of [30, 74]) S.can(STEEL, [x, 176, 95], 1.6, 2.2, 0.4, { turn: [Math.PI / 2, 0, 0] });
    S.melt(1.2, () => { S.box(TOWEL, [52, 151, 90.6], [15, 26, 1.4], 1.4); S.ring(TOWEL, [52, 176, 92], 1.4, 0.9, { m: [0, 0, 1, 0, 1, 0, -1, 0, 0] }); S.box(TOWEL, [52, 176.6, 91.6], [15, 1.6, 2.0], 1.4); for (const x of [-9, -2, 6, 12]) S.bow(TOWEL, [52 + x, 174, 89.2], [52 + x * 1.1, 150, 87.6], [52 + x * 0.96, 126, 89.0], [0.6, 1.5, 1.1]); });
    for (const y of [131, 135]) S.box({ color: '#F3EBD8', rough: 0.9 }, [52, y, 90.1], [15.1, 1.0, 1.6], 0.6);
  }
  if (curtain) { const C = { color: '#E9E4D6', rough: 0.7, wrap: 0.3 }; S.can(STEEL, [92, 206, 40], 1.2, 70, 0.4, { turn: [Math.PI / 2, 0, 0] }); S.melt(2, () => { for (let i = 0; i < 7; i++) S.limb(C, [90 + (i % 2) * 3, 203, 8 + i * 9], [89 + (i % 2) * 4, 14, 6 + i * 9.4], 3.6, 4.4); }); }
  if (sink) basin(S);
}
/** The sink with what stands on it. phone: { on } is drawn by the shot. */
export function basin(S) {
  S.melt(3, () => { S.box(WHITE, [0, SINK - 5, -40], [36, 5, 20], 4); S.egg(WHITE, [0, SINK + 3, -40], [26, 9, 14], { cut: true, k: 2 }); });
  S.limb(WHITE, [0, SINK - 8, -38], [0, 0, -36], 10, 8);
  S.melt(0.8, () => { S.can(STEEL, [0, SINK + 5, -57], 1.7, 6, 0.4); S.bow(STEEL, [0, SINK + 10, -57], [0, SINK + 15, -54], [0, SINK + 9.5, -47], 1.3); });
  for (const s of [-1, 1]) S.can(STEEL, [s * 7, SINK + 2.6, -57], 1.5, 2.6, 0.5);
  S.in({ at: [-27, SINK, -50] }, () => { S.can({ color: '#4C7FA8', rough: 0.25 }, [0, 5.5, 0], 4, 5.5, 0.6); S.can({ color: '#1E3346', rough: 0.4 }, [0, 10.9, 0], 3.3, 0.3, 0.1); for (const [a, c] of [[-0.24, '#E86A54'], [0.2, '#F0EDE2']]) { S.limb({ color: c, rough: 0.3 }, [0, 5, 0], [Math.sin(a) * 20, 5 + Math.cos(a) * 18, 1], 0.7, 0.6); } });
  S.in({ at: [38, SINK, -50], k: 0.72 }, () => { S.can({ color: '#F2EFE6', rough: 0.3 }, [0, 7, 0], 4.2, 7, 1.2); S.can({ color: '#8FB3A4', rough: 0.4 }, [0, 7, 0], 4.3, 3.2, 0.2); S.can({ color: '#D8D3C6', rough: 0.3 }, [0, 15.4, 0], 1.4, 1.8, 0.3); S.limb({ color: '#D8D3C6', rough: 0.3 }, [0, 17.4, 0], [-4.4, 16.8, -1.6], 0.9, 0.7); });
}
function outside({ day, season, t }) {
  return picture({ key: `outside ${season} ${day} ${season === 'green' ? 0 : t.toFixed(2)}`, w: 220, h: 270, rect: [-27, -33, 54, 66], mode: 'floor', glow: day ? 0.95 : 0.5, draw: (c) => {
    const g = c.createLinearGradient(0, 0, 0, 270), k = day ? (season === 'rain' ? ['#9DB0C2', '#7C8FA2'] : season === 'snow' ? ['#D8E2EE', '#F0F2F6'] : ['#BFE0F4', '#FFF0CC']) : ['#0E1828', '#24344E'];
    g.addColorStop(0, k[0]); g.addColorStop(1, k[1]); c.fillStyle = g; c.fillRect(0, 0, 220, 270);
    const blob = (x, y, r, col) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(0.7, col); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
    if (day) for (let i = 0; i < 12; i++) blob((i * 53) % 220, 215 + ((i * 37) % 60), 40, season === 'green' ? ['rgba(126,156,104,0.9)', 'rgba(158,180,120,0.9)'][i % 2] : season === 'snow' ? 'rgba(246,249,252,0.9)' : ['rgba(196,128,62,0.85)', 'rgba(214,158,76,0.85)'][i % 2]);
    if (!day) for (let i = 0; i < 9; i++) blob((i * 61) % 220, 150 + ((i * 47) % 110), 12, ['rgba(255,196,120,0.6)', 'rgba(170,205,255,0.5)'][i % 2]);
    if (season === 'snow') for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(255,255,255,0.95)'; c.beginPath(); c.arc((i * 71 + Math.sin(t * 2 + i) * 8) % 220, (i * 43 + t * 60) % 270, 2 + (i % 3), 0, 7); c.fill(); }
    if (season === 'rain' || !day) for (let i = 0; i < 40; i++) { c.strokeStyle = 'rgba(220,234,248,0.5)'; c.lineWidth = 1.6; const x = (i * 67) % 220, y = (i * 41 + t * 420) % 300 - 20; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 3, y + 18); c.stroke(); }
  } });
}
/** Morning: soft light from the lamp over the mirror, and sun from the side. */
export function morningLight(S, { warm = 1 } = {}) {
  Object.assign(S.look, { sky: '#C9DCEC', ground: '#8E8470', skyK: 0.34, groundK: 0.22, back: '#C9D3CB', ao: 1, exposure: 1.12, bloom: 0.55, vignette: 0.45, saturation: 1.08, contrast: 1.05, lift: [0, 0.004, 0.012], gain: [1.02, 1, 0.98], box: { from: [-0.45, 0.6, -0.66], size: [0.5, 0.35], color: '#FFFFFF', k: 7 }, paint: 1, ink: 0.72, grain: 0.010, lens: 0.022, shutter: 0.5 });
  S.spot({ at: [-86, 196, -70], to: [0, 128, 0], color: warm ? '#FFE8C6' : '#DCE8F6', k: 1.35, ref: 120, range: 520, angle: 0.55, edge: 0.35, soft: 3 });
  S.lamp({ at: [60, 150, -90], color: '#C9DDF0', k: 0.70, ref: 90, range: 420, shadow: false });
  S.spot({ at: [70, 205, 86], to: [0, 130, 0], color: '#FFD39A', k: 3.0, ref: 90, range: 420, angle: 0.6, edge: 0.4, soft: 6 });
}
/** Night: one small cold light, and the glow of whatever he holds. */
export function nightLight(S, { glow = 0, from = [0, 60, -40] } = {}) {
  Object.assign(S.look, { sky: '#6C86B4', ground: '#28304A', skyK: 0.30, groundK: 0.18, back: '#182234', ao: 1, exposure: 1.18, bloom: 0.7, vignette: 0.62, saturation: 0.98, contrast: 1.06, lift: [0, 0.004, 0.02], gain: [0.97, 1, 1.06], box: { from: [-0.4, 0.5, -0.7], size: [0.25, 0.35], color: '#CFE0FF', k: 5 }, paint: 1, ink: 0.72, grain: 0.012, lens: 0.022, shutter: 0.5 });
  S.spot({ at: [-60, 190, 84], to: [10, 40, 10], color: '#9FC0F0', k: 2.4, ref: 120, range: 520, angle: 0.5, edge: 0.3, soft: 4 });
  S.spot({ at: [96, 150, -60], to: [0, 40, 20], color: '#FFB878', k: 1.15, ref: 110, range: 420, angle: 0.5, edge: 0.4, soft: 4 });
  if (glow) S.lamp({ at: from, color: '#CFE2FF', k: glow, ref: 26, range: 140, soft: 4 });
}
/** The wall with the mirror, seen from the room: he sits on the floor under it. The floor is y 0, the wall z 26. cover: his towel hangs over the glass. */
export function mirrorWall(S, { cover = true } = {}) {
  const back = { turn: [-Math.PI / 2, 0, 0] };
  S.flat(GROUND, [0, 0, 0], [220, 220]);
  S.flat(TILE, [0, 75, 26], [220, 75], back); S.flat(PAINT, [0, 220, 26], [220, 70], back); S.box(WHITE, [0, 150.5, 25], [220, 1.6, 1.6], 1); S.box(WHITE, [0, 5, 25], [220, 5, 1.6], 1);
  S.box(WOOD, [0, 138, 24.4], [33, 45, 1.6], 1.2); S.flat({ color: '#93A4B4', rough: 0.05, shine: 0.05, mirror: 0.3 }, [0, 138, 22.6], [30, 42], back);
  if (cover) S.melt(2.2, () => { S.box(TOWEL, [0, 183.6, 22.6], [38, 1.8, 4.6], 1.8); S.box(TOWEL, [0, 140, 20.2], [37, 44, 1.3], 1.2, { turn: [0.015, 0, 0] }); for (const [x, r] of [[-33, 1.6], [-24, 2.0], [-15, 1.4], [-5, 2.1], [6, 1.6], [16, 2.2], [26, 1.5], [34, 1.8]]) S.bow(TOWEL, [x * 0.97, 183, 19.6], [x * 1.02 + 1.5, 140, 17.2], [x * 1.05, 95, 19.2], [r * 0.5, r, r * 1.05]); });
  if (cover) for (const y of [102, 107]) S.box({ color: '#F3EBD8', rough: 0.9 }, [0, y, 18.7], [38, 1.2, 1.4], 0.6);
}
