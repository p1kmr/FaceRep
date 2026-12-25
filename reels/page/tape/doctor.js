// The doctor's things: a stethoscope, a white sleeve, and the magnifier that finds the proof (the last two are 052's drawings).

import { LINE, at, ink, paint, pen } from '/page/cole/ink.js';

const disc = (r) => `M${-r},0 a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 Z`;
/** A magnifier, the handle to the right; what it shows is drawn by inside(), clipped to the glass. */
export function lens(c, x, y, r, inside) {
  at(c, x, y, {}, () => {
    ink(c, `M${r + 4},-17 H${r + 236} C${r + 252},-17 ${r + 252},17 ${r + 236},17 H${r + 4} Z`, { fill: '#30343B', inside: () => paint(c, `M${r},4 H${r + 250} V20 H${r} Z`, '#1D2025') });
    ink(c, disc(r + 20), { fill: '#C9D2DB', inside: () => paint(c, `M${-r - 30},${r * 0.2} C${-r * 0.3},${r + 60} ${r},${r} ${r + 30},${-r * 0.2} V${r + 40} H${-r - 30} Z`, '#97A3AF') });
    ink(c, disc(r), { fill: '#CDEBFB', inside: () => { inside(); paint(c, `M${-r * 0.8},${-r * 0.1} C${-r * 0.76},${-r * 0.5} ${-r * 0.52},${-r * 0.76} ${-r * 0.16},${-r * 0.82} L${-r * 0.14},${-r * 0.7} C${-r * 0.44},${-r * 0.63} ${-r * 0.62},${-r * 0.42} ${-r * 0.67},${-r * 0.08} Z`, 'rgba(255, 255, 255, 0.75)'); } });
  });
}
/** A white coat's sleeve on an arm that comes in from the right: (0, 0) is the wrist. */
export const sleeve = (c) => { ink(c, 'M0,-74 H700 V82 H0 C-14,40 -14,-36 0,-74 Z', { fill: '#FFFFFF', inside: () => paint(c, 'M-20,30 H700 V90 H-20 Z', '#D5DDE6') }); pen(c, 'M34,-72 C24,-30 24,36 34,80', 5, '#97A3AF'); };
/** A stethoscope's end on his chest, held from the right, its tube going up and away. */
export function steth(c, x, y) {
  at(c, x, y, {}, () => {
    for (const [w, color] of [[26, LINE], [13, '#3A4250']]) pen(c, 'M40,0 C120,0 150,-20 190,-110 C230,-200 330,-190 520,-240', w, color);
    ink(c, 'M20,-20 H96 V20 H20 Z', { fill: '#97A3AF', line: 7 });
    ink(c, disc(52), { fill: '#C9D2DB', line: 8, inside: () => paint(c, 'M10,-60 C40,-10 30,30 -20,60 H70 V-60 Z', '#97A3AF') });
    ink(c, disc(30), { fill: '#F2F5F8', line: 6 });
  });
}
