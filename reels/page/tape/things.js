// The rest: what he says, the man of tape who sells it, a very small proof, a blocked nose, papers, a phone.

import { clamp } from '/page/explain.js';
import { eb, eo, mix } from '/page/kit/base.js';
import { LINE, SKIN, SKIN_SHADE, at, ink, letters, paint, path, pen } from '/page/cole/ink.js';

const dot = (c, x, y, r, color, line = 0) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); if (line) { c.strokeStyle = LINE; c.lineWidth = line; c.stroke(); } };
/** What he says, in one or more lines that type themselves (typed 0 to 1); its tail points at `to`. loud 0 to 1: it shakes and its edge gets spikes. */
export function talk(c, lines, x, y, p, { w = 700, h = 200, size = 84, to = [x, y - 200], typed = 1, loud = 0, t = 0, color = '#17110F' } = {}) {
  if (p <= 0) return;
  const jx = loud * 7 * Math.sin(t * 61), jy = loud * 6 * Math.sin(t * 47 + 1);
  at(c, to[0], to[1], { k: eb(p) }, () => {
    const X = x - to[0] + jx, Y = y - to[1] + jy, a = w / 2, b = h / 2, up = to[1] < y;
    const n = clamp(0, X - a + 90, X + a - 90), edge = up ? Y - b : Y + b, tail = new Path2D(`M${n - 40},${edge + (up ? 14 : -14)} L0,0 L${n + 40},${edge + (up ? 14 : -14)} Z`);
    let body;
    if (loud > 0.05) { // a shout: a star with many short points
      let d = '';
      for (let i = 0; i < 44; i++) { const q = (i / 44) * Math.PI * 2, r = i % 2 ? 1 : 1 + 0.085 * loud * (i % 4 ? 1.3 : 0.9), e = 0.42, cx = Math.sign(Math.cos(q)) * Math.abs(Math.cos(q)) ** e, sy = Math.sign(Math.sin(q)) * Math.abs(Math.sin(q)) ** e; d += `${i ? 'L' : 'M'}${(X + cx * (a * r)).toFixed(1)},${(Y + sy * (b * r + (r - 1) * 60)).toFixed(1)} `; }
      body = new Path2D(d + 'Z');
    } else { body = new Path2D(); body.roundRect(X - a, Y - b, w, h, 46); }
    ink(c, tail, { fill: '#FFFFFF', line: 8 });
    ink(c, body, { fill: '#FFFFFF', line: 8 });
    paint(c, new Path2D(`M${n - 30},${edge + (up ? 20 : -20)} L${n + 30},${edge + (up ? 20 : -20)} L${n + 26},${edge + (up ? -6 : 6)} L${n - 26},${edge + (up ? -6 : 6)} Z`), '#FFFFFF');
    let left = Math.ceil(lines.join('').length * clamp(typed));
    lines.forEach((s, i) => { const show = s.slice(0, Math.max(0, left)); left -= s.length; if (show) letters(c, show, X, Y + (i - (lines.length - 1) / 2) * size * 1.12, size, color, { maxW: w - 60 }); });
  });
}

/** The man of tape: a roll with sunglasses who sells it. Its middle at (x, y), 260 wide. mood: sell, gasp; arms [left, right] angles up from the side. */
export function roll(c, x, y, { k = 1, rot = 0, mood = 'sell', arms = [0.6, 0.6], t = 0 } = {}) {
  at(c, x, y, { k, rot }, () => {
    for (const m of [-1, 1]) {
      pen(c, `M${m * 44},112 V172`, 24); pen(c, `M${m * 44},112 V172`, 11, '#939EA9');
      at(c, m * 44, 178, { kx: m }, () => ink(c, 'M-20,10 C-22,-16 10,-20 34,-4 C44,2 42,12 38,14 H-16 Z', { fill: '#FFFFFF', line: 6 }));
      const q = arms[m < 0 ? 0 : 1], hx = m * (122 + 86 * Math.cos(q)), hy = 10 - 104 * Math.sin(q);
      const d = new Path2D(`M${m * 116},16 Q${m * 160},${40 - 30 * q} ${hx},${hy}`); pen(c, d, 26); pen(c, d, 12, '#939EA9');
      dot(c, hx, hy, 24, '#FFFFFF', 7);
    }
    ink(c, 'M60,-112 L176,-128 L170,-106 L182,-92 L172,-78 L96,-70 Z', { fill: '#C3CBD3', line: 7 }); // its loose end
    ink(c, 'M-128,0 a128,128 0 1,0 256,0 a128,128 0 1,0 -256,0 Z', { fill: '#C3CBD3', line: 9, inside: () => { paint(c, 'M30,-140 C96,-40 80,70 -20,140 H150 V-140 Z', '#939EA9'); pen(c, 'M-104,-30 C-92,-76 -60,-100 -24,-108', 9, '#E9EEF2'); } });
    ink(c, 'M-92,0 a92,92 0 1,0 184,0 a92,92 0 1,0 -184,0 Z', { fill: '#D9A566', line: 7, inside: () => paint(c, 'M20,-100 C66,-30 60,50 -10,100 H110 V-100 Z', '#BC8445') });
    if (mood === 'sell') {
      pen(c, 'M-78,-26 H78', 12, '#17120F');
      for (const m of [-1, 1]) ink(c, `M${m * 36 - 32},-28 H${m * 36 + 32} C${m * 36 + 32},8 ${m * 36 + 16},14 ${m * 36},14 C${m * 36 - 16},14 ${m * 36 - 32},8 ${m * 36 - 32},-28 Z`, { fill: '#1D2530', line: 5, inside: () => paint(c, `M${m * 36 - 20},-34 h15 l-18,50 h-15 Z`, '#5E7690') });
      ink(c, 'M-46,28 C-20,36 20,36 50,22 C46,66 -34,74 -46,28 Z', { fill: '#FFFFFF', line: 6, inside: () => pen(c, 'M-24,28 V64 M-2,30 V66 M20,28 V64', 4) });
      const s = 0.5 + 0.5 * Math.sin(t * 9); at(c, 34, 42, { k: 0.5 + 0.7 * s, rot: s }, () => paint(c, 'M0,-26 L6,-6 L26,0 L6,6 L0,26 L-6,6 L-26,0 L-6,-6 Z', '#FFD233'));
    } else {
      for (const m of [-1, 1]) { dot(c, m * 34, -18, 24, '#FFFFFF', 6); dot(c, m * 34, -16, 8, '#17120F'); }
      ink(c, 'M-18,40 a18,22 0 1,0 36,0 a18,22 0 1,0 -36,0 Z', { fill: '#5B2016', line: 6 });
    }
  });
}

/** One study, w wide: a paper lying on the pile, seen from the front edge. */
export const paper = (c, x, y, rot, i) => at(c, x, y, { rot }, () => { ink(c, 'M-150,-14 L-120,-30 H124 L150,-14 V8 H-150 Z', { fill: '#FFFDF6', line: 6, inside: () => { paint(c, 'M-160,-12 H160 V20 H-160 Z', i % 2 ? '#D7DCE3' : '#C9D0D9'); } }); });
/** One study on its way down, its face to us. */
export const study = (c, x, y, k, rot, n) => at(c, x, y, { k, rot }, () => {
  ink(c, 'M-92,-122 H58 L92,-88 V122 H-92 Z', { fill: '#FFFDF6', line: 8, inside: () => { paint(c, 'M40,-130 C70,-20 60,60 30,130 H110 V-130 Z', '#E3E6EA'); for (let i = 0; i < 4; i++) pen(c, `M-62,${26 + i * 24} H${i === 3 ? 10 : 62}`, 7, '#A9B2BC'); } });
  ink(c, 'M58,-122 V-88 H92 Z', { fill: '#D7DCE3', line: 6 });
  letters(c, String(n), -8, -48, 98, '#17A7B8');
});
/** The proof there is: a very small sheet with a face. */
export function proof(c, x, y, { k = 1, t = 0, wave = 0 } = {}) {
  at(c, x, y, { k, rot: 0.05 * Math.sin(t * 6) }, () => {
    for (const m of [-1, 1]) pen(c, `M${m * 18},56 V84 h${m * 12}`, 8);
    pen(c, 'M-46,10 Q-72,24 -78,40', 8);
    pen(c, new Path2D(`M46,8 Q74,0 ${80 + 10 * Math.sin(wave)},${-34}`), 8);
    dot(c, 80 + 10 * Math.sin(wave), -36, 9, '#FFFFFF', 5);
    ink(c, 'M-48,-60 H30 L48,-42 V58 H-48 Z', { fill: '#FFFDF6', line: 7, inside: () => paint(c, 'M20,-70 C36,0 30,30 14,70 H70 V-70 Z', '#DDE2E8') });
    letters(c, 'PROOF', -2, -36, 26, '#17A7B8');
    for (const m of [-1, 1]) { dot(c, m * 17 - 2, -6, 11, '#FFFFFF', 4); dot(c, m * 17 - 1, -5, 5, '#17120F'); }
    pen(c, 'M-15,20 C-7,32 5,32 13,20', 5);
    for (const m of [-1, 1]) { c.fillStyle = 'rgba(255, 120, 110, 0.55)'; c.beginPath(); c.ellipse(m * 30 - 2, 14, 8, 5, 0, 0, 7); c.fill(); }
  });
}

/** A stuffy nose, only a nose: a red tip, a scarf, and both doors shut (shut 0 to 1). About 520 tall. */
export function nose(c, x, y, { k = 1, rot = 0, shut = 1 } = {}) {
  at(c, x, y, { k, rot }, () => {
    ink(c, 'M-64,-250 C-60,-120 -92,-60 -150,10 C-214,60 -214,170 -130,184 C-90,192 -62,176 -46,164 C-20,186 20,186 46,164 C62,176 90,192 130,184 C214,170 214,60 150,10 C92,-60 60,-120 64,-250 C40,-276 -40,-276 -64,-250 Z', { fill: SKIN, line: 10, inside: () => {
      paint(c, 'M20,-290 C10,-120 70,-20 80,60 C90,120 60,170 40,200 H240 V-290 Z', SKIN_SHADE);
      c.fillStyle = 'rgba(240, 92, 78, 0.55)'; c.beginPath(); c.ellipse(0, 86, 104, 80, 0, 0, 7); c.fill();
      paint(c, 'M-60,20 C-46,0 -24,-6 -8,-2 C-22,12 -34,26 -40,48 C-54,46 -62,34 -60,20 Z', 'rgba(255, 255, 255, 0.75)');
    } });
    pen(c, 'M-128,34 C-158,60 -160,110 -134,130 M128,34 C158,60 160,110 134,130', 7);
    for (const m of [-1, 1]) {
      ink(c, `M${m * 84 - 40},162 C${m * 84 - 44},118 ${m * 84 + 44},118 ${m * 84 + 40},162 C${m * 84 + 20},176 ${m * 84 - 20},176 ${m * 84 - 40},162 Z`, { fill: '#6E2F22', line: 7 });
      if (shut > 0) for (const s of [-1, 1]) at(c, m * 84, 148 - 300 * (1 - eo(shut)), { rot: s * 0.42, k: 0.9 }, () => ink(c, 'M-66,-13 H66 V13 H-66 Z', { fill: '#C98B4E', line: 6, inside: () => { paint(c, 'M-70,2 H70 V16 H-70 Z', '#A56C35'); } }));
    }
    ink(c, 'M-104,-228 C-50,-196 50,-196 104,-228 C118,-200 116,-176 106,-160 C50,-128 -50,-128 -106,-160 C-116,-176 -118,-200 -104,-228 Z', { fill: '#3E8FD6', line: 8, inside: () => { paint(c, 'M30,-240 H140 V-120 H20 Z', '#2C6BA6'); for (const q of [-66, -22, 22, 66]) paint(c, `M${q - 8},-240 h16 v120 h-16 Z`, '#FFFFFF'); } });
    ink(c, 'M66,-166 L122,-152 L140,-34 L86,-26 Z', { fill: '#3E8FD6', line: 8, inside: () => paint(c, 'M60,-96 L150,-108 V-86 L62,-74 Z', '#FFFFFF') });
  });
}
/** A warning sign, r from its middle to its top. */
export function warning(c, x, y, p, r = 250) {
  if (p <= 0) return;
  at(c, x, y, { k: (r / 250) * mix(1.5, 1, eo(p)) }, () => {
    ink(c, 'M-28,-226 C-14,-252 14,-252 28,-226 L240,136 C254,162 240,186 212,186 H-212 C-240,186 -254,162 -240,136 Z', { fill: '#FFD233', line: 14 });
    pen(c, 'M0,-186 L196,150 H-196 Z', 12);
    paint(c, 'M-28,-108 C-28,-134 28,-134 28,-108 L16,38 C14,56 -14,56 -16,38 Z', '#17110F');
    dot(c, 0, 96, 27, '#17110F');
  });
}
/** A phone held up, its screen w x h at (x, y); inside(c) draws in it from its top left. */
export function phone(c, x, y, w, h, rot, inside) {
  at(c, x, y, { rot }, () => {
    const box = (m, r) => { const q = new Path2D(); q.roundRect(-w / 2 - m, -h / 2 - m, w + 2 * m, h + 2 * m, r); return q; };
    ink(c, box(24, 78), { fill: '#23262D', line: 9, inside: () => paint(c, `M${w / 2 + 6},${-h} H${w} V${h} H${w / 2 + 6} Z`, '#12141A') });
    ink(c, box(0, 56), { fill: '#FFF3D2', line: 6, inside: () => { c.translate(-w / 2, -h / 2); inside(); } });
    at(c, 0, -h / 2 + 30, {}, () => { const q = new Path2D(); q.roundRect(-62, -14, 124, 28, 14); paint(c, q, '#17191F'); });
  });
}
export const heart = (c, x, y, k, color = '#FF5A4F') => at(c, x, y, { k }, () => ink(c, 'M0,34 C-60,-6 -40,-44 -14,-38 C-4,-36 0,-26 0,-22 C0,-26 4,-36 14,-38 C40,-44 60,-6 0,34 Z', { fill: color, line: 6 }));
export { path };
