// The close-up face's brows (reels/page/eyes, from 017-hunter-eyes): thick, low and fairly straight, a dark shape with
// short hairs on it (the hairs at the head grow up, the rest out towards the tail), and a few stray hairs between
// and under them that can be cleaned away one by one. Face units: the eye line is y 0, the brows' heads at x ±78.
// o: brow (0-1, raised), squint (0-1, pulled down and in), pluck (0-1, over-plucked: a thin, high arch),
// stray (i => 0 shown, up to 1 gone).

import { L, ctx, fill } from '/page/bust/pen.js';

const SHAPE = [[76, -126], [170, -139], [290, -150], [398, -146], [470, -128]]; // the centre line, head to tail
const THICK = [62, 58, 50, 34, 11];
const RAISE = [-62, -72, -78, -66, -44];
const SQUINT = [16, 12, 6, 4, 2];
const ARCH = [-4, -18, -34, -22, -6];
const THIN = [0.55, 0.62, 0.66, 0.6, 0.4];
const DARK = '#22140D', FILL = '#3A2519', LIGHT = '#6A4631';

// The same hairs on every frame: a small seeded random.
function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = seeded(17);
const HAIRS = Array.from({ length: 140 }, () => ({ u: rnd() ** 0.85, v: rnd() - 0.5, len: 16 + 16 * rnd(), light: rnd() < 0.3, bend: rnd() - 0.5 }));

// Stray hairs: five between the brows, three just under them. [x, y, angle, length]
export const STRAYS = [
  [-38, -130, -1.95, 15], [-16, -150, -1.35, 14], [4, -122, -1.75, 13], [24, -144, -1.2, 15], [42, -114, -1.5, 13],
  [-236, -98, -2.3, 13], [160, -104, -0.9, 12], [250, -100, -0.6, 14],
];

// The brow of side s: its centre points and thickness, after raise, squint and pluck.
export function browLine(s, o = {}) {
  const b = o.brow ?? 0, w = o.squint ?? 0, p = o.pluck ?? 0;
  return SHAPE.map(([x, y], i) => ({
    x: s * (x - (i === 0 ? 10 * w : 0)),
    y: y + RAISE[i] * b + SQUINT[i] * w + ARCH[i] * p,
    th: THICK[i] * (1 - THIN[i] * p),
  }));
}

// A smooth path through points (quadratic curves through the midpoints).
function through(pts, d = '') {
  pts.forEach((p, i) => {
    if (i === 0) d += d ? ` L ${p[0]} ${p[1]}` : `M ${p[0]} ${p[1]}`;
    else if (i < pts.length - 1) d += ` Q ${p[0]} ${p[1]} ${(p[0] + pts[i + 1][0]) / 2} ${(p[1] + pts[i + 1][1]) / 2}`;
    else d += ` L ${p[0]} ${p[1]}`;
  });
  return d;
}

function brow(s, o) {
  const G = ctx(), pts = browLine(s, o);
  const top = pts.map((p, i) => [p.x, p.y - p.th * (i === 0 ? 0.42 : 0.5)]);
  const bottom = pts.map((p) => [p.x, p.y + p.th * 0.5]).reverse();
  const head = pts[0];
  let d = through(top);
  d = through(bottom, d);
  d += ` Q ${head.x - s * 22} ${head.y + head.th * 0.1} ${top[0][0]} ${top[0][1]} Z`;
  G.save();
  G.shadowColor = FILL; // soft edges, like hair rather than a painted shape
  G.shadowBlur = 10;
  fill(d, FILL, 0.88);
  G.restore();
  // The hairs, along the brow at u (0 head, 1 tail) and across it at v.
  G.save();
  G.lineCap = 'round';
  for (const h of HAIRS) {
    const f = h.u * 4, i = Math.min(3, Math.floor(f)), k = f - i, a = pts[i], z = pts[i + 1];
    const x = L(a.x, z.x, k), th = L(a.th, z.th, k), y = L(a.y, z.y, k) + h.v * th * 0.86;
    const ang = h.u < 0.12 ? -1.45 + 2.4 * h.u : L(-0.45, 0.2, 0.5 - h.v); // up at the head, then out to the tail
    const len = h.len * Math.max(0.35, th / 50);
    const dx = s * Math.cos(ang) * len, dy = Math.sin(ang) * len;
    G.strokeStyle = h.light ? LIGHT : DARK;
    G.globalAlpha = h.light ? 0.7 : 0.88;
    G.lineWidth = 2.6;
    G.beginPath();
    G.moveTo(x, y);
    G.quadraticCurveTo(x + dx * 0.5 - s * dy * 0.2 * h.bend, y + dy * 0.5 + dx * 0.2 * h.bend, x + dx, y + dy);
    G.stroke();
  }
  G.restore();
}

export function brows(o = {}) {
  brow(-1, o);
  brow(1, o);
  const G = ctx(), gone = o.stray ?? (() => 0);
  G.save();
  G.lineCap = 'round';
  G.strokeStyle = '#3B2518';
  G.lineWidth = 2.4;
  STRAYS.forEach(([x, y, a, len], i) => {
    const r = gone(i);
    if (r >= 1) return;
    const e = 1 - (1 - r) ** 3, n = len * (1 - 0.3 * e), x0 = x + 10 * e, y0 = y - 50 * e, aa = a + 0.8 * e;
    G.globalAlpha = 0.85 * (1 - e);
    G.beginPath();
    G.moveTo(x0, y0);
    G.quadraticCurveTo(x0 + Math.cos(aa) * n * 0.5 + 3, y0 + Math.sin(aa) * n * 0.5, x0 + Math.cos(aa) * n, y0 + Math.sin(aa) * n);
    G.stroke();
  });
  G.restore();
}
