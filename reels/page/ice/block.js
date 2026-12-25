// Ice, drawn in code: the block he comes out in, its cracks, the pieces it flies into, and the square chin that isn't his.
// The front face stays almost clear where his face is; every glint, crack, bubble and frost crystal is kept beside it.

import { clamp } from '/page/explain.js';
import { eo } from '/page/kit/base.js';
import { LINE, at, ink, paint, path, pen, rnd } from '/page/cole/ink.js';

const L = 146, R = 890, T = 262, B = 1336, D = 68; // the front face, and how deep the side and the top go
export const FRONT = `M${L + 26},${T} L${R - 22},${T + 3} L${R},${T + 26} L${R + 3},${B - 30} L${R - 20},${B} L${L + 30},${B - 2} L${L - 4},${B - 26} L${L},${T + 24} Z`;
const TOP = `M${L + 26},${T} L${L + 26 + D * 0.7},${T - D} L${R + D - 34},${T - D + 4} L${R - 22},${T + 3} Z`;
const SIDE = `M${R - 22},${T + 3} L${R + D - 34},${T - D + 4} L${R + D},${T - D + 30} L${R + D + 2},${B - 84} L${R - 20},${B} L${R + 3},${B - 30} L${R},${T + 26} Z`;
export const HULL = `M${L + 26},${T} L${L + 26 + D * 0.7},${T - D} L${R + D - 34},${T - D + 4} L${R + D},${T - D + 30} L${R + D + 2},${B - 84} L${R - 20},${B} L${L + 30},${B - 2} L${L - 4},${B - 26} L${L},${T + 24} Z`;
const IN = 38, INNER = `M${L + IN + 18},${T + IN} H${R - IN - 18} L${R - IN},${T + IN + 18} V${B - IN - 18} L${R - IN - 18},${B - IN} H${L + IN + 18} L${L + IN},${B - IN - 18} V${T + IN + 18} Z`;

// Frost: ferns that grow in from the edges.
function fern(c, x, y, a, len, w = 5) {
  const to = (d, ang, [fx, fy] = [x, y]) => [fx + Math.cos(ang) * d, fy + Math.sin(ang) * d];
  let d = `M${x},${y} L${to(len, a).join()} `;
  for (const f of [0.25, 0.45, 0.65, 0.82]) for (const m of [-1, 1]) { const p = to(len * f, a); d += `M${p.join()} L${to(len * 0.46 * (1.1 - f), a + m * 0.95, p).join()} `; }
  pen(c, d, w, 'rgba(255, 255, 255, 0.92)');
}
const FERNS = [[L, 640, -0.1, 84], [L, 1010, 0.2, 92], [L, 1130, -0.35, 124], [L + 60, B, -1.2, 130], [L + 190, B, -1.7, 90], [R - 150, B, -1.35, 84], [R, 610, 3.3, 84], [R - 70, T, 1.9, 74], [L + 70, T, 1.2, 74]];
const BUBBLES = [[212, 760, 15], [240, 716, 9], [206, 690, 6], [766, 1010, 11], [790, 968, 7], [838, 940, 14], [826, 884, 7], [846, 836, 10], [250, 1096, 10], [226, 1056, 6], [300, 1240, 8], [214, 566, 8]];

/** The ice behind him, inside the block: never the wall. */
export function inside(c) {
  c.save();
  c.clip(path(HULL));
  const g = c.createLinearGradient(L, T, R, B);
  [[0, '#B9E6F9'], [0.45, '#86CDEF'], [1, '#4FA6DA']].forEach(([a, color]) => g.addColorStop(a, color));
  c.fillStyle = g;
  c.fillRect(L - 20, T - D - 10, R - L + D + 40, B - T + D + 60);
  // facets deep in the ice, then the milky heart that every ice block has
  for (const [d, color] of [['M146,262 L420,262 L262,640 L146,800 Z', 'rgba(255, 255, 255, 0.30)'], ['M420,262 L890,262 L890,560 L640,420 Z', 'rgba(40, 130, 196, 0.24)'], ['M146,800 L262,640 L330,1010 L146,1180 Z', 'rgba(40, 130, 196, 0.22)'], ['M890,560 L780,900 L890,1120 Z', 'rgba(255, 255, 255, 0.26)'], ['M780,900 L890,1120 L890,1336 L700,1336 Z', 'rgba(24, 104, 172, 0.28)'], ['M146,1180 L330,1010 L380,1336 L146,1336 Z', 'rgba(255, 255, 255, 0.22)']]) paint(c, d, color);
  const m = c.createRadialGradient(540, 760, 60, 540, 760, 520);
  [[0, 'rgba(244, 252, 255, 0.95)'], [0.55, 'rgba(224, 245, 254, 0.62)'], [1, 'rgba(200, 236, 252, 0)']].forEach(([a, color]) => m.addColorStop(a, color));
  c.fillStyle = m;
  c.fillRect(L, T, R - L, B - T);
  c.restore();
}
/** The block's own front, over whatever is in it. shine 0 to 1: a glint runs down its sides. */
export function block(c, t, { shine = 0 } = {}) {
  c.save();
  c.clip(path(HULL));
  const g = c.createRadialGradient(540, 860, 230, 540, 860, 640);
  g.addColorStop(0, 'rgba(170, 226, 250, 0.10)');
  g.addColorStop(0.45, 'rgba(130, 208, 246, 0.20)');
  g.addColorStop(1, 'rgba(90, 184, 236, 0.46)');
  c.fillStyle = g;
  c.fill(path(FRONT));
  // the chiselled edge: light from the top left, so the right and the bottom are deeper
  const rim = (d, color) => paint(c, d, color);
  rim(`M${L},${T} H${R} L${R - IN},${T + IN + 18} L${R - IN - 18},${T + IN} H${L + IN + 18} L${L + IN},${T + IN + 18} Z`, 'rgba(240, 252, 255, 0.72)');
  rim(`M${L - 6},${T} L${L + IN},${T + IN + 18} V${B - IN - 18} L${L - 6},${B} Z`, 'rgba(214, 243, 255, 0.62)');
  rim(`M${R + 6},${T} L${R - IN},${T + IN + 18} V${B - IN - 18} L${R + 6},${B} Z`, 'rgba(70, 160, 214, 0.5)');
  rim(`M${L - 6},${B + 4} L${L + IN},${B - IN - 18} L${L + IN + 18},${B - IN} H${R - IN - 18} L${R - IN},${B - IN - 18} L${R + 6},${B + 4} Z`, 'rgba(70, 160, 214, 0.55)');
  paint(c, TOP, '#EAF9FF');
  paint(c, `M${L + 250},${T} l48,${-D} h120 l-48,${D} Z M${L + 420},${T} l48,${-D} h36 l-48,${D} Z`, '#FFFFFF');
  paint(c, SIDE, '#66B7E2');
  paint(c, `M${R - 10},${T + 180} l${D},-52 v150 l${-D},52 Z M${R - 10},${T + 620} l${D},-52 v60 l${-D},52 Z`, '#8FD0EF');
  // two glints across the corners he isn't in
  c.save();
  c.clip(path(FRONT));
  paint(c, `M${L},790 L${L},620 L${L + 110},${T + 256} L${L + 176},${T + 256} Z M${L},850 L${L},820 L${L + 186},${T + 256} L${L + 200},${T + 256} Z`, 'rgba(255, 255, 255, 0.5)');
  paint(c, `M${R},1010 L${R},1100 L${R - 150},${B} L${R - 214},${B} Z`, 'rgba(255, 255, 255, 0.34)');
  if (shine > 0 && shine < 1) for (const [x0, x1] of [[L, 306], [782, R]]) { // one long glint runs down both sides, never over his face
    c.save();
    c.beginPath();
    c.rect(x0, T, x1 - x0, B - T);
    c.clip();
    const y = T - 200 + (B - T + 400) * shine;
    paint(c, `M${L},${y + 150} L${R},${y - 250} L${R},${y - 130} L${L},${y + 270} Z`, 'rgba(255, 255, 255, 0.6)');
    c.restore();
  }
  c.restore();
  FERNS.forEach((f) => fern(c, ...f));
  for (const [x, y, r] of BUBBLES) {
    const by = y - 3 * Math.sin(t * 1.4 + x);
    c.fillStyle = 'rgba(235, 250, 255, 0.55)';
    c.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    c.lineWidth = 4;
    c.beginPath();
    c.arc(x, by, r, 0, 7);
    c.fill();
    c.stroke();
  }
  c.restore();
  pen(c, INNER, 5, 'rgba(255, 255, 255, 0.85)');
  pen(c, `M${L + 26},${T} L${R - 22},${T + 3} L${R},${T + 26} L${R + 3},${B - 30} M${R - 22},${T + 3} L${R + D - 34},${T - D + 4}`, 6, '#FFFFFF');
  pen(c, HULL, 9);
  for (const [x, len] of [[L + 70, 34], [R - 60, 40]]) ink(c, `M${x - 17},${B - 4} L${x},${B + len} L${x + 17},${B - 4} Z`, { fill: '#CFEFFC', line: 6 }); // icicles
}

// Three cracks, each round his face: [points, when it starts (0 the first hit, 1 the second)].
const CRACKS = [
  [[[862, 262], [806, 392], [850, 470], [792, 566], [838, 668], [800, 742]], 0], [[[850, 470], [890, 520]], 0], [[[806, 392], [700, 430], [640, 392]], 0.6],
  [[[146, 1180], [232, 1130], [214, 1010], [290, 940], [250, 830]], 1], [[[232, 1130], [330, 1206], [420, 1196], [520, 1262], [660, 1218], [742, 1290], [890, 1190]], 1], [[[330, 1206], [300, 1336]], 1.2], [[[660, 1218], [690, 1336]], 1.2],
  [[[838, 668], [890, 700]], 1], [[[146, 420], [226, 474], [206, 560], [262, 640]], 1.3], [[[226, 474], [330, 440], [420, 486]], 1.4],
];
/** p: 0 no crack, 1 the first ones are there, 2 the second ones too. */
export function cracks(c, p) {
  c.save();
  c.lineJoin = 'miter';
  c.lineCap = 'butt';
  for (const [pts, from] of CRACKS) {
    const k = eo((p - from) / 0.6);
    if (k <= 0) continue;
    const total = pts.length - 1, upto = k * total;
    c.beginPath();
    c.moveTo(...pts[0]);
    for (let i = 1; i <= total; i++) { const f = clamp(upto - i + 1); if (f > 0) c.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f); }
    c.strokeStyle = '#FFFFFF';
    c.lineWidth = 20;
    c.stroke();
    c.strokeStyle = '#2C6E9E';
    c.lineWidth = 8;
    c.stroke();
  }
  c.restore();
}

export const shard = (c, x, y, k, rot, n = 0) => at(c, x, y, { k, rot }, () => {
  const d = ['M-50,-30 L10,-58 L52,-8 L20,52 L-38,34 Z', 'M-30,-60 L34,-30 L42,40 L-20,56 L-46,4 Z', 'M-60,10 L-8,-50 L58,-20 L30,44 Z', 'M0,-62 L36,20 L-10,60 L-40,16 Z'][n % 4];
  ink(c, d, { fill: '#BFE8FA', line: 7 / Math.max(0.5, k), inside: () => { paint(c, 'M0,-80 L80,-60 L80,80 L-40,80 L16,0 Z', '#7CC6EA'); paint(c, 'M-60,-60 L0,-60 L-24,10 L-60,20 Z', '#F2FCFF'); } });
});
const PIECES = Array.from({ length: 46 }, (_, i) => { // all round the block's edge
  const u = i / 46 * 2 * (744 + 1074), x = u < 744 ? L + u : u < 1818 ? R : u < 2562 ? R - (u - 1818) : L, y = u < 744 ? T : u < 1818 ? T + u - 744 : u < 2562 ? B : B - (u - 2562);
  const jx = x + (rnd(i) - 0.5) * 90, jy = y + (rnd(i + 70) - 0.5) * 90, a = Math.atan2(jy - 800, jx - 540);
  return { x: jx, y: jy, vx: Math.cos(a) * (700 + 900 * rnd(i + 140)) + Math.sign(jx - 540) * 260, vy: Math.sin(a) * (520 + 700 * rnd(i + 200)) - 420, k: 0.5 + 1.1 * rnd(i + 260) ** 1.5, spin: (rnd(i + 300) - 0.5) * 16 };
});
/** The block flies apart. behind: the pieces that are over him now go behind him; call it once before him and once after. */
export function pieces(c, t, at0, behind) {
  const s = t - at0;
  if (s < 0 || s > 1.1) return;
  PIECES.forEach((p, i) => {
    const x = p.x + p.vx * s, y = p.y + p.vy * s + 1700 * s * s, r = 66 * p.k, over = x + r > 262 && x - r < 818 && y + r > 420 && y - r < 1230;
    if (over === behind) shard(c, x, y, p.k, p.spin * s + i, i);
  });
}
/** A burst of white behind him when it goes. */
export function boom(c, t, at0, x = 540, y = 800) {
  const s = (t - at0) / 0.4;
  if (s < 0 || s >= 1) return;
  let d = '';
  for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2, r = (i % 2 ? 0.7 : 1) * (430 + 560 * eo(s)) * (0.9 + 0.2 * rnd(i)); d += `${i ? 'L' : 'M'}${x + Math.cos(a) * r},${y + Math.sin(a) * r * 1.2} `; }
  c.save();
  c.globalAlpha = 1 - s * s;
  c.fillStyle = '#E6F8FF';
  c.fill(new Path2D(`${d}Z`));
  c.restore();
}

// The chin of a comic book hero, in ice: picture px of 01-front, so it is drawn inside his own camera. It starts under his mouth.
const CHIN = 'M178,776 C188,850 204,892 262,914 C330,926 536,926 604,914 C662,892 678,850 688,776 L722,800 L716,960 L700,1086 L640,1136 L474,1136 L433,1112 L392,1136 L226,1136 L166,1086 L150,960 L144,800 Z';
const LEFT = 'M100,800 H433 L412,960 L452,1020 L424,1080 L433,1200 H100 Z', RIGHT = 'M760,800 H433 L412,960 L452,1020 L424,1080 L433,1200 H760 Z';
function chinPiece(c) {
  ink(c, CHIN, { fill: 'rgba(150, 214, 243, 0.90)', line: 9, inside: () => {
    paint(c, 'M150,1050 L238,1074 H628 L720,1050 V1160 H150 Z', 'rgba(66, 156, 212, 0.85)');
    paint(c, 'M690,760 L740,800 V1100 L628,1074 L612,940 L664,890 Z', 'rgba(84, 172, 222, 0.8)');
    paint(c, 'M176,760 L204,890 L254,940 L238,1074 L140,1050 V780 Z', 'rgba(240, 252, 255, 0.9)');
    paint(c, 'M330,938 H400 L356,1064 H288 Z M424,938 H446 L402,1064 H380 Z', 'rgba(255, 255, 255, 0.75)');
    pen(c, 'M433,1040 C426,1066 440,1086 433,1120', 10, '#2C6E9E'); // the hero's dimple
  } });
  pen(c, 'M196,884 L254,942 L238,1074 L226,1130 M670,884 L612,942 L628,1074 L640,1130 M254,942 C340,954 526,954 612,942 M238,1074 H628', 5, 'rgba(255, 255, 255, 0.95)');
}
/** p 0 to 1: it is there; crack 0 to 1; fall: seconds since it broke (its halves drop, one to each side). */
export function iceChin(c, { crack = 0, fall = -1 } = {}) {
  if (fall < 0) {
    chinPiece(c);
    if (crack > 0) { pen(c, 'M433,918 L412,960 L452,1020 L424,1080 L433,1130', 16 * crack, '#FFFFFF'); pen(c, 'M433,918 L412,960 L452,1020 L424,1080 L433,1130', 6 * crack, '#2C6E9E'); }
    return;
  }
  for (const [m, half] of [[-1, LEFT], [1, RIGHT]]) at(c, 433 + m * (30 + 420 * fall), 1010 + 1500 * fall * fall - 60 * fall, { rot: m * fall * 2.4 }, () => {
    c.translate(-433, -1010);
    c.clip(path(half));
    chinPiece(c);
    pen(c, 'M433,918 L412,960 L452,1020 L424,1080 L433,1130', 9, LINE);
  });
}
