// Marks over a picture of him: corner brackets round a part of his face, and rubber stamps that slam down (039).

import { CYAN, RED_LINE, clamp, toScreen } from '/page/explain.js';
import { eo } from '/page/kit/base.js';

// Corner brackets round [x0, y0, x1, y1] (picture px) through the camera, grown by `grow` screen px.
export function brackets(c, cam, [x0, y0, x1, y1], { color = CYAN, grow = 0, len = 80, width = 9 } = {}) {
  const [ax, ay] = toScreen([x0, y0], cam).map((v) => v - grow), [bx, by] = toScreen([x1, y1], cam).map((v) => v + grow);
  c.save();
  c.strokeStyle = c.shadowColor = color;
  c.shadowBlur = 16;
  c.lineWidth = width;
  c.lineCap = c.lineJoin = 'round';
  for (const [x, y, dx, dy] of [[ax, ay, 1, 1], [bx, ay, -1, 1], [ax, by, 1, -1], [bx, by, -1, -1]]) {
    c.beginPath();
    c.moveTo(x + dx * len, y);
    c.lineTo(x, y);
    c.lineTo(x, y + dy * len);
    c.stroke();
  }
  c.restore();
}
// A red rubber stamp on white, tilted rot degrees, that comes down hard at `at` (1.8x to 1x in 0.12 s).
export function stamp(c, str, t, at, { x, y, size = 110, rot = 0, color = RED_LINE } = {}) {
  if (t < at) return;
  const k = 1.8 - 0.8 * eo((t - at) / 0.12);
  c.save();
  c.translate(x, y);
  c.rotate((rot * Math.PI) / 180);
  c.scale(k, k);
  c.globalAlpha = clamp((t - at) / 0.05);
  c.font = `${size}px Anton`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const w = c.measureText(str).width + size * 0.7, h = size * 1.42;
  c.shadowColor = 'rgba(0, 0, 0, 0.5)';
  c.shadowBlur = 24;
  c.shadowOffsetY = 8;
  c.fillStyle = '#FBF7F0';
  c.beginPath();
  c.roundRect(-w / 2, -h / 2, w, h, 16);
  c.fill();
  c.shadowColor = 'transparent';
  c.strokeStyle = c.fillStyle = color;
  c.lineWidth = size * 0.075;
  c.beginPath();
  c.roundRect(-w / 2 + size * 0.11, -h / 2 + size * 0.11, w - size * 0.22, h - size * 0.22, 10);
  c.stroke();
  c.fillText(str, 0, size * 0.05);
  c.restore();
}
