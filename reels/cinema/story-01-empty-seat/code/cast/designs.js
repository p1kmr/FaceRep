// The man of the film: one face with two looks, 0 before (nobody has taken care of him for a while) and 1 after, and everything between.
import { mix } from '../engine/ease.js';
import { once } from './skin.js';

const SPOTS = [[-5.2, -4.2, 0.25], [-4.0, -6.0, 0.20], [-6.0, -2.6, 0.18], [4.7, -4.9, 0.25], [5.7, -3.2, 0.18], [3.9, -7.9, 0.20], [-2.6, -9.6, 0.21], [1.5, -10.3, 0.14], [5.9, -5.8, 0.14], [-1.5, 5.6, 0.12], [5.2, -6.8, 0.10], [2.6, 5.0, 0.11], [-5.9, -5.2, 0.11], [-4.6, -7.4, 0.10], [-4.9, -3.3, 0.08], [4.2, -6.1, 0.09], [6.2, -4.5, 0.09]];
const RED = [[-0.62, -0.42, 0.30], [0.62, -0.46, 0.32], [-0.35, -0.82, 0.22], [0.2, 0.42, 0.2]];
const make = (base, before, after) => (k, groomed = k >= 0.5) => once(`${base.name} ${k} ${groomed}`, () => {
  const f = {}, a = { ...base.f, ...before.f }, b = { ...base.f, ...after.f };
  for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) f[n] = mix(a[n] ?? b[n], b[n] ?? a[n], k);
  return { ...base, ...(groomed ? after : before), look: `${k}${groomed ? ' groomed' : ''}`, f, chub: mix(before.chub ?? 0.9, after.chub ?? 0, k), tired: mix(0.75, 0, k), rosy: mix(0.34, 0.16, k), lidTone: '#B0646A', lidMix: mix(0.34, base.lidMix ?? 0.08, k), beard: '#B98B78', shadow: 0.05,
    spots: SPOTS.filter((_, i) => i / SPOTS.length >= k * 1.02).map(([x, y, r]) => [x * (base.f?.w ?? 1), y, r]), redness: RED.map(([x, y, r]) => [x, y, r, mix(0.5, 0.04, k)]) };
});
const TIRED = { lidUp: 0.40, tilt: 0.02, neck: 4.8, hollow: 0 };
/** Dark swept hair, brown eyes, painted like a frame of an animated drama. */
export const E = make({ name: 'E', aim: 0.09, matte: 0.12, lidMix: 0.30, skin: '#D8A586', blush: '#BD6A55', lip: '#AE6E64', eyes: ['#5A3A25', '#1A0D07'], hair: ['#4A3A31', '#1A1210'], brow: '#15100D', iris: 0.59, freckles: 0, shine: 0.8,
  f: { w: 0.93, eyeR: 2.85, eyeX: 3.62, eyeZ: -6.30, corner: 0.98, jawW: 5.25, jawR: 1.55, chinW: 1.35, chinY: -9.8, noseL: 0.15, noseW: 0.92, bridge: 0.70, mouthW: 2.08, mouthY: -6.6, lipUp: 1.0, lipLow: 1.15, browY: -0.55, browArch: 0.35, neck: 4.5 } },
  { cut: 'tired', shine: 0.42, hair: ['#4C3429', '#1E1410'], f: { ...TIRED } }, { cut: 'drama', shade: 0.25, f: { lidUp: 0.47, lidLow: 0.38, tilt: 0.13, hollow: 0.34, cheekbone: 0.98, chinW: 1.5 } });
export const DESIGNS = { E };
/** How they look at us. */
export const FACES = {
  before: { open: 0.86, low: 0.15, smile: [-0.16, -0.10], brow: { up: 0.1, sad: 0.55 }, look: [0.1, -0.12], pupil: 0.42 },
  after: { open: 0.86, low: 0.46, smile: [0.22, 0.85], brow: { up: -0.06, sad: 0.0, mad: 0.10, one: 0.20 }, look: [0, 0.06], pupil: 0.42 },
};
FACES.drama = { open: 0.84, low: 0.38, smile: [0.62, 0.14], brow: { up: 0, sad: 0, mad: 0.08, one: 0 }, look: [0, 0.04], pupil: 0.40 };
