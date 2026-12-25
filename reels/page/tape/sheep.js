// The sheep everybody counts at night. Here it is the judge, the class, the neighbour who can't sleep, and at last the one who counts.

import { at, ink, letters, paint, pen } from '/page/cole/ink.js';

const WOOL = '#FFFDF7', SHADE = '#D3DCE8', FACE = '#F0CFAE', DEEP = '#D3A780';
const dot = (c, x, y, r, color, line = 0) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); if (line) { c.strokeStyle = '#24140D'; c.lineWidth = line; c.stroke(); } };
const BODY = 'M-96,150 C-150,140 -150,70 -112,56 C-138,10 -88,-32 -56,-14 C-34,-48 34,-48 56,-14 C88,-32 138,10 112,56 C150,70 150,140 96,150 Z';
const TOP = 'M-66,-112 C-104,-116 -104,-170 -68,-172 C-66,-212 -14,-220 2,-194 C22,-220 72,-208 70,-170 C104,-166 102,-114 66,-112 C50,-90 24,-96 14,-106 C2,-90 -26,-90 -34,-106 C-44,-94 -58,-98 -66,-112 Z';

/** One front foot reaching to (x, y) from its side (m -1 or 1), what it holds drawn by hold(c) at the hoof. */
function leg(c, m, [x, y], hold) {
  const d = new Path2D(`M${m * 84},52 Q${(m * 96 + x) / 2 + m * 14},${(52 + y) / 2 + 26} ${x},${y}`);
  pen(c, d, 38); pen(c, d, 24, FACE);
  hold?.(c, x, y);
  at(c, x, y, {}, () => ink(c, 'M-20,-16 H20 L22,14 C10,22 -10,22 -22,14 Z', { fill: '#4A342A', line: 6 }));
}
/** Its middle at (x, y), about 370 tall at k 1 from the wool on its head to its lap.
 *  eyes: open, sleep, tired, sure; look [x, y] -1 to 1; mouth: flat, smile, o; robe, wig, specs, muffs; arms [left, right]: hoof points or null; hold [left, right]. */
export function sheep(c, x, y, { k = 1, rot = 0, nod = 0, eyes = 'open', look = [0, 0], mouth = 'flat', robe = false, wig = false, specs = false, muffs = false, arms = [null, null], hold = [null, null], squash = 0 } = {}) {
  at(c, x, y, { kx: k * (1 + squash * 0.5), ky: k * (1 - squash), rot }, () => {
    ink(c, BODY, { fill: robe ? '#2C2A3A' : WOOL, line: 8, inside: () => {
      paint(c, 'M40,-60 C96,20 90,100 40,170 H180 V-60 Z', robe ? '#1B1A26' : SHADE);
      if (!robe) for (const [a, b] of [[-70, 60], [-30, 100], [20, 70], [-84, 110]]) pen(c, `M${a - 14},${b} C${a - 14},${b + 18} ${a + 14},${b + 18} ${a + 14},${b}`, 5, SHADE);
    } });
    if (robe) ink(c, 'M-26,-24 L0,-8 L26,-24 L34,44 L0,26 L-34,44 Z', { fill: '#FFFFFF', line: 6 });
    at(c, 0, -30, { rot: nod }, () => {
      c.translate(0, 30);
      for (const m of [-1, 1]) at(c, m * 72, -104, { rot: m * 0.24, kx: m }, () => ink(c, 'M-6,-16 C26,-34 70,-22 78,4 C54,22 14,22 -6,12 Z', { fill: FACE, line: 7, inside: () => paint(c, 'M8,-4 C30,-12 52,-6 62,4 C44,12 22,12 8,8 Z', DEEP) }));
      ink(c, 'M-72,-112 C-72,-160 72,-160 72,-112 C72,-64 48,-14 0,-14 C-48,-14 -72,-64 -72,-112 Z', { fill: FACE, line: 8, inside: () => paint(c, 'M34,-170 C40,-90 26,-40 -10,-6 H100 V-170 Z', DEEP) });
      if (wig) for (const m of [-1, 1]) for (const i of [0, 1, 2]) ink(c, `M${m * 84 - 24},${-92 + i * 34} a24,18 0 1,0 48,0 a24,18 0 1,0 -48,0 Z`, { fill: '#F3EBDD', line: 6 });
      ink(c, TOP, { fill: wig ? '#F3EBDD' : WOOL, line: 8, inside: () => { paint(c, 'M20,-230 C50,-160 40,-120 10,-90 H120 V-230 Z', wig ? '#D9CCB6' : SHADE); if (wig) pen(c, 'M0,-200 V-96', 6, '#D9CCB6'); } });
      for (const m of [-1, 1]) {
        const ex = m * 29, ey = -84;
        if (eyes === 'sleep') { pen(c, `M${ex - 16},${ey} C${ex - 8},${ey + 12} ${ex + 8},${ey + 12} ${ex + 16},${ey}`, 7); continue; }
        dot(c, ex, ey, 20, '#FFFFFF', 5);
        dot(c, ex + 7 * look[0], ey + 7 * look[1], eyes === 'tired' ? 6 : 9, '#17120F');
        if (eyes !== 'open') { c.save(); c.beginPath(); c.arc(ex, ey, 20, 0, 7); c.clip(); paint(c, `M${ex - 30},${ey - 30} H${ex + 30} V${ey - 5} H${ex - 30} Z`, DEEP); c.restore(); pen(c, `M${ex - 20},${ey - 5} H${ex + 20}`, 6); }
        if (eyes === 'tired') pen(c, `M${ex - 16},${ey + 29} C${ex - 6},${ey + 36} ${ex + 6},${ey + 36} ${ex + 16},${ey + 29}`, 5, '#9C7352');
      }
      if (specs) { for (const m of [-1, 1]) { c.strokeStyle = '#24140D'; c.lineWidth = 7; c.beginPath(); c.arc(m * 30, -82, 27, 0, 7); c.stroke(); } pen(c, 'M-4,-84 H4', 7); }
      pen(c, 'M-10,-48 L0,-40 L10,-48', 6);
      if (mouth === 'o') ink(c, 'M-11,-28 a11,9 0 1,0 22,0 a11,9 0 1,0 -22,0 Z', { fill: '#7E2A20', line: 5 });
      else pen(c, mouth === 'smile' ? 'M-20,-36 C-10,-22 10,-22 20,-36' : 'M-14,-29 H14', 6);
      if (muffs) { pen(c, 'M-88,-100 C-96,-226 96,-226 88,-100', 20); pen(c, 'M-88,-100 C-96,-226 96,-226 88,-100', 9, '#FF5A4F'); for (const m of [-1, 1]) ink(c, `M${m * 90 - 28},-96 a28,38 0 1,0 56,0 a28,38 0 1,0 -56,0 Z`, { fill: '#FF5A4F', line: 7, inside: () => paint(c, `M${m * 90 + 4},-140 h40 v90 h-40 Z`, '#C93A32') }); }
    });
    [-1, 1].forEach((m, i) => arms[i] && leg(c, m, arms[i], hold[i]));
  });
}
/** A judge's hammer, held at its handle's end: rot 0 stands up. */
export const gavel = (rot) => (c, x, y) => at(c, x, y, { rot }, () => {
  ink(c, 'M-9,10 V-112 H9 V10 Z', { fill: '#8A5230', line: 6 });
  ink(c, 'M-62,-160 H62 V-98 H-62 Z', { fill: '#A8683C', line: 7, inside: () => { paint(c, 'M-70,-122 H70 V-90 H-70 Z', '#7D4825'); paint(c, 'M-46,-170 H-34 V-90 H-46 Z M34,-170 H46 V-90 H34 Z', '#E8B84A'); } });
});
/** What it counts with. */
export const clicker = (n) => (c, x, y) => at(c, x, y - 40, {}, () => { ink(c, 'M-46,-34 H46 V38 H-46 Z', { fill: '#30343B', line: 7 }); ink(c, 'M-34,-22 H34 V22 H-34 Z', { fill: '#FFFDF6', line: 4 }); letters(c, String(n), 0, 0, 40, '#17110F'); ink(c, 'M-10,-50 H10 V-34 H-10 Z', { fill: '#FF5A4F', line: 5 }); });
