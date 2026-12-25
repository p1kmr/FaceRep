// His breath: a green cloud with a personality. He thinks he is charming. Drawn in code in Cole's line: flat green, one hard shadow.
//   stink(c, t, x, y, { k, mood, look, arms, tail, fumes, dress, sx, sy, rot })
// mood: smug | charm (dressed up) | shock | sorry (caught, sweating) | out. dress 0 to 1: hat, monocle and bow tie are on; off: seconds since
// they flew off. arms: [[x, y] left hand, [x, y] right hand], in his own px (his body is about 300 wide at k 1), or null.

import { clamp } from '/page/explain.js';
import { eb, mix } from '/page/kit/base.js';
import { LINE, at, ink, paint, pen, rnd } from '/page/cole/ink.js';

export const GREEN = '#B4DA36', DARK = '#83A925', LIGHT = '#DDF283', DEEP = '#5C7D18';
const P = (x, y) => `${x.toFixed(1)},${y.toFixed(1)}`;

/** A cloud's edge: n round lobes on an oval, each a little different, all of them slowly breathing. */
export function lobes(t, { rx = 146, ry = 88, n = 10, bump = 0.46, seed = 1, wob = 1 } = {}) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 - 1.2 + 0.16 * (rnd(i + seed) - 0.5), r = 1 + 0.05 * wob * Math.sin(t * 3.1 + i * 1.9) + 0.12 * (rnd(i * 3 + seed) - 0.5);
    pts.push([Math.cos(a) * rx * r, Math.sin(a) * ry * r]);
  }
  let d = `M${P(...pts[0])}`;
  for (let i = 0; i < n; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % n], w = Math.hypot(bx - ax, by - ay), nx = (by - ay) / w, ny = -(bx - ax) / w;
    const h = w * (ay + by > 60 ? 0.55 : 1.05) * (bump * 1.35 + 0.1 * rnd(i * 5 + seed) + 0.03 * wob * Math.sin(t * 4 + i * 2.3)), e = w * 0.12;
    d += ` C${P(ax + nx * h - ((bx - ax) / w) * e, ay + ny * h - ((by - ay) / w) * e)} ${P(bx + nx * h + ((bx - ax) / w) * e, by + ny * h + ((by - ay) / w) * e)} ${P(bx, by)}`;
  }
  return new Path2D(`${d} Z`);
}
const ball = (c, x, y, r, fill, line = 0) => { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); if (line) { c.strokeStyle = LINE; c.lineWidth = line; c.stroke(); } };

/** A thin wavy ribbon of smell going up from (x, y). s 0 to 1: its life. */
export function whiff(c, x, y, s, { k = 1, h = 120, color = GREEN } = {}) {
  if (s <= 0 || s >= 1) return;
  const y0 = y - 70 * k * s, d = `M${x},${y0} q${26 * k},${-h * 0.25} 0,${-h * 0.5} q${-26 * k},${-h * 0.25} 0,${-h * 0.5}`;
  c.save();
  c.globalAlpha = Math.sin(Math.PI * s);
  pen(c, new Path2D(d), 21 * k);
  pen(c, new Path2D(d), 10 * k, color);
  c.restore();
}
/** Breath as one wavy ribbon that starts thin at (x0, y0) and gets wide towards (x1, y1). p 0 to 1: how far it has come. */
export function plume(c, t, x0, y0, x1, y1, { w0 = 7, w1 = 74, waves = 1.4, amp = 20, p = 1, curl = 1 } = {}) {
  if (p <= 0.02) return;
  const up = [], down = [], mid = [], L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L, N = 26;
  for (let i = 0; i <= N; i++) {
    const s = (i / N) * p, o = amp * Math.sin(s * Math.PI * 2 * waves - t * 7) * s * curl, w = mix(w0, w1, s ** 1.25) * (1 + 0.16 * Math.sin(s * 19 - t * 9)), x = mix(x0, x1, s) + nx * o, y = mix(y0, y1, s) + ny * o;
    up.push(P(x - nx * w / 2, y - ny * w / 2)); down.unshift(P(x + nx * w / 2, y + ny * w / 2)); mid.push(P(x + nx * w * 0.2, y + ny * w * 0.2));
  }
  ink(c, new Path2D(`M${up.join(' L')} L${down.join(' L')} Z`), { fill: GREEN, line: 8, inside: () => { pen(c, new Path2D(`M${mid.join(' L')}`), w1 * 0.1, DARK); } });
}

const glove = (c, x, y, rot, wave) => at(c, x, y, { rot }, () => {
  for (const [dx, dy, r] of [[-15, -14, 0], [0, -20, 0], [15, -14, 0]]) { pen(c, new Path2D(`M${dx * 0.5},0 L${dx + 5 * wave},${dy - 6}`), 25); }
  ink(c, 'M-19,4 C-22,-18 22,-18 19,4 C16,20 -16,20 -19,4 Z', { fill: GREEN, line: 7 });
  for (const [dx, dy] of [[-15, -14], [0, -20], [15, -14]]) pen(c, new Path2D(`M${dx * 0.5},2 L${dx + 5 * wave},${dy - 6}`), 13, GREEN);
});
function arm(c, side, [hx, hy], t, wave) {
  const x0 = side * 136, y0 = 16, d = new Path2D(`M${x0},${y0} Q${(x0 + hx) / 2 + side * 34},${(y0 + hy) / 2 + 26} ${hx},${hy}`);
  pen(c, d, 26);
  pen(c, d, 13, GREEN);
  glove(c, hx, hy, Math.atan2(hx - x0, -(hy - y0)) * 0.7, wave ? Math.sin(t * 16) : 0);
}

const EYE = 39;
function eyes(c, mood, look, blink) {
  for (const m of [-1, 1]) {
    const x = m * 41 + 4, y = -26, r = mood === 'shock' ? 40 : mood === 'sorry' ? 37 : 35;
    if (mood === 'out') { pen(c, new Path2D(`M${x - 18},${y - 18} l36,36 M${x + 18},${y - 18} l-36,36`), 11); continue; }
    if (blink) { pen(c, new Path2D(`M${x - 26},${y} Q${x},${y + 16} ${x + 26},${y}`), 9); continue; }
    c.save();
    ball(c, x, y, r, '#FFFFFF');
    c.beginPath(); c.arc(x, y, r, 0, 7); c.clip();
    ball(c, x + look[0] * 13, y + look[1] * 12 + (mood === 'smug' || mood === 'charm' ? 5 : 0), mood === 'shock' ? 9 : 15, '#1B130F');
    ball(c, x + look[0] * 13 - 5, y + look[1] * 12 - 1, mood === 'shock' ? 3 : 5, '#FFFFFF');
    if (mood === 'smug' || mood === 'charm') { // heavy lids: nothing impresses him
      c.fillStyle = DARK; c.fillRect(x - 50, y - 60, 100, 53 + (m < 0 ? 5 : 0));
      pen(c, new Path2D(`M${x - 50},${y - 6 + (m < 0 ? 5 : 0)} H${x + 50}`), 8);
    }
    if (mood === 'sorry') { c.fillStyle = DARK; c.beginPath(); c.moveTo(x - 50, y - 60); c.lineTo(x + 50, y - 60); c.lineTo(x + 50, y - (m < 0 ? 26 : 8)); c.lineTo(x - 50, y - (m < 0 ? 8 : 26)); c.fill(); }
    c.restore();
    pen(c, new Path2D(`M${x - r},${y} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 Z`), 7);
  }
  if (mood === 'smug' || mood === 'charm') { pen(c, 'M-70,-78 L-22,-70', 12, DEEP); pen(c, 'M24,-84 Q48,-98 74,-82', 12, DEEP); }
  if (mood === 'shock' || mood === 'sorry') { pen(c, 'M-74,-80 L-34,-94', 12, DEEP); pen(c, 'M42,-94 L82,-80', 12, DEEP); }
}
function mouth(c, mood) {
  if (mood === 'smug') { // a crooked grin, and one gold tooth he is proud of
    ink(c, 'M-46,30 C-14,40 32,36 66,12 C68,52 36,78 4,74 C-24,72 -42,54 -46,30 Z', { fill: '#5B1F2B', line: 7, inside: () => {
      paint(c, 'M-60,20 C-14,40 32,36 80,2 L78,30 C40,56 -10,58 -52,48 Z', '#FFFFFF');
      paint(c, 'M20,30 L42,24 L44,50 L20,56 Z', '#FFC83A');
      pen(c, 'M-22,34 V56 M-1,37 V58 M20,34 V56 M42,24 V48', 4);
      paint(c, 'M-10,72 C0,58 30,58 38,66 L30,84 H-10 Z', '#EC8387');
    } });
  } else if (mood === 'charm') pen(c, 'M-24,44 C-4,60 26,58 46,34', 9);
  else if (mood === 'shock') ink(c, 'M-20,48 C-22,22 32,22 30,48 C30,80 -20,80 -20,48 Z', { fill: '#5B1F2B', line: 7, inside: () => paint(c, 'M-20,76 C-10,58 20,58 32,76 V90 H-20 Z', '#EC8387') });
  else if (mood === 'sorry') { ink(c, 'M-40,38 C-20,28 30,28 50,38 C54,60 -44,62 -40,38 Z', { fill: '#FFFFFF', line: 7 }); pen(c, 'M-42,46 H50 M-20,32 V58 M4,31 V60 M28,32 V58', 4); }
  else pen(c, 'M-20,52 Q4,34 30,52', 9);
}

export function hat(c) {
  ink(c, 'M-50,0 L-56,-92 C-30,-104 30,-104 56,-92 L50,0 Z', { fill: '#2A2D3A', line: 7, inside: () => { paint(c, 'M18,-110 H70 V10 H18 Z', '#171923'); paint(c, 'M-70,-34 C-30,-24 30,-24 70,-34 V0 H-70 Z', '#E5322D'); } });
  ink(c, 'M-86,-4 C-50,10 50,10 86,-4 C88,20 -88,20 -86,-4 Z', { fill: '#2A2D3A', line: 7 });
}
/** Sunglasses for the beach. */
export function shades(c) {
  pen(c, 'M-84,-6 H92', 13, '#17120F');
  for (const m of [-41, 49]) ink(c, `M${m - 38},-8 H${m + 38} C${m + 38},32 ${m + 20},38 ${m},38 C${m - 20},38 ${m - 38},32 ${m - 38},-8 Z`, { fill: '#1D2530', line: 6, inside: () => paint(c, `M${m - 24},-14 h18 l-24,56 h-18 Z`, '#5E7690') });
}
export function bowtie(c) {
  for (const m of [-1, 1]) ink(c, `M0,0 C${m * 20},-34 ${m * 62},-44 ${m * 72},-34 C${m * 80},-10 ${m * 80},14 ${m * 72},36 C${m * 56},44 ${m * 20},32 0,0 Z`, { fill: '#E5322D', line: 7, inside: () => paint(c, `M${m * 20},8 L${m * 90},-4 V60 H0 Z`, '#A81F1C') });
  ink(c, 'M-15,-18 H15 V18 H-15 Z', { fill: '#FF5A4F', line: 6 });
}
export function monocle(c) {
  c.save();
  c.fillStyle = 'rgba(190, 236, 255, 0.4)'; c.beginPath(); c.arc(0, 0, 44, 0, 7); c.fill();
  c.strokeStyle = LINE; c.lineWidth = 17; c.stroke();
  c.strokeStyle = '#FFC83A'; c.lineWidth = 9; c.stroke();
  c.restore();
  pen(c, 'M-18,-22 L-28,-8', 6, '#FFFFFF');
}

// Small puffs that come off him on both sides and are gone again.
function bits(c, t) {
  for (let i = 0; i < 5; i++) {
    const m = i % 2 ? 1 : -1, s = ((t * 0.55 + i * 0.23) % 1 + 1) % 1, x = m * (120 + 86 * s + 14 * i), y = 74 + 26 * Math.sin(t * 2 + i) - 30 * s + (i % 3) * 12, r = (27 - 2 * i) * Math.sin(Math.PI * s);
    if (r < 2) continue;
    ball(c, x, y, r + 7, LINE); ball(c, x, y, r, DARK);
    c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); ball(c, x - 5, y - 6, r, GREEN); c.restore();
  }
}

export function stink(c, t, x, y, { k = 1, mood = 'smug', look = [0, 0], arms = null, wave = false, fumes = true, dress = 0, off = -1, sx = 1, sy = 1, rot = 0, blink = false, sweat = false, cool = false, seed = 1, tail = 1 } = {}) {
  if (fumes) for (let i = 0; i < 3; i++) { const s = ((t * 0.62 + i / 3 + 0.12) % 1 + 1) % 1; whiff(c, x + (-92 + i * 92) * k, y - (118 + (i === 1 ? 26 : 0)) * k * sy, s, { k: 0.86 * k, h: 104 * k }); }
  at(c, x, y, { kx: k * sx, ky: k * sy, rot }, () => {
    if (tail) bits(c, t);
    if (arms) { arm(c, -1, arms[0], t, wave); arm(c, 1, arms[1], t, false); }
    ink(c, lobes(t, { seed }), { fill: GREEN, line: 9, inside: () => {
      c.save(); // the one hard shadow: the same cloud again, moved up and left, is what stays light
      c.beginPath(); c.rect(-400, -400, 800, 800); c.clip();
      c.fillStyle = DARK; c.fillRect(-300, -300, 600, 600);
      c.translate(-22, -28); c.fillStyle = GREEN; c.fill(lobes(t, { seed }));
      c.restore();
      ball(c, -132, -62, 27, LIGHT); ball(c, -92, -98, 17, LIGHT); ball(c, -168, -22, 12, LIGHT);
      pen(c, 'M118,54 C148,44 150,10 126,8 C110,8 106,28 120,32', 7, DEEP);
      pen(c, 'M-136,54 C-116,76 -90,64 -96,48 C-102,38 -116,44 -112,54', 7, DEEP);
    } });
    eyes(c, mood, look, blink);
    mouth(c, mood);
    if (cool) at(c, 0, -28, {}, () => shades(c));
    if (sweat) for (const [i, [px, py]] of [[-100, -76], [106, -60], [118, 4]].entries()) { const s = (t * 1.7 + i * 0.4) % 1; at(c, px, py + 50 * s, { k: 1 - 0.5 * s }, () => ink(c, 'M0,-24 C12,-6 16,4 0,14 C-16,4 -12,-6 0,-24 Z', { fill: '#BDEBFA', line: 5 })); }
    if (dress > 0 && off < 0) {
      at(c, 4, -122 - 300 * (1 - eb(clamp(dress * 1.6))), { rot: 0.1 }, () => hat(c));
      if (dress > 0.4) at(c, 45, -26, { k: eb((dress - 0.4) * 3) }, () => { pen(c, 'M40,20 C70,60 60,100 40,120', 5, '#FFC83A'); monocle(c); });
      if (dress > 0.6) at(c, 6, 116, { k: eb((dress - 0.6) * 2.5) }, () => bowtie(c));
    } else if (off >= 0 && off < 0.9) {
      const g = 1900 * off * off;
      at(c, 4 - 420 * off * 0.4, -122 - 900 * off + g, { rot: -5 * off }, () => hat(c));
      at(c, 45 + 480 * off, -26 - 520 * off + g, { rot: 7 * off }, () => monocle(c));
      at(c, 6 - 460 * off, 116 - 640 * off + g, { rot: -9 * off }, () => bowtie(c));
    }
  });
}
