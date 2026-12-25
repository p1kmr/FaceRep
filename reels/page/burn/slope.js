// The mountain: the sky, two rows of peaks, fir trees, the snow, and flakes. Flat colours and hard shadows, like the rest of Cole's world.

import { clamp } from '/page/explain.js';
import { at, ink, paint, path, rnd } from '/page/cole/ink.js';

const lerp = (a, b, k) => { const n = (s, i) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16); return `rgb(${[0, 1, 2].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * k)).join(',')})`; };
const PEAK = 'M-260,300 L-96,60 L-58,96 L0,0 L74,112 L104,84 L270,300 Z', SNOWCAP = 'M-96,60 L-58,96 L0,0 L74,112 L46,96 L28,128 L-2,92 L-34,134 L-62,104 L-84,126 L-112,108 Z';
function peak(c, x, y, k, grey, flip = 1) {
  at(c, x, y, { kx: k * flip, ky: k }, () => ink(c, PEAK, { fill: lerp('#7D97CC', '#8E99AE', grey), line: 7 / k, color: lerp('#33456F', '#4A5468', grey), inside: () => { paint(c, 'M0,0 L-260,300 L-30,300 L-20,170 Z', lerp('#6079B4', '#75819A', grey)); paint(c, SNOWCAP, '#FFFFFF'); paint(c, 'M0,0 L-2,92 L-34,134 L-62,104 L-84,126 L-112,108 L-96,60 L-58,96 Z', lerp('#D5E4F8', '#DDE3EC', grey)); } }));
}
export function fir(c, x, y, k = 1, flip = 1) {
  at(c, x, y, { kx: k * flip, ky: k }, () => {
    ink(c, 'M-16,-40 H16 V6 H-16 Z', { fill: '#7A4A2A', line: 7 });
    for (const [dy, s] of [[-30, 1], [-120, 0.8], [-200, 0.6]]) at(c, 0, dy, { k: s }, () => ink(c, 'M0,-150 L110,0 C70,14 40,2 20,14 C0,2 -30,16 -50,4 C-70,14 -90,8 -110,0 Z', { fill: '#1F8A6B', line: 7 / s, inside: () => { paint(c, 'M0,-150 L-130,30 L-20,30 Z', '#14664F'); paint(c, 'M0,-160 L46,-86 C30,-94 20,-78 6,-88 C-10,-76 -24,-92 -46,-86 Z', '#FFFFFF'); } }));
  });
}
/** Everything behind him. grey 0 to 1: a clear or an overcast day. */
export function mountain(c, { grey = 0, base = 1130, trees = true } = {}) {
  const g = c.createLinearGradient(0, 0, 0, base);
  g.addColorStop(0, lerp('#5DB4F7', '#A9B9CC', grey)); g.addColorStop(1, lerp('#CDEBFF', '#DCE4EC', grey));
  c.fillStyle = g; c.fillRect(-300, -300, 1700, 2600);
  peak(c, 90, base - 330, 1.25, grey); peak(c, 1010, base - 380, 1.4, grey, -1); peak(c, 560, base - 250, 1, grey);
  ink(c, new Path2D(`M-400,${base - 10} C-100,${base - 90} 260,${base - 60} 520,${base - 14} C780,${base + 26} 1000,${base - 60} 1500,${base - 80} L1500,2400 L-400,2400 Z`), { fill: '#F4FAFF', line: 7, color: '#7C93BE', inside: () => paint(c, new Path2D(`M-400,${base + 90} C-100,${base + 30} 200,${base + 60} 420,${base + 130} C300,${base + 190} -100,${base + 200} -400,${base + 330} Z`), '#D9E8F8') });
  if (trees) { fir(c, 60, base + 70, 0.95); fir(c, 176, base + 34, 0.62, -1); fir(c, 1016, base + 40, 1.05, -1); fir(c, 900, base + 14, 0.6); }
}
/** The snow in front, up to y: somebody can stand on it. */
export function drift(c, y = 1470) {
  ink(c, new Path2D(`M-300,${y + 20} C-60,${y - 20} 160,${y + 16} 380,${y} C620,${y - 22} 860,${y + 22} 1400,${y - 14} L1400,2400 L-300,2400 Z`), { fill: '#FFFFFF', line: 8, color: '#51699A', inside: () => { paint(c, new Path2D(`M-300,${y + 60} C-60,${y + 24} 160,${y + 70} 380,${y + 50} C620,${y + 28} 860,${y + 74} 1400,${y + 36} L1400,2400 L-300,2400 Z`), '#E3EFFB'); paint(c, new Path2D(`M-300,${y + 250} C100,${y + 190} 500,${y + 290} 1400,${y + 210} L1400,2400 L-300,2400 Z`), '#CFE0F4'); } });
}
export function flakes(c, t, { n = 26, fast = 1, side = 0, a = 1, clear = null } = {}) {
  c.save();
  c.fillStyle = '#FFFFFF';
  for (let i = 0; i < n; i++) {
    const v = (150 + 160 * rnd(i)) * fast, y = ((rnd(i + 50) * 2100 + v * t) % 2100) - 90, x = (((rnd(i + 90) * 1240 + side * v * t + 30 * Math.sin(t * 1.4 + i)) % 1240) + 1240) % 1240 - 80, r = 5 + 8 * rnd(i + 20);
    if (clear && x > clear[0] && x < clear[2] && y > clear[1] && y < clear[3]) continue; // never over his face
    c.globalAlpha = a * (0.6 + 0.4 * rnd(i + 7));
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }
  c.restore();
}
/** A puff of powder that goes out from a point. */
export function powder(c, t, at0, x, y, { r = 160, n = 12, dur = 0.4, color = '#FFFFFF' } = {}) {
  const s = (t - at0) / dur;
  if (s < 0 || s >= 1) return;
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + rnd(i) * 0.5, d = r * (1 - (1 - s) ** 3) * (0.6 + 0.5 * rnd(i + 3)); c.fillStyle = color; c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, Math.max(0, 22 * (1 - s) * (0.5 + rnd(i + 9))), 0, 7); c.fill(); }
}
export { clamp, path };
