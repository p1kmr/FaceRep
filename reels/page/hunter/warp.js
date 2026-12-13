// Moves the brows and lids on the guy's front picture (page/hunter/face.js) by shifting rows of pixels, so one AI
// picture can raise its brows, squinch and squint at any amount. Nothing is painted here: only pixels move.
//   brows: 0 rest, 1 raised (negative lowers them a little, for the squint)
//   lids: 0 rest, 1 squinch (the lower lids up a little)
//   squint: 0 rest, 1 a full squint (both lids close in)
//   open: 0 rest, 1 eyes wide (the upper lids up OPEN_UPPER_BAND.lift px, the lower lids down OPEN_LOWER_BAND.drop px;
//     brows stay still)
// Returns a canvas the size of the picture; the same canvas again while the amounts don't change.

import { BROW_BAND, EYES, LIDS, LOWER_BAND, OPEN_LOWER_BAND, OPEN_UPPER_BAND, SIZE, UPPER_BAND } from '/page/hunter/face.js';

const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
// 0 at a, 1 at p, 0 at b, smooth on both sides.
const bump = (y, a, p, b) => (y < p ? ease((y - a) / (p - a)) : ease((b - y) / (b - p)));
const canvas = () => Object.assign(document.createElement('canvas'), { width: SIZE.w, height: SIZE.h });

let out = null, snap = null, layer = null, key = '';

// One band: output row y shows the source's row y + shift(y), between x0 and x1, faded out at its left and right
// edges over `feather` pixels, drawn over what `out` already holds.
function band(src, { x0, x1, y0, y1, feather, shift }) {
  const w = x1 - x0, h = y1 - y0;
  layer.width = w;
  layer.height = h;
  const l = layer.getContext('2d');
  l.imageSmoothingQuality = 'high';
  for (let y = y0; y < y1; y++) l.drawImage(src, x0, y + shift(y + 0.5), w, 1, 0, y - y0, w, 1);
  const g = l.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, 'rgba(0, 0, 0, 0)');
  g.addColorStop(feather / w, '#000');
  g.addColorStop(1 - feather / w, '#000');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  l.globalCompositeOperation = 'destination-in';
  l.fillStyle = g;
  l.fillRect(0, 0, w, h);
  out.getContext('2d').drawImage(layer, x0, y0);
}

export function warped(img, { brows = 0, lids = 0, squint = 0, open = 0 } = {}) {
  if (!out) [out, snap, layer] = [canvas(), canvas(), document.createElement('canvas')];
  const now = [brows, lids, squint, open].map((v) => v.toFixed(3)).join(' ');
  if (now === key) return out;
  key = now;
  const o = out.getContext('2d');
  o.clearRect(0, 0, SIZE.w, SIZE.h);
  o.drawImage(img, 0, 0);
  // 1. The brows: the forehead above bunches up, the upper lids below show more.
  const B = BROW_BAND;
  if (brows) band(img, { ...B, shift: (y) => B.lift * brows * bump(y, B.y0, B.peak, B.y1) });
  // 2. The lids, moved from the picture as it is after step 1.
  const lower = 7 * lids + 13 * squint, upper = 10 * squint;
  const snapshot = () => {
    snap.getContext('2d').clearRect(0, 0, SIZE.w, SIZE.h);
    snap.getContext('2d').drawImage(out, 0, 0);
  };
  if (lower || upper) {
    snapshot();
    for (const [ex] of EYES) {
      const L = LOWER_BAND, U = UPPER_BAND;
      if (lower) band(snap, { x0: ex - L.half, x1: ex + L.half, y0: L.y0, y1: L.y1, feather: L.feather, shift: (y) => lower * bump(y, L.y0, LIDS.lower - lower, L.y1) });
      if (upper) band(snap, { x0: ex - U.half, x1: ex + U.half, y0: U.y0, y1: U.y1, feather: U.feather, shift: (y) => -upper * bump(y, U.y0, LIDS.upper + upper, U.y1) });
    }
  }
  // 3. Eyes wide (027): each upper lid line shows the rows just under it, so the lid rises and the top of the eye
  // stretches up a little; then each lower lid line shows the rows just above it, so the lower lid drops a touch.
  // The bands start below the brows, so the brows don't move.
  if (open) {
    const half = UPPER_BAND.half, feather = UPPER_BAND.feather, U = OPEN_UPPER_BAND, L = OPEN_LOWER_BAND;
    snapshot();
    for (const [ex] of EYES) band(snap, { x0: ex - half, x1: ex + half, y0: U.y0, y1: U.y1, feather, shift: (y) => U.lift * open * bump(y, U.y0, LIDS.upper, U.y1) });
    snapshot();
    for (const [ex] of EYES) band(snap, { x0: ex - half, x1: ex + half, y0: L.y0, y1: L.y1, feather, shift: (y) => -L.drop * open * bump(y, L.y0, LIDS.lower, L.y1) });
  }
  return out;
}
