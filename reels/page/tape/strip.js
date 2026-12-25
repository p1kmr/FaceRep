// The tape on his mouth: a torn strip of silver tape, in his picture's pixels, always below his nose. It bulges when he talks, stretches
// when somebody pulls its end, and hangs from a hand once it is off. No brand on it.

import { mix } from '/page/kit/base.js';
import { ink, paint, pen } from '/page/cole/ink.js';

const TAPE = '#C3CBD3', SHADE = '#939EA9', LIGHT = '#E9EEF2';
export const LEFT = 262, RIGHT = 604, MID = 830; // where it sits on 01-front (his nose ends at 752, his chin is at 985)
const torn = (x, y0, y1, dir) => { let d = ''; for (let i = 1; i <= 5; i++) d += ` L${x + dir * (i % 2 ? 9 : -5)},${mix(y0, y1, i / 5).toFixed(1)}`; return d; };

/** On his mouth. talk 0 to 1: how far it bulges; pull: how many px its right end has been pulled away; tight 0 to 1: how thin that makes it; lift 0 to 1: how much of the left is already loose. */
export function strip(c, { talk = 0, pull = 0, tight = 0, lift = 0 } = {}) {
  const l = mix(LEFT, RIGHT + pull - 90, lift), r = RIGHT + pull, h = 56 - 14 * tight, up = 9 * talk, m = (l + r) / 2, y = MID;
  const d = `M${l},${y - h + 4} C${mix(l, m, 0.5)},${y - h - 2 - up} ${mix(m, r, 0.5)},${y - h - 2 - up} ${r},${y - h * 0.94 + 6}${torn(r, y - h * 0.94 + 6, y + h - 4, 1)} C${mix(m, r, 0.5)},${y + h + 3 + up} ${mix(l, m, 0.5)},${y + h + 3 + up} ${l},${y + h - 2}${torn(l, y + h - 2, y - h + 4, -1)} Z`;
  if (!lift) { c.save(); c.translate(5, 12); paint(c, new Path2D(d), 'rgba(150, 84, 58, 0.34)'); c.restore(); } // its one hard shadow, on his skin
  ink(c, new Path2D(d), { fill: TAPE, line: 7, inside: () => {
    paint(c, new Path2D(`M${l - 20},${y + h * 0.34} C${m - 60},${y + h * 0.52 + up} ${m + 60},${y + h * 0.52 + up} ${r + 20},${y + h * 0.34} V${y + 100} H${l - 20} Z`), SHADE);
    paint(c, new Path2D(`M${l + 22},${y - h + 14} H${r - 120} L${r - 134},${y - h + 26} H${l + 18} Z`), LIGHT);
    if (tight) for (const q of [-0.4, 0, 0.36]) pen(c, new Path2D(`M${l + 40},${y + q * h} L${r - 30},${y + q * h * 0.7}`), 4, SHADE); // pulled tight: it wrinkles along
    else if (!lift) { // his lips push from inside
      const w = 96 + 10 * talk, o = 6 + 22 * talk;
      pen(c, new Path2D(`M${433 - w},${y - 2} C${433 - 46},${y - 12 - o} ${433 - 16},${y - 14 - o} 433,${y - 6 - o} C${433 + 16},${y - 14 - o} ${433 + 46},${y - 12 - o} ${433 + w},${y - 2}`), 5, SHADE);
      pen(c, new Path2D(`M${433 - w},${y - 2} C${433 - 40},${y + 16 + o} ${433 + 40},${y + 16 + o} ${433 + w},${y - 2}`), 5, '#7F8A95');
      for (const s of [-1, 1]) pen(c, new Path2D(`M${433 + s * (w + 20)},${y - 24 - up} L${433 + s * (w + 8)},${y - 6} L${433 + s * (w + 22)},${y + 16 + up}`), 4, SHADE);
    }
  } });
}

/** Off, and stuck to a hand: its top at (0, 0), hanging down len px, swung by sway (radians at its end). */
export function hanging(c, { len = 300, sway = 0, w = 88, talk = 0 } = {}) {
  const x = Math.sin(sway) * len, y = Math.cos(sway) * len, bx = x * 0.25, k = w / 2, b = 10 * talk;
  const d = `M${-k},-8 C${-k - b},${y * 0.4} ${bx - k - b},${y * 0.7} ${x - k},${y} L${x - k * 0.5},${y + 14} L${x - k * 0.1},${y - 4} L${x + k * 0.4},${y + 12} L${x + k},${y - 2} C${bx + k + b},${y * 0.7} ${k + b},${y * 0.4} ${k},-8 Z`;
  ink(c, new Path2D(d), { fill: TAPE, line: 7, inside: () => {
    paint(c, new Path2D(`M8,-20 C${8 + b},${y * 0.4} ${bx + 10},${y * 0.7} ${x + 12},${y + 30} H${x + 160} L160,-20 Z`), SHADE);
    pen(c, new Path2D(`M${-k + 14},10 C${-k + 14 - b},${y * 0.4} ${bx - k + 14 - b},${y * 0.6} ${x * 0.8 - k + 14},${y * 0.8}`), 6, LIGHT);
  } });
}
