// The big plan and the tiny one, drawn in code: a barbell that is far too heavy, the same thing shrunk to the size of a snack, seven
// alarm clocks that all say seven, and the streak's flame.

import { clamp } from '/page/explain.js';
import { eb } from '/page/kit/base.js';
import { LINE, at, ink, letters, paint, pen } from '/page/cole/ink.js';

/** A barbell, its middle at (x, y), 940 wide at k 1. bend: how far the bar sags. */
export function barbell(c, x, y, { k = 1, rot = 0, bend = 0 } = {}) {
  at(c, x, y, { k, rot }, () => {
    pen(c, `M-460,${bend * 0.6} Q0,${-bend} 460,${bend * 0.6}`, 38);
    pen(c, `M-460,${bend * 0.6} Q0,${-bend} 460,${bend * 0.6}`, 24, '#B9C4CE');
    pen(c, `M-460,${bend * 0.6 - 5} Q0,${-bend - 5} 460,${bend * 0.6 - 5}`, 7, '#EDF2F6');
    for (const m of [-1, 1]) at(c, 0, bend * 0.42, { kx: m, ky: 1 }, () => {
      const plate = (px, w, h, fill, dark) => ink(c, `M${px},${-h + 16} Q${px},${-h} ${px + 16},${-h} L${px + w - 16},${-h} Q${px + w},${-h} ${px + w},${-h + 16} L${px + w},${h - 16} Q${px + w},${h} ${px + w - 16},${h} L${px + 16},${h} Q${px},${h} ${px},${h - 16} Z`, { fill, inside: () => {
        paint(c, `M${px},${h * 0.35} L${px + w},${h * 0.35} L${px + w},${h} L${px},${h} Z`, dark);
        paint(c, `M${px + 10},${-h} h12 v${h * 2} h-12 Z`, 'rgba(255, 255, 255, 0.3)');
      } });
      plate(262, 62, 176, '#E5322D', '#A81F1C');
      plate(330, 54, 150, '#2F353D', '#171B20');
      plate(390, 40, 108, '#F2B632', '#BF8518');
    });
  });
}

/** One alarm clock at seven, 120 wide with its bells. ring 0 to 1: how much it shakes; on: its light is lit. */
export function clock(c, x, y, { k = 1, ring = 0, t = 0, on = false } = {}) {
  at(c, x + Math.sin(t * 95) * 6 * ring, y, { k, rot: Math.sin(t * 80) * 0.16 * ring }, () => {
    pen(c, 'M-34,44 L-46,62 M34,44 L46,62', 13);
    for (const m of [-1, 1]) at(c, m * 32, -46, { rot: m * 0.6 }, () => ink(c, 'M-24,6 C-24,-24 24,-24 24,6 Z', { fill: on ? '#FFD233' : '#C7CED6', line: 6 }));
    pen(c, 'M0,-52 L0,-66', 9);
    ink(c, 'M-54,0 a54,54 0 1,0 108,0 a54,54 0 1,0 -108,0 Z', { fill: on ? '#18B6C6' : '#8C98A5', line: 7 });
    ink(c, 'M-39,0 a39,39 0 1,0 78,0 a39,39 0 1,0 -78,0 Z', { fill: '#FFFDF6', line: 5 });
    pen(c, 'M0,0 L0,-28', 7);
    pen(c, 'M0,0 L-10,18', 8, '#E5322D');
    c.fillStyle = LINE;
    c.beginPath();
    c.arc(0, 0, 5, 0, 7);
    c.fill();
  });
}
/** Seven clocks in a row on a dark panel, one a day; clock i rings at times[i] and gets its tick. */
export function week(c, t, x, y, times) {
  const step = 124, x0 = x - 3 * step;
  c.save();
  c.fillStyle = 'rgba(6, 16, 28, 0.88)';
  c.strokeStyle = LINE;
  c.lineWidth = 6;
  c.beginPath();
  c.roundRect(x0 - 76, y - 98, 6 * step + 152, 232, 32);
  c.fill();
  c.stroke();
  c.restore();
  times.forEach((t0, i) => {
    const s = t - t0, on = s >= 0;
    clock(c, x0 + i * step, y - 8, { k: 0.86 + (on ? 0.16 * (1 - clamp(s / 0.25)) : 0), ring: on ? 1 - clamp(s / 0.5) : 0, t, on });
    letters(c, 'MTWTFSS'[i], x0 + i * step, y + 88, 46, on ? '#3ED8E4' : 'rgba(255, 255, 255, 0.55)');
  });
}

/** The streak, as in the app: a flame and a number on the app's red. pop 0 to 1. */
export function streak(c, t, x, y, n, { k = 1, rot = 0.08, pop = 1, beat = 0 } = {}) {
  if (pop <= 0) return;
  at(c, x, y, { k: k * eb(pop) * (1 + 0.05 * beat), rot }, () => {
    c.save();
    c.shadowColor = 'rgba(120, 20, 10, 0.4)';
    c.shadowBlur = 30;
    c.shadowOffsetY = 10;
    const g = c.createLinearGradient(-130, -130, 130, 130);
    g.addColorStop(0, '#FF6B2C');
    g.addColorStop(1, '#E5322D');
    ink(c, 'M-130,-86 Q-130,-130 -86,-130 L86,-130 Q130,-130 130,-86 L130,86 Q130,130 86,130 L-86,130 Q-130,130 -130,86 Z', { fill: g });
    c.restore();
    const f = 1 + 0.07 * Math.sin(t * 17) + 0.1 * beat;
    at(c, 0, -50, { kx: 0.92 - (f - 1) * 0.6, ky: 0.92 * f }, () => {
      ink(c, 'M4,-92 C10,-58 52,-44 50,0 C48,34 22,46 0,46 C-26,46 -50,30 -50,-2 C-50,-24 -34,-36 -30,-54 C-20,-48 -14,-40 -12,-30 C2,-44 8,-66 4,-92 Z', { fill: '#FFC83A', line: 7 });
      paint(c, 'M2,-30 C8,-12 28,-6 26,16 C24,34 12,40 0,40 C-14,40 -28,32 -26,14 C-24,2 -14,0 -12,-10 C-4,-6 2,-16 2,-30 Z', '#FFF3B8');
    });
    letters(c, String(n), 0, 40, 82, '#FFFFFF');
    letters(c, 'DAY STREAK', 0, 101, 31, '#FFE3D6');
  });
}

/** Little sparks round a thing that has just changed. */
export function sparks(c, t, at0, x, y, { r = 150, n = 10, color = '#FFD233', dur = 0.45 } = {}) {
  const s = (t - at0) / dur;
  if (s <= 0 || s >= 1) return;
  let d = '';
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.2, from = r * (0.55 + 0.45 * s), to = r * (0.7 + 0.75 * s); d += `M${x + Math.cos(a) * from},${y + Math.sin(a) * from} L${x + Math.cos(a) * to},${y + Math.sin(a) * to} `; }
  c.save();
  c.globalAlpha = 1 - s * s;
  pen(c, d, 18);
  pen(c, d, 9, color);
  c.restore();
}

/** Asleep: a bubble at his nose that breathes, and the Zs. (x, y) is his nose, r the bubble now. */
export function snooze(c, t, x, y, r, z) {
  if (r > 0) {
    c.save();
    c.fillStyle = 'rgba(170, 222, 250, 0.72)';
    c.strokeStyle = LINE;
    c.lineWidth = 6;
    c.beginPath();
    c.ellipse(x + r * 0.78, y + r * 0.62, r, r * 1.05, 0.6, 0, 7);
    c.fill();
    c.stroke();
    c.restore();
    pen(c, `M${x + r * 0.3},${y + r * 0.25} C${x + r * 0.42},${y + r * 0.02} ${x + r * 0.6},${y - r * 0.08} ${x + r * 0.8},${y - r * 0.08}`, r * 0.13, '#FFFFFF');
  }
  z.forEach(([zx, zy, size], i) => {
    const s = ((t * 0.55 + i * 0.33) % 1 + 1) % 1;
    c.save();
    c.globalAlpha = Math.sin(Math.PI * s);
    at(c, zx + 26 * Math.sin(s * 6 + i), zy - 120 * s, { rot: 0.18 * Math.sin(s * 5) }, () => {
      c.font = `${size}px Anton`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineJoin = 'round';
      c.lineWidth = 16;
      c.strokeStyle = LINE;
      c.strokeText('Z', 0, 0);
      c.fillStyle = '#FFFFFF';
      c.fillText('Z', 0, 0);
    });
    c.restore();
  });
}
