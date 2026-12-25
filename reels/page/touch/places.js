// The rest of 059: a wall of screens, a student's white coat, the burglar's plan, a cell for his hands, a stopwatch.

import { clamp } from '/page/explain.js';
import { WHITE, eb, eo, mix } from '/page/kit/base.js';
import { camera } from '/page/cole/cut.js';
import { LINE, SKIN, SKIN_SHADE, at, ink, letters, paint, pen } from '/page/cole/ink.js';

const box = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
const oval = (x, y, rx, ry = rx) => { const p = new Path2D(); p.ellipse(x, y, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2); return p; };
/** One screen of the wall, w x h with its middle at (x, y); inside(c) draws in it from its top left. p: it switches on. */
export function monitor(c, x, y, w, h, p, inside) {
  if (p <= 0) return;
  at(c, x, y, { kx: 1, ky: eb(p) }, () => {
    ink(c, box(-w / 2 - 16, -h / 2 - 16, w + 32, h + 32, 26), { fill: '#23262D', line: 8 });
    ink(c, box(-w / 2, -h / 2, w, h, 12), { fill: '#A8D7FC', line: 5, inside: () => { c.translate(-w / 2, -h / 2); inside(); if (p < 1.4) { c.fillStyle = `rgba(255, 255, 255, ${clamp(1.4 - p) * 1.6})`; c.fillRect(0, 0, w, h); } } });
  });
}
/** A white coat over his T-shirt and a stethoscope round his neck, in his picture's pixels (the fronts, with cole()). */
export function coat(c, cam) {
  camera(c, cam, () => {
    for (const m of [-1, 1]) at(c, 433, 0, { kx: m, ky: 1 }, () => {
      ink(c, 'M206,1072 C290,1088 392,1092 436,1102 C520,1130 594,1164 624,1228 C662,1290 668,1500 674,3200 H96 L112,1860 L150,1470 Z', { fill: '#FFFFFF', line: 7, inside: () => { paint(c, 'M470,1220 C540,1400 560,1700 560,3200 H720 V1180 Z', '#D5DDE8'); pen(c, 'M300,1560 H470 V1720 H300 Z', 6, '#AEBACB'); } });
      ink(c, 'M208,1074 L306,1100 L352,1262 L270,1318 L300,1378 L112,1800 L160,1420 Z', { fill: '#F1F5FA', line: 7 });
    });
    for (const [w, col] of [[30, LINE], [17, '#3C4658']]) { pen(c, 'M214,1090 C236,1190 330,1240 433,1244 C536,1240 630,1190 652,1090 M433,1244 V1290', w, col); }
    ink(c, oval(433, 1310, 38), { fill: '#C9D4DD', line: 7, inside: () => { c.fillStyle = '#93A3B1'; c.fill(oval(441, 1318, 24)); } });
  });
}
/** A round clock with one hand that runs; done 0 to 1 is the hour. */
export function hour(c, x, y, done, { k = 1 } = {}) {
  at(c, x, y, { k }, () => {
    ink(c, oval(0, 0, 122), { fill: '#FFFFFF', line: 14 });
    if (done > 0) { c.fillStyle = '#FFD233'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 104, -Math.PI / 2, -Math.PI / 2 + Math.min(1, done) * Math.PI * 2); c.closePath(); c.fill(); }
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; pen(c, new Path2D(`M${Math.sin(a) * 92},${-Math.cos(a) * 92} L${Math.sin(a) * 106},${-Math.cos(a) * 106}`), 7); }
    at(c, 0, 0, { rot: done * Math.PI * 2 }, () => pen(c, 'M0,12 V-82', 12));
    c.fillStyle = '#E5322D'; c.fill(oval(0, 0, 13));
  });
}
/** The board that counts. */
export function tally(c, t, x, y, n, at0, { k = 1, p = 1, word = 'TOUCHES' } = {}) {
  if (p <= 0) return;
  const pop = 1 + 0.3 * Math.exp(-Math.max(0, t - at0) / 0.07);
  at(c, x, y, { k: k * eb(p), rot: 0.02 }, () => {
    ink(c, box(-168, -136, 336, 272, 26), { fill: '#1B2230', line: 8, inside: () => { paint(c, 'M-180,-150 H180 V-60 H-180 Z', '#E5322D'); paint(c, 'M90,-60 H180 V150 H100 Z', 'rgba(0, 0, 0, 0.22)'); } });
    letters(c, word, 0, -97, 64, '#FFFFFF', { maxW: 300 });
    at(c, 0, 40, { k: pop }, () => letters(c, String(n), 0, 0, 178, '#FFD233'));
  });
}
/** The burglar's plan: blue paper with the three things it wants. on: how far each is circled (0 to 1): mouth, nose, eyes. */
export function plan(c, t, x, y, p, on) {
  if (p <= 0) return;
  at(c, x, y, { k: 1, rot: -0.015 + 0.2 * (1 - eo(p)) }, () => {
    c.translate(0, 520 * (1 - eb(p)));
    ink(c, 'M-440,-176 L436,-184 L442,176 L-436,182 Z', { fill: '#2459B8', line: 8, inside: () => { c.strokeStyle = 'rgba(255, 255, 255, 0.16)'; c.lineWidth = 3; c.beginPath(); for (let i = -10; i <= 10; i++) { c.moveTo(i * 44, -200); c.lineTo(i * 44, 200); if (Math.abs(i) < 5) { c.moveTo(-460, i * 44); c.lineTo(460, i * 44); } } c.stroke(); } });
    ink(c, box(-140, -216, 280, 74, 12), { fill: '#FFD233', line: 7 }); letters(c, 'THE PLAN', 0, -179, 56, '#17110F');
    const w = (d, q = 8) => pen(c, d, q, WHITE);
    at(c, -290, 24, { k: 1.05 }, () => { w('M-76,0 C-40,-34 -16,-28 0,-16 C16,-28 40,-34 76,0 C44,38 -44,38 -76,0 Z'); w('M-76,0 C-34,8 34,8 76,0'); });
    at(c, 0, 20, { k: 1.05 }, () => { w('M-14,-78 C-10,-20 -28,10 -44,28 C-58,48 -36,64 -20,54 C-10,66 10,66 20,54 C36,64 58,48 44,28 C36,16 26,0 22,-16'); });
    at(c, 290, 24, { k: 1.05 }, () => { w('M-76,0 C-40,-44 40,-44 76,0 C40,40 -40,40 -76,0 Z'); c.strokeStyle = WHITE; c.lineWidth = 8; c.stroke(oval(0, -2, 25)); c.fillStyle = WHITE; c.fill(oval(0, -2, 10)); });
    on.forEach((q, i) => { if (q <= 0) return; const X = [-290, 0, 290][i]; c.strokeStyle = '#FF5A4F'; c.lineWidth = 15; c.lineCap = 'round'; c.beginPath(); c.ellipse(X, 18, 126, 112, -0.12, -2, -2 + Math.PI * 2.12 * eo(q)); c.stroke(); });
  });
}
/** A cell round his crossed arms: bars from y0 to y1, a plate on top. p: it drops. */
export function cell(c, x0, x1, y0, y1, p, sign) {
  if (p <= 0) return;
  c.save(); c.translate(0, -900 * (1 - eo(p)) + (p < 1 ? 0 : 0));
  for (let x = x0 + 40; x < x1; x += 118) { pen(c, `M${x},${y0} V${y1}`, 36); pen(c, `M${x},${y0} V${y1}`, 21, '#93A3B1'); pen(c, `M${x - 5},${y0} V${y1}`, 5, '#E9EEF2'); }
  for (const y of [y0, y1]) ink(c, box(x0, y - 24, x1 - x0, 48, 12), { fill: '#6E7F8D', line: 8, inside: () => { c.fillStyle = '#55636F'; c.fillRect(x0, y + 6, x1 - x0, 20); } });
  const cx = (x0 + x1) / 2; ink(c, box(cx - 210, y0 - 50, 420, 100, 16), { fill: '#FFD233', line: 8 }); letters(c, sign, cx, y0, 74, '#17110F', { maxW: 390 });
  c.restore();
}
/** A stopwatch, left (s) on it. */
export function stopwatch(c, t, x, y, left, { k = 1 } = {}) {
  at(c, x, y, { k, rot: 0.05 * Math.sin(t * 12) }, () => {
    ink(c, box(-20, -142, 40, 40, 8), { fill: '#C9D4DD', line: 7 });
    ink(c, oval(0, 0, 112), { fill: '#E5322D', line: 9 }); ink(c, oval(0, 0, 88), { fill: '#FFFFFF', line: 6 });
    letters(c, left >= 60 ? '1:00' : `0:${String(Math.max(0, Math.floor(left))).padStart(2, '0')}`, 0, 2, 74, '#17110F', { maxW: 156 });
  });
}
export { SKIN, SKIN_SHADE, clamp, mix };
