// The wrong way and the right way, as in 047: a red title with a red cross under it, then two titles in the same place.

import { CYAN, RED_LINE } from '/page/explain.js';
import { WHITE, eb } from '/page/kit/base.js';
import { slamWords } from '/page/kit/titles.js';

export function cross(c, x, y, p, r = 66) {
  if (p <= 0) return;
  c.save();
  c.translate(x, y);
  c.scale(eb(p), eb(p));
  c.shadowColor = 'rgba(0, 0, 0, 0.45)';
  c.shadowBlur = 20;
  c.fillStyle = WHITE;
  c.beginPath();
  c.arc(0, 0, r + 9, 0, Math.PI * 2);
  c.fill();
  c.shadowBlur = 0;
  c.fillStyle = RED_LINE;
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = WHITE;
  c.lineWidth = r * 0.24;
  c.lineCap = 'round';
  c.beginPath();
  for (const m of [-1, 1]) { c.moveTo(-r * 0.38, -m * r * 0.38); c.lineTo(r * 0.38, m * r * 0.38); }
  c.stroke();
  c.restore();
}
/** A red title at `at`, its cross at `crossAt`. */
export function wrong(c, str, t, at, crossAt, { y = 350, size = 144 } = {}) {
  slamWords(c, str, t, at, { y, size, box: RED_LINE, color: WHITE });
  cross(c, 540, y + size * 1.22, (t - crossAt) / 0.2);
}
/** Two titles, one under the other, each [words, at]. */
export function right(c, t, [a, atA], [b, atB], { color = CYAN, y = 330, sizes = [122, 128] } = {}) {
  slamWords(c, a, t, atA, { y, size: sizes[0], box: WHITE });
  slamWords(c, b, t, atB, { y: y + 158, size: sizes[1], box: color });
}
