// The HUD (scanfx.readout and scanfx.tag, moved here from 024's reel.js): a monospace line that types itself with
// a block cursor, and a small dark pill with a label.

import { CYAN } from '/page/explain.js';

// scanfx.readout: a HUD line that types itself from `at`, with a blinking block cursor.
export function readout(c, [x, y], text, t, at, { size = 34, cps = 28, color = CYAN, align = 'left' } = {}) {
  if (t < at) return;
  const n = Math.floor((t - at) * cps), s = [...text].slice(0, n).join('');
  c.save();
  c.font = `bold ${size}px Menlo, "SF Mono", monospace`;
  c.textBaseline = 'top';
  const w = c.measureText(s).width, x0 = align === 'center' ? x - c.measureText(text).width / 2 : x;
  c.lineWidth = 6;
  c.strokeStyle = 'rgb(2, 6, 14)';
  c.lineJoin = 'round';
  c.strokeText(s, x0, y);
  c.fillStyle = color;
  c.fillText(s, x0, y);
  if (Math.floor(t * 4) % 2 === 0 || n < text.length) {
    c.globalAlpha = 0.86;
    c.fillRect(x0 + w + 4, y + 4, size * 0.55, size - 4);
  }
  c.restore();
}
// scanfx.tag: a small dark pill with monospace text, centred on (x, y).
export function hudTag(c, [x, y], text, color = CYAN, size = 30) {
  c.save();
  c.font = `bold ${size}px Menlo, "SF Mono", monospace`;
  const w = c.measureText(text).width;
  c.fillStyle = 'rgba(4, 12, 24, 0.9)';
  c.strokeStyle = color;
  c.lineWidth = 3;
  c.beginPath();
  c.roundRect(x - w / 2 - 16, y - size * 0.75, w + 32, size * 1.5, 12);
  c.fill();
  c.stroke();
  c.fillStyle = color;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(text, x, y + 1);
  c.restore();
}
