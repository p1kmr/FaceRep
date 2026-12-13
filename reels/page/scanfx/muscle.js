// The fibered muscle (scanfx.muscle and scanfx.smooth, moved here from 024's reel.js): a spindle along a smooth
// centre line, with an inner band and fibers, that contracts.

import { rgba } from '/page/scanfx/xray.js';

// scanfx.smooth: a Catmull-Rom curve through pts, n points per span.
export function catmull(pts, n = 8) {
  if (pts.length < 3) return pts.slice();
  const P = [pts[0], ...pts, pts.at(-1)], out = [];
  for (let i = 1; i < P.length - 2; i++) {
    const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    for (let j = 0; j < n; j++) {
      const u = j / n;
      out.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u * u
        + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u ** 3)));
    }
  }
  out.push(pts.at(-1));
  return out;
}
// scanfx.muscle: a muscle along the centre line pts (screen px) with a width at each point, its ends tapered into a
// spindle. k (0 to 1) contracts it: 10% shorter toward its middle, 35% thicker, hotter red. Fibers run along it.
export function muscle(c, pts, widths, k = 0, { fibers = 9, alpha = 1, taper = 0.45 } = {}) {
  const c0 = catmull(pts), n = c0.length;
  const ws0 = Array.from({ length: n }, (_, i) => {
    const f = (i * (widths.length - 1)) / (n - 1), a = Math.floor(f), b = Math.min(widths.length - 1, a + 1);
    return widths[a] + (widths[b] - widths[a]) * (f - a);
  });
  const mx = c0.reduce((s, p) => s + p[0], 0) / n, my = c0.reduce((s, p) => s + p[1], 0) / n;
  const cl = c0.map(([x, y]) => [mx + (x - mx) * (1 - 0.1 * k), my + (y - my) * (1 - 0.1 * k)]);
  const ws = ws0.map((w, i) => w * (taper + (1 - taper) * Math.sin((Math.PI * i) / (n - 1)) ** 0.7) * (1 + 0.35 * k));
  const norms = cl.map((_, i) => {
    const [ax, ay] = cl[Math.max(0, i - 1)], [bx, by] = cl[Math.min(n - 1, i + 1)], L = Math.hypot(bx - ax, by - ay) || 1;
    return [-(by - ay) / L, (bx - ax) / L];
  });
  const side = (f) => cl.map(([x, y], i) => [x + (norms[i][0] * ws[i] * f) / 2, y + (norms[i][1] * ws[i] * f) / 2]);
  const path = (list) => { c.beginPath(); list.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); };
  const base = [Math.round(175 + 70 * k), Math.round(30 + 40 * k), Math.round(45 + 15 * k)];
  c.save();
  c.lineJoin = 'round';
  path([...side(-1), ...side(1).reverse()]);
  c.closePath();
  c.fillStyle = rgba(base, (215 / 255) * alpha);
  c.fill();
  c.strokeStyle = rgba([255, 225, 215], alpha);
  c.lineWidth = 3;
  c.stroke();
  path([...side(-0.45), ...side(0.45).reverse()]);
  c.fillStyle = rgba([Math.min(255, base[0] + 40), base[1] + 35, base[2] + 30], (120 / 255) * alpha);
  c.fill();
  c.strokeStyle = rgba([255, Math.round(150 + 60 * k), Math.round(140 + 40 * k)], (200 / 255) * alpha);
  c.lineWidth = 2;
  for (let j = 0; j < fibers; j++) { path(side(-0.8 + (1.6 * j) / (fibers - 1))); c.stroke(); }
  c.restore();
}
