// The night of 062: Cole in his bed (two generated pictures, used whole), the record of the match, nine beds, the print on his cheek, and lines that
// move in with their luggage.

import { eb, mix } from '/page/kit/base.js';
import { LINE, SKIN, SKIN_SHADE, at, ink, letters, paint, pen } from '/page/cole/ink.js';
import { camera } from '/page/cole/cut.js';

const disc = (x, y, rx, ry = rx) => new Path2D(`M${x - rx},${y} a${rx},${ry} 0 1 0 ${2 * rx},0 a${rx},${ry} 0 1 0 ${-2 * rx},0 Z`);
/** A whole bed picture through the camera, its edges drawn out so it always fills the frame; over(c): on it, in picture px. flip: the other side. */
export function inBed(c, pic, cam, { flip = false, over = null } = {}) {
  at(c, flip ? 1080 : 0, 0, { kx: flip ? -1 : 1, ky: 1 }, () => camera(c, cam, () => {
    c.drawImage(pic, 0, 0, 864, 3, -400, -500, 1664, 503);
    c.drawImage(pic, 0, 0, 3, 1536, -400, 0, 403, 1536);
    c.drawImage(pic, 861, 0, 3, 1536, 861, 0, 400, 1536);
    c.drawImage(pic, 0, 0);
    over?.(c);
  }));
}
/** The record: PILLOW 365, YOUR FACE 0. n: the pillow's number. */
export function record(c, t, x, y, p, n) {
  if (p <= 0) return;
  at(c, x, y + 620 * (1 - eb(p)), { rot: -0.012 }, () => {
    ink(c, 'M-400,-126 Q-400,-146 -380,-146 H380 Q400,-146 400,-126 V126 Q400,146 380,146 H-380 Q-400,146 -400,126 Z', { fill: '#1B2230', line: 9, inside: () => { paint(c, 'M-410,-150 H410 V-70 H-410 Z', '#E5322D'); paint(c, 'M300,-70 H410 V150 H320 Z', 'rgba(0, 0, 0, 0.22)'); } });
    letters(c, 'PILLOW', -200, -108, 60, '#FFFFFF'); letters(c, 'YOUR FACE', 200, -108, 60, '#FFFFFF');
    letters(c, String(n), -200, 38, 168, '#FFD233'); letters(c, '0', 200, 38, 168, '#8FA0B5'); letters(c, ':', 0, 26, 130, '#FFFFFF');
  });
}
/** What he slept on, printed on his cheek (picture px of the pillow picture). a: how clear. */
export function remotePrint(c, cam, a) {
  if (a <= 0) return;
  camera(c, cam, () => {
    c.save(); c.globalAlpha = a;
    at(c, 491, 494, { rot: 0.1, k: 0.92 }, () => {
      ink(c, 'M-17,-46 Q-17,-53 -10,-53 H10 Q17,-53 17,-46 V44 Q17,51 10,51 H-10 Q-17,51 -17,44 Z', { fill: '#EFA486', line: 2.6, color: '#B8674A' });
      ink(c, disc(0, -41, 5), { fill: '#E08E70', line: 2, color: '#B8674A' });
      for (let r = 0; r < 4; r++) for (let q = -1; q <= 1; q++) ink(c, disc(q * 9.5, -25 + r * 11, 3.3), { fill: '#E08E70', line: 1.7, color: '#B8674A' });
      ink(c, 'M-11,21 H-3 V41 H-11 Z M3,21 H11 V41 H3 Z', { fill: '#E08E70', line: 1.7, color: '#B8674A' });
    });
    pen(c, 'M358,462 C364,486 362,512 372,534 M370,470 C374,488 374,504 380,520', 2.6, '#C98360');
    c.restore();
  });
}
/** The remote itself, 250 tall. */
export function remote(c, x, y, { k = 1, rot = 0 } = {}) {
  at(c, x, y, { k, rot }, () => {
    ink(c, 'M-42,-112 Q-42,-128 -26,-128 H26 Q42,-128 42,-112 V108 Q42,124 26,124 H-26 Q-42,124 -42,108 Z', { fill: '#2A3140', line: 7, inside: () => paint(c, 'M16,-140 H60 V140 H16 Z', '#1B2230') });
    ink(c, disc(0, -98, 12), { fill: '#E5322D', line: 4 });
    for (let r = 0; r < 4; r++) for (let q = -1; q <= 1; q++) ink(c, disc(q * 23, -60 + r * 27, 8), { fill: '#DDE5EC', line: 3 });
    ink(c, 'M-27,50 H-7 V100 H-27 Z M7,50 H27 V100 H7 Z', { fill: '#3ED8E4', line: 3.5 });
  });
}
/** One of nine beds from above, 230 x 240. how: side | back | stomach. */
export function smallBed(c, t, x, y, how, p, i = 0) {
  if (p <= 0) return;
  const side = how === 'side', breath = 1 + 0.02 * Math.sin(t * 3 + i);
  at(c, x, y, { k: eb(p) }, () => {
    ink(c, 'M-112,-120 H112 V116 H-112 Z', { fill: '#8A5A3C', line: 7 }); ink(c, 'M-100,-102 H100 V106 H-100 Z', { fill: '#DDE6F6', line: 5 });
    ink(c, 'M-76,-96 C-50,-104 50,-104 76,-96 C72,-70 72,-44 78,-18 C50,-10 -50,-10 -78,-18 C-72,-44 -72,-70 -76,-96 Z', { fill: '#FFFFFF', line: 5.5, inside: () => paint(c, 'M-90,-34 C-40,-22 40,-22 90,-34 V0 H-90 Z', '#C3D0E6') });
    const hair = '#5A3420';
    if (how === 'back') { ink(c, disc(0, -46, 32, 36), { fill: SKIN, line: 5.5 }); ink(c, 'M-34,-52 C-38,-92 38,-92 34,-52 C18,-70 -18,-70 -34,-52 Z', { fill: hair, line: 5 }); pen(c, 'M-18,-44 q6,6 12,0 M6,-44 q6,6 12,0 M-7,-24 h14', 4.5); }
    else if (how === 'stomach') { ink(c, disc(0, -46, 32, 36), { fill: hair, line: 5.5 }); pen(c, 'M-14,-66 q14,-8 24,4 M-18,-46 q16,-8 30,2', 4, '#8E5C3E'); }
    else { ink(c, 'M30,-54 C32,-88 -20,-92 -28,-62 L-40,-44 L-30,-38 C-32,-16 -14,-8 6,-10 C24,-14 30,-32 30,-54 Z', { fill: SKIN, line: 5.5 }); ink(c, 'M-26,-66 C-22,-98 38,-94 36,-50 C34,-34 26,-26 20,-24 C22,-46 14,-60 -26,-66 Z', { fill: hair, line: 5 }); pen(c, 'M-22,-44 q6,6 12,0 M-24,-24 h11', 4.5); }
    at(c, 0, 106, { kx: 1, ky: breath }, () => ink(c, side ? 'M-100,0 V-96 C-60,-128 -20,-132 6,-128 C48,-124 70,-104 100,-100 V0 Z' : 'M-100,0 V-104 C-40,-124 40,-124 100,-104 V0 Z', { fill: side ? '#3ED8E4' : '#93A1B8', line: 5.5, inside: () => paint(c, 'M40,-140 H110 V10 H20 C50,-40 54,-100 40,-140 Z', side ? '#25A9B8' : '#76859E') }));
    if (side) pen(c, 'M-30,72 C-10,30 30,20 60,36', 5, '#1E8E9C');
  });
}
/** A line that moves in: a crease with eyes, two legs and its luggage, 170 tall, its feet at (0, 0). step: how far it has walked. */
export function crease(c, t, x, y, step, { k = 1, i = 0, wave = 0, bag = '#4FB3E8' } = {}) {
  at(c, x, y - 6 * Math.abs(Math.sin(step * Math.PI)), { k }, () => {
    const s = Math.sin(step * Math.PI), d = 'M-6,-34 C-34,-76 34,-112 2,-176', legs = `M-6,-36 L${-12 + 16 * s},-4 l12,0 M-6,-36 L${4 - 16 * s},-4 l12,0`, arm = wave ? `M2,-84 Q30,-96 ${36 + 6 * Math.sin(t * 14)},-134` : 'M2,-84 Q26,-74 40,-52';
    pen(c, d, 34, '#FFFFFF');
    for (const q of [legs, arm]) { pen(c, new Path2D(q), 24, '#FFFFFF'); pen(c, new Path2D(q), 9); }
    pen(c, d, 16);
    for (const m of [-1, 1]) { ink(c, disc(8 + m * 14, -122, 14), { fill: '#FFFFFF', line: 4.5 }); c.fillStyle = LINE; c.beginPath(); c.arc(12 + m * 14, -121, 6, 0, 7); c.fill(); }
    if (!wave) at(c, 44, -50, { rot: 0.06 * s }, () => { pen(c, 'M-13,12 V0 H13 V12', 8); pen(c, 'M-40,12 H40 V62 H-40 Z', 22, '#FFFFFF'); ink(c, 'M-38,12 H38 V60 H-38 Z', { fill: bag, line: 6, inside: () => { paint(c, 'M14,0 H50 V70 H14 Z', 'rgba(0, 0, 0, 0.18)'); paint(c, 'M-26,0 h9 v70 h-9 Z M16,0 h9 v70 h-9 Z', '#FFF3D2'); } }); });
  });
}
/** The big cheek they walk on, and its sign at x. */
export const hillY = (x) => 1392 + (x - 540) ** 2 * 0.0002;
export function cheek(c, x) {
  at(c, x, hillY(x), { rot: 0.03 }, () => { pen(c, 'M0,20 V-150', 26); pen(c, 'M0,20 V-150', 12, '#B8834A'); ink(c, 'M-152,-238 H152 V-128 H-152 Z', { fill: '#F2D49A', line: 8, inside: () => paint(c, 'M-160,-146 H160 V-120 H-160 Z', '#D9B06C') }); letters(c, 'YOUR CHEEK', 0, -186, 62, LINE, { maxW: 270 }); });
  const d = (o) => `M-40,${hillY(-40) + o} Q540,${1392 - 67 + o} 1120,${hillY(1120) + o} V2100 H-40 Z`;
  ink(c, new Path2D(d(0)), { fill: SKIN, line: 9, inside: () => paint(c, new Path2D(d(120)), SKIN_SHADE) });
}
/** A calendar that turns a year at a time; from when: p2 > 0. */
export function yearPage(c, t, x, y, p, p2) {
  if (p <= 0) return;
  const n = p2 <= 0 ? 1 : 1 + Math.floor(p2 * 0.9), u = p2 <= 0 ? 1 : (p2 * 0.9) % 1;
  at(c, x, y, { k: eb(p), rot: -0.05 }, () => {
    ink(c, 'M-140,-130 H140 V130 H-140 Z', { fill: '#FFFDF6', line: 9, inside: () => { paint(c, 'M-150,-140 H150 V-54 H-150 Z', '#E5322D'); paint(c, 'M-150,106 H150 V140 H-150 Z', '#D9D3C4'); } });
    for (const q of [-70, 70]) { pen(c, `M${q},-154 V-108`, 20); pen(c, `M${q},-154 V-108`, 8, '#DDE5EC'); }
    letters(c, 'YEAR', 0, -88, 62, '#FFFFFF'); letters(c, String(n), 0, 32, 150, LINE);
    if (p2 > 0 && u < 0.7) at(c, 60 + 260 * u, -40 - 240 * u, { rot: 1.4 * u, k: 1 - 0.4 * u }, () => ink(c, 'M-110,-70 H110 V80 L70,110 H-110 Z', { fill: '#FFFDF6', line: 8 }));
  });
}
