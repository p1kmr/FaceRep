// What people are made of. A person is a plain object (see designs.js, crowd.js); their materials are made once and kept.
import { CLOTH, HAIR, IRIS, RIBS } from '../engine/scene.js';
import { hex } from '../engine/vec.js';

export const tint = (a, b, k) => { const x = typeof a === 'string' ? hex(a) : a, y = typeof b === 'string' ? hex(b) : b; return x.map((v, i) => v + (y[i] - v) * k); };
export const SEAM = { ink: 1, color: '#6E2E28', rough: 0.6 };
export const MOUTH = { color: '#3A0A0C', rough: 0.6 }, TONGUE = { color: '#D9606A', rough: 0.35, wrap: 0.3, flesh: 0.5 }, TEETH = { color: '#FFFDF6', rough: 0.22, shine: 0.05, wrap: 0.6, glow: [0.11, 0.10, 0.092] };
const kept = new Map();
export const once = (key, make) => { if (!kept.has(key)) kept.set(key, make()); return kept.get(key); };

/** All of one person's materials. */
export const stuff = (who) => once(who, () => {
  const flesh = { rough: 0.56 + (who.matte ?? 0), shine: 0.030, wrap: 0.20, sheen: 0.14, flesh: 1 }, c = who.skin;
  return {
    skin: { ...flesh, color: hex(c), melt: 2.4 },
    blush: { ...flesh, color: tint(c, who.blush, who.rosy ?? 0.32), melt: 3.2 },
    nose: { ...flesh, color: tint(c, who.blush, 0.36), melt: 1.8, rough: 0.5 + 1.3 * (who.matte ?? 0) },
    ear: { ...flesh, color: tint(c, who.blush, 0.34), melt: 2.0, wrap: 0.35 },
    lid: { ...flesh, color: tint(c, who.lidTone ?? who.blush, who.lidMix ?? 0.16), melt: 1.2, rough: 0.42 },
    chin: { ...flesh, color: tint(c, who.beard ?? c, who.shadow ?? 0), melt: 3.2 },
    lip: { ...flesh, color: hex(who.lip), melt: 0.30, weight: 2, rough: who.gloss ?? 0.5 },
    spot: { ...flesh, color: tint(c, who.spotTone ?? '#DC5A4C', 0.10), melt: 0.3, weight: 1, rough: 0.42 },
    hair: { pattern: HAIR, color: hex(who.hair[0]), second: hex(who.hair[1]), scale: who.strands ?? 5.5, a: 0.5, b: 0.55, c: 0.2, d: who.shine ?? 0.8, rough: 0.6, shine: 0.02, wrap: 0.18, sheen: 0.12 },
    cap: { pattern: HAIR, color: hex(who.hair[0], 0.6), second: hex(who.hair[1], 0.6), scale: 7.0, a: 0.55, b: 0.9, c: 0, d: 0.7, rough: 0.7, shine: 0.02, wrap: 0.18, sheen: 0.12 },
    brow: { pattern: HAIR, color: hex(who.brow ?? who.hair[0], 0.85), second: hex(who.brow ?? who.hair[1], 0.85), scale: 4, a: 0.5, b: 0.8, c: 0, d: 0.25, rough: 0.85, wrap: 0.2 },
    lash: { ink: 1, color: hex(who.lash ?? '#241512'), rough: 0.6 },
    eye: { pattern: IRIS, color: hex(who.eyes[0]), second: hex(who.eyes[1]), a: who.iris ?? 0.62, b: 0.42, c: 1, d: 0.75, rough: 0.05, shine: 0.045, wrap: 0.3, flesh: 0.25, glow: [who.eyeLight ?? 0.10, 0, 0] },
    nail: { ...flesh, color: tint(c, '#FFE9E0', 0.55), rough: 0.25, shine: 0.05 },
  };
});
/** What his real hair is made of. */
export const wigStuff = (who) => once(`wig stuff ${who.name} ${who.look ?? ''}`, () => ({ root: hex(who.hair[1]), tip: hex(who.hair[0]), shineA: [1, 0.95, 0.9], shineB: [1.12, 1.0, 0.88], shine: who.shine ?? 0.7, wide: 1 }));
/** An eye with a wider or smaller pupil. */
export const iris = (base, pupil) => { const p = Math.round(pupil * 40) / 40; return once(`${base.color} ${base.a} ${p}`, () => ({ ...base, b: p })); };

export const knit = (color, deep, more) => once(`knit ${color} ${deep} ${JSON.stringify(more ?? 0)}`, () => ({ pattern: CLOTH, color, second: deep, scale: 1.9, a: 0.24, rough: 0.95, shine: 0.02, sheen: 0.42, wrap: 0.22, bump: 0.26, bumpFine: 4.6, ...more }));
export const ribs = (color, deep, scale = 1.1) => once(`ribs ${color} ${scale}`, () => ({ pattern: RIBS, color, second: deep, scale, a: 0.55, rough: 0.95, shine: 0.02, sheen: 0.35, wrap: 0.2 }));
