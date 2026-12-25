// The things of 061: the round window to something far away, the board he wears because something is lost, and the screen of the study.

import { clamp } from '/page/explain.js';
import { eb } from '/page/kit/base.js';
import { LINE, at, ink, letters, paint, pen, rnd } from '/page/cole/ink.js';

/** Evening behind him: violet to rose, with stars at the top. */
export function dusk(c, t) {
  const g = c.createLinearGradient(0, 0, 0, 1920);
  [[0, '#4B4FC4'], [0.4, '#8F78E6'], [0.75, '#F2A0B8'], [1, '#FFC9A0']].forEach(([a, col]) => g.addColorStop(a, col));
  c.fillStyle = g; c.fillRect(-100, -100, 1280, 2120);
  for (let i = 0; i < 26; i++) { const x = 1080 * rnd(i), y = 640 * rnd(i + 50), r = 3 + 4 * rnd(i + 90); c.fillStyle = `rgba(255, 255, 255, ${0.45 + 0.4 * Math.sin(t * 2 + i)})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
}
/** A round window to somewhere else, r wide, with a name plate under it. */
export function far(c, x, y, r, p, label, inside) {
  if (p <= 0) return;
  at(c, x, y, { k: eb(p) }, () => {
    const o = new Path2D(`M${-r},0 a${r},${r} 0 1 0 ${2 * r},0 a${r},${r} 0 1 0 ${-2 * r},0 Z`);
    pen(c, o, 34, LINE); pen(c, o, 20, '#FFFFFF');
    ink(c, o, { fill: '#FFE7A8', line: 6, inside: () => { paint(c, new Path2D(`M${-r},${r * 0.55} H${r} V${r} H${-r} Z`), '#C98B4A'); inside(c); } });
    ink(c, new Path2D(`M-138,${r - 14} H138 V${r + 46} H-138 Z`), { fill: '#24140D', line: 5 });
    letters(c, label, 0, r + 16, 42, '#FFFFFF', { maxW: 252 });
  });
}
/** LOST: the board he wears, 520 x 400, its top edge's middle at (0, 0); straps go up to his shoulders. ear(c): the thing that is lost. */
export function lostBoard(c, x, y, p, seen, ear) {
  if (p <= 0) return;
  at(c, x, y - 900 * (1 - eb(p)), { rot: 0.015 }, () => {
    for (const m of [-1, 1]) { pen(c, `M${m * 190},10 L${m * 206},-150`, 44); pen(c, `M${m * 190},10 L${m * 206},-150`, 30, '#A8693A'); }
    ink(c, 'M-262,0 H262 V396 H-262 Z', { fill: '#FFF6DE', line: 9, inside: () => { paint(c, 'M-270,-6 H270 V120 H-270 Z', '#E5322D'); paint(c, 'M210,120 H270 V400 H190 Z', 'rgba(150, 110, 50, 0.16)'); } });
    letters(c, 'LOST', 0, 58, 108, '#FFFFFF');
    at(c, -150, 252, {}, ear);
    letters(c, 'EAR MOVES', 84, 172, 58, LINE, { maxW: 330 }); letters(c, 'LAST SEEN:', 84, 238, 44, '#7A5A3A');
    if (seen > 0) at(c, 84, 300, { k: eb(seen) }, () => letters(c, '25,000,000 B.C.', 0, 0, 52, '#C3251F', { maxW: 320 }));
    letters(c, 'REWARD: 1 BANANA', 0, 364, 40, LINE);
    for (const m of [-1, 1]) { c.fillStyle = '#C9D4DD'; c.beginPath(); c.arc(m * 238, 20, 9, 0, 7); c.fill(); c.strokeStyle = LINE; c.lineWidth = 4; c.stroke(); }
  });
}
/** The study's screen, 860 x 250, its middle at (x, y): what the ear muscles do. on: the second they switch on. */
export function screen(c, t, x, y, p, from, on) {
  if (p <= 0) return;
  at(c, x, y, { k: eb(p) }, () => {
    ink(c, 'M-430,-112 Q-430,-132 -410,-132 H410 Q430,-132 430,-112 V112 Q430,132 410,132 H-410 Q-430,132 -430,112 Z', { fill: '#DDE5EC', line: 8, inside: () => paint(c, 'M-440,100 H440 V140 H-440 Z', '#A9B7C3') });
    ink(c, 'M-408,-108 H222 V100 H-408 Z', { fill: '#0F2A2E', line: 6, inside: () => {
      c.strokeStyle = 'rgba(80, 220, 200, 0.18)'; c.lineWidth = 3; c.beginPath(); for (let i = -400; i < 230; i += 52) { c.moveTo(i, -110); c.lineTo(i, 100); } for (let j = -82; j < 100; j += 44) { c.moveTo(-410, j); c.lineTo(230, j); } c.stroke();
      let d = '';
      for (let i = 0; i <= 150; i++) { const X = -408 + i * 4.2, q = t - (150 - i) * 0.0085, amp = q < from ? 0 : q < on ? 3 : 62 * Math.min(1, (q - on) * 9), n = Math.floor(q * 58); d += `${i ? 'L' : 'M'}${X.toFixed(0)},${(18 + amp * (rnd(n) * 2 - 1) * (0.5 + 0.5 * Math.abs(Math.sin(q * 9)))).toFixed(1)} `; }
      pen(c, new Path2D(d), 7, t >= on ? '#FFD233' : '#4BE3C0');
    } });
    letters(c, 'EAR MUSCLES', -262, -84, 38, '#BFF5EA', { maxW: 250 });
    const live = t >= on;
    at(c, 326, 0, { k: live ? 1 + 0.25 * Math.exp(-(t - on) / 0.09) : 1 }, () => { ink(c, 'M-84,-84 H84 V84 H-84 Z', { fill: live ? '#36C46F' : '#5B6670', line: 6.5, inside: () => paint(c, 'M-90,56 H90 V90 H-90 Z', live ? '#239A52' : '#454F58') }); letters(c, live ? 'ON' : 'OFF', 0, -4, 92, '#FFFFFF'); });
  });
}
/** The study's pads by one ear (picture px, through the scene's camera): back = the wires and the pad behind the ear, drawn before him; else the one above it. */
export function pads(c, m, back) {
  at(c, m > 0 ? 0 : 865, 0, { kx: m, ky: 1 }, () => {
    const pad = (x, y) => { ink(c, `M${x - 21},${y} a21,21 0 1 0 42,0 a21,21 0 1 0 -42,0 Z`, { fill: '#FFFFFF', line: 5 }); ink(c, `M${x - 9},${y} a9,9 0 1 0 18,0 a9,9 0 1 0 -18,0 Z`, { fill: '#C9D4DD', line: 3.5 }); };
    if (!back) { pad(684, 512); return; }
    for (const d of ['M684,512 C800,470 850,640 836,1240', 'M752,668 C812,720 850,860 862,1240']) { pen(c, d, 12); pen(c, d, 5.5, '#3ED8E4'); }
    pad(750, 666);
  });
}
export { clamp };
