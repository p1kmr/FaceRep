// A park in the late afternoon. The path runs away from us; the floor is y 0.
import { BANDS } from '../engine/scene.js';
import { dice } from '../engine/ease.js';
import { hex } from '../engine/vec.js';
const GRASS = { color: '#7E9A4C', second: '#5F7E3C', rough: 0.95, wrap: 0.3, bump: 0.3, bumpFine: 0.9 }, PATH = { color: '#D8BE94', rough: 0.9 }, BARK = { color: '#6E4E38', rough: 0.9 }, HILL = { color: '#93A968', rough: 1, wrap: 0.4 };
const LEAVES = ['#7F9C48', '#93AC55', '#C2A24A', '#6E8E46'].map((color) => ({ color, rough: 0.95, wrap: 0.45, sheen: 0.2, bump: 0.5, bumpFine: 0.35 }));
void BANDS;
function tree(S, x, z, h, n) { const d = dice(n + 3), M = LEAVES[n % 4]; S.melt(4, () => { S.bend(BARK, [[[x, 0, z], 9], [[x + 4, h * 0.45, z], 6], [[x - 3, h * 0.75, z], 4]]); }); S.melt(16, () => { for (let i = 0; i < 6; i++) { const a = i * 1.1 + n, r = 34 + 14 * d(); S.ball(M, [x + Math.cos(a) * 42 * (i ? 1 : 0), h * (0.78 + 0.22 * d()) + (i ? 0 : 30), z + Math.sin(a) * 26], r); } }); }
export function park(S) {
  S.flat(GRASS, [0, 0, 300], [900, 900]);
  S.flat(PATH, [10, 0.4, 100], [90, 700], { turn: [0, 0.16, 0], round: 30 });
  S.egg(HILL, [-260, -40, 700], [420, 130, 160]); S.egg(HILL, [320, -50, 760], [460, 150, 160]);
  for (const [x, z, h, n] of [[-170, 190, 230, 0], [190, 240, 250, 1], [-96, 420, 240, 2], [110, 460, 230, 3], [-300, 380, 280, 1]]) tree(S, x, z, h, n);
}
export function goldLight(S, { sun = 0.88 } = {}) {
  Object.assign(S.look, { sky: '#B9CFEA', ground: '#A08A5C', skyK: 0.58, groundK: 0.26, back: '#A4D0EA', backTop: '#4E92D0', ao: 1, fog: '#D9E6E0', fogDensity: 0.00025, exposure: 0.92, bloom: 0.45, vignette: 0.45, saturation: 1.12, contrast: 1.1, lift: [0.008, 0.004, 0.006], gain: [1.03, 1, 0.96], box: { from: [-0.6, 0.5, -0.62], size: [0.4, 0.5], color: '#FFF2D8', k: 7 }, paint: 1, ink: 0.72, grain: 0.010, lens: 0.03, shutter: 0.5 });
  S.sun({ from: [0.75, 0.62, -0.55], color: '#FFDCAC', k: sun, soft: 7 });
  S.spot({ at: [-190, 260, 240], to: [0, 110, 0], color: '#FFC27A', k: 2.6, ref: 220, range: 900, angle: 0.5, edge: 0.4, soft: 7, shadow: false });
  const d = dice(12); for (let i = 0; i < 22; i++) S.dust.push({ at: [(d() - 0.5) * 700, 60 + d() * 260, 480 + d() * 100], r: 12 + 20 * d(), color: hex('#FFE2A8'), alpha: 0.05 * (0.4 + d()), soft: 0.35, kind: 0 });
}
