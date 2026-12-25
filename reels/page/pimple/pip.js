// The pimple: a red candy ball with a face, thin arms and a very high opinion of himself. Never a real-looking spot: no head, no shine that
// could be one, only the cartoon pen. pip() is him small (on the cheek, walking, sitting); brute() is him after a few squeezes, a bodybuilder,
// too big for the cheek, who stands on the shoulder on two very thin legs.

import { clamp } from '/page/explain.js';
import { mix } from '/page/kit/base.js';
import { LINE, at, ink, paint, path, pen } from '/page/cole/ink.js';

const hex = (a, b, k) => `rgb(${[1, 3, 5].map((i) => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), clamp(k)))).join(',')})`;
/** His colours: q 0 calm, 1 furious. */
export const tint = (q) => ({ body: hex('#F2685E', '#D3121C', q), shade: hex('#D2463F', '#960812', q), light: hex('#FF9C90', '#FF5148', q) });

// ---- Arms: a line through shoulder, elbow and hand; every outline first, then the colours. up, fore: angles from "out to the side" --------
const ARMS = { hips: [0.75, 2.45], flex: [-0.12, -1.42], down: [1.15, 1.35], up: [-0.75, -1.25], out: [0.1, -0.15], hug: [0.95, 2.75], pray: [0.75, -2.5] };
const poseOf = (p) => (typeof p === 'string' ? ARMS[p] : p);
export const between = (a, b, k) => poseOf(a).map((v, i) => mix(v, poseOf(b)[i], k));
function arm(c, x, y, side, pose, { len, w, bi, q }) {
  const [a, b] = poseOf(pose), col = tint(q);
  const ex = x + side * Math.cos(a) * len, ey = y + Math.sin(a) * len, hx = ex + side * Math.cos(b) * len * 0.92, hy = ey + Math.sin(b) * len * 0.92;
  const bx = mix(x, ex, 0.56), by = mix(y, ey, 0.56) - bi * 0.55, fist = w * 0.62 + bi * 0.12;
  const line = new Path2D(`M${x},${y} L${ex},${ey} L${hx},${hy}`);
  const all = (color, grow) => {
    c.strokeStyle = c.fillStyle = color;
    c.lineWidth = w + grow * 2;
    c.stroke(line);
    c.beginPath();
    c.arc(hx, hy, fist + grow, 0, 7);
    c.fill();
    if (bi > 1) { c.beginPath(); c.ellipse(bx, by, bi * 1.12 + grow, bi + grow, 0, 0, 7); c.fill(); c.beginPath(); c.arc(mix(ex, hx, 0.3), mix(ey, hy, 0.3), bi * 0.62 + grow, 0, 7); c.fill(); }
  };
  c.save();
  c.lineCap = c.lineJoin = 'round';
  all(LINE, 6);
  all(col.body, 0);
  c.restore();
  if (bi > 8) {
    pen(c, new Path2D(`M${bx - bi * 0.85},${by + bi * 0.32} C${bx - bi * 0.4},${by + bi * 0.8} ${bx + bi * 0.45},${by + bi * 0.8} ${bx + bi * 0.85},${by + bi * 0.32}`), 5, col.shade);
    pen(c, new Path2D(`M${bx - bi * 0.5},${by - bi * 0.42} C${bx - bi * 0.2},${by - bi * 0.68} ${bx + bi * 0.1},${by - bi * 0.68} ${bx + bi * 0.3},${by - bi * 0.55}`), 6, col.light);
  }
  if (fist > 14) for (const d of [-0.36, 0.02, 0.4]) pen(c, new Path2D(`M${hx + fist * d},${hy - fist * 0.5} l0,${fist * 0.55}`), 4, col.shade);
  return [hx, hy];
}

// ---- His face, on a ball of radius 100 -------------------------------------------------------------------------------------------------
const MOODS = { // brows: outer and inner height; lid: how far the lids are down; mouth
  smug: { l: [-52, -40], r: [-70, -66], lid: 0.42, mouth: 'smirk' }, grin: { l: [-62, -58], r: [-62, -58], lid: 0.12, mouth: 'grin' },
  push: { l: [-58, -40], r: [-58, -40], lid: 0.3, mouth: 'teeth' }, angry: { l: [-70, -30], r: [-70, -30], lid: 0.2, mouth: 'yell' },
  cold: { l: [-44, -64], r: [-44, -64], lid: 0, mouth: 'wavy' }, bored: { l: [-46, -46], r: [-46, -46], lid: 0.5, mouth: 'flat' },
  sleep: { l: [-44, -44], r: [-44, -44], lid: 1, mouth: 'smile' }, plead: { l: [-52, -74], r: [-52, -74], lid: 0, mouth: 'smile', big: 1.18 },
  shock: { l: [-74, -72], r: [-74, -72], lid: 0, mouth: 'o', big: 1.12 },
};
function features(c, mood, { look = [0, 0], blink = false, q }) {
  const m = MOODS[mood], col = tint(q), lid = blink ? 1 : m.lid, big = m.big ?? 1;
  for (const s of [-1, 1]) at(c, s * 35, -8, { k: big }, () => {
    if (lid >= 1) return pen(c, 'M-20,2 C-10,12 10,12 20,2', 7);
    const eye = 'M-24,0 C-24,-36 24,-36 24,0 C24,30 -24,30 -24,0 Z';
    ink(c, eye, { fill: '#FFFFFF', line: 6, inside: () => {
      c.fillStyle = '#17110F';
      c.beginPath();
      c.arc(look[0] * 9, 2 + look[1] * 9, 12, 0, 7);
      c.fill();
      c.fillStyle = '#FFFFFF';
      c.beginPath();
      c.arc(look[0] * 9 + 4, -3 + look[1] * 9, 4, 0, 7);
      c.fill();
      if (lid > 0) { const y = mix(-30, 24, lid); c.fillStyle = col.shade; c.fillRect(-30, -40, 60, y + 40); pen(c, new Path2D(`M-30,${y} L30,${y}`), 5); }
    } });
  });
  for (const [s, [o, i]] of [[-1, m.l], [1, m.r]]) pen(c, new Path2D(`M${s * 64},${o} Q${s * 38},${(o + i) / 2 - 7} ${s * 13},${i}`), 13);
  if (m.mouth === 'smirk') { pen(c, 'M-26,46 C0,60 30,54 48,30', 8); pen(c, 'M42,24 C48,24 54,28 56,34', 6); }
  if (m.mouth === 'smile') pen(c, 'M-30,40 C-14,60 14,60 30,40', 8);
  if (m.mouth === 'flat') pen(c, 'M-24,48 L26,46', 8);
  if (m.mouth === 'wavy') pen(c, 'M-34,48 l11,-10 l11,10 l11,-10 l11,10 l11,-10 l11,10', 7);
  if (m.mouth === 'o') ink(c, 'M-13,50 a13,17 0 1,0 26,0 a13,17 0 1,0 -26,0 Z', { fill: '#4A0A0E', line: 6 });
  if (m.mouth === 'grin') ink(c, 'M-40,28 C-20,36 20,36 40,28 C38,66 -38,66 -40,28 Z', { fill: '#FFFFFF', line: 6, inside: () => pen(c, 'M-18,28 V66 M0,30 V66 M18,28 V66', 3, '#B9AFAA') });
  if (m.mouth === 'teeth') ink(c, 'M-38,34 Q0,24 38,34 L34,58 Q0,66 -34,58 Z', { fill: '#FFFFFF', line: 6, inside: () => pen(c, 'M-20,26 V66 M0,26 V66 M20,26 V66 M-40,46 H40', 3.5, '#8D817C') });
  if (m.mouth === 'yell') ink(c, 'M-42,28 Q0,14 42,28 C50,78 -50,78 -42,28 Z', { fill: '#4A0A0E', line: 6, inside: () => { paint(c, 'M-44,10 H44 V36 Q0,28 -44,36 Z', '#FFFFFF'); paint(c, 'M-26,76 C-20,52 20,52 26,76 Z', '#FF7C74'); pen(c, 'M-20,18 V34 M0,16 V32 M20,18 V34', 3, '#B9AFAA'); } });
}
const BALL = 'M-94,38 C-108,-40 -62,-102 0,-102 C62,-102 108,-40 94,38 C84,92 -84,92 -94,38 Z';
export function ball(c, mood, { q = 0.35, gear = [], beard = 0, ...face } = {}) {
  const col = tint(q);
  ink(c, BALL, { fill: col.body, inside: () => {
    paint(c, 'M-110,62 C-40,92 60,74 84,-30 C90,-60 78,-90 60,-110 L130,-110 L130,120 L-110,120 Z', col.shade);
    pen(c, 'M-76,-22 C-72,-52 -58,-72 -36,-84', 10, col.light);
  } });
  if (beard > 0) ink(c, new Path2D(`M-86,18 C-60,30 -46,22 -30,26 C-10,32 12,32 32,26 C48,22 62,30 86,18 C92,70 ${50},${90 + 60 * beard} 4,${92 + 150 * beard} C-46,${90 + 60 * beard} -92,70 -86,18 Z`), { fill: '#EDEFF2', line: 6, inside: () => pen(c, new Path2D(`M-44,60 C-36,90 -24,110 -10,${120 + 60 * beard} M42,60 C36,90 26,110 12,${118 + 60 * beard} M0,66 V${120 + 80 * beard}`), 4, '#B7BDC6') });
  features(c, mood, { q, ...face });
  if (gear.includes('band')) {
    ink(c, 'M-99,-48 C-60,-74 60,-74 99,-48 L88,-76 C52,-102 -52,-102 -88,-76 Z', { fill: '#3ED8E4', line: 6, inside: () => pen(c, 'M-100,-58 C-60,-84 60,-84 100,-58', 5, '#FFFFFF') });
    ink(c, 'M88,-62 L132,-86 L122,-60 L136,-40 Z', { fill: '#3ED8E4', line: 5 });
  }
  if (gear.includes('beanie')) {
    ink(c, 'M-86,-56 C-84,-150 84,-150 86,-56 Z', { fill: '#2F7FD0', line: 6, inside: () => paint(c, 'M30,-150 C60,-120 60,-80 54,-50 L110,-50 L110,-150 Z', '#1F5FA3') });
    ink(c, 'M-98,-48 C-60,-70 60,-70 98,-48 L94,-78 C52,-98 -52,-98 -94,-78 Z', { fill: '#FFFFFF', line: 6 });
    ink(c, 'M-20,-138 a20,20 0 1,0 40,0 a20,20 0 1,0 -40,0 Z', { fill: '#FFFFFF', line: 6 });
  }
  if (gear.includes('nightcap')) {
    ink(c, 'M-86,-54 C-70,-140 20,-176 104,-120 C128,-104 132,-76 124,-52 C108,-88 84,-88 86,-54 Z', { fill: '#5B6BD6', line: 6, inside: () => pen(c, 'M-60,-96 L-28,-60 M-10,-136 L30,-60 M50,-150 L84,-84', 9, '#8E9BF0') });
    ink(c, 'M106,-44 a18,18 0 1,0 36,0 a18,18 0 1,0 -36,0 Z', { fill: '#FFFFFF', line: 6 });
    ink(c, 'M-98,-46 C-60,-66 60,-66 98,-46 L94,-74 C52,-92 -52,-92 -94,-74 Z', { fill: '#FFFFFF', line: 6 });
  }
  if (gear.includes('hat')) {
    ink(c, 'M-54,-84 C-58,-150 -34,-164 0,-150 C34,-164 58,-150 54,-84 Z', { fill: '#8A5A38', line: 6, inside: () => paint(c, 'M-70,-112 H70 V-84 H-70 Z', '#3A2417') });
    ink(c, 'M-104,-78 C-60,-104 60,-104 104,-78 C60,-60 -60,-60 -104,-78 Z', { fill: '#8A5A38', line: 6 });
  }
}
/** Him, small. The middle of the ball is at (x, y); r its radius. arms: [his right (our left), his left]; walk: legs that step. */
export function pip(c, x, y, r, { mood = 'smug', q = 0.35, arms = ['hips', 'hips'], walk = null, legs = walk !== null, rot = 0, squash = 0, front = null, bi = 0, holds = null, ...face } = {}) {
  at(c, x, y, { kx: (r / 100) * (1 - squash), ky: (r / 100) * (1 + squash * 0.8), rot }, () => {
    if (legs) for (const s of [-1, 1]) {
      const a = walk === null ? 0 : Math.sin(walk + (s > 0 ? Math.PI : 0));
      pen(c, new Path2D(`M${s * 30},74 L${s * 32 + a * 26},${134 - Math.max(0, a) * 10}`), 24);
      pen(c, new Path2D(`M${s * 30},74 L${s * 32 + a * 26},${134 - Math.max(0, a) * 10}`), 12, tint(q).shade);
      at(c, s * 32 + a * 26, 140 - Math.max(0, a) * 10, {}, () => ink(c, 'M-24,8 C-26,-14 24,-14 26,8 Z', { fill: '#FFFFFF', line: 6 }));
    }
    const ends = [-1, 1].map((s, i) => arm(c, s * 84, 26, s, arms[i], { len: 58, w: 20 + bi * 0.5, bi, q }));
    holds?.(ends);
    ball(c, mood, { q, ...face });
    front?.(ends);
  });
}
/** Him after the squeezes. (ax, ay): the spot on the cheek; g 0 to 3: how many reps he has had; floor: where his feet land at 3. */
const STAGES = [[0, 0, 60, 0], [-72, -84, 74, 0.68], [-112, -112, 94, 0.82], [-262, -56, 115, 1]];
export function brute(c, ax, ay, g, { mood = 'push', q = g / 3, k = 1, pump = 0, arms = ['flex', 'flex'], shake = 0, gear = [], floor = 0, ...face } = {}) {
  const i = Math.max(0, Math.min(2, Math.floor(g))), f = g - i, [dx, dy, r, m] = STAGES[i].map((v, n) => mix(v, STAGES[i + 1][n], f)), col = tint(q);
  const legs = floor ? clamp(g - 2) : 0, x = ax + dx * k + shake, y = ay + dy * k, u = (r * k) / 100, bulk = m * (1 + 0.14 * pump);
  if (m > 0.05) {
    const sy = y + 84 * u, sw = 138 * u * bulk, wy = y + mix(80, 236, m) * u, ww = 62 * u * mix(1, bulk, 0.6);
    const body = new Path2D(`M${x - sw},${sy + 12 * u} C${x - sw * 0.8},${sy - 34 * u} ${x + sw * 0.8},${sy - 34 * u} ${x + sw},${sy + 12 * u} C${x + sw * 1.02},${sy + 60 * u} ${x + ww * 1.35},${wy - 50 * u} ${x + ww},${wy} C${x + ww * 0.9},${wy + 44 * u} ${x - ww * 0.9},${wy + 44 * u} ${x - ww},${wy} C${x - ww * 1.35},${wy - 50 * u} ${x - sw * 1.02},${sy + 60 * u} ${x - sw},${sy + 12 * u} Z`);
    const put = (s) => arm(c, x + s * sw * 0.86, sy + 14 * u, s, arms[s < 0 ? 0 : 1], { len: mix(60, 92, m) * u, w: mix(18, 50, m) * u, bi: 44 * u * bulk * m * (1 + 0.25 * pump), q });
    put(-1);
    put(1);
    if (legs > 0) for (const s of [-1, 1]) { // he always skips leg day
      const lx = x + s * 26 * u, foot = mix(wy + 20 * u, floor, legs), d = new Path2D(`M${lx},${wy} Q${lx + s * 12 * u},${(wy + foot) / 2} ${lx + s * 4 * u},${foot - 10 * u}`);
      pen(c, d, 13 * u + 12);
      pen(c, d, 13 * u, col.shade);
      at(c, lx + s * 6 * u, foot, { k: u }, () => ink(c, 'M-26,0 C-28,-24 26,-24 28,0 Z', { fill: '#FFFFFF', line: 6 }));
    }
    ink(c, body, { fill: col.body, line: 7, inside: () => {
      paint(c, new Path2D(`M${x + sw * 0.5},${sy - 60 * u} C${x + sw * 0.62},${sy + 60 * u} ${x + ww * 0.5},${wy - 20 * u} ${x + ww * 0.4},${wy + 100 * u} L${x + sw * 2},${wy + 160 * u} L${x + sw * 2},${sy - 60 * u} Z`), col.shade);
      const chest = sy + 62 * u;
      pen(c, new Path2D(`M${x - sw * 0.78},${chest - 8 * u} C${x - sw * 0.6},${chest + 18 * u} ${x - 16 * u},${chest + 18 * u} ${x},${chest - 6 * u} C${x + 16 * u},${chest + 18 * u} ${x + sw * 0.6},${chest + 18 * u} ${x + sw * 0.78},${chest - 8 * u} M${x},${sy + 14 * u} V${wy}`), 6 * u + 1);
      for (const h of [0.35, 0.68]) pen(c, new Path2D(`M${x - ww * 0.62},${mix(chest + 10 * u, wy, h)} Q${x},${mix(chest + 10 * u, wy, h) + 10 * u} ${x + ww * 0.62},${mix(chest + 10 * u, wy, h)}`), 5 * u + 1);
    } });
  } else for (const s of [-1, 1]) arm(c, x + s * 84 * u, y + 26 * u, s, arms[s < 0 ? 0 : 1], { len: 58 * u, w: 20 * u, bi: 0, q });
  at(c, x, y, { kx: u * (1 + 0.05 * pump), ky: u * (1 - 0.05 * pump) }, () => ball(c, mood, { q, gear, ...face }));
  return { x, y, r: r * k };
}
