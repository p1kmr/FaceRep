// Everybody who yawns before Cole does: a dog, a statue, the moon, his phone. open 0 to 1: how far the yawn is.

import { clamp } from '/page/explain.js';
import { eb } from '/page/kit/base.js';
import { LINE, at, ink, letters, paint, pen, rnd } from '/page/cole/ink.js';

const oval = (x, y, rx, ry) => { const p = new Path2D(); p.ellipse(x, y, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2); return p; };
const box = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
const shut = (c, x, y, r, w = 7, color = LINE) => pen(c, `M${x - r},${y - r * 0.2} Q${x},${y + r * 0.8} ${x + r},${y - r * 0.2}`, w, color);
const hole = (c, x, y, rx, ry, { dark = '#5A1C1A', tongue = '#F07C7C', line = 6 } = {}) => ink(c, oval(x, y, rx, ry), { fill: dark, line, inside: () => { c.fillStyle = tongue; c.fill(oval(x, y + ry * 0.75, rx * 0.8, ry * 0.55)); } });
/** 0 to 1 and back: one yawn that starts at `from` and takes `len` seconds. */
export const yawnAt = (t, from, len = 0.8) => { const p = (t - from) / len; return p <= 0 || p >= 1 ? 0 : Math.min(1, Math.sin(Math.PI * p) * 1.35); };
/** The widest of several yawns. */
export const yawns = (t, list, len) => Math.max(0, ...list.map((x) => yawnAt(t, x, len)));

export function dog(c, t, x, y, { k = 1, rot = 0, open = 0, specs = false, look = [0, 0], tongue = true } = {}) {
  const o = clamp(open), blink = o < 0.2 && (t * 0.7 + 0.35) % 1 < 0.045;
  at(c, x, y, { k, rot }, () => {
    ink(c, 'M-150,900 C-146,460 -128,30 0,24 C128,30 146,460 150,900 Z', { fill: '#D98E3F', inside: () => { paint(c, 'M34,20 H190 V920 H84 C100,420 76,200 34,20 Z', '#B9702A'); paint(c, 'M-60,60 C-76,220 -54,370 0,470 C54,370 76,220 60,60 Z', '#FFF6E6'); } });
    ink(c, 'M-74,104 C-30,128 30,128 74,104 L80,130 C30,156 -30,156 -80,130 Z', { fill: '#E5322D', line: 6 });
    ink(c, oval(0, 160, 19, 19), { fill: '#FFD233', line: 6 });
    at(c, 0, 70, { rot: 0 }, () => { c.translate(0, -70 - 12 * o); c.scale(1, 1 + 0.03 * o);
      for (const m of [-1, 1]) at(c, m * 96, -92, { kx: m, ky: 1, rot: m * -0.34 * o }, () => ink(c, 'M-26,-16 C26,-46 74,-6 70,62 C68,116 30,134 8,112 C-10,92 -14,40 -26,-16 Z', { fill: '#8A5227', inside: () => paint(c, 'M30,-40 H90 V140 H20 C46,90 46,20 30,-40 Z', '#6B3D1B') }));
      ink(c, 'M0,-152 C72,-152 114,-112 114,-48 C114,18 84,66 0,70 C-84,66 -114,18 -114,-48 C-114,-112 -72,-152 0,-152 Z', { fill: '#E9A450', inside: () => { paint(c, 'M40,-170 C74,-90 74,10 26,80 H140 V-170 Z', '#D08A38'); paint(c, 'M-20,-170 C-28,-90 -52,-40 -70,14 C-62,84 62,84 70,14 C52,-40 28,-90 20,-170 Z', '#FFF6E6'); } });
      if (o > 0.03) { ink(c, oval(0, 42 + 36 * o, 34 + 30 * o, 14 + 58 * o), { fill: '#FFF6E6' }); hole(c, 0, 42 + 36 * o, 24 + 24 * o, 6 + 50 * o); }
      ink(c, `M0,${-22 - 26 * o} C44,${-30 - 26 * o} 76,${-8 - 16 * o} 72,${26 - 14 * o} C68,${56 - 16 * o} 26,${58 - 22 * o} 0,${40 - 22 * o} C-26,${58 - 22 * o} -68,${56 - 16 * o} -72,${26 - 14 * o} C-76,${-8 - 16 * o} -44,${-30 - 26 * o} 0,${-22 - 26 * o} Z`, { fill: '#FFF6E6' });
      ink(c, `M-26,${-20 - 28 * o} C-20,${-36 - 28 * o} 20,${-36 - 28 * o} 26,${-20 - 28 * o} C22,${0 - 28 * o} 8,${6 - 28 * o} 0,${8 - 28 * o} C-8,${6 - 28 * o} -22,${0 - 28 * o} -26,${-20 - 28 * o} Z`, { fill: '#2A1A14', line: 5, inside: () => paint(c, `M-16,${-26 - 28 * o} h14 v6 h-14 Z`, 'rgba(255, 255, 255, 0.55)') });
      if (o <= 0.03 && tongue) ink(c, 'M-15,48 C-18,86 18,86 15,48 C6,52 -6,52 -15,48 Z', { fill: '#F07C7C', line: 5 });
      for (const m of [-1, 1]) {
        if (o > 0.2 || blink) shut(c, m * 50, -66, 17, 8);
        else { c.fillStyle = '#2A1A14'; c.fill(oval(m * 50 + look[0] * 4, -66 + look[1] * 4, 14, 18)); c.fillStyle = '#FFFFFF'; c.fill(oval(m * 50 + 4 + look[0] * 4, -73 + look[1] * 4, 5, 6)); }
      }
      if (specs) { for (const m of [-1, 1]) { c.strokeStyle = LINE; c.lineWidth = 8; c.stroke(oval(m * 50, -64, 34, 34)); c.fillStyle = 'rgba(190, 230, 255, 0.35)'; c.fill(oval(m * 50, -64, 30, 30)); } pen(c, 'M-17,-66 Q0,-76 17,-66', 8); }
    });
  });
}

const M = '#EDEBE6', MS = '#C9C6C0', MD = '#A7A39C';
export function statue(c, t, x, y, { k = 1, rot = 0, open = 0, base = 1000 } = {}) {
  const o = clamp(open), j = 46 * o;
  at(c, x, y, { k, rot }, () => {
    ink(c, `M-104,268 H104 V${base} H-104 Z`, { fill: '#B9B4AA', inside: () => paint(c, `M40,268 H120 V${base} H40 Z`, '#98938A') });
    ink(c, 'M-128,232 H128 V272 H-128 Z', { fill: '#D3CEC4', inside: () => paint(c, 'M-140,256 H140 V280 H-140 Z', '#98938A') });
    letters(c, 'AWAKE SINCE', 0, 310, 40, '#5B564E', { maxW: 186 }); letters(c, '200 BC', 0, 360, 46, '#5B564E');
    ink(c, 'M-44,60 V150 C-90,160 -124,180 -128,236 H128 C124,180 90,160 44,150 V60 Z', { fill: M, inside: () => { paint(c, 'M10,50 H60 V150 C100,160 130,180 140,240 H50 C60,190 30,150 10,120 Z', MS); pen(c, 'M-118,214 C-60,176 20,190 60,236 M-96,190 C-40,160 40,170 96,236', 6, MD); } });
    ink(c, new Path2D(`M0,-118 C62,-118 88,-78 86,-20 C84,${36 + j * 0.6} 50,${112 + j} 0,${118 + j} C-50,${112 + j} -84,${36 + j * 0.6} -86,-20 C-88,-78 -62,-118 0,-118 Z`), { fill: M, inside: () => paint(c, `M26,-130 C62,-40 60,60 10,${130 + j} H110 V-130 Z`, MS) });
    for (const m of [-1, 1]) {
      pen(c, `M${m * 58},-46 Q${m * 38},-58 ${m * 16},-44`, 7);
      if (o > 0.2) shut(c, m * 38, -18, 17, 7); else ink(c, `M${m * 18},-18 Q${m * 38},-34 ${m * 58},-18 Q${m * 38},-6 ${m * 18},-18 Z`, { fill: '#FAF9F6', line: 5 });
    }
    pen(c, 'M4,-30 L-13,30 L9,34', 6);
    if (o > 0.03) hole(c, 0, 72 + 20 * o, 14 + 14 * o, 4 + 38 * o, { dark: '#77736C', tongue: '#A7A39C' }); else pen(c, 'M-22,68 Q0,62 22,68', 7);
    [[-84, -40], [-88, -78], [-66, -112], [-32, -132], [4, -138], [40, -130], [70, -108], [88, -74], [84, -38]].forEach(([a, b], i) => ink(c, oval(a, b, 25, 23), { fill: i > 4 ? MS : M, line: 6, inside: () => pen(c, `M${a - 9},${b + 3} a10,9 0 1,1 12,7`, 4, MD) }));
    for (let i = 0; i < 6; i++) for (const m of [-1, 1]) at(c, m * (18 + i * 15), -118 + i * i * 2.1, { kx: m, ky: 1, rot: m * (0.4 + i * 0.16) }, () => ink(c, 'M0,0 C6,-16 22,-20 32,-14 C28,0 12,8 0,0 Z', { fill: '#7FB069', line: 4 }));
  });
}

export function moon(c, t, x, y, { k = 1, rot = 0, open = 0 } = {}) {
  const o = clamp(open);
  at(c, x, y, { k, rot: rot + 0.03 * Math.sin(t * 1.4) }, () => {
    const g = c.createRadialGradient(0, 0, 90, 0, 0, 210); g.addColorStop(0, 'rgba(255, 240, 176, 0.45)'); g.addColorStop(1, 'rgba(255, 240, 176, 0)'); c.fillStyle = g; c.fillRect(-220, -220, 440, 440);
    ink(c, oval(0, 0, 110, 110 + 9 * o), { fill: '#FFF0B0', inside: () => { c.fillStyle = '#E9CF7C'; c.fill(new Path2D('M40,-130 C96,-50 92,60 20,130 H130 V-130 Z')); for (const [a, b, r] of [[-70, 44, 15], [-52, -70, 11], [74, 40, 17], [60, -52, 10]]) { c.fillStyle = '#DDBF66'; c.fill(oval(a, b, r, r * 0.8)); } } });
    for (const m of [-1, 1]) {
      if (o > 0.2) shut(c, m * 36, -14, 17, 8); else { c.fillStyle = LINE; c.fill(oval(m * 36, -14, 9, 12)); pen(c, `M${m * 36 - 16},-26 H${m * 36 + 16}`, 7); }
      c.fillStyle = 'rgba(255, 140, 110, 0.5)'; c.fill(oval(m * 62, 18, 14, 9));
    }
    if (o > 0.03) hole(c, 0, 34 + 14 * o, 12 + 20 * o, 5 + 38 * o); else pen(c, 'M-15,30 Q0,40 15,30', 7);
    ink(c, 'M-86,-66 C-70,-150 10,-176 96,-150 C124,-140 140,-116 146,-84 C120,-104 104,-104 92,-92 C70,-116 -20,-112 -86,-66 Z', { fill: '#3E8FD6', inside: () => { paint(c, 'M-20,-180 L10,-90 L40,-90 L16,-180 Z M56,-180 L84,-70 L112,-70 L88,-180 Z', '#FFFFFF'); } });
    ink(c, oval(148, -72, 19, 19), { fill: '#FFFFFF', line: 6 });
  });
}

/** His phone, on two feet. say: lines on its screen in place of a face. */
export function phone(c, t, x, y, { k = 1, rot = 0, open = 0, say = null, typed = 1 } = {}) {
  const o = clamp(open);
  at(c, x, y, { k, rot }, () => {
    for (const m of [-1, 1]) { pen(c, `M${m * 34},120 V168`, 16); ink(c, `M${m * 34 - 14},176 C${m * 34 - 16},156 ${m * 34 + 22},154 ${m * 34 + 28},176 Z`, { fill: '#FFFFFF', line: 5 }); }
    ink(c, box(-86, -140, 172, 270 + 12 * o, 30), { fill: '#23262D', line: 8 });
    ink(c, box(-72, -124, 144, 238 + 12 * o, 18), { fill: say ? '#FFFFFF' : '#54D3E0', line: 5, inside: () => !say && paint(c, 'M30,-130 C70,-40 60,60 10,140 H90 V-130 Z', '#33B4C6') });
    ink(c, box(28, -112, 34, 17, 4), { fill: '#FFFFFF', line: 4 }); c.fillStyle = '#E5322D'; c.fillRect(31, -109, 6, 11);
    if (say) { let left = Math.ceil(say.join('').length * clamp(typed)); say.forEach((s, i) => { const show = s.slice(0, Math.max(0, left)); left -= s.length; if (show) letters(c, show, 0, -58 + i * 48, i > 1 ? 46 : 38, i > 1 ? '#E5322D' : '#17110F', { maxW: 128 }); }); return; }
    for (const m of [-1, 1]) { if (o > 0.2) shut(c, m * 32, -36, 15, 7); else { c.fillStyle = LINE; c.fill(oval(m * 32, -38, 9, 13)); } }
    if (o > 0.03) hole(c, 0, 24 + 14 * o, 12 + 20 * o, 5 + 40 * o); else pen(c, 'M-16,18 H16', 7);
  });
}
/** The yawn itself on its way to the next one: a little cloud with its mouth open. */
export function puff(c, t, x, y, p, { k = 1 } = {}) {
  if (p <= 0) return;
  at(c, x, y, { k: k * eb(p), rot: 0.14 * Math.sin(t * 22) }, () => {
    ink(c, 'M-44,24 C-74,20 -72,-20 -44,-22 C-40,-54 6,-60 18,-36 C44,-50 74,-22 58,2 C70,26 40,40 22,30 C8,44 -28,44 -44,24 Z', { fill: '#FFFFFF', line: 7, inside: () => paint(c, 'M-80,14 C-20,34 40,24 80,-6 V60 H-80 Z', '#CFE3F2') });
    for (const m of [-1, 1]) shut(c, m * 17 - 2, -12, 8, 5);
    hole(c, -2, 10, 9, 12, { line: 5 });
  });
}
/** Lines that go out from an open mouth. */
export function breath(c, x, y, r, o) {
  if (o < 0.3) return;
  let d = '';
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.5, q = r * (0.9 + 0.35 * o + 0.1 * rnd(i)); d += `M${(x + Math.cos(a) * r * 0.86).toFixed(1)},${(y + Math.sin(a) * r * 0.86).toFixed(1)} L${(x + Math.cos(a) * q).toFixed(1)},${(y + Math.sin(a) * q).toFixed(1)} `; }
  pen(c, new Path2D(d), 13); pen(c, new Path2D(d), 6, '#FFFFFF');
}
