// One eye of the close-up face (reels/page/eyes, from 017-hunter-eyes), in face units: the eye line is y 0, the
// inner corners at x ±105 and the outer corners at ±468, a little higher (an almond eye, the outer corner up).
// s: -1 the left of the picture, 1 the right. o: brow (0-1, the brows raised, so the upper lid opens more),
// squinch (0-1, the lower lid lifts a little), squint (0-1, both lids close in), blink (0-1), look [x, y] (-1 to 1,
// where the iris points), phone (0-1, a phone screen shining in the iris).

import { L, LINE, clip, ctx, ell, fill, stroke } from '/page/bust/pen.js';

const IRIS = ['#93A562', '#5B7843', '#2E4429', '#161E0F'];
const SCLERA = ['#F7F0EA', '#CDB5A8'];
const LASH = '#1C100B';
const P = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;

// A point on a cubic curve at t.
export const bez = (a, b, c, d, t) => [0, 1].map((i) => (1 - t) ** 3 * a[i] + 3 * (1 - t) ** 2 * t * b[i] + 3 * (1 - t) * t * t * c[i] + t ** 3 * d[i]);

// The lids of side s: the upper lid's two control heights (u1 near the inner corner, u2 near the outer) and the
// lower lid's (l1 near the outer corner, l2 near the inner). A blink brings the upper lid down onto the lower.
export function lids(o = {}) {
  const b = o.brow ?? 0, q = o.squinch ?? 0, w = o.squint ?? 0, k = o.blink ?? 0;
  const l1 = 34 - 22 * q - 22 * w, l2 = 46 - 26 * q - 22 * w;
  const u1 = L(-50 - 26 * b + 6 * q + 40 * w, l2 - 2, k), u2 = L(-72 - 30 * b + 6 * q + 40 * w, l1 - 2, k);
  return { u1, u2, l1, l2 };
}
// How low the lower lid sits in the middle of the eye (x ±289), in face units.
export const lowerLid = (o) => {
  const { l1, l2 } = lids(o);
  return -0.5 + 0.375 * (l1 + l2);
};

export function eye(s, o = {}) {
  const G = ctx(), X = (x) => s * x, { u1, u2, l1, l2 } = lids(o);
  const b = o.brow ?? 0, q = o.squinch ?? 0, w = o.squint ?? 0, look = o.look ?? [0, 0];
  const I = [X(105), 12], U1 = [X(165), u1], U2 = [X(370), u2], O = [X(468), -16], L1 = [X(390), l1], L2 = [X(190), l2];
  const upper = `M ${P(...I)} C ${P(...U1)} ${P(...U2)} ${P(...O)}`;
  const lower = `M ${P(...O)} C ${P(...L1)} ${P(...L2)} ${P(...I)}`;
  const open = `${upper} C ${P(...L1)} ${P(...L2)} ${P(...I)} Z`;

  // The upper lid's skin up to its crease; the crease shows more when the brows go up (hunter eyes: barely), and the
  // fold above it throws a soft shadow.
  const lift = 10 + 34 * b - 8 * w;
  const crease = `M ${P(X(132), 2 - lift * 0.4)} C ${P(X(180), u1 - lift - 12)} ${P(X(372), u2 - lift - 10)} ${P(X(466), -28 - lift * 0.5)}`;
  stroke(crease, 26, '#7A4430', 0.16 * (1 - b));
  fill(`${crease} L ${P(...O)} C ${P(...U2)} ${P(...U1)} ${P(...I)} Z`, '#C27F60', 0.4 + 0.3 * b);
  stroke(crease, 3.4, LINE, 0.2 + 0.45 * b);

  // The white, darker towards the corners, the pink inner corner, the iris and the shadow of the upper lid.
  const white = G.createRadialGradient(X(289), 4, 30, X(289), 4, 230);
  white.addColorStop(0, SCLERA[0]);
  white.addColorStop(1, SCLERA[1]);
  fill(open, white);
  clip(open, () => {
    fill(ell(X(122), 9, 17, 11), '#DB9388', 0.95);
    const ix = X(289) + 34 * look[0], iy = -6 + 18 * look[1];
    const g = G.createRadialGradient(ix, iy, 8, ix, iy, 64);
    IRIS.forEach((col, i) => g.addColorStop([0, 0.45, 0.85, 1][i], col));
    fill(ell(ix, iy, 63, 63), g);
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * Math.PI * 2 + 0.07 * Math.sin(i * 1.7), r2 = 52 - 6 * (i % 3);
      stroke(`M ${P(ix + 27 * Math.cos(a), iy + 27 * Math.sin(a))} L ${P(ix + r2 * Math.cos(a), iy + r2 * Math.sin(a))}`, 2.2, '#D3DEA0', 0.26);
    }
    stroke(ell(ix, iy, 61, 61), 6, IRIS[3], 0.8);
    fill(ell(ix, iy, 23, 23), '#0B0908');
    stroke(upper, 34, 'rgba(70, 34, 22, 0.26)');
    stroke(upper, 12, 'rgba(40, 18, 12, 0.32)');
    // Catchlights from a window at the top left, the same side on both eyes; a phone's glow below.
    fill(ell(ix - 22, iy - 24, 14, 10), '#FFFFFF', 0.95);
    fill(ell(ix + 24, iy + 18, 5, 5), '#FFFFFF', 0.55);
    if (o.phone) {
      G.save();
      G.globalAlpha *= 0.85 * o.phone;
      G.fillStyle = '#E8F6FF';
      G.beginPath();
      G.roundRect(ix - 6, iy + 20, 15, 24, 4);
      G.fill();
      G.restore();
    }
  });

  // A heavy lash line, darkest at the outer end, with short dense lashes there (a man's eye, no mascara fan); the
  // lower lid's softer line.
  stroke(upper, 11, LASH);
  stroke(`M ${P(...bez(I, U1, U2, O, 0.55))} C ${P(...bez(I, U1, U2, O, 0.7))} ${P(...bez(I, U1, U2, O, 0.86))} ${P(...O)}`, 13, LASH);
  for (let i = 0; i < 8; i++) {
    const t = 0.6 + 0.05 * i, [x, y] = bez(I, U1, U2, O, t), len = 4 + 6 * t;
    stroke(`M ${P(x, y - 5)} l ${P(X(len * 0.6), -len * 0.6)}`, 2.4, LASH, 0.7);
  }
  stroke(lower, 3.2, LINE, 0.55);
  for (const t of [0.12, 0.22, 0.32, 0.42]) {
    const [x, y] = bez(O, L1, L2, I, t);
    stroke(`M ${P(x, y + 2)} l ${P(X(4), 8)}`, 2, LASH, 0.45);
  }

  // Under the eye: a soft shade; when the lower lid lifts (squinch, squint) the little roll of muscle under it shows.
  stroke(`M ${P(X(150), 50)} Q ${P(X(300), 108)} ${P(X(452), 14)}`, 30, '#A86E50', 0.09);
  const roll = Math.max(q, w);
  if (roll > 0) {
    const y = (v) => v - 24 * q - 18 * w;
    stroke(`M ${P(X(168), y(48))} Q ${P(X(300), y(70))} ${P(X(432), y(22))}`, 11, '#F7D2B0', 0.5 * roll);
    stroke(`M ${P(X(168), y(64))} Q ${P(X(300), y(88))} ${P(X(436), y(36))}`, 4, '#A66A4C', 0.4 * roll);
  }
  // A full squint: crow's feet at the outer corner.
  if (w > 0) {
    for (const [y, len, dy] of [[-30, 52, -18], [-8, 60, 0], [14, 50, 16]]) stroke(`M ${P(X(494), y)} l ${P(X(len), dy)}`, 3.4, LINE, 0.55 * w);
  }
}
