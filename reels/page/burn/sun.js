// The sun, who takes this personally, and the UV rays who work for it.
//   sun(c, x, y, r, { mood, look, t, arms, chain }) mood: smug | laugh | shock | mad | beg | pout
//   uv(c, x, y, k, { run, mood, rot, arms, look }) feet at (x, y), about 130 tall; mood: happy | sly | sad | shock

import { INK } from '/page/kit/base.js';
import { LINE, at, ink, letters, paint, pen } from '/page/cole/ink.js';

export function limb(c, pts, color, w = 18) {
  const p = new Path2D(); p.moveTo(...pts[0]); p.quadraticCurveTo(...pts[1], ...pts[2]);
  pen(c, p, w + 12); pen(c, p, w, color);
}
export const glove = (c, x, y, r = 24, color = '#FFFFFF') => ink(c, new Path2D(`M${x - r},${y} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 Z`), { fill: color, line: 7 });

/** Drawn at r = 100. arms: two [elbow, hand] pairs or null. */
export function sun(c, x, y, r, { mood = 'smug', look = [0, 0], t = 0, arms = null, chain = true, rot = 0, front = null } = {}) {
  at(c, x, y, { k: r / 100, rot }, () => {
    const spikes = (n, out, half, turn, color, line) => { for (let i = 0; i < n; i++) at(c, 0, 0, { rot: turn + (i / n) * 6.2832 }, () => ink(c, new Path2D(`M${-half},-92 L0,${-out - 7 * Math.sin(t * 9 + i * 2)} L${half},-92 Z`), { fill: color, line })); };
    spikes(12, 158, 24, t * 0.5, '#FF8A1F', 7);
    arms?.forEach(([e, h], i) => { limb(c, [[i ? 78 : -78, 34], e, h], '#FFB52B'); glove(c, h[0], h[1]); });
    ink(c, 'M-100,0 a100,100 0 1,0 200,0 a100,100 0 1,0 -200,0 Z', { fill: '#FFCE2E', line: 8, inside: () => { paint(c, 'M-110,-110 L-40,-110 C-92,-50 -76,60 20,110 L-110,110 Z', '#F7A51E'); paint(c, 'M52,-70 C72,-56 80,-34 80,-16 C66,-34 52,-48 38,-58 Z', '#FFF0B0'); } });
    const [lx, ly] = look, big = mood === 'shock' || mood === 'beg';
    for (const m of [-1, 1]) {
      const ex = m * 33, ey = -16;
      if (mood === 'laugh') pen(c, new Path2D(`M${ex - 17},${ey + 6} Q${ex},${ey - 20} ${ex + 17},${ey + 6}`), 9);
      else {
        ink(c, new Path2D(`M${ex - 21},${ey} a21,${big ? 26 : 21} 0 1,0 42,0 a21,${big ? 26 : 21} 0 1,0 -42,0 Z`), { fill: '#FFFFFF', line: 6, inside: () => {
          c.fillStyle = LINE; c.beginPath(); c.arc(ex + lx * 9, ey + 3 + ly * 9, big ? 9 : 10, 0, 7); c.fill();
          c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(ex + lx * 9 + 3, ey + ly * 9, 3.5, 0, 7); c.fill();
          if (!big) paint(c, mood === 'mad' ? `M${ex - 24},${ey - 26} h48 L${ex + 24},${ey - (m < 0 ? 2 : 14)} L${ex - 24},${ey - (m < 0 ? 14 : 2)} Z` : `M${ex - 24},${ey - 26} h48 v24 h-48 Z`, '#F7A51E');
        } });
        if (mood === 'smug') pen(c, new Path2D(`M${ex - 21},${ey - 2} h42`), 7);
      }
      const b = { smug: [m < 0 ? 0 : -16, 0], laugh: [-6, 0], shock: [-20, 0], mad: [4, 14 * m], beg: [-12, -13 * m], pout: [-8, 0] }[mood];
      pen(c, new Path2D(`M${ex - 21},${-50 + b[0] - b[1] * -0.5} L${ex + 21},${-50 + b[0] - b[1] * 0.5}`), 14);
    }
    if (mood === 'smug') { ink(c, 'M-26,40 C0,52 34,46 48,22 C46,58 6,72 -26,40 Z', { fill: '#FFFFFF', line: 6 }); paint(c, 'M20,44 L32,38 L33,50 L23,55 Z', '#F2A900'); pen(c, 'M-20,44 L-54,58', 7); pen(c, 'M-20,44 L-54,58', 3, '#E9C48E'); }
    else if (mood === 'laugh') ink(c, 'M-42,22 C-14,30 18,30 44,22 C44,78 -42,78 -42,22 Z', { fill: '#8E1F1A', line: 7, inside: () => { paint(c, 'M-50,14 H50 V36 H-50 Z', '#FFFFFF'); paint(c, 'M-20,64 C0,48 24,52 34,72 L-20,80 Z', '#FF6E6E'); paint(c, 'M14,20 h14 v18 h-14 Z', '#F2A900'); } });
    else if (mood === 'shock') ink(c, 'M-14,42 a16,20 0 1,0 32,0 a16,20 0 1,0 -32,0 Z', { fill: '#8E1F1A', line: 6 });
    else if (mood === 'mad') ink(c, 'M-34,54 C-20,28 22,28 38,54 C20,46 -18,46 -34,54 Z', { fill: '#FFFFFF', line: 6 });
    else if (mood === 'pout') { ink(c, 'M4,28 C-12,18 -22,32 -12,42 C-22,54 -10,66 4,56 C18,66 30,54 20,42 C30,32 20,18 4,28 Z', { fill: '#E5564B', line: 6 }); pen(c, 'M-6,42 h20', 5); }
    else pen(c, 'M-20,48 Q2,30 24,48', 8);
    front?.(c);
    if (chain) { pen(c, 'M-62,82 C-40,122 40,122 62,82', 17); pen(c, 'M-62,82 C-40,122 40,122 62,82', 8, '#FFE07A'); at(c, 0, 118, {}, () => { ink(c, 'M-30,-14 H30 V28 H-30 Z', { fill: '#FFE07A', line: 6 }); letters(c, 'UV', 0, 7, 34, INK); }); }
  });
}
export function uv(c, x, y, k, { run = null, mood = 'happy', rot = 0, arms = [0.5, 0.5], look = [0, 0], sq = 0 } = {}) {
  at(c, x, y, { kx: k * (1 + sq), ky: k * (1 - sq), rot }, () => {
    for (const m of [0, 1]) { const a = run === null ? 0 : Math.sin((run + m) * Math.PI) * 0.8, fx = (m ? 13 : -13) + Math.sin(a) * 26, fy = -5 - (run === null ? 0 : Math.max(0, Math.cos((run + m) * Math.PI)) * 14); const p = new Path2D(); p.moveTo(m ? 12 : -12, -34); p.lineTo(fx, fy); p.lineTo(fx + 13, fy); pen(c, p, 9); }
    arms.forEach((a, i) => { const m = i ? 1 : -1, p = new Path2D(); p.moveTo(m * 34, -62); p.lineTo(m * (36 + Math.sin(a) * 36), -62 + Math.cos(a) * 36); pen(c, p, 9); });
    ink(c, 'M4,-150 C12,-126 44,-112 44,-72 C44,-42 24,-26 0,-26 C-24,-26 -44,-42 -44,-72 C-44,-100 -18,-108 4,-150 Z', { fill: '#FFE23F', line: 7, inside: () => { paint(c, 'M4,-160 L-50,-120 L-60,-20 L0,-20 C-40,-50 -34,-100 4,-150 Z', '#FFA51F'); } });
    letters(c, 'UV', 0, -52, 32, INK);
    for (const m of [-1, 1]) {
      const ex = 2 + m * 14, ey = -87;
      ink(c, new Path2D(`M${ex - 12},${ey} a12,13 0 1,0 24,0 a12,13 0 1,0 -24,0 Z`), { fill: '#FFFFFF', line: 4.5 });
      c.fillStyle = LINE; c.beginPath(); c.arc(ex + look[0] * 5, ey + 1 + look[1] * 5, mood === 'shock' ? 4 : 5.5, 0, 7); c.fill();
      if (mood === 'sad') pen(c, new Path2D(`M${ex - m * 10},${ey - 20} L${ex + m * 9},${ey - 14}`), 5);
      if (mood === 'sly') pen(c, new Path2D(`M${ex + m * 11},${ey - 19} L${ex - m * 10},${ey - 12}`), 6);
    }
  });
}
