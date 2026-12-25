// 059's burglar is Cole's own hand: a black mask on the back of the hand in his picture (14-caught). Then the vault it breaks into, and what
// it brings along: germs. Nothing here is a loose hand.

import { clamp } from '/page/explain.js';
import { eb, eo, mix } from '/page/kit/base.js';
import { camera } from '/page/cole/cut.js';
import { LINE, at, ink, letters, paint, pen, rnd } from '/page/cole/ink.js';

const oval = (x, y, rx, ry = rx) => { const p = new Path2D(); p.ellipse(x, y, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2); return p; };
/** The mask, in picture px of 'caught'. mood: sly, shock, dead (it lies there and pretends). look: -1 to 1. */
export function mask(c, cam, { mood = 'sly', look = [0, 0], blink = false } = {}) {
  camera(c, cam, () => at(c, 306, 742, { k: 1.02, rot: -0.12 }, () => {
    ink(c, 'M-58,-8 C-84,-24 -98,-16 -108,4 C-94,2 -88,6 -82,14 C-94,18 -100,30 -100,42 C-82,38 -66,26 -56,12 Z', { fill: '#E5322D', line: 4.5 });
    ink(c, 'M-66,-16 C-42,-34 -16,-30 0,-19 C16,-30 42,-34 66,-16 C72,10 50,27 26,22 C13,19 7,9 0,9 C-7,9 -13,19 -26,22 C-50,27 -72,10 -66,-16 Z', { fill: '#17191F', line: 4 });
    for (const m of [-1, 1]) at(c, m * 31, -4, {}, () => {
      if (mood === 'dead') pen(c, 'M-11,-9 L11,9 M11,-9 L-11,9', 6, '#FFFFFF');
      else if (blink) pen(c, 'M-13,0 Q0,9 13,0', 5, '#FFFFFF');
      else { const r = mood === 'shock' ? 17 : 14; c.fillStyle = '#FFFFFF'; c.fill(oval(0, 0, r, mood === 'shock' ? 17 : 11)); c.fillStyle = LINE; c.fill(oval(look[0] * 6, look[1] * 4, mood === 'shock' ? 4.5 : 6.5)); }
    });
  }));
}
/** The vault: a dark room, a steel door far behind, red beams from wall to wall. alarm 0 to 1: a lamp turns and all goes red. */
export function vault(c, t, { alarm = 0, beams = 1 } = {}) {
  const g = c.createLinearGradient(0, 0, 0, 1920);
  [[0, '#141B38'], [0.6, '#24315F'], [1, '#141B38']].forEach(([a, col]) => g.addColorStop(a, col));
  c.fillStyle = g; c.fillRect(-300, -300, 1680, 2520);
  for (let i = 0; i < 8; i++) { c.fillStyle = 'rgba(255, 255, 255, 0.035)'; c.fillRect(-300, -100 + i * 260, 1680, 8); for (let j = 0; j < 8; j++) c.fillRect(-300 + j * 230 + (i % 2) * 115, -100 + i * 260, 8, 260); }
  at(c, 540, 860, { rot: 0 }, () => {
    ink(c, oval(0, 0, 505), { fill: '#5B6A8E', line: 12, color: '#0D1124', inside: () => { c.fillStyle = '#46547A'; c.fill(new Path2D('M160,-520 C420,-200 380,260 60,520 H560 V-520 Z')); } });
    ink(c, oval(0, 0, 430), { fill: '#6F80A8', line: 9, color: '#0D1124' });
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; ink(c, oval(Math.cos(a) * 467, Math.sin(a) * 467, 17), { fill: '#C6D0E4', line: 6, color: '#0D1124' }); }
  });
  if (alarm > 0) { const on = 0.5 + 0.5 * Math.sin(t * 17); c.fillStyle = `rgba(255, 40, 30, ${(0.16 + 0.3 * on) * alarm})`; c.fillRect(-300, -300, 1680, 2520); }
  if (beams > 0) { // behind him, always
    for (const [y0, y1, d] of [[640, 1010, 0], [1040, 700, 0.1], [860, 1330, 0.2], [1390, 1130, 0.3], [560, 620, 0.4]]) {
      const p = clamp(beams * 1.6 - d); if (p <= 0) continue;
      const w = 10 + 4 * Math.sin(t * 23 + d * 40);
      for (const [lw, col] of [[w * 3.4, 'rgba(255, 60, 50, 0.22)'], [w, '#FF4438'], [w * 0.34, '#FFD9D4']]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(-40, y0); c.lineTo(mix(-40, 1120, p), mix(y0, y1, p)); c.stroke(); }
    }
    for (const y of [560, 640, 860, 1040, 1390]) ink(c, `M-10,${y - 24} h40 v48 h-40 Z`, { fill: '#30384F', line: 6, color: '#0D1124' });
  }
}
/** What a security camera writes over its picture: corners, REC, its number, the time. */
export function cctv(c, t, { cam = 'CAM 01', clock = '9:41:0', x = 0, y = 0, w = 1080, h = 1920, k = 1, top = 170 } = {}) {
  c.save(); c.translate(x, y);
  const m = 44 * k, q = 74 * k; c.strokeStyle = 'rgba(255, 255, 255, 0.85)'; c.lineWidth = 7 * k; c.lineCap = 'butt';
  const y0 = top * k, y1 = h - (h > 1000 ? 390 : m);
  c.beginPath(); for (const [X, Y, sx, sy] of [[m, y0, 1, 1], [w - m, y0, -1, 1], [m, y1, 1, -1], [w - m, y1, -1, -1]]) { c.moveTo(X, Y + q * sy); c.lineTo(X, Y); c.lineTo(X + q * sx, Y); } c.stroke();
  if ((t * 1.6) % 1 < 0.62) { c.fillStyle = '#FF3B30'; c.fill(oval(m + 40 * k, y0 + 46 * k, 14 * k)); }
  c.font = `bold ${38 * k}px Menlo, monospace`; c.fillStyle = '#FFFFFF'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText('REC', m + 66 * k, y0 + 48 * k);
  c.textAlign = 'right'; c.fillText(clock.endsWith(':0') ? `${clock}${Math.floor(t)}` : clock, w - m - 26 * k, y0 + 48 * k);
  if (h < 1000) { c.textAlign = 'left'; c.fillText(cam, m + 24 * k, y1 - 34 * k); }
  c.restore();
}
/** Two lamps that turn, at the edges, behind him. */
export function sirens(c, t, p) {
  if (p <= 0) return;
  for (const [x, m] of [[92, 1], [988, -1]]) at(c, x, 250, { k: eb(p) }, () => {
    const a = t * 9 * m; c.save(); c.globalAlpha = 0.34; c.fillStyle = '#FF5A46';
    for (const o of [0, Math.PI]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a + o - 0.2) * 900, Math.sin(a + o - 0.2) * 900); c.lineTo(Math.cos(a + o + 0.2) * 900, Math.sin(a + o + 0.2) * 900); c.fill(); }
    c.restore();
    ink(c, 'M-54,40 V-4 C-54,-74 54,-74 54,-4 V40 Z', { fill: Math.sin(t * 17) > 0 ? '#FF5A46' : '#C5241F', line: 7, inside: () => paint(c, 'M-36,-6 C-34,-38 -18,-46 -6,-46 V40 H-36 Z', 'rgba(255, 255, 255, 0.45)') });
    ink(c, 'M-72,34 H72 V62 H-72 Z', { fill: '#565B66', line: 7 });
  });
}

const COLORS = [['#8CD867', '#5FA83E'], ['#C08BF0', '#9159C8'], ['#FF9F5A', '#D9742C'], ['#5FD6D0', '#33A5A0']];
/** One germ, its middle at (x, y), about 90 wide. mood: happy, wave, shock. */
export function germ(c, t, x, y, { k = 1, i = 0, mood = 'happy', rot = 0, look = [0, 0] } = {}) {
  const [a, b] = COLORS[i % 4], s = 1 + 0.05 * Math.sin(t * 9 + i * 2);
  at(c, x, y, { kx: k * s, ky: k * (2 - s), rot: rot + 0.08 * Math.sin(t * 6 + i) }, () => {
    for (let n = 0; n < 7; n++) { const q = (n / 7) * Math.PI * 2 + i, r = 52 + 5 * Math.sin(t * 12 + n); pen(c, new Path2D(`M${Math.cos(q) * 32},${Math.sin(q) * 30} L${Math.cos(q) * r},${Math.sin(q) * r * 0.94}`), 13); pen(c, new Path2D(`M${Math.cos(q) * 32},${Math.sin(q) * 30} L${Math.cos(q) * r},${Math.sin(q) * r * 0.94}`), 6, a); c.fillStyle = a; c.fill(oval(Math.cos(q) * r, Math.sin(q) * r * 0.94, 7)); }
    if (mood === 'wave') { const w = Math.sin(t * 16 + i) * 0.4; for (const [lw, col] of [[14, LINE], [6, a]]) pen(c, new Path2D(`M34,-14 Q58,-26 ${64 + 16 * w},${-62}`), lw, col); }
    ink(c, oval(0, 0, 41, 38), { fill: a, line: 6, inside: () => { c.fillStyle = b; c.fill(new Path2D('M12,-50 C36,-14 30,24 -10,46 H60 V-50 Z')); c.fillStyle = 'rgba(255, 255, 255, 0.5)'; c.fill(oval(-20, -20, 8, 5)); } });
    for (const m of [-1, 1]) { ink(c, oval(m * 14, -8, mood === 'shock' ? 13 : 11), { fill: '#FFFFFF', line: 4 }); c.fillStyle = LINE; c.fill(oval(m * 14 + look[0] * 4, -7 + look[1] * 4, mood === 'shock' ? 3.5 : 5)); }
    if (mood === 'shock') ink(c, oval(0, 18, 7, 9), { fill: '#3A1712', line: 3.5 }); else ink(c, 'M-14,11 C-6,16 6,16 14,11 C12,28 -12,28 -14,11 Z', { fill: '#3A1712', line: 3.5 });
  });
}
export { eo, letters, rnd };
