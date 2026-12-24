// Ice growing in from the edges of the frame (042: a smile that freezes), the middle stays clear so his face can be read.

import { clamp } from '/page/explain.js';

// Ice crystals: a stem from the edge inward with side branches. Fixed numbers, so every frame is the same drawing.
const rnd = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const STEMS = Array.from({ length: 120 }, (_, i) => {
  const side = i % 4, along = rnd(i), len = 70 + 210 * rnd(i + 50) ** 2, lean = (rnd(i + 90) - 0.5) * 0.9;
  const [x, y, a] = side === 0 ? [along * 1080, 0, Math.PI / 2] : side === 1 ? [1080, along * 1920, Math.PI] : side === 2 ? [along * 1080, 1920, -Math.PI / 2] : [0, along * 1920, 0];
  return { x, y, a: a + lean, len: side % 2 ? len * 0.62 : len };
});
// k 0 to 1: how far the ice has grown. A pale blue tint, white frosted edges, then the crystals.
export function frost(c, k) {
  if (k <= 0) return;
  const g = c.createRadialGradient(540, 900, 460, 540, 940, 1180);
  g.addColorStop(0, 'rgba(160, 215, 255, 0.10)');
  g.addColorStop(0.55, 'rgba(190, 230, 255, 0.34)');
  g.addColorStop(1, 'rgba(240, 250, 255, 0.95)');
  c.save();
  c.globalAlpha = clamp(k);
  c.fillStyle = g;
  c.fillRect(0, 0, 1080, 1920);
  c.strokeStyle = 'rgba(255, 255, 255, 0.95)';
  c.shadowColor = 'rgba(90, 170, 230, 0.8)';
  c.shadowBlur = 8;
  c.lineCap = 'round';
  for (const { x, y, a, len } of STEMS) {
    const L = len * clamp(k), to = (d, ang, from = [x, y]) => [from[0] + Math.cos(ang) * d, from[1] + Math.sin(ang) * d];
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(...to(L, a));
    c.stroke();
    c.lineWidth = 2.5;
    for (const f of [0.2, 0.36, 0.52, 0.68, 0.84]) for (const m of [-1, 1]) {
      const p = to(L * f, a);
      c.beginPath();
      c.moveTo(...p);
      c.lineTo(...to(L * 0.42 * (1.08 - f), a + m * 0.95, p));
      c.stroke();
    }
  }
  c.restore();
}
