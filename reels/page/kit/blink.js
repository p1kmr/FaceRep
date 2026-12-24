// The viewer's own blink (039): two dark lids that close over the whole frame.

import { clamp } from '/page/explain.js';
import { mix } from '/page/kit/base.js';

// k 0: the eyes are open (nothing drawn); 1: shut (the frame is black). They meet a little below the middle.
export function lids(c, k) {
  if (k <= 0) return;
  const p = clamp(k), top = mix(-420, 1080, p), low = mix(2340, 1000, p), bend = 360 * (1 - p);
  c.save();
  c.fillStyle = c.shadowColor = '#04060A';
  c.shadowBlur = 50 * (1 - p) + 6;
  c.beginPath();
  c.moveTo(-80, -80);
  c.lineTo(1160, -80);
  c.lineTo(1160, top + bend);
  c.quadraticCurveTo(540, top - bend, -80, top + bend);
  c.fill();
  c.beginPath();
  c.moveTo(-80, 2000);
  c.lineTo(1160, 2000);
  c.lineTo(1160, low - bend);
  c.quadraticCurveTo(540, low + bend, -80, low - bend);
  c.fill();
  c.restore();
}
