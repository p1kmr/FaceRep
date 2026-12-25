// The dream of 060: a fjord at sunset, and a longship that sails through a beard. Flat shapes in Cole's line.

import { mix } from '/page/kit/base.js';
import { LINE, at, ink, paint, pen } from '/page/cole/ink.js';
import { whisker } from '/page/beard/whisker.js';

/** The background, z closer; its horizon is at y 1010. Behind him, from the middle of his head, a dream has rays. */
export function fjord(c, t, z = 1) {
  const g = c.createLinearGradient(0, 0, 0, 1100);
  [[0, '#FF9A4D'], [0.45, '#FFC45E'], [1, '#FFE7A3']].forEach(([a, col]) => g.addColorStop(a, col));
  c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  at(c, 540, 700, { rot: t * 0.12 }, () => { c.fillStyle = 'rgba(255, 246, 206, 0.42)'; for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(0, 0); const a = (i / 14) * Math.PI * 2; c.lineTo(1500 * Math.cos(a), 1500 * Math.sin(a)); c.lineTo(1500 * Math.cos(a + 0.2), 1500 * Math.sin(a + 0.2)); c.fill(); } });
  at(c, 540, 1010, { k: z }, () => {
    for (const [d, snow, col, dark] of [
      ['M-760,0 L-560,-330 L-470,-230 L-330,-520 L-150,-160 L-60,0 Z', 'M-560,-330 L-604,-256 L-560,-276 L-528,-250 L-512,-277 Z M-330,-520 L-396,-384 L-350,-416 L-310,-376 L-262,-384 Z', '#6B79B8', '#5462A0'],
      ['M60,0 L170,-190 L330,-560 L450,-300 L560,-400 L780,0 Z', 'M330,-560 L272,-426 L318,-452 L352,-412 L397,-414 Z M560,-400 L506,-348 L556,-352 L590,-330 L597,-333 Z', '#6B79B8', '#5462A0'],
    ]) { ink(c, d, { fill: col, line: 8, inside: () => paint(c, d.includes('-760') ? 'M-330,-520 L-300,0 H0 V-160 Z M-560,-330 L-540,0 H-420 L-470,-230 Z' : 'M330,-560 L380,0 H560 L450,-300 Z M560,-400 L610,0 H800 Z', dark) }); paint(c, snow, '#FFFFFF'); }
    paint(c, 'M-900,-2 H900 V1000 H-900 Z', '#2FA0B8'); pen(c, 'M-900,-2 H900', 8);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) pen(c, `M${-640 + i * 160 + (r % 2) * 80 + 10 * Math.sin(t * 2 + r)},${44 + r * 62} q18,-14 36,0 q18,14 36,0`, 6, '#8EE0E8');
  });
  const shore = 1010 + 430 * z;
  ink(c, new Path2D(`M-40,${shore} C200,${shore - 46} 860,${shore - 46} 1120,${shore} V2000 H-40 Z`), { fill: '#5F9A55', line: 8, inside: () => paint(c, new Path2D(`M-40,${shore + 60} C200,${shore + 24} 860,${shore + 24} 1120,${shore + 60} V2000 H-40 Z`), '#4B8044') });
}
const HULL = 'M-206,-118 C-214,-58 -176,12 -108,36 H112 C178,14 210,-40 204,-108 L180,-108 C176,-64 150,-40 118,-32 H-118 C-156,-40 -180,-68 -184,-118 Z';
/** A longship, 420 long at k 1, its water line's middle at (0, 0). Hairs row it. row: how fast. */
export function ship(c, t, x, y, { k = 1, row = 1, blow = 0 } = {}) {
  const b = Math.sin(t * 5 * row);
  at(c, x, y, { k, rot: 0.03 * b }, () => {
    pen(c, 'M0,-20 V-262', 17); pen(c, 'M0,-20 V-262', 7, '#A8693A');
    ink(c, 'M-98,-250 H98 C112,-204 108,-140 92,-104 C34,-84 -34,-84 -92,-104 C-76,-144 -78,-204 -98,-250 Z', { fill: '#FFFDF6', inside: () => { for (const q of [-78, -22, 34, 90]) paint(c, `M${q - 14},-260 H${q + 14} C${q + 24},-200 ${q + 20},-140 ${q + 10},-80 H${q - 18} C${q - 6},-140 ${q - 4},-200 ${q - 14},-260 Z`, '#E5322D'); paint(c, 'M50,-260 H130 V-80 H60 C78,-140 74,-200 50,-260 Z', 'rgba(60, 20, 20, 0.16)'); } });
    pen(c, 'M-106,-250 H106', 13); pen(c, 'M-106,-250 H106', 5, '#A8693A');
    [-128, -68, 62].forEach((q, i) => whisker(c, t, q, -18 + 3 * Math.sin(t * 5 * row + i), { k: 0.62, h: 150, cut: 1, helmet: 1, rot: 0.12 * b, look: [0.8, 0], mouth: 'smile' }));
    whisker(c, t, 134, -20, { k: 0.72, h: 156, cut: 1, helmet: 1, look: [0.9, -0.1], mouth: blow ? 'oh' : 'grin', eyes: blow ? 'shut' : 'open' });
    if (blow) at(c, 166, -88, { k: 0.9 + 0.1 * Math.sin(t * 40) }, () => ink(c, 'M-22,2 C0,6 22,-6 34,-42 L66,-28 C50,14 14,24 -22,12 Z', { fill: '#FFF3D2', line: 5.5 }));
    ink(c, 'M178,-100 C170,-142 188,-170 218,-170 C242,-170 268,-156 276,-140 C262,-130 244,-130 230,-126 C216,-122 208,-114 206,-100 Z', { fill: '#D98B3F', line: 7 }); // the dragon at its front
    pen(c, 'M196,-164 L184,-186 M212,-170 L206,-194', 9); paint(c, 'M214,-150 a6,6 0 1 0 12,0 a6,6 0 1 0 -12,0 Z', LINE);
    ink(c, 'M-206,-114 C-214,-152 -178,-166 -164,-142 C-156,-124 -178,-112 -186,-126', { line: 14 }); pen(c, 'M-206,-114 C-214,-152 -178,-166 -164,-142 C-156,-124 -178,-112 -186,-126', 6, '#D98B3F');
    for (const q of [-104, -34, 36, 104]) { const a = 0.5 + 0.35 * b; pen(c, new Path2D(`M${q},-14 L${q - 80 * Math.sin(a)},${-14 + 92 * Math.cos(a)}`), 14); pen(c, new Path2D(`M${q},-14 L${q - 80 * Math.sin(a)},${-14 + 92 * Math.cos(a)}`), 6, '#E8C38A'); }
    ink(c, HULL, { fill: '#D98B3F', line: 8, inside: () => { paint(c, 'M-230,-6 C-120,16 120,16 230,-8 V60 H-230 Z', '#A8622A'); pen(c, 'M-196,-66 C-150,-14 150,-14 198,-66', 5); } });
    [-104, -52, 0, 52, 104].forEach((q, i) => { ink(c, `M${q - 23},-26 a23,23 0 1 0 46,0 a23,23 0 1 0 -46,0 Z`, { fill: ['#E5322D', '#FFD233', '#3ED8E4'][i % 3], line: 6 }); ink(c, `M${q - 7},-26 a7,7 0 1 0 14,0 a7,7 0 1 0 -14,0 Z`, { fill: '#FFFDF6', line: 4 }); });
  });
}
/** Waves of beard in front of a ship, w wide, their top's middle at (0, 0); below they run out into the beard itself. */
export function locks(c, t, x, y, w, { k = 1 } = {}) {
  at(c, x, y, { k }, () => {
    const n = 5, s = w / n, sway = 4 * Math.sin(t * 3);
    [[0, sway, '#5A3626'], [22, -sway - s / 2, '#4A2B1D']].forEach(([dy, off, col]) => {
      let d = '';
      for (let i = 0; i < n; i++) { const a = -w / 2 + i * s + off; d += `${i ? 'L' : 'M'}${a},${dy + 10} C${a + s * 0.2},${dy - 22} ${a + s * 0.74},${dy - 24} ${a + s * 0.94},${dy - 2} C${a + s * 0.72},${dy - 7} ${a + s * 0.66},${dy + 8} ${a + s},${dy + 10} `; }
      const g = c.createLinearGradient(0, dy, 0, dy + 62); g.addColorStop(0, col); g.addColorStop(1, `${col}00`);
      c.fillStyle = g; c.fill(new Path2D(`${d} L${w / 2 + off},${dy + 62} L${-w / 2 + off},${dy + 62} Z`));
      pen(c, new Path2D(d), 5);
      for (let i = 0; i < n; i++) pen(c, new Path2D(`M${-w / 2 + off + i * s + 10},${dy + 16} q${s * 0.3},-14 ${s * 0.56},-4`), 3, '#8A5A40');
    });
  });
}
export { mix };
