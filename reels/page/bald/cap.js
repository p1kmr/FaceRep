// The hat: a plain green cap, no words on it, seen from the front. It is drawn where it sits on his head, in the pixels of his picture
// (its middle is x 433; its brim ends above his brows). mood: null for a hat, or calm | sad | scared | happy | strain for the suspect.

import { SKIN_SHADE, at, ink, paint, path, pen } from '/page/cole/ink.js';
import { CROWN } from '/page/bald/head.js';

const GREEN = '#2E9E63', DEEP = '#1F7A4B', PALE = '#57C288', UNDER = '#155236';
const TOP = 'M137,474 C118,262 226,124 433,120 C640,124 748,262 729,474 C640,424 540,414 433,414 C326,414 226,424 137,474 Z';
const BRIM = 'M134,484 C176,384 320,366 433,366 C546,366 690,384 732,484 C650,438 548,428 433,428 C318,428 216,438 134,484 Z';
const BELOW = 'M150,478 C226,438 326,428 433,428 C540,428 640,438 716,478 C640,462 540,456 433,456 C326,456 226,462 150,478 Z';
export const CAP = [433, 440]; // its brim's middle: cap() is moved and turned around this point

/** The shadow it throws on his forehead: before the cap, only when he wears it. */
export const capShade = (c) => paint(c, 'M150,470 C226,440 326,430 433,430 C540,430 640,440 716,470 L712,500 C640,482 540,474 433,474 C326,474 226,482 156,500 Z', SKIN_SHADE);

export function cap(c, x, y, { k = 1, kx = k, ky = k, rot = 0, mood = null, look = [0, 0], arms = null } = {}) {
  at(c, x, y, { kx, ky, rot }, () => {
    c.translate(-CAP[0], -CAP[1]);
    if (arms) for (const m of [-1, 1]) { const a = arms[(m + 1) / 2], sx = 433 + m * 292, sy = 420, hx = sx + m * Math.sin(a) * 120, hy = sy + Math.cos(a) * 120; pen(c, new Path2D(`M${sx},${sy} Q${sx + m * 60},${(sy + hy) / 2 + 30} ${hx},${hy}`), 16); ink(c, new Path2D(`M${hx - 22},${hy} a22,22 0 1 0 44,0 a22,22 0 1 0 -44,0 Z`), { fill: '#FFFFFF', line: 9 }); }
    ink(c, 'M408,124 C408,102 458,102 458,124 Z', { fill: DEEP, line: 7 });
    ink(c, TOP, { fill: GREEN, inside: () => {
      paint(c, 'M100,100 L330,100 C232,170 192,280 196,480 L100,480 Z', DEEP); // his light: from the right
      paint(c, 'M590,190 C644,226 680,282 690,346 C692,358 676,358 672,348 C656,294 626,250 580,212 C568,200 576,182 590,190 Z', PALE);
    } });
    pen(c, 'M433,124 L433,368', 4, DEEP);
    pen(c, 'M426,124 C330,180 290,270 284,384', 4, UNDER);
    pen(c, 'M440,124 C536,180 576,270 582,384', 4, UNDER);
    for (const m of [-1, 1]) ink(c, new Path2D(`M${433 + m * 86 - 9},192 a9,9 0 1 0 18,0 a9,9 0 1 0 -18,0 Z`), { fill: UNDER, line: 0 });
    ink(c, BELOW, { fill: UNDER, line: 6 });
    ink(c, BRIM, { fill: GREEN, inside: () => paint(c, 'M100,520 C170,410 300,392 330,366 L120,340 Z', DEEP) });
    c.save(); c.setLineDash([13, 9]); pen(c, 'M178,436 C250,396 340,388 433,388 C526,388 616,396 688,436', 4, PALE); c.restore();
    if (mood) face(c, mood, look);
  });
}
function face(c, mood, [lx, ly]) {
  for (const m of [-1, 1]) {
    const x = 433 + m * 62, y = 262, r = mood === 'scared' ? 50 : 44;
    ink(c, new Path2D(`M${x - r},${y} a${r},${r * 1.1} 0 1 0 ${2 * r},0 a${r},${r * 1.1} 0 1 0 ${-2 * r},0 Z`), { fill: '#FFFFFF', line: 9 });
    if (mood === 'strain') pen(c, new Path2D(`M${x - m * 24},${y - 20} L${x + m * 14},${y} L${x - m * 24},${y + 20}`), 10);
    else if (mood === 'happy') pen(c, new Path2D(`M${x - 24},${y + 8} Q${x},${y - 28} ${x + 24},${y + 8}`), 10);
    else paint(c, new Path2D(`M${x + lx * 18 - 17},${y + ly * 18} a17,20 0 1 0 34,0 a17,20 0 1 0 -34,0 Z`), '#24140D');
    if (mood === 'sad' || mood === 'scared') pen(c, new Path2D(`M${x - m * 30},${y - 74} L${x + m * 34},${y - 56}`), 11);
  }
  if (mood === 'happy') ink(c, 'M390,322 C410,332 456,332 476,322 C472,366 394,366 390,322 Z', { fill: '#C5483E', line: 8 });
  else if (mood === 'strain') ink(c, 'M392,322 L474,322 L474,350 L392,350 Z', { fill: '#FFFFFF', line: 8, inside: () => pen(c, 'M392,336 L474,336 M412,320 L412,352 M433,320 L433,352 M454,320 L454,352', 5) });
  else pen(c, mood === 'calm' ? 'M404,334 L462,334' : 'M402,346 Q433,318 464,346', 10);
}
export { CROWN, path };
