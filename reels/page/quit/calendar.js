// The January page from the wall, drawn in code: 21 days in three rows, ticked with a marker. Day 9 is the one he misses.

import { clamp } from '/page/explain.js';
import { eo } from '/page/kit/base.js';
import { LINE, at, ink, letters, paint, pen } from '/page/cole/ink.js';

const CELL = [116, 84], LEFT = -406, TOP = -92;
/** The middle of day n, from the page's own middle. */
export const dayAt = (n) => [LEFT + CELL[0] * ((n - 1) % 7) + CELL[0] / 2, TOP + CELL[1] * Math.floor((n - 1) / 7) + CELL[1] / 2];
/** How far a tick, a cross or a finger is, 0 to 1, for a mark made at `t0` in d seconds. */
const stroke = (t, t0, d) => eo((t - t0) / d);

// A line drawn as far as k, through points.
function drawn(c, pts, k, width, color) {
  if (k <= 0) return;
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let left = lens.reduce((a, b) => a + b, 0) * clamp(k), d = `M${pts[0]}`;
  lens.forEach((l, i) => { if (left <= 0) return; const f = Math.min(1, left / l); d += ` L${pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f},${pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f}`; left -= l; });
  pen(c, d, width, color);
}

/** The page round (x, y), 860 x 392. ticks: { day: when }, missed: { day, at }, glow: a ring round one day. */
export function calendar(c, t, x, y, { k = 1, rot = 0, ticks = {}, missed = null, tickIn = 0.09 } = {}) {
  at(c, x, y, { k, rot }, () => {
    c.save();
    c.shadowColor = 'rgba(20, 30, 50, 0.35)';
    c.shadowBlur = 34;
    c.shadowOffsetY = 14;
    ink(c, 'M-430,-176 C-430,-192 -420,-200 -406,-200 L406,-200 C420,-200 430,-192 430,-176 L430,150 L372,204 L-406,204 C-420,204 -430,194 -430,180 Z', { fill: '#FFFDF6' });
    c.restore();
    ink(c, 'M-430,-176 C-430,-192 -420,-200 -406,-200 L406,-200 C420,-200 430,-192 430,-176 L430,-104 L-430,-104 Z', { fill: '#E5322D', inside: () => paint(c, 'M-440,-122 L440,-122 L440,-100 L-440,-100 Z', '#B32320') });
    letters(c, 'JANUARY', 0, -148, 62, '#FFFFFF');
    for (const rx of [-300, -180, 180, 300]) { pen(c, `M${rx},-226 L${rx},-180`, 20); pen(c, `M${rx},-226 L${rx},-180`, 8, '#D6DCE2'); }
    c.strokeStyle = '#D8CFBF';
    c.lineWidth = 4;
    c.beginPath();
    for (let i = 1; i < 7; i++) { c.moveTo(LEFT + i * CELL[0], TOP); c.lineTo(LEFT + i * CELL[0], TOP + 3 * CELL[1]); }
    for (let j = 1; j < 3; j++) { c.moveTo(LEFT, TOP + j * CELL[1]); c.lineTo(LEFT + 7 * CELL[0], TOP + j * CELL[1]); }
    c.stroke();
    ink(c, 'M372,204 L430,150 L380,146 Z', { fill: '#E6DCC8', line: 6 }); // the corner that turns up
    for (let n = 1; n <= 21; n++) {
      const [dx, dy] = dayAt(n), off = missed?.day === n && t >= missed.at;
      if (off) { const [w, h] = CELL; paint(c, `M${dx - w / 2 + 2},${dy - h / 2 + 2} h${w - 4} v${h - 4} h${4 - w} Z`, '#FFD9D4'); }
      letters(c, String(n), dx - 34, dy - 18, 32, off ? '#C62F28' : '#8A8071');
      if (ticks[n] !== undefined) drawn(c, [[dx - 24, dy + 4], [dx - 4, dy + 24], [dx + 36, dy - 22]], stroke(t, ticks[n], tickIn), 14, '#16A9B8');
      if (missed?.day === n) {
        drawn(c, [[dx - 14, dy - 22], [dx + 40, dy + 28]], stroke(t, missed.at, 0.1), 17, '#E5322D');
        drawn(c, [[dx + 40, dy - 24], [dx - 16, dy + 28]], stroke(t, missed.at + 0.09, 0.1), 17, '#E5322D');
      }
    }
  });
}

/** 66 boxes in three rows on a dark panel: `n` of them filled; the first 21 are red while `wrong`, then all are cyan. */
export function boxes(c, x, y, n, { wrong = 0, pulse = 0 } = {}) {
  const w = 34, gap = 7, x0 = x - (22 * (w + gap) - gap) / 2, y0 = y - (3 * (w + gap) - gap) / 2;
  c.save();
  c.fillStyle = 'rgba(6, 16, 28, 0.88)';
  c.strokeStyle = LINE;
  c.lineWidth = 6;
  c.beginPath();
  c.roundRect(x0 - 22, y0 - 22, 22 * (w + gap) - gap + 44, 3 * (w + gap) - gap + 44, 26);
  c.fill();
  c.stroke();
  for (let i = 0; i < 66; i++) {
    const bx = x0 + (i % 22) * (w + gap), by = y0 + Math.floor(i / 22) * (w + gap), k = clamp(n - i), grow = 1 + 0.35 * (1 - k) * (k > 0) + 0.12 * pulse;
    c.fillStyle = 'rgba(255, 255, 255, 0.15)';
    c.beginPath();
    c.roundRect(bx, by, w, w, 9);
    c.fill();
    if (k <= 0) continue;
    c.fillStyle = i < 21 && wrong > 0 ? '#FF5A4F' : '#3ED8E4';
    c.beginPath();
    c.roundRect(bx + (w / 2) * (1 - grow), by + (w / 2) * (1 - grow), w * grow, w * grow, 9);
    c.fill();
  }
  c.restore();
}
