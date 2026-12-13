// Titles that slam in.

import { words as bigWords } from '/page/draw.js';
import { clamp, YELLOW } from '/page/explain.js';
import { INK, eo } from '/page/kit/base.js';

// A title in a box that slams in at `at` (1.35x to 1x in 0.18 s with a small shake), tilted rot degrees
// (counterclockwise).
export function slamWords(c, str, t, at, { x = 540, y = 330, size = 118, box = YELLOW, color = INK, rot = 0, alpha = 1 } = {}) {
  if (t < at || alpha <= 0) return;
  const p = (t - at) / 0.18, jolt = p < 1 ? Math.sin((t - at) * 90) * 8 * (1 - clamp(p)) : 0;
  c.save();
  c.translate(x + jolt, y);
  c.rotate((-rot * Math.PI) / 180);
  bigWords(c, str, { x: 0, y: 0, size, color, box, pop: 1.35 - 0.35 * eo(p), alpha });
  c.restore();
}
