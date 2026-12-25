// Where it happens: a tiled bathroom with a counter, the shower with its curtain, and HIS JAW as a cartoon hill whose hairs are little people.
// The hill stands in for his jaw wherever a razor touches something, so nothing ever scrapes over his own face.

import { clamp } from '/page/explain.js';
import { eb, eo, mix } from '/page/kit/base.js';
import { LINE, SKIN, SKIN_SHADE, at, ink, letters, paint, pen, rnd } from '/page/cole/ink.js';
import { blob } from '/page/shave/foam.js';

export function tiles(c, { dark = 0, x0 = -100, x1 = 1180 } = {}) {
  const g = c.createLinearGradient(0, 0, 0, 1920);
  [[0, '#98CDFD'], [0.4, '#ABD9FC'], [1, '#B9DFFC']].forEach(([a, col]) => g.addColorStop(a, col));
  c.save();
  c.beginPath(); c.rect(x0, -100, x1 - x0, 2120); c.clip();
  c.fillStyle = g; c.fillRect(-100, -100, 1280, 2120);
  c.strokeStyle = 'rgba(255, 255, 255, 0.55)'; c.lineWidth = 6;
  c.beginPath();
  for (let r = 0; r < 12; r++) { const y = 30 + r * 150; c.moveTo(-100, y); c.lineTo(1180, y); for (let x = r % 2 ? -60 : 45; x < 1200; x += 210) { c.moveTo(x, y); c.lineTo(x, y + 150); } }
  c.stroke();
  if (dark) { c.fillStyle = `rgba(24, 26, 64, ${dark})`; c.fillRect(-100, -100, 1280, 2120); }
  c.restore();
}
export const COUNTER = 1452; // where things stand on it
export function counter(c, doors = [40, 560]) {
  ink(c, 'M-30,1406 H1110 V1490 H-30 Z', { fill: '#F4F1EA', inside: () => { paint(c, 'M-30,1470 H1110 V1500 H-30 Z', '#CFC8BA'); pen(c, 'M90,1440 l70,-14 M700,1446 l110,-18 M880,1430 l40,-8', 4, '#DDD6C8'); } });
  ink(c, 'M-30,1490 H1110 V1960 H-30 Z', { fill: '#2C93A3', inside: () => { paint(c, 'M-30,1490 H1110 V1512 H-30 Z', '#1F7582'); for (const x of doors) { c.strokeStyle = '#1F7582'; c.lineWidth = 8; c.strokeRect(x, 1640, 480, 330); } } });
  for (const x of doors.map((d) => (d < 100 ? 470 : 610))) ink(c, `M${x - 13},1720 a13,13 0 1,0 26,0 a13,13 0 1,0 -26,0 Z`, { fill: '#F2C14E', line: 6 });
}

// ---- the hill ---------------------------------------------------------------------------------------------------------
export const ground = (x) => 1232 + 74 * ((x - 540) / 540) ** 2;
export function hill(c, t, { lit = -1, arrows = 0 } = {}) {
  let d = 'M-30,1960 ';
  for (let x = -30; x <= 1110; x += 57) d += `L${x},${ground(x).toFixed(1)} `;
  ink(c, d + 'L1110,1960 Z', { fill: SKIN, line: 8, inside: () => {
    paint(c, 'M-30,1500 C300,1450 780,1450 1110,1500 V1960 H-30 Z', SKIN_SHADE);
    paint(c, 'M-30,1690 C300,1640 780,1640 1110,1690 V1960 H-30 Z', '#D3906D');
  } });
  if (arrows > 0) for (let i = 0; i < 6; i++) { // the way the hair grows
    const x = 130 + i * 164, y = ground(x) + 96, on = lit >= 0 ? clamp(1 - Math.abs(lit - i) / 1.3) : 0, k = eb(clamp(arrows * 2 - i * 0.18));
    if (k > 0) at(c, x, y, { k: k * (0.96 + 0.16 * on), rot: Math.atan2(ground(x + 5) - ground(x - 5), 10) }, () => ink(c, 'M-52,-17 H8 V-44 L62,0 L8,44 V17 H-52 Z', { fill: on > 0.2 || lit > i ? '#3ED8E4' : '#FFFFFF', line: 7 }));
  }
}
/** One hair of his, with a face. lean -1 to 1: the way it points. */
export function hair(c, t, x, y, { h = 140, lean = 0.6, eyes = 'open', look = [0, 0], mouth = 'smile', k = 1, foam = 0, rot = 0, seed = 0 } = {}) {
  at(c, x, y, { k, rot }, () => {
    const tip = lean * 74, m = tip * 0.3, mid = -h * 0.55;
    ink(c, new Path2D(`M-19,8 C-23,${mid + 30} ${m - 24},${mid + 4} ${tip - 2},${-h} C${m + 22},${mid - 12} 24,${mid + 34} 18,8 Z`), { fill: '#4B2D1D', line: 6, inside: () => pen(c, new Path2D(`M-9,4 C-14,${mid + 34} ${m - 13},${mid + 10} ${tip * 0.8},${-h * 0.86}`), 6, '#8A5A3C') });
    const ex = m * 0.62, ey = -h * 0.36;
    for (const s of [-1, 1]) {
      const px = ex * 0.75 + 1 + s * 11;
      if (eyes === 'happy') pen(c, `M${px - 7},${ey + 3} Q${px},${ey - 9} ${px + 7},${ey + 3}`, 5, '#FFFFFF');
      else if (eyes === 'shut') pen(c, `M${px - 7},${ey - 2} Q${px},${ey + 7} ${px + 7},${ey - 2}`, 5, '#FFFFFF');
      else { const r = eyes === 'shock' ? 13 : 10.5; c.fillStyle = '#FFFFFF'; c.strokeStyle = LINE; c.lineWidth = 3.5; c.beginPath(); c.arc(px, ey, r, 0, 7); c.fill(); c.stroke(); c.fillStyle = LINE; c.beginPath(); c.arc(px + look[0] * 4, ey + look[1] * 4, eyes === 'shock' ? 3.5 : 5, 0, 7); c.fill(); if (eyes === 'angry') pen(c, `M${px + s * 13},${ey - 17} L${px - s * 8},${ey - 9}`, 5); }
    }
    const my = ey + 23;
    if (mouth === 'smile') pen(c, `M${ex - 8},${my - 2} Q${ex},${my + 7} ${ex + 8},${my - 2}`, 4.5, '#FFFFFF');
    else if (mouth === 'flat') pen(c, `M${ex - 7},${my + 2} h14`, 4.5, '#FFFFFF');
    else ink(c, `M${ex - 7},${my + 2} a7,9 0 1,1 14,0 a7,9 0 1,1 -14,0 Z`, { fill: '#3A1712', line: 3.5, color: '#FFFFFF' });
    if (foam > 0) at(c, tip * 0.92, -h + 6, { k: eb(foam) }, () => blob(c, 0, 0, 27, seed, 5.5));
  });
}
export const HAIRS = [70, 186, 302, 418, 534, 650, 766, 882, 998].map((x, i) => ({ x, y: ground(x) + 6, h: 132 + 22 * rnd(i + 3), seed: i }));
/** A shower head from the right, over the hill; and its water. on 0 to 1. */
export function showerHead(c, x, y, { k = 1, rot = 0.5 } = {}) {
  at(c, x, y, { k }, () => {
    pen(c, 'M10,-20 C60,-90 120,-96 330,-96', 40); pen(c, 'M10,-20 C60,-90 120,-96 330,-96', 24, '#C9D4DD'); pen(c, 'M16,-30 C64,-96 120,-102 330,-102', 6, '#F1F6F9');
    at(c, 0, 0, { rot }, () => ink(c, 'M-20,-36 H20 L74,10 V26 H-74 V10 Z', { fill: '#C9D4DD', line: 7, inside: () => { paint(c, 'M14,-40 H90 V40 H26 Z', '#93A3B1'); paint(c, 'M-80,14 H80 V40 H-80 Z', '#6E7F8D'); } }));
  });
}
export function water(c, t, x, y, targets, on) {
  if (on <= 0) return;
  let d = '';
  targets.forEach(([tx, ty], i) => { for (let n = 0; n < 3; n++) {
    const u = (t * 2.1 + rnd(i * 3 + n)) % 1, u2 = Math.min(1, u + 0.13), p = (q) => [mix(x, tx, q), mix(y, ty, q * q * 0.35 + q * 0.65)];
    if (rnd(i * 7 + n) < on) d += `M${p(u).map(Math.round)} L${p(u2).map(Math.round)} `;
  } });
  pen(c, new Path2D(d), 15, '#2C7FA8'); pen(c, new Path2D(d), 8, '#BDEBFF');
  targets.forEach(([tx, ty], i) => { const u = (t * 3 + rnd(i + 40)) % 1; if (rnd(i + 9) < on) pen(c, new Path2D(`M${tx - 10 - 16 * u},${ty - 8 - 20 * u} l-5,-9 M${tx + 10 + 16 * u},${ty - 8 - 20 * u} l5,-9`), 6, '#EAF9FF'); });
}

// ---- burning ----------------------------------------------------------------------------------------------------------
/** A comic flame, its foot at (x, y), about 170 tall at k 1. */
export function fire(c, t, x, y, { k = 1, seed = 0, face = true } = {}) {
  const f = 1 + 0.08 * Math.sin(t * 19 + seed), s = 8 * Math.sin(t * 13 + seed * 2);
  at(c, x, y, { kx: k * (2 - f), ky: k * f }, () => {
    ink(c, new Path2D(`M0,4 C-62,4 -72,-44 -56,-78 C-50,-66 -44,-60 -36,-58 C-46,-100 ${-22 + s},-128 ${6 + s},-172 C${10 + s},-138 34,-124 36,-92 C44,-98 48,-106 48,-116 C74,-70 68,4 0,4 Z`), { fill: '#FF7A2F', line: 7 });
    paint(c, `M0,-2 C-40,-2 -44,-36 -26,-60 C-20,-48 -14,-46 -8,-46 C-12,-72 0,-88 8,-104 C12,-78 34,-62 34,-34 C34,-12 22,-2 0,-2 Z`, '#FFD233');
    if (face) { for (const m of [-13, 15]) { c.fillStyle = LINE; c.beginPath(); c.arc(m, -34, 5.5, 0, 7); c.fill(); } pen(c, 'M-8,-20 Q1,-9 10,-20', 5); }
  });
}
/** A jet of steam from (x, y), going out to dir (-1 left, 1 right). */
export function steam(c, t, x, y, dir, on) {
  if (on <= 0) return;
  for (let i = 0; i < 6; i++) {
    const u = (t * 1.9 + i / 6) % 1, r = (16 + 46 * u) * on;
    c.save(); c.globalAlpha = 1 - u ** 3;
    blob(c, x + dir * (18 + 150 * u), y - 90 * u * u - 6 * Math.sin(i * 2.3), r, i, 5.5);
    c.restore();
  }
}
/** A marshmallow on the end of a stick from (0, 0) to (len, up), more toasted as brown goes 0 to 1. */
export function toast(c, len, up, brown) {
  pen(c, `M0,0 L${len},${up}`, 17); pen(c, `M0,0 L${len},${up}`, 7, '#A8693A');
  at(c, len, up, { rot: Math.atan2(up, len) }, () => ink(c, 'M-24,-22 Q-24,-27 -19,-27 H25 Q30,-27 30,-22 V22 Q30,27 25,27 H-19 Q-24,27 -24,22 Z', { fill: `rgb(${mix(255, 224, brown)},${mix(250, 166, brown)},${mix(240, 96, brown)})`, line: 6.5, inside: () => paint(c, 'M8,-30 H40 V30 H8 Z', `rgba(120, 60, 20, ${0.12 + 0.4 * brown})`) }));
}

// ---- things -----------------------------------------------------------------------------------------------------------
/** A speech bubble with one or two lines, its tail pointing at (tx, ty). */
export function says(c, lines, x, y, p, { w = 280, size = 58, to } = {}) {
  if (p <= 0) return;
  const h = lines.length * size * 1.16 + 44, [tx, ty] = to;
  at(c, tx, ty, { k: eb(p) }, () => {
    const X = x - tx, Y = y - ty, l = X - w / 2, r = X + w / 2, u = Y - h / 2, d = Y + h / 2, n = Math.max(l + 54, Math.min(r - 54, 0));
    ink(c, new Path2D(`M${l + 34},${u} H${r - 34} Q${r},${u} ${r},${u + 34} V${d - 34} Q${r},${d} ${r - 34},${d} H${n + 24} L0,0 L${n - 20},${d} H${l + 34} Q${l},${d} ${l},${d - 34} V${u + 34} Q${l},${u} ${l + 34},${u} Z`), { fill: '#FFFFFF' });
    lines.forEach((s, i) => letters(c, s, X, Y + (i - (lines.length - 1) / 2) * size * 1.16, size, '#17110F', { maxW: w - 34 }));
  });
}
/** A road sign on the hill, its foot at (x, y). */
export function roadSign(c, x, y, p) {
  if (p <= 0) return;
  at(c, x, y, { kx: 1, ky: eb(p), rot: 0.12 * Math.sin(p * 9) * (1 - clamp(p)) - 0.04 }, () => {
    pen(c, 'M0,10 V-150', 25); pen(c, 'M0,10 V-150', 12, '#C9D4DD');
    ink(c, 'M-128,-296 Q-128,-312 -112,-312 H112 Q128,-312 128,-296 V-136 Q128,-120 112,-120 H-112 Q-128,-120 -128,-136 Z', { fill: '#E5322D', line: 8, inside: () => paint(c, 'M70,-320 H140 V-110 H90 Z', '#B92522') });
    c.strokeStyle = '#FFFFFF'; c.lineWidth = 6; c.beginPath(); c.roundRect(-114, -298, 228, 164, 10); c.stroke();
    letters(c, 'WRONG', 0, -254, 74, '#FFFFFF', { maxW: 204 }); letters(c, 'WAY', 0, -176, 74, '#FFFFFF');
  });
}
/** The counting board: SHAVES and a number. */
export function board(c, t, x, y, n, at0, { k = 1, p = 1, hot = false } = {}) {
  if (p <= 0) return;
  const pop = 1 + 0.4 * Math.exp(-Math.max(0, t - at0) / 0.08);
  at(c, x, y, { k: k * eb(p), rot: 0.03 }, () => {
    ink(c, 'M-140,-128 Q-140,-150 -118,-150 H118 Q140,-150 140,-128 V108 Q140,130 118,130 H-118 Q-140,130 -140,108 Z', { fill: '#1B2230', line: 8, inside: () => { paint(c, 'M-150,-160 H150 V-72 H-150 Z', '#17A7B8'); paint(c, 'M70,-72 H150 V140 H70 Z', 'rgba(0, 0, 0, 0.22)'); } });
    letters(c, 'SHAVES', 0, -110, 62, '#FFFFFF');
    at(c, 0, 30, { k: pop }, () => letters(c, String(n), 0, 0, 178, hot ? '#FF7A5F' : '#FFD233'));
  });
}
/** The cloud he remembers in: fn is drawn inside, 420 wide, its middle at (x, y). dots: the little ones that lead to it. */
export function memory(c, x, y, p, dots, fn) {
  if (p <= 0) return;
  dots.forEach(([dx, dy, r], i) => at(c, dx, dy, { k: eb(p * 3 - i * 0.5) }, () => ink(c, `M${-r},0 a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 Z`, { fill: '#FFFFFF' })));
  at(c, x, y, { k: eb(p * 1.7 - 0.7) }, () => ink(c, 'M-196,92 C-262,84 -270,-16 -206,-44 C-226,-128 -132,-178 -70,-138 C-34,-204 78,-200 108,-138 C176,-166 246,-108 226,-40 C276,-8 262,86 186,96 C160,152 66,160 26,122 C-24,166 -112,156 -134,108 C-158,116 -184,108 -196,92 Z', { fill: '#FFFFFF', line: 9, inside: fn }));
}
/** Last summer: a beach (inside memory()). */
export function beach(c, t) {
  c.fillStyle = '#8ED6F7'; c.fillRect(-300, -240, 600, 300);
  at(c, 150, -92, { rot: t * 0.5 }, () => { for (let i = 0; i < 10; i++) at(c, 0, 0, { rot: (i * Math.PI) / 5 }, () => ink(c, 'M-9,-48 L0,-70 L9,-48 Z', { fill: '#FFC83A', line: 5 })); ink(c, 'M-40,0 a40,40 0 1,0 80,0 a40,40 0 1,0 -80,0 Z', { fill: '#FFD95C', line: 6 }); });
  paint(c, 'M-300,20 H300 V80 H-300 Z', '#2FA7C8');
  for (let i = 0; i < 5; i++) pen(c, `M${-240 + i * 110 + 10 * Math.sin(t * 4 + i)},40 q14,-12 28,0 q14,12 28,0`, 5, '#FFFFFF');
  paint(c, 'M-300,66 C-120,52 120,80 300,62 V240 H-300 Z', '#F6D48F');
}
export function suitcase(c) {
  pen(c, 'M-18,14 C-18,-10 18,-10 18,14', 12);
  ink(c, 'M-52,14 H52 Q58,14 58,22 V78 Q58,86 52,86 H-52 Q-58,86 -58,78 V22 Q-58,14 -52,14 Z', { fill: '#B8743C', line: 7, inside: () => { paint(c, 'M14,8 H70 V96 H14 Z', '#985A2B'); paint(c, 'M-38,8 H-26 V96 H-38 Z M26,8 H38 V96 H26 Z', '#F0C98B'); } });
}
export function dumbbell(c, k = 1) {
  at(c, 0, 0, { k }, () => { pen(c, 'M-44,0 H44', 22); pen(c, 'M-44,0 H44', 11, '#C9D4DD'); for (const m of [-1, 1]) ink(c, `M${m * 40 - 13},-30 h26 v60 h-26 Z`, { fill: '#E5322D', line: 6.5 }); });
}
export function duck(c, x, y, k = 1, rot = 0) {
  at(c, x, y, { k, rot }, () => {
    ink(c, 'M-58,-10 C-46,6 -30,-4 -18,-10 C-34,-28 -30,-68 4,-70 C38,-70 46,-34 28,-14 C62,-4 56,36 8,38 C-40,40 -62,20 -58,-10 Z', { fill: '#FFD233', line: 7, inside: () => paint(c, 'M-70,18 C-20,34 40,24 70,-10 V60 H-70 Z', '#E6A81E') });
    ink(c, 'M34,-48 C52,-52 62,-44 60,-38 C54,-30 40,-32 33,-36 Z', { fill: '#FF7A2F', line: 5 });
    c.fillStyle = LINE; c.beginPath(); c.arc(16, -48, 5.5, 0, 7); c.fill();
  });
}
/** The shower: the stall's back, then what stands in it, then the curtain. open 0 to 1. */
export const STALL = [34, 446];
export function stall(c) {
  const [a, b] = STALL;
  ink(c, `M${a},640 H${b} V1420 H${a} Z`, { fill: '#5FB9CC', inside: () => { c.strokeStyle = 'rgba(255, 255, 255, 0.35)'; c.lineWidth = 5; c.beginPath(); for (let y = 700; y < 1420; y += 88) { c.moveTo(a, y); c.lineTo(b, y); } for (let x = a + 60; x < b; x += 88) { c.moveTo(x, 640); c.lineTo(x, 1420); } c.stroke(); paint(c, `M${b - 70},640 H${b} V1420 H${b - 70} Z`, 'rgba(10, 60, 90, 0.2)'); } });
}
export function tub(c) { // its side goes on to the floor, under the caption
  const [a, b] = STALL;
  ink(c, `M${a - 60},1420 H${b + 8} V1960 H${a - 60} Z`, { fill: '#2C93A3', line: 8, inside: () => { paint(c, `M${a - 60},1420 H${b + 20} V1462 H${a - 60} Z`, '#1F7582'); c.strokeStyle = '#1F7582'; c.lineWidth = 8; c.strokeRect(a + 20, 1650, b - a - 60, 330); } });
  ink(c, `M${a - 70},1396 H${b + 26} V1438 H${a - 70} Z`, { fill: '#F4F1EA', line: 8, inside: () => paint(c, `M${a - 70},1424 H${b + 30} V1440 H${a - 70} Z`, '#CFC8BA') });
}
export function curtain(c, t, open) {
  const [a, b] = STALL, right = mix(b + 14, a + 92, open), n = 7, w = (right - a + 14) / n, top = 652, foot = 1410;
  let d = `M${a - 14},${top} H${right} L${right + 6 * Math.sin(t * 3) + 34 * Math.sin(open * Math.PI)},${foot} `;
  for (let i = n - 1; i >= 0; i--) d += `Q${a - 14 + w * (i + 0.5)},${foot + (i % 2 ? 16 : -12)} ${a - 14 + w * i},${foot} `;
  ink(c, new Path2D(d + 'Z'), { fill: '#FFB43C', line: 8, inside: () => {
    for (let i = 0; i < n; i++) paint(c, new Path2D(`M${a - 14 + w * (i + 0.62)},${top} h${w * 0.38} v${foot} h${-w * 0.38} Z`), '#E8932A');
    if (open < 0.9) for (let r = 0; r < 5; r++) for (let q = 0; q < 3; q++) at(c, a + (right - a) * (0.17 + 0.33 * q + (r % 2 ? 0.08 : 0)), 740 + r * 145, { kx: 0.5 * (1 - open), ky: 0.5 }, () => paint(c, 'M0,-44 C34,-6 40,16 0,34 C-40,16 -34,-6 0,-44 Z', '#FFFFFF'));
  } });
  pen(c, `M${a - 30},640 H${b + 30}`, 22); pen(c, `M${a - 30},640 H${b + 30}`, 10, '#C9D4DD');
  for (let i = 0; i <= n; i++) { c.strokeStyle = LINE; c.lineWidth = 6; c.beginPath(); c.arc(a - 14 + w * i, 646, 13, 0, 7); c.stroke(); }
}
/** A note of the song from the shower. */
export function note(c, x, y, k, rot, two) {
  at(c, x, y, { k, rot }, () => {
    const d = two ? 'M-20,20 V-44 L30,-54 V10' : 'M0,20 V-50 C10,-34 26,-34 24,-14';
    for (const [w, col] of [[19, '#FFFFFF'], [9, LINE]]) { pen(c, d, w, col); for (const [hx, hy] of two ? [[-30, 22], [20, 12]] : [[-10, 22]]) { c.fillStyle = col; c.beginPath(); c.ellipse(hx, hy, 11 + w / 2.4, 8 + w / 2.6, -0.3, 0, 7); c.fill(); } }
  });
}
/** Sparks where steel scrapes. */
export function sparks(c, t, x, y, dir, on, n = 9) {
  if (on <= 0) return;
  let d = '';
  for (let i = 0; i < n; i++) { const u = (t * 4.2 + rnd(i)) % 1, a = -0.15 - 1.0 * rnd(i + 20), r = 30 + 170 * u * (0.5 + 0.5 * rnd(i + 5)), X = x + dir * Math.cos(a) * r, Y = y + Math.sin(a) * r + 60 * u * u; d += `M${X.toFixed(0)},${Y.toFixed(0)} l${(dir * Math.cos(a) * 26).toFixed(0)},${(Math.sin(a) * 26 + 6).toFixed(0)} `; }
  pen(c, new Path2D(d), 15); pen(c, new Path2D(d), 7, '#FFD233');
}
/** The water that comes up over the hill from the right: in 0 to 1, how far it has come; deep: its depth. */
export function flood(c, t, come, deep, alpha = 1) {
  if (come <= 0 || deep < 3) return;
  const left = mix(1110, 214, come), top = (x) => ground(x) - deep * clamp((x - left) / 90) + 7 * Math.sin(x / 46 + t * 9) * clamp((x - left) / 90);
  let up = '', down = '';
  for (let x = left; x <= 1112; x += 18) { up += `${up ? 'L' : 'M'}${x.toFixed(0)},${top(x).toFixed(1)} `; down = `L${x.toFixed(0)},${(ground(x) + 16).toFixed(1)} ` + down; }
  c.save(); c.globalAlpha = alpha; c.fillStyle = "#6FD0F2"; c.fill(new Path2D(up + down + 'Z')); c.restore();
  pen(c, new Path2D(up), 13); pen(c, new Path2D(up), 6, '#EAF9FF');
}
export { eo };
