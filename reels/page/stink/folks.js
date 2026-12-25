// The ones who have to share the room with it: a plant in a pot with a face, a fly, and a nobleman in a painting. All drawn in code.

import { clamp } from '/page/explain.js';
import { eb, mix } from '/page/kit/base.js';
import { LINE, at, ink, letters, paint, pen } from '/page/cole/ink.js';

const ball = (c, x, y, r, fill, line = 0) => { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); if (line) { c.strokeStyle = LINE; c.lineWidth = line; c.stroke(); } };
const cross = (c, x, y, r, w = 9) => pen(c, new Path2D(`M${x - r},${y - r} l${2 * r},${2 * r} M${x + r},${y - r} l${-2 * r},${2 * r}`), w);

/** A clothes peg, its jaws at (0, 0), pointing up. */
export function peg(c, x, y, { k = 1, rot = 0 } = {}) {
  at(c, x, y, { k, rot }, () => {
    for (const m of [-1, 1]) ink(c, `M${m * 3},8 L${m * 14},4 L${m * 20},-60 L${m * 8},-62 L${m * 2},-26 Z`, { fill: '#FFD233', line: 5, inside: () => m > 0 && paint(c, 'M10,-70 H30 V20 H12 Z', '#DDA51C') });
    pen(c, 'M-16,-30 H16', 6, '#7C8794');
  });
}

// ---- The plant --------------------------------------------------------------------------------------------------------
function leaf(c, i, droop, t, sick) {
  const s = Math.sign(i) || 1, n = Math.abs(i), a = i * 0.36, L = 196 - n * 16, sway = 0.03 * Math.sin(t * 2.4 + i);
  const tip = [mix(Math.sin(a + sway) * L, s * (i ? 74 + n * 33 : 108), droop), mix(-112 - Math.cos(a + sway) * L, -76 + 12 * n + (i ? 0 : 6), droop)];
  const mid = [mix(Math.sin(a * 0.5) * L * 0.5, s * (i ? 50 + n * 22 : 84), droop), mix(-112 - L * 0.62, -226 + n * 16, droop)], base = [i * 11, -108];
  const left = [], right = [], w = (24 - n * 1.5) * (i ? 1 : 1 - 0.35 * droop);
  for (let q = 0; q <= 12; q++) {
    const u = q / 12, v = 1 - u, px = v * v * base[0] + 2 * v * u * mid[0] + u * u * tip[0], py = v * v * base[1] + 2 * v * u * mid[1] + u * u * tip[1];
    const dx = 2 * v * (mid[0] - base[0]) + 2 * u * (tip[0] - mid[0]), dy = 2 * v * (mid[1] - base[1]) + 2 * u * (tip[1] - mid[1]), l = Math.hypot(dx, dy) || 1, h = w * Math.sin(Math.PI * (0.1 + 0.9 * u) ** 0.8) + 2;
    left.push(`${(px - (dy / l) * h).toFixed(1)},${(py + (dx / l) * h).toFixed(1)}`);
    right.unshift(`${(px + (dy / l) * h).toFixed(1)},${(py - (dx / l) * h).toFixed(1)}`);
  }
  const [A, B] = sick ? ['#B9B253', '#8E8736'] : ['#35A66B', '#1F7D4E'], rib = new Path2D(`M${base} Q${mid} ${tip}`);
  ink(c, new Path2D(`M${left.join(' L')} L${right.join(' L')} Z`), { fill: A, line: 6, inside: () => { c.save(); c.fillStyle = B; c.beginPath(); c.moveTo(...base); c.quadraticCurveTo(...mid, ...tip); c.lineTo(tip[0] + 60, tip[1] + 60); c.lineTo(base[0] + 60, base[1] + 60); c.fill(); c.restore(); } });
  pen(c, rib, 4, B);
}
/** The plant, the foot of its pot at (x, y), about 300 tall. droop 0 to 1; mood: happy | gag | out | love | polite; pegged: a peg on its nose. */
export function plant(c, t, x, y, { k = 1, rot = 0, droop = 0, mood = 'happy', pegged = false, sick = false, look = [0, 0], blink = false, sy = 1, over = false } = {}) {
  at(c, x, y, { kx: k, ky: k * sy, rot }, () => {
    if (over) c.translate(rot < 0 ? 54 : -54, 0); // it goes over on the corner of its pot, which is at (x, y)
    for (const i of [-3, 3, -2, 2, -1, 1, 0]) leaf(c, i, droop, t, sick);
    ink(c, 'M-72,-92 L-54,0 H54 L72,-92 Z', { fill: '#F4F1EC', line: 8, inside: () => { paint(c, 'M24,-100 H90 V10 H12 Z', '#CDC6D6'); if (mood === 'gag') paint(c, 'M-90,-100 H90 V-44 H-90 Z', 'rgba(150, 200, 60, 0.45)'); } });
    ink(c, 'M-82,-118 H82 V-88 H-82 Z', { fill: '#FF7A59', line: 8, inside: () => paint(c, 'M30,-130 H90 V-80 H30 Z', '#D4552F') });
    const Y = -56;
    for (const m of [-1, 1]) {
      const ex = m * 27;
      if (mood === 'out') cross(c, ex, Y, 10, 7);
      else if (mood === 'love') at(c, ex, Y + 2, { k: 0.95 + 0.12 * Math.sin(t * 14) }, () => ink(c, 'M0,14 C-26,-4 -16,-22 0,-8 C16,-22 26,-4 0,14 Z', { fill: '#FF4D6D', line: 4 }));
      else if (blink) pen(c, new Path2D(`M${ex - 12},${Y} q12,9 24,0`), 6);
      else { ball(c, ex, Y, mood === 'gag' ? 18 : 15, '#FFFFFF', 5); ball(c, ex + look[0] * 7, Y + look[1] * 7, mood === 'gag' ? 5 : 8, '#1B130F'); }
    }
    if (mood === 'happy') pen(c, 'M-15,-26 Q0,-12 15,-26', 7);
    if (mood === 'fish') ink(c, 'M-11,-26 C-11,-36 11,-36 11,-26 C11,-14 -11,-14 -11,-26 Z', { fill: '#D9616E', line: 5 });
    if (mood === 'love') ink(c, 'M-15,-30 Q0,-24 15,-30 Q10,-8 0,-8 Q-10,-8 -15,-30 Z', { fill: '#7E1F34', line: 5 });
    if (mood === 'gag') { ink(c, 'M-20,-30 C-10,-38 10,-38 20,-30 C22,-12 -22,-12 -20,-30 Z', { fill: '#7E1F34', line: 6 }); }
    if (mood === 'polite') { ink(c, 'M-28,-30 H28 C26,-8 -26,-8 -28,-30 Z', { fill: '#FFFFFF', line: 6 }); pen(c, 'M-10,-28 V-12 M8,-28 V-12', 3.5); }
    if (mood === 'out') { pen(c, 'M-16,-22 Q0,-32 16,-22', 7); ink(c, 'M0,-26 h16 v14 a8,8 0 0,1 -16,0 Z', { fill: '#FF7A92', line: 5 }); }
    if (mood === 'polite' || mood === 'gag') { const s = (t * 1.3) % 1; at(c, 58, -78 + 40 * s, { k: 1.1 * (1 - 0.4 * s) }, () => ink(c, 'M0,-16 C8,-4 11,3 0,10 C-11,3 -8,-4 0,-16 Z', { fill: '#BDEBFA', line: 4 })); }
    if (pegged) peg(c, 0, -40, { k: 0.62, rot: 0.04 * Math.sin(t * 9) });
  });
}
/** Hearts that go up from somebody in love. */
export function hearts(c, t, x, y, k = 1) {
  for (let i = 0; i < 4; i++) { const s = ((t * 0.9 + i / 4) % 1 + 1) % 1; at(c, x + 34 * k * Math.sin(i * 2.4 + t * 2), y - 170 * k * s, { k: k * Math.sin(Math.PI * s) * (0.8 + 0.3 * (i % 2)) }, () => ink(c, 'M0,24 C-44,-6 -28,-38 0,-14 C28,-38 44,-6 0,24 Z', { fill: '#FF4D6D', line: 6 })); }
}

// ---- The fly ----------------------------------------------------------------------------------------------------------
/** A fly with too big eyes, its middle at (x, y), about 110 wide at k 1. mood: ok | dizzy | out; mask: a gas mask. */
export function fly(c, t, x, y, { k = 1, rot = 0, mood = 'ok', mask = false, look = [0, 0], wings = true } = {}) {
  at(c, x, y, { k, rot }, () => {
    for (const m of [-1, 1]) {
      const f = wings ? 0.5 + 0.5 * Math.sin(t * 95) : 0.1;
      at(c, m * 14, -16, { rot: m * (0.5 + 0.7 * f) }, () => ink(c, 'M0,0 C-26,-30 -22,-78 0,-84 C22,-78 26,-30 0,0 Z', { fill: 'rgba(214, 240, 255, 0.86)', line: 5, inside: () => pen(c, 'M0,-6 V-70 M0,-36 L12,-58 M0,-36 L-12,-58', 3, '#7FA8C4') }));
    }
    for (const m of [-1, 1]) for (const i of [0, 1, 2]) pen(c, new Path2D(mood === 'out' ? `M${m * (12 + i * 8)},18 q${m * 6},24 ${m * (2 - i * 2)},38 l${-m * 9},6` : `M${m * (14 + i * 9)},20 q${m * 12},12 ${m * 6},${28 - i * 3}`), 6);
    ink(c, 'M-44,2 C-44,-32 44,-32 44,2 C44,38 -44,38 -44,2 Z', { fill: '#4B5470', line: 7, inside: () => paint(c, 'M-60,14 C-20,30 30,22 60,-8 V60 H-60 Z', '#313850') });
    for (const m of [-1, 1]) {
      ball(c, m * 24, -20, 25, mood === 'out' ? '#E9EDF2' : '#FFFFFF', 6);
      if (mood === 'out') cross(c, m * 24, -20, 9, 6);
      else if (mood === 'dizzy') { c.save(); c.strokeStyle = LINE; c.lineWidth = 5; c.beginPath(); for (let a = 0; a < 12; a += 0.4) c.lineTo(m * 24 + Math.cos(a * m + t * 9) * a * 1.5, -20 + Math.sin(a * m + t * 9) * a * 1.5); c.stroke(); c.restore(); }
      else { ball(c, m * 24 + look[0] * 10, -20 + look[1] * 10, 9, '#1B130F'); }
    }
    if (mask) { ink(c, 'M-24,4 C-24,-10 24,-10 24,4 C26,30 14,38 0,38 C-14,38 -26,30 -24,4 Z', { fill: '#3ED8E4', line: 6 }); for (const m of [-1, 1]) ball(c, m * 25, 24, 13, '#FFD233', 5); pen(c, 'M-8,14 H8 M-8,24 H8', 4); }
    else if (mood === 'out') pen(c, 'M-9,20 q9,-7 18,0', 5);
    else pen(c, mood === 'dizzy' ? 'M-13,16 q6,-7 12,0 t12,0' : 'M-10,14 q10,8 20,0', 5);
  });
}

// ---- The nobleman -----------------------------------------------------------------------------------------------------
/** He goes from his wig (y -150) to his buckled shoes (y 250); his chin is at (0, 0). mood: proud | gag; pinch 0 to 1: a hand on his nose;
 *  run: his legs go (null: he only stands); look: his eyes. */
export function noble(c, t, x, y, { k = 1, rot = 0, mood = 'proud', pinch = 0, run = false, look = [0, 0], flip = false, fish = 0 } = {}) {
  at(c, x, y, { kx: flip ? -k : k, ky: k, rot }, () => {
    for (const m of [-1, 1]) { // stockings and shoes
      const a = run ? 0.95 * Math.sin(t * 26 + (m > 0 ? Math.PI : 0)) : 0;
      at(c, m * 26, 146, { rot: a }, () => { ink(c, 'M-15,0 L-12,82 H12 L15,0 Z', { fill: '#FFFFFF', line: 6, inside: () => paint(c, 'M3,-4 H20 V90 H3 Z', '#D5DCE8') }); ink(c, 'M-15,78 H15 C40,80 46,90 46,102 H-15 Z', { fill: '#23262F', line: 6 }); ink(c, 'M6,78 h16 v14 h-16 Z', { fill: '#FFC83A', line: 4 }); });
    }
    const back = run ? 0.5 * Math.sin(t * 26) : 0;
    at(c, -66, 40, { rot: 0.5 + back }, () => { ink(c, 'M-17,0 L-15,92 H15 L17,0 Z', { fill: '#8E1F3C', line: 6 }); ink(c, 'M-17,90 C-20,118 20,118 17,90 Z', { fill: '#F6D3BD', line: 5 }); });
    ink(c, 'M-70,14 C-92,70 -84,130 -74,170 H74 C84,130 92,70 70,14 Z', { fill: '#B52A4B', line: 7, inside: () => { paint(c, 'M30,0 H120 V190 H40 Z', '#8E1F3C'); paint(c, 'M-22,0 H22 V190 H-22 Z', '#F7E3B0'); for (const dy of [70, 104, 138]) ball(c, 0, dy, 6, '#C98A1E'); pen(c, 'M-26,20 V180 M26,20 V180', 6, '#FFC83A'); } });
    // the ruff, the wig, the face
    ink(c, 'M-82,8 C-96,-12 -66,-30 -50,-16 C-34,-32 -10,-30 0,-16 C10,-30 34,-32 50,-16 C66,-30 96,-12 82,8 C92,30 60,40 46,28 C30,42 10,40 0,28 C-10,40 -30,42 -46,28 C-60,40 -92,30 -82,8 Z', { fill: '#FFFFFF', line: 6, inside: () => { paint(c, 'M-100,14 H100 V50 H-100 Z', '#D5DCE8'); pen(c, 'M-50,-10 V24 M-26,-14 V30 M0,-12 V28 M26,-14 V30 M50,-10 V24', 4, '#B8C2D4'); } });
    ink(c, 'M-62,-6 C-104,-14 -98,-58 -80,-64 C-100,-100 -72,-148 -34,-146 C-14,-168 28,-164 42,-144 C80,-142 98,-98 80,-64 C100,-54 102,-14 62,-6 Z', { fill: '#F1EEF6', line: 7, inside: () => { paint(c, 'M30,-170 H120 V10 H50 Z', '#C9C6DA'); pen(c, 'M-86,-60 C-70,-56 -62,-44 -66,-28 M86,-60 C70,-56 62,-44 66,-28 M-30,-140 C-46,-128 -48,-112 -40,-102 M36,-138 C50,-128 50,-112 42,-102', 5, '#A9A5C2'); } });
    ink(c, 'M-52,-96 C-30,-112 30,-112 52,-96 C58,-50 44,-4 0,2 C-44,-4 -58,-50 -52,-96 Z', { fill: mood === 'gag' ? '#D9DB9A' : '#F6D3BD', line: 6, inside: () => paint(c, 'M22,-110 H70 V10 H4 C34,-20 34,-70 22,-110 Z', mood === 'gag' ? '#B4BC72' : '#DDAE93') });
    for (const m of [-1, 1]) {
      if (mood === 'gag') pen(c, new Path2D(`M${m * 34},-74 L${m * 13},-65 L${m * 34},-57`), 6);
      else { ball(c, m * 23, -66, 11, '#FFFFFF', 4); ball(c, m * 23 + look[0] * 5, -66 + look[1] * 4, 5.5, '#1B130F'); paint(c, new Path2D(`M${m * 23 - 13},-80 h26 v9 h-26 Z`), '#F6D3BD'); pen(c, new Path2D(`M${m * 23 - 13},-70 h26`), 5); }
      pen(c, new Path2D(mood === 'gag' ? `M${m * 12},-86 L${m * 38},-92` : `M${m * 12},-88 Q${m * 24},-98 ${m * 38},-88`), 6, '#8B86A8');
    }
    ink(c, 'M-7,-60 C-15,-38 -12,-32 0,-32 C12,-32 15,-38 7,-60', { fill: mood === 'gag' ? '#D9DB9A' : '#F6D3BD', line: 5 });
    if (fish) ink(c, 'M-13,-18 C-13,-28 13,-28 13,-18 C13,-6 -13,-6 -13,-18 Z', { fill: '#D9616E', line: 5 });
    else pen(c, mood === 'gag' ? 'M-16,-12 Q0,-24 16,-12' : 'M-12,-14 H12', 6);
    for (const m of [-1, 1]) if (!fish) pen(c, new Path2D(`M${m * 3},-25 C${m * 16},-30 ${m * 24},-22 ${m * 32},-32`), 7, '#8B86A8');
    const px = mix(70, 6, pinch), py = mix(110, -34, pinch); // his right arm: down, or a hand on his nose
    const d = new Path2D(`M66,44 Q${mix(96, 112, pinch)},${mix(80, 40, pinch)} ${px + 10 * pinch},${py + 12 * pinch}`);
    pen(c, d, 42); pen(c, d, 29, '#B52A4B');
    ink(c, new Path2D(`M${px - 17},${py + 6} C${px - 20},${py - 16} ${px + 18},${py - 20} ${px + 20},${py + 2} C${px + 20},${py + 22} ${px - 10},${py + 24} ${px - 17},${py + 6} Z`), { fill: '#F6D3BD', line: 5 });
  });
}
/** The gold frame, its middle at (x, y), 300 x 360 inside. draw(c): who is in it (clipped). */
export function frame(c, x, y, { k = 1, rot = 0 } = {}, draw) {
  at(c, x, y, { k, rot }, () => {
    pen(c, 'M0,-262 L-60,-206 M0,-262 L60,-206', 6);
    ball(c, 0, -262, 11, '#FFC83A', 5);
    ink(c, 'M-190,-206 H190 V206 H-190 Z', { fill: '#E9AE2B', line: 9, inside: () => { paint(c, 'M-190,150 H190 V210 H-190 Z M150,-206 H190 V206 H150 Z', '#B87C14'); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) ball(c, a * 172, b * 188, 24, '#FFD873', 6); pen(c, 'M-140,-190 H140 M-174,-150 V150', 7, '#FFE59B'); } });
    ink(c, 'M-150,-168 H150 V168 H-150 Z', { fill: '#2E5B57', line: 8, inside: () => { paint(c, 'M-160,40 C-60,0 60,80 160,30 V180 H-160 Z', '#234743'); c.fillStyle = 'rgba(255, 240, 200, 0.12)'; c.beginPath(); c.ellipse(0, -40, 120, 110, 0, 0, 7); c.fill(); draw?.(c); } });
  });
}
/** The note he leaves. */
export const note = (c, x, y, p, k = 1) => p > 0 && at(c, x, y, { k: k * eb(clamp(p)), rot: -0.07 }, () => {
  ink(c, 'M-104,-74 H104 V60 L84,78 H-104 Z', { fill: '#FFF6DF', line: 6, inside: () => paint(c, 'M84,78 L104,60 H84 Z', '#D9C48F') });
  letters(c, 'GONE FOR', 0, -34, 52, LINE); letters(c, 'AIR', 0, 28, 72, '#E5322D');
});
