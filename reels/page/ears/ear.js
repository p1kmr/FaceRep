// His own ears, cut from his picture and turned around the place where they grow. His face stays the picture it is; only the ears move, and
// they never turn over it. For 061. Spots in picture px (864 x 1536): front = 01-front and its edits, stand = the whole man standing.

import { clamp } from '/page/explain.js';
import { eb } from '/page/kit/base.js';
import { LINE, at, ink, paint, pen } from '/page/cole/ink.js';
import { camera, cole } from '/page/cole/cut.js';
import { body } from '/page/cole/body.js';

const flip = (pts, m) => pts.map(([x, y]) => [m - x, y]);
const L1 = { seam: [[168, 558], [176, 570], [185, 588], [191, 612], [196, 642], [201, 680], [206, 715], [208, 744]], out: [[207, 756], [190, 760], [120, 706], [102, 560], [130, 535], [163, 546]], root: [208, 742] }; // the lobe: turned or bigger, the ear stays outside his face
const L2 = { seam: [[367, 243], [372, 252], [375, 266], [377, 280], [380, 297]], out: [[379, 301], [360, 302], [348, 262], [348, 240], [363, 238]], root: [380, 296] };
const mirrored = ({ seam, out, root }, m) => ({ seam: flip(seam, m), out: flip(out, m), root: [m - root[0], root[1]] });
const SPOTS = { front: { L: L1, R: mirrored(L1, 865), w: 6 }, stand: { L: L2, R: mirrored(L2, 867), w: 2.4 } };
const KEPT = new Map();
const line = (pts) => pts.map((p) => p.join()).join(' L');
/** The picture without its ears (the side of his head gets its line back), and each ear alone. */
function parts(pic, set) {
  const key = pic.src ?? pic;
  if (KEPT.has(key)) return KEPT.get(key);
  const make = (fn) => { const k = Object.assign(document.createElement('canvas'), { width: pic.width, height: pic.height }), g = k.getContext('2d'); fn(g); return k; }, S = SPOTS[set];
  const area = ({ seam, out }) => new Path2D(`M${line(seam)} L${line(out)} Z`);
  const got = {
    bare: make((g) => { g.drawImage(pic, 0, 0); g.globalCompositeOperation = 'destination-out'; g.fill(area(S.L)); g.fill(area(S.R)); g.globalCompositeOperation = 'source-over'; for (const s of [S.L, S.R]) pen(g, new Path2D(`M${line(s.seam)}`), S.w); }),
    ...Object.fromEntries(['L', 'R'].map((q) => [q, make((g) => { g.save(); g.clip(area(S[q])); g.drawImage(pic, 0, 0); g.restore(); pen(g, new Path2D(`M${line(S[q].seam)}`), S.w * 0.8); })])),
  };
  KEPT.set(key, got);
  return got;
}
const REST = { k: 1, rot: 0, kx: 1 };
/** Him with his ears turned. ears: { L, R }, each { k: size, rot: radians, kx: how much of it faces us (0.2 to 1.2) }; over(c, side): drawn on that ear.
 *  hi: his big front picture, whose ears are used in place of the small ones of the standing man (they stay sharp when they grow). */
export function eared(c, pic, cam, ears, { set = 'front', over = null, tip = {}, hi = null } = {}) {
  const P = parts(pic, set), S = SPOTS[set];
  if (set === 'front') cole(c, P.bare, cam, tip); else body(c, P.bare, cam, tip);
  camera(c, cam, () => {
    if (tip.rot) { c.translate(...(tip.pivot ?? [433, 1240])); c.rotate(tip.rot); c.translate(-(tip.pivot ?? [433, 1240])[0], -(tip.pivot ?? [433, 1240])[1]); }
    for (const q of ['L', 'R']) {
      const e = { ...REST, ...ears[q] }, [x, y] = S[q].root;
      at(c, x, y, { kx: e.k * e.kx, ky: e.k, rot: e.rot }, () => { if (hi) { c.scale(0.29, 0.29); lone(c, hi, q); return; } c.translate(-x, -y); c.drawImage(P[q], 0, 0); over?.(c, q); });
    }
  });
}
/** One ear alone, its root at (0, 0), as in his picture. */
export function lone(c, pic, q = 'L') { const S = SPOTS.front[q].root; c.drawImage(parts(pic, 'front')[q], -S[0], -S[1]); }
/** What makes an ear a satellite dish (drawn on it): the arm and its red light. */
export function feed(c, t, q) {
  at(c, q === 'L' ? 0 : 865, 0, { kx: q === 'L' ? 1 : -1, ky: 1 }, () => {
    pen(c, 'M176,662 L112,622 M150,700 L112,622', 9); pen(c, 'M176,662 L112,622 M150,700 L112,622', 4, '#C9D4DD');
    ink(c, 'M98,618 a14,14 0 1 0 28,0 a14,14 0 1 0 -28,0 Z', { fill: (t * 3) % 1 < 0.6 ? '#FF4A3D' : '#8E1F1A', line: 5 });
  });
}
/** A nightcap for an ear (drawn on it); off 0 to 1: it flies away. */
export function nightcap(c, t, q, off = 0) {
  if (off >= 1) return;
  at(c, q === 'L' ? 150 : 715, 572 - 260 * off, { kx: q === 'L' ? 1 : -1, ky: 1, rot: off * 4 * (q === 'L' ? -1 : 1) }, () => {
    const s = 4 * Math.sin(t * 3);
    ink(c, new Path2D(`M38,2 C34,-62 -14,-112 ${-88 + s},-78 C-62,-66 -44,-38 -38,2 Z`), { fill: '#4FB3E8', line: 6, inside: () => { for (let i = 0; i < 4; i++) paint(c, new Path2D(`M${-96 + i * 40},-130 l19,0 l30,150 l-19,0 Z`), '#FFFFFF'); } });
    ink(c, new Path2D(`M${-106 + s},-72 a16,16 0 1 0 32,0 a16,16 0 1 0 -32,0 Z`), { fill: '#FFFFFF', line: 5 });
    ink(c, 'M-38,-9 H38 Q47,-9 47,2 Q47,14 38,14 H-38 Q-47,14 -47,2 Q-47,-9 -38,-9 Z', { fill: '#FFFFFF', line: 6 });
  });
}
/** The two muscles in front of and above each ear, over his picture (picture px): pull 0 to 1, they shorten. show 0 to 1. */
export function pullers(c, cam, show, pull, { faces = true, look = [0, 0] } = {}) {
  if (show <= 0) return;
  camera(c, cam, () => [1, -1].forEach((m) => at(c, m > 0 ? 0 : 865, 0, { kx: m, ky: 1 }, () => {
    const red = (d, fibers) => ink(c, d, { fill: '#E5474B', line: 6, inside: () => { pen(c, fibers, 9, '#F98A80'); pen(c, fibers.replace(/M/g, 'M'), 2.5, '#A8262C'); } });
    at(c, 712, 562, { kx: eb(show) * (1 + 0.14 * pull), ky: eb(show) * (1 - 0.2 * pull), rot: 0.3 }, () => {
      red('M-16,2 C-44,-46 -70,-96 -64,-138 C-30,-164 34,-164 66,-132 C64,-88 40,-40 16,2 C8,12 -8,12 -16,2 Z', 'M-6,-6 C-24,-50 -46,-100 -44,-144 M0,-8 C-4,-60 -8,-110 -8,-156 M6,-6 C16,-60 24,-110 28,-150 M10,-6 C30,-50 48,-96 52,-136');
      ink(c, 'M-18,-4 C-20,14 20,14 18,-4 C10,-14 -10,-14 -18,-4 Z', { fill: '#FFF3E4', line: 5 });
      if (faces) at(c, m < 0 ? 4 : 0, -92, { kx: m, ky: 1, rot: -0.2 * m }, () => { for (const s of [-1, 1]) { ink(c, `M${s * 17 - 13},0 a13,13 0 1 0 26,0 a13,13 0 1 0 -26,0 Z`, { fill: '#FFFFFF', line: 4 }); c.fillStyle = LINE; c.beginPath(); c.arc(s * 17 + look[0] * 5, look[1] * 5, 5.5, 0, 7); c.fill(); } pen(c, pull > 0.5 ? 'M-9,24 h18' : 'M-10,21 Q0,31 10,21', 5); });
    });
    at(c, 676, 618, { kx: eb(show) * (1 - 0.25 * pull), ky: eb(show) * (1 + 0.12 * pull) }, () => {
      red('M6,-18 C-14,-30 -28,-28 -40,-18 C-46,-4 -44,14 -38,22 C-24,28 -10,24 6,16 Z', 'M2,-8 C-14,-18 -28,-18 -44,-10 M2,2 C-16,0 -30,0 -46,4 M2,10 C-14,14 -28,16 -42,16');
    });
  })));
}
/** Sound that arrives at (x, y) from direction a (radians): arcs that run in. */
export function waves(c, t, x, y, a, { n = 3, r0 = 70, gap = 62, w = 13, color = '#3ED8E4', on = 1, span = 0.5 } = {}) {
  if (on <= 0) return;
  for (let i = 0; i < n; i++) {
    const u = (i + 1 - ((t * 1.7) % 1)) / n, r = r0 + u * gap * n;
    c.save(); c.globalAlpha = on * clamp((1 - u) * 3) * clamp(u * n * 2); c.lineCap = 'round';
    for (const [lw, col] of [[w + 9, LINE], [w, color]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.arc(x, y, r, a - span, a + span); c.stroke(); }
    c.restore();
  }
}
