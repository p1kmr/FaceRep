// From one picture of him to another (same framing): a real expression, not a pushed one. Made for 031-034 (the owner,
// 22 Dec 2026: smirks moved by code don't look natural). The pictures come from reels/blend.py.

import { clamp } from '/page/explain.js';
import { bumped } from '/page/kit/bumped.js';

// posed(from, to, bumps, k): `from` at 0, `to` at 1. In between, both pictures are moved to where the face is at k (bumps:
// how far each part travels, as in bumped.js) and faded into each other, so lips and brows glide without a double edge.
// Kept per bump list, in 12 steps: make each list once, and use it for one pair of pictures only.
const POSED = new Map();
export function posed(from, to, bumps, k, steps = 12) {
  const step = Math.round(clamp(k) * steps);
  if (step === 0) return from;
  if (step === steps) return to;
  if (!POSED.has(bumps)) POSED.set(bumps, { back: bumps.map(([cx, cy, rx, ry, ux, uy]) => [cx - ux, cy - uy, rx, ry, -ux, -uy]), cache: new Map() });
  const { back, cache } = POSED.get(bumps);
  if (!cache.has(step)) {
    const kk = step / steps, cv = Object.assign(document.createElement('canvas'), { width: from.naturalWidth || from.width, height: from.naturalHeight || from.height });
    const c = cv.getContext('2d');
    c.drawImage(bumped(from, bumps, kk, { steps }), 0, 0);
    c.globalAlpha = kk;
    c.drawImage(bumped(to, back, 1 - kk, { steps }), 0, 0);
    cache.set(step, cv);
  }
  return cache.get(step);
}

// How far his face travels to blend.py's pictures, from 01-front (picture px, screen left; flip() for the other side).
export const flip = (b) => b.map(([x, y, rx, ry, ux, uy]) => [866 - x, y, rx, ry, -ux, uy]);
export const BROW_UP = [[305, 497, 118, 42, 0, 21], [309, 556, 62, 20, 0, 6]];
export const SMIRK = [[331, 838, 60, 44, 5, 25], [300, 715, 105, 80, 0, 10]];
export const SMILE = [...SMIRK, ...flip(SMIRK)];
