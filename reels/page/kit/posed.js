// From one picture of him to another (same framing): a real expression, not a pushed one. Made for 031-034 (the owner,
// 22 Dec 2026: smirks moved by code don't look natural). His two smiles are generated pictures (reels/new-poses.md); 031's
// brows and smirks still come from reels/blend.py.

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

// How far his face travels to each picture, from 01-front (picture px, screen left; flip() for the other side). BROW_UP and
// SMIRK: blend.py's pictures (031). SMILE: 04-real-smile. MOUTH_SMILE: 03-mouth-smile, the cheeks still. SMILE_TO_REAL: from
// 03-mouth-smile on to 04-real-smile. Read off the mouth corners, the lower lip, the cheeks and the lower lids; the brows stay.
export const flip = (b) => b.map(([x, y, rx, ry, ux, uy]) => [866 - x, y, rx, ry, -ux, uy]);
export const BROW_UP = [[305, 497, 118, 42, 0, 21], [309, 556, 62, 20, 0, 6]];
export const SMIRK = [[331, 838, 60, 44, 5, 25], [300, 715, 105, 80, 0, 10]];
const LIDS = [[310, 604, 58, 24, 0, 3], [556, 604, 58, 24, 0, 3]], CHEEKS = [[300, 715, 105, 80, 0, 10], [566, 715, 105, 80, 0, 10]];
export const SMILE = [[337, 838, 97, 50, 23, 24], [532, 838, 97, 50, -22, 24], [434, 878, 70, 30, 0, 6], ...CHEEKS, ...LIDS];
export const MOUTH_SMILE = [[337, 838, 97, 50, 17, 13], [532, 838, 97, 50, -20, 18], [434, 878, 70, 30, 0, 5]];
export const SMILE_TO_REAL = [[320, 825, 97, 50, 7, 12], [552, 819, 97, 50, -2, 5], ...CHEEKS, ...LIDS];
