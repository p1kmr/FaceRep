// Cole's bathroom, drawn in code: teal tiles, a shelf, a towel, the counter he stands behind, and the red bowl of ice water on it.
// Scene px (1080 x 1920). Behind him: wall. In front of him: counter, then bowl.back, what is in the water, bowl.front.

import { at, ink, paint, path, pen, rnd } from '/page/cole/ink.js';

const KEPT = {};
const kept = (name, w, h, draw) => {
  if (!KEPT[name]) { KEPT[name] = Object.assign(document.createElement('canvas'), { width: w, height: h }); draw(KEPT[name].getContext('2d')); }
  return KEPT[name];
};
const TILE = 180, PAD = 360;
/** The tiles, the shelf and the towel. dim 0 to 1: the light is off. props: false leaves only the tiles (for close shots). */
export function wall(c, { dim = 0, props = true } = {}) {
  c.drawImage(kept('tiles', 1080 + PAD * 2, 1920 + PAD * 2, (v) => {
    v.fillStyle = '#176A72';
    v.fillRect(0, 0, 1800, 2640);
    for (let j = 0; j < 15; j++) for (let i = -1; i < 11; i++) {
      const x = i * TILE + (j % 2 ? TILE / 2 : 0), y = j * TILE, n = rnd(i * 13 + j * 7 + 3);
      v.fillStyle = n < 0.16 ? '#2E9AA0' : n > 0.86 ? '#237F87' : '#288D94';
      v.beginPath();
      v.roundRect(x + 5, y + 5, TILE - 10, TILE - 10, 14);
      v.fill();
      v.save();
      v.clip();
      paint(v, `M${x},${y + TILE - 26} H${x + TILE} V${y + TILE} H${x} Z`, 'rgba(10, 60, 70, 0.28)');
      v.restore();
      pen(v, `M${x + 24},${y + 46} L${x + 24},${y + 24} L${x + 52},${y + 24}`, 7, 'rgba(255, 255, 255, 0.2)');
    }
  }), -PAD, -PAD);
  if (props) { shelf(c, 66, 742); towel(c, 1000, 640); }
  if (dim > 0) { c.fillStyle = `rgba(14, 18, 54, ${0.72 * dim})`; c.fillRect(-PAD, -PAD, 1080 + PAD * 2, 1920 + PAD * 2); }
}
function shelf(c, x, y) {
  at(c, x, y, {}, () => {
    ink(c, 'M-30,-22 C-34,-60 -30,-96 -26,-112 L34,-112 C38,-96 42,-60 38,-22 Z', { fill: '#F4F1EC', inside: () => paint(c, 'M18,-120 H60 V0 H18 Z', '#CFC8C0') });
    for (const [dx, rot, color] of [[-8, -0.16, '#FF5A4F'], [18, 0.15, '#FFD233']]) at(c, dx, -100, { rot }, () => {
      ink(c, 'M-7,0 L-7,-96 L7,-96 L7,0 Z', { fill: color, line: 5 });
      ink(c, 'M-11,-96 L-11,-138 L13,-138 L13,-96 Z', { fill: '#FFFFFF', line: 5 });
    });
    ink(c, 'M-34,-22 C-36,-52 -32,-84 -28,-104 L36,-104 C40,-84 44,-52 40,-22 Z', { fill: '#F4F1EC', inside: () => paint(c, 'M18,-120 H60 V0 H18 Z', '#CFC8C0') });
    ink(c, 'M-140,-22 H96 V6 H-140 Z', { fill: '#C98A54', inside: () => paint(c, 'M-140,-6 H96 V10 H-140 Z', '#9C6537') });
  });
}
function towel(c, x, y) {
  at(c, x, y, {}, () => {
    pen(c, 'M-62,0 H140', 24);
    pen(c, 'M-62,0 H140', 11, '#D9DEE4');
    ink(c, 'M-44,-14 C-10,-26 80,-24 130,-14 L130,372 C90,384 0,380 -48,370 Z', { fill: '#FFD98A', inside: () => {
      paint(c, 'M36,-30 H140 V400 H60 C44,260 52,120 36,-30 Z', '#EDBE63');
      for (const dy of [300, 326]) paint(c, `M-60,${dy} H140 v12 H-60 Z`, '#FFFFFF');
    } });
  });
}

export const RIM = 1306, WATER = 1322; // the rim's middle, and the water's
/** The counter in front of him. */
export function counter(c) {
  ink(c, 'M-400,1392 H1480 V1508 H-400 Z', { fill: '#F3EBDD', inside: () => {
    paint(c, 'M-400,1470 H1480 V1510 H-400 Z', '#CDBFA9');
    c.fillStyle = 'rgba(120, 90, 60, 0.22)';
    c.beginPath();
    c.ellipse(552, 1470, 330, 34, 0, 0, 7);
    c.fill();
  } });
  ink(c, 'M-400,1508 H1480 V2400 H-400 Z', { fill: '#2C4A66', inside: () => {
    paint(c, 'M-400,1508 H1480 V1536 H-400 Z', '#1E354C');
    for (const x of [-26, 552]) { c.strokeStyle = '#1E354C'; c.lineWidth = 9; c.beginPath(); c.roundRect(x + 34, 1572, 500, 420, 22); c.stroke(); }
  } });
}
export const cubeAt = (c, x, y, k, rot = 0) => at(c, x, y, { k, rot }, () => {
  ink(c, 'M-46,-34 L-20,-54 L50,-48 L50,22 L24,46 L-46,40 Z', { fill: '#CFEFFC', line: 6, inside: () => {
    paint(c, 'M-60,-34 L24,-28 L24,60 L-60,60 Z', '#A6DDF4');
    paint(c, 'M24,-28 L60,-60 L60,60 L24,60 Z', '#72BEE4');
  } });
  pen(c, 'M-32,-14 L-32,10 M-20,-16 L-12,-16', 7, '#FFFFFF');
});
export const bowl = {
  /** The inside of the bowl with the water and the ice that floats in it. */
  back(c, t, { ice = true, low = 0 } = {}) {
    c.fillStyle = '#A81F1C';
    ink(c, path(`M132,${RIM} A412,54 0 1,1 956,${RIM} A412,54 0 1,1 132,${RIM} Z`), { fill: '#8E1A18', line: 8, inside: () => {
      c.fillStyle = '#58B9DE';
      c.beginPath();
      c.ellipse(544, WATER + low, 392, 46, 0, 0, 7);
      c.fill();
      c.strokeStyle = '#A9E3F8';
      c.lineWidth = 6;
      for (const [x, r] of [[330, 60], [700, 82]]) { c.beginPath(); c.ellipse(x + 8 * Math.sin(t * 2 + x), WATER + low + 6, r, 10, 0, 0.3, 2.6); c.stroke(); }
    } });
    if (ice) for (const [x, k, p] of [[230, 0.84, 0], [856, 0.9, 1.6], [360, 0.72, 3], [742, 0.7, 4.1]]) cubeAt(c, x, WATER - 14 + 6 * Math.sin(t * 2.6 + p), k, 0.12 * Math.sin(t * 1.9 + p));
  },
  /** Its front: red enamel, a white rim, a snowflake. */
  front(c, { snow = true } = {}) {
    ink(c, `M132,${RIM} C150,1410 250,1476 372,1486 L716,1486 C838,1476 938,1410 956,${RIM} A412,54 0 0,1 132,${RIM} Z`, { fill: '#E5322D', line: 8, inside: () => {
      paint(c, `M120,1420 C300,1476 800,1476 980,${RIM} L980,1500 L120,1500 Z`, '#B02320');
      pen(c, 'M196,1386 C214,1414 240,1434 262,1444', 13, 'rgba(255, 255, 255, 0.6)');
      if (snow) for (let i = 0; i < 6; i++) at(c, 544, 1424, { rot: (i * Math.PI) / 3 }, () => pen(c, 'M0,0 V-38 M-11,-34 L0,-23 L11,-34', 7, '#FFFFFF'));
    } });
    pen(c, `M132,${RIM} A412,54 0 0,0 956,${RIM}`, 30);
    pen(c, `M132,${RIM} A412,54 0 0,0 956,${RIM}`, 16, '#FFF7F0');
  },
};

// ---- Water ------------------------------------------------------------------------------------------------------------
export const drop = (c, x, y, k, rot = 0, fill = '#9ADCF5') => at(c, x, y, { k, rot }, () => {
  ink(c, 'M0,-30 C10,-12 20,-2 20,12 C20,26 10,34 0,34 C-10,34 -20,26 -20,12 C-20,-2 -10,-12 0,-30 Z', { fill, line: 6, inside: () => paint(c, 'M4,-40 C30,0 20,30 -14,40 L40,40 V-40 Z', '#5FB9DF') });
  pen(c, 'M-9,8 C-9,14 -7,18 -4,20', 5, '#FFFFFF');
});
/** Water thrown up from (x, y): a crown at each side, w from the middle, and drops that fly out. early: how old it already is at at0. */
export function splash(c, t, at0, x, y, { w = 380, h = 150, n = 14, dur = 0.7, early = 0 } = {}) {
  const s = (t - at0 + early) / dur;
  if (t < at0 || s >= 1 || s < 0) return;
  const up = Math.sin(Math.PI * Math.min(1, s * 1.1 + 0.1)), small = w < 200, wide = 210;
  if (small && up > 0.1) for (const m of [-1, 1]) at(c, x, y + 16, { kx: m, ky: 1 }, () => { // a small one: a tongue to each side
    const a = w * 0.95, b = h * up;
    ink(c, new Path2D(`M2,0 C${a * 0.2},${-b * 0.3} ${a * 0.36},${-b * 0.7} ${a * 0.62},${-b} C${a * 0.8},${-b * 1.18} ${a * 1.02},${-b * 0.98} ${a * 0.86},${-b * 0.8} C${a * 0.7},${-b * 0.55} ${a * 0.66},${-b * 0.3} ${a * 0.78},0 Z`), { fill: '#A9E3F8', line: 6, inside: () => paint(c, new Path2D(`M${a * 0.36},10 C${a * 0.4},${-b * 0.4} ${a * 0.6},${-b * 0.8} ${a * 1.1},${-b} L${a * 1.1},10 Z`), '#62BCE3') });
  });
  if (!small && up > 0.12) for (const m of [-1, 1]) at(c, x + m * (w - wide * 0.55), y + 14, { kx: m, ky: 1 }, () => { c.transform(1, 0, -0.24, 1, 0, 0); // one shape with three round tongues, the middle one the highest
    const P = [[-0.36, 0.62], [0.02, 1], [0.40, 0.7]].map(([a, b]) => [a * wide + 16 * s, -h * up * b]), q = wide * 0.07 + 5;
    let d = `M${-wide * 0.62},0 `;
    P.forEach(([px, py], i) => {
      const x0 = i ? (P[i - 1][0] + px) / 2 : -wide * 0.62, x1 = i < 2 ? (px + P[i + 1][0]) / 2 : wide * 0.66, y1 = i < 2 ? -h * up * 0.3 : 0;
      d += `C${x0 + q},${py * 0.35} ${px - q * 0.7},${py * 0.5} ${px - q},${py + q} C${px - q * 1.1},${py - q * 0.9} ${px + q * 1.5},${py - q * 0.9} ${px + q * 1.2},${py + q} C${px + q},${py * 0.5} ${x1 - q * 0.6},${py * 0.35} ${x1},${y1} `;
    });
    ink(c, new Path2D(`${d}Z`), { fill: '#A9E3F8', line: 7, inside: () => {
      P.forEach(([px, py]) => { paint(c, new Path2D(`M${px + q * 0.3},${py - q} C${px + q * 0.2},${py * 0.4} ${px + q},0 ${px + q * 1.4},10 L${px + q * 3},10 L${px + q * 2.2},${py - q} Z`), '#62BCE3'); pen(c, new Path2D(`M${px - q * 0.35},${py + q * 0.9} L${px - q * 0.3},${py * 0.62}`), 6, '#FFFFFF'); });
    } });
  });
  for (let i = 0; i < n; i++) {
    const m = i % 2 ? 1 : -1, vx = m * (w * (0.55 + 0.9 * rnd(i + 5))), vy = h * (2.6 + 2.8 * rnd(i + 31)), q = s * dur * 1.7;
    const dx = x + m * w * 0.72 + vx * q, dy = y - vy * q + 1150 * q * q;
    if (dy < y + 30) drop(c, dx, dy, (0.42 + 0.5 * rnd(i + 60)) * (1 - 0.3 * s), Math.atan2(-vy + 2300 * q, vx) + Math.PI / 2 + Math.PI);
  }
}
/** Bubbles that come up through the water while his head is in it. */
export function bubbles(c, t, x, y, { n = 7, k = 1, w = 300 } = {}) {
  for (let i = 0; i < n; i++) {
    const s = ((t * 2.4 + rnd(i) * 3) % 1 + 1) % 1, bx = x + (rnd(i + 9) - 0.5) * 2 * w, r = (12 + 16 * rnd(i + 20)) * k * Math.min(1, s * 3);
    c.save();
    c.fillStyle = 'rgba(214, 243, 255, 0.92)';
    c.strokeStyle = '#24140D';
    c.lineWidth = 5;
    c.beginPath();
    c.arc(bx, y - 44 * s, s > 0.92 ? r * 1.25 : r, 0, 7);
    c.fill();
    c.stroke();
    c.restore();
    pen(c, `M${bx - r * 0.45},${y - 44 * s - r * 0.1} Q${bx - r * 0.4},${y - 44 * s - r * 0.5} ${bx},${y - 44 * s - r * 0.55}`, 4, '#FFFFFF');
  }
}
/** Drops that run off his chin and jaw, at the sides only. */
export function drips(c, t, list, to) {
  for (const [i, [x, y]] of list.entries()) {
    const s = ((t * 1.5 + rnd(i + 3)) % 1 + 1) % 1;
    if (s < 0.3) drop(c, x, y, 0.5 * (s / 0.3));
    else drop(c, x, y + (to - y) * ((s - 0.3) / 0.7) ** 2, 0.5);
  }
}
