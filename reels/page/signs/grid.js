// The nine faces for "faces blended into an average" (020-three-signs, art/c07-grid.png: 1024 x 1024, 3 x 3 squares
// with thin white gaps). They pop in one by one from `at`, then fly into the middle, shrink and fade (merge 0-1) while
// the reel shows the average face (art/c08-average.png) behind them.

import { clamp, easeBack } from '/page/draw.js';

const SQ = 1024 / 3, INSET = 8;
const smooth = (x) => { const k = clamp(x); return k * k * (3 - 2 * k); };

export function faceGrid(c, img, t, at, merge, { cx = 540, cy = 820, size = 900 } = {}) {
  const cell = size / 3, m = smooth(merge);
  if (m >= 0.7) return; // gone before they pile up in the middle
  for (let i = 0; i < 9; i++) {
    const pop = clamp((t - at - i * 0.06) / 0.25);
    if (pop <= 0) continue;
    const col = i % 3, row = Math.floor(i / 3);
    const gx = cx + (col - 1) * cell, gy = cy + (row - 1) * cell;
    const x = gx + (cx - gx) * m, y = gy + (cy - gy) * m, w = (cell - 18) * easeBack(pop) * (1 - 0.45 * m);
    c.save();
    c.globalAlpha = clamp(pop * 2) * clamp(1 - m / 0.7);
    c.shadowColor = 'rgba(20, 30, 60, 0.3)';
    c.shadowBlur = 24;
    c.fillStyle = '#FFFFFF';
    c.beginPath();
    c.roundRect(x - w / 2 - 6, y - w / 2 - 6, w + 12, w + 12, 20);
    c.fill();
    c.shadowColor = 'transparent';
    c.beginPath();
    c.roundRect(x - w / 2, y - w / 2, w, w, 14);
    c.clip();
    c.drawImage(img, col * SQ + INSET, row * SQ + INSET, SQ - 2 * INSET, SQ - 2 * INSET, x - w / 2, y - w / 2, w, w);
    c.restore();
  }
}
