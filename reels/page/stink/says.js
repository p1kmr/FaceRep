// A speech bubble (049's).

import { clamp } from '/page/explain.js';
import { eb } from '/page/kit/base.js';
import { at, ink, letters } from '/page/cole/ink.js';

/** A speech bubble, w wide, its tail pointing at (tx, ty). */
export function says(c, str, x, y, p, { w = 230, h = 104, size = 64, to = [x, y + 130] } = {}) {
  if (p <= 0) return;
  at(c, to[0], to[1], { k: eb(p) }, () => {
    const X = x - to[0], Y = y - to[1], l = X - w / 2, r = X + w / 2, u = Y - h / 2, d = Y + h / 2, n = clamp(0, l + 50, r - 50);
    ink(c, new Path2D(`M${l + 34},${u} H${r - 34} Q${r},${u} ${r},${u + 34} V${d - 34} Q${r},${d} ${r - 34},${d} H${n + 26} L0,0 L${n - 20},${d} H${l + 34} Q${l},${d} ${l},${d - 34} V${u + 34} Q${l},${u} ${l + 34},${u} Z`), { fill: '#FFFFFF' });
    letters(c, str, X, Y, size, '#17110F', { maxW: w - 36 });
  });
}
