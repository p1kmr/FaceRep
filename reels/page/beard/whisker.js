// One hair of his beard as a somebody: eyes, a mouth, two thin arms, and (after the razor) a flat tip. It can be pumped up like a balloon, wear a
// flat-top haircut or a Viking helmet, and lift a very small barbell. For 060; foot at (0, 0), h tall at k 1.

import { clamp } from '/page/explain.js';
import { eb, mix } from '/page/kit/base.js';
import { LINE, at, ink, paint, pen, rnd } from '/page/cole/ink.js';
import { camera } from '/page/cole/cut.js';

const BROWN = '#5B3724', LIGHT = '#8E5C3E', DEEP = '#3A2115', PALE = '#D9A878';
const FLAT = 0.8; // where the razor goes through it
const half = (u, w) => (17 + 3.5 * Math.sin(Math.PI * clamp(u * 1.15))) * (1 - clamp(u) ** 3.2) ** 0.8 + (w - 1) * 27 * Math.exp(-(((u - 0.45) / 0.19) ** 2)); // pumped up: all chest, no waist
const spine = (u, h, lean) => [lean * (2.2 * clamp(u) ** 3 - 0.55 * Math.sin(Math.PI * clamp(u))), -h * u]; // a hair is never straight
/** Its outline up to u = top (1: the point). */
function shape(h, w, lean, top) {
  const n = 16, L = [], R = [];
  for (let i = 0; i <= n; i++) { const u = mix(-0.05, top, i / n), [x, y] = spine(u, h, lean), r = half(u, w); L.push(`${(x - r).toFixed(1)},${y.toFixed(1)}`); R.unshift(`${(x + r).toFixed(1)},${y.toFixed(1)}`); }
  return new Path2D(`M${L.join(' L')} L${R.join(' L')} Z`);
}
const disc = (x, y, r) => new Path2D(`M${x - r},${y} a${r},${r} 0 1 0 ${2 * r},0 a${r},${r} 0 1 0 ${-2 * r},0 Z`);

/** arms: [left, right], each 'flex', null (none) or [x, y] of its hand from its shoulder. hold(c): drawn in the middle between both hands. */
export function whisker(c, t, x, y, { k = 1, h = 160, w = 1, lean = 22, cut = 0, hairdo = 0, eyes = 'open', look = [0, 0], mouth = 'smile', arms = null, hold = null, helmet = 0, rot = 0, halo = 0, squash = 0, root = '#D08A66' } = {}) {
  at(c, x, y, { kx: k * (1 + squash * 0.5), ky: k * (1 - squash), rot }, () => {
    const top = cut ? FLAT : 1, d = shape(h, w, lean, top), sh = 0.36, [sx, sy] = spine(sh, h, lean), r = half(sh, w);
    const limb = (m, a) => {
      const S = [sx + m * (r - 4), sy], big = clamp(w - 1);
      if (a === 'flex') {
        const E = [S[0] + m * (46 + 22 * big), sy + 8], H = [E[0] - m * 10, sy - 48 - 22 * big], p = `M${S} L${E} L${H}`;
        if (halo) pen(c, new Path2D(p), 30, '#FFFFFF');
        pen(c, new Path2D(p), 17); pen(c, new Path2D(p), 8, LIGHT);
        ink(c, new Path2D(`M${S[0] + m * 6},${sy - 2} Q${(S[0] + E[0]) / 2},${sy - 24 - 40 * big} ${E[0] - m * 4},${sy + 2} Q${(S[0] + E[0]) / 2},${sy + 14} ${S[0] + m * 6},${sy - 2} Z`), { fill: LIGHT, line: 5 });
        ink(c, disc(H[0], H[1] - 8, 13), { fill: '#FFFFFF', line: 4.5 });
        return;
      }
      const H = [S[0] + a[0], S[1] + a[1]], p = `M${S} Q${(S[0] + H[0]) / 2 + m * 16},${(S[1] + H[1]) / 2 + 14} ${H}`;
      if (halo) pen(c, new Path2D(p), 26, '#FFFFFF');
      pen(c, new Path2D(p), 13); pen(c, new Path2D(p), 5.5, LIGHT);
      ink(c, disc(H[0], H[1], 12), { fill: '#FFFFFF', line: 4.5 });
    };
    if (root && !halo) ink(c, 'M-34,3 C-26,-13 26,-13 34,3 C24,12 -24,12 -34,3 Z', { fill: root, line: 5 }); // the skin it comes out of
    if (halo) pen(c, d, 7 + halo, '#FFFFFF');
    if (arms) [-1, 1].forEach((m, i) => arms[i] && limb(m, arms[i]));
    ink(c, d, { fill: BROWN, line: 6.5, inside: () => {
      const side = (q, from, to) => Array.from({ length: 12 }, (_, i) => { const u = mix(from, to, i / 11), [x, y] = spine(u, h, lean); return `${(x + q * half(u, w)).toFixed(1)},${y.toFixed(1)}`; });
      paint(c, new Path2D(`M${side(0.42, -0.05, 1).join(' L')} L${lean + 160},${-h} L160,20 Z`), DEEP);
      pen(c, new Path2D(`M${side(-0.55, 0.06, 0.88).join(' L')}`), 5 + 4 * (w - 1), LIGHT);
      pen(c, new Path2D(`M${side(0.1, 0.02, 0.24).join(' L')}`), 3.5, LIGHT);
    } });
    const [tx, ty] = spine(top, h, lean), tr = half(top, w);
    if (cut && !hairdo) ink(c, new Path2D(`M${tx - tr},${ty} a${tr},5 0 1 0 ${2 * tr},0 a${tr},5 0 1 0 ${-2 * tr},0 Z`), { fill: PALE, line: 5 }); // the flat tip
    if (hairdo) { // an 80s flat-top, as wide as it is proud
      const g = eb(hairdo), W = 34, H = 40 * g;
      if (halo) pen(c, new Path2D(`M${tx - W},${ty + 4} L${tx - W - 5},${ty - H} H${tx + W + 5} L${tx + W},${ty + 4} Z`), 7 + halo, '#FFFFFF');
      ink(c, new Path2D(`M${tx - W},${ty + 6} L${tx - W - 6},${ty - H} H${tx + W + 6} L${tx + W},${ty + 6} Z`), { fill: '#1F120B', line: 6.5, inside: () => { for (let i = -3; i <= 3; i++) pen(c, new Path2D(`M${tx + i * 10},${ty + 2} L${tx + i * 11},${ty - H + 6}`), 3, '#6B4530'); } });
    }
    const [fx, fy] = spine(0.56, h, lean), q = 1 + 0.5 * clamp(w - 1);
    for (const s of [-1, 1]) {
      const px = fx + s * 12.5 * q, R = (eyes === 'shock' ? 14.5 : 12) * q;
      if (eyes === 'happy') pen(c, new Path2D(`M${px - 9},${fy + 4} Q${px},${fy - 10} ${px + 9},${fy + 4}`), 5.5, '#FFFFFF');
      else if (eyes === 'shut') pen(c, new Path2D(`M${px - 9},${fy - 2} Q${px},${fy + 8} ${px + 9},${fy - 2}`), 5.5, '#FFFFFF');
      else {
        ink(c, disc(px, fy, R), { fill: '#FFFFFF', line: 4 });
        paint(c, disc(px + look[0] * 5 * q, fy + look[1] * 5 * q, (eyes === 'shock' ? 4 : 6) * q), LINE);
        if (eyes === 'cool') { paint(c, new Path2D(`M${px - R - 1},${fy - 1} V${fy - R - 3} H${px + R + 1} V${fy - 1} Z`), BROWN); pen(c, new Path2D(`M${px - R},${fy - 1} H${px + R}`), 4.5); }
      }
    }
    const my = fy + 28 * q;
    if (mouth === 'smile') pen(c, new Path2D(`M${fx - 10},${my - 4} Q${fx},${my + 8} ${fx + 10},${my - 4}`), 5.5, '#FFFFFF');
    else if (mouth === 'flat') pen(c, new Path2D(`M${fx - 9},${my} h18`), 5.5, '#FFFFFF');
    else if (mouth === 'sad') pen(c, new Path2D(`M${fx - 10},${my + 6} Q${fx},${my - 7} ${fx + 10},${my + 6}`), 5.5, '#FFFFFF');
    else if (mouth === 'grin') ink(c, new Path2D(`M${fx - 14 * q},${my - 6} H${fx + 14 * q} Q${fx + 10 * q},${my + 11 * q} ${fx},${my + 11 * q} Q${fx - 10 * q},${my + 11 * q} ${fx - 14 * q},${my - 6} Z`), { fill: '#FFFFFF', line: 4 });
    else ink(c, disc(fx, my + 1, 8.5 * q), { fill: '#3A1712', line: 4, color: '#FFFFFF' });
    if (helmet > 0) at(c, tx, ty + 24, { k: eb(helmet) }, () => horns(c));
    if (hold && arms) at(c, sx + (arms[0][0] + arms[1][0]) / 2, sy + (arms[0][1] + arms[1][1]) / 2, {}, () => hold(c));
  });
}
/** The helmet, its rim's middle at (0, 0). */
export function horns(c) {
  for (const m of [-1, 1]) ink(c, `M${m * 30},-22 C${m * 58},-20 ${m * 74},-40 ${m * 66},-78 C${m * 92},-46 ${m * 78},0 ${m * 34},-2 Z`, { fill: '#FFF3D2', line: 5.5 });
  ink(c, 'M-38,0 C-40,-58 40,-58 38,0 Z', { fill: '#B7C4CF', line: 6, inside: () => { paint(c, 'M10,-60 H50 V10 H18 Z', '#8495A3'); paint(c, 'M-6,-60 H6 V4 H-6 Z', '#D9A441'); } });
  ink(c, 'M-43,-8 H43 V8 H-43 Z', { fill: '#D9A441', line: 5.5 });
}
/** A builder's level, lying flat, its middle at (0, 0): the bubble is where it should be. */
export function level(c, t) {
  ink(c, 'M-112,-26 H112 Q118,-26 118,-20 V20 Q118,26 112,26 H-112 Q-118,26 -118,20 V-20 Q-118,-26 -112,-26 Z', { fill: '#FFC83A', inside: () => paint(c, 'M-130,8 H130 V40 H-130 Z', '#DE9A1C') });
  ink(c, 'M-44,-13 H44 V13 H-44 Z', { fill: '#C6F25C', line: 5, inside: () => paint(c, disc(5 * Math.exp(-t * 3) * Math.sin(t * 16) * 4, -1, 10), '#F7FFE2') });
  pen(c, 'M-16,-12 V12 M16,-12 V12', 4);
}
/** A barbell for one hair. */
export function tinyBar(c) {
  pen(c, 'M-62,0 H62', 12); pen(c, 'M-62,0 H62', 5, '#C9D4DD');
  for (const m of [-1, 1]) for (const [q, H] of [[52, 24], [66, 17]]) ink(c, `M${m * q - 7},${-H} h14 v${2 * H} h-14 Z`, { fill: '#E5322D', line: 5 });
}

// ---- stubble on his own picture (01-front, picture px): cheeks, moustache, jaw and chin, his lips free ------------------------------------
const EDGE = [[433, 772], [500, 770], [556, 790], [604, 786], [645, 742], [656, 770], [652, 832], [626, 872], [570, 932], [516, 974], [480, 982], [433, 984]];
const both = (r) => [...r, ...r.slice(0, -1).reverse().map(([x, y]) => [866 - x, y])];
const LIPS = 'M433,790 C405,782 372,794 316,820 C330,852 380,874 433,874 C486,874 536,852 550,820 C494,794 461,782 433,790 Z';
let AREA = null, DOTS = null;
export function stubble(c, cam, a = 1) {
  if (a <= 0) return;
  if (!AREA) {
    AREA = new Path2D(`M${both(EDGE).join(' L')} Z ${LIPS}`);
    let d = '';
    for (let i = 0; i < 950; i++) { const x = 205 + 456 * rnd(i), y = 742 + 246 * rnd(i + 2000), q = (x - 433) / 230; d += `M${x.toFixed(1)},${y.toFixed(1)} l${(q * 4 + 1.5 * (rnd(i + 4000) - 0.5)).toFixed(1)},${(5 + 3 * rnd(i + 6000)).toFixed(1)} `; }
    DOTS = new Path2D(d);
  }
  camera(c, cam, () => {
    c.save();
    c.globalAlpha *= a;
    c.clip(AREA, 'evenodd');
    c.fillStyle = 'rgba(74, 48, 36, 0.13)'; c.fill(AREA, 'evenodd');
    c.lineCap = 'round'; c.lineWidth = 2.6; c.strokeStyle = 'rgba(52, 31, 22, 0.72)'; c.stroke(DOTS);
    c.restore();
  });
}
