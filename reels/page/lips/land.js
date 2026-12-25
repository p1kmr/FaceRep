// The desert that his lips have turned into, drawn in code: the hot sky and the rocks behind Cole, the sand in front of him, and two huge
// lips of clay lying on it. A cartoon world on purpose: his own mouth in the picture never cracks. Scene px (1080 x 1920).

import { clamp } from '/page/explain.js';
import { eo, mix } from '/page/kit/base.js';
import { LINE, at, ink, paint, path, pen, rnd } from '/page/cole/ink.js';
import { blueSky } from '/page/cole/cut.js';

const SAND = '#EFC078', SAND_DARK = '#D79B55', SAND_LIGHT = '#F9D99B', ROCK = '#D9875A', ROCK_DARK = '#B4633F';
export const LIPS = { x: 500, y: 1338 }; // the middle of the line between the two lips

/** The sun: rays that turn; hot 0 to 1 makes it bigger and grumpier. squash: something hits it. */
export function sun(c, t, x, y, { k = 1, hot = 0, face = true } = {}) {
  at(c, x, y, { k: k * (1 + 0.16 * hot + 0.03 * Math.sin(t * 9) * hot) }, () => {
    at(c, 0, 0, { rot: t * 0.5 }, () => {
      let d = '';
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2, r = i % 2 ? 122 : 140;
        const p = (b, q) => `${(Math.cos(b) * q).toFixed(1)},${(Math.sin(b) * q).toFixed(1)}`;
        d += `M${p(a - 0.17, 84)} L${p(a, r)} L${p(a + 0.17, 84)} Z `;
      }
      ink(c, d, { fill: '#FFB52E', line: 6 });
    });
    ink(c, 'M-84,0 A84,84 0 1 1 84,0 A84,84 0 1 1 -84,0 Z', { fill: hot > 0.5 ? '#FFC21F' : '#FFD84D', line: 7, inside: () => paint(c, 'M20,-100 C80,-40 70,50 0,100 L120,110 L120,-100 Z', '#F3A21C') });
    if (!face) return;
    if (hot > 0.5) { pen(c, 'M-44,-26 L-14,-12', 8); pen(c, 'M44,-26 L14,-12', 8); pen(c, 'M-24,34 C-8,18 14,18 28,34', 7); }
    else pen(c, 'M-24,18 C-8,36 14,36 28,18', 7);
    for (const m of [-1, 1]) { c.fillStyle = LINE; c.beginPath(); c.arc(m * 27, -3, 8, 0, Math.PI * 2); c.fill(); }
  });
}

const mesa = (c, x, y, k, flip) => at(c, x, y, { kx: flip ? -k : k, ky: k }, () => {
  ink(c, 'M-190,20 C-176,-60 -150,-120 -140,-210 C-138,-250 -120,-262 -84,-262 L70,-262 C100,-262 112,-246 116,-206 C122,-120 170,-60 196,20 Z', { fill: ROCK, line: 6, inside: () => {
    paint(c, 'M30,-270 C40,-180 40,-90 74,30 L240,30 L240,-280 Z', ROCK_DARK);
    paint(c, 'M-200,-196 L40,-196 L40,-168 L-200,-168 Z', '#EBA377');
    paint(c, 'M-220,-92 L52,-92 L52,-58 L-220,-58 Z', '#EBA377');
  } });
});

/** Behind him: his own blue sky, warm at the bottom, the rocks, the far dunes. */
export function sky(c, t, { hot = 0, sunAt = [930, 520], sunK = 1, face = true } = {}) {
  blueSky(c);
  const g = c.createLinearGradient(0, 480, 0, 1200);
  [[0, 'rgba(214, 233, 246, 0)'], [0.45, 'rgba(255, 240, 208, 0.85)'], [1, 'rgba(255, 208, 134, 1)']].forEach(([x, color]) => g.addColorStop(x, color));
  c.fillStyle = g;
  c.fillRect(-300, -300, 1680, 2520);
  if (hot > 0) {
    c.save();
    c.globalAlpha = clamp(hot);
    const h = c.createLinearGradient(0, 0, 0, 1200);
    [[0, '#FFD98F'], [0.5, '#FFC06E'], [1, '#FF9F55']].forEach(([x, color]) => h.addColorStop(x, color));
    c.fillStyle = h;
    c.fillRect(-300, -300, 1680, 2520);
    c.restore();
  }
  if (sunAt) sun(c, t, ...sunAt, { k: sunK, hot, face });
  mesa(c, 92, 1190, 1.15, false);
  mesa(c, 1010, 1180, 0.95, true);
  ink(c, 'M-300,1180 C-60,1110 200,1120 460,1178 C700,1124 960,1100 1380,1170 L1380,2300 L-300,2300 Z', { fill: SAND_DARK, line: 7 });
}

/** The sand in front of him, from y down. */
export function sand(c, y = 1405) {
  ink(c, `M-300,${y + 10} C-80,${y - 26} 180,${y - 14} 430,${y + 4} C700,${y - 24} 960,${y - 14} 1380,${y + 14} L1380,2320 L-300,2320 Z`, { fill: SAND, line: 7, inside: () => {
    paint(c, `M-300,${y + 230} C60,${y + 180} 420,${y + 286} 760,${y + 222} C980,${y + 184} 1180,${y + 220} 1380,${y + 200} L1380,2320 L-300,2320 Z`, SAND_DARK);
    c.globalAlpha = 0.9;
    for (const [x, dy, w] of [[70, 74, 120], [900, 96, 140], [210, 168, 90], [760, 186, 110]]) pen(c, `M${x - w / 2},${y + dy} C${x - w / 5},${y + dy - 14} ${x + w / 5},${y + dy + 10} ${x + w / 2},${y + dy - 4}`, 6, SAND_LIGHT);
    for (let i = 0; i < 26; i++) { const x = -40 + rnd(i) * 1160, yy = y + 250 + rnd(i + 40) * 220; pen(c, `M${x},${yy} l${10 + rnd(i + 9) * 16},-3`, 5, '#C4863F'); }
  } });
}

const UPPER = 'M-392,2 C-300,-54 -214,-150 -108,-156 C-58,-158 -28,-124 0,-122 C28,-124 58,-158 108,-156 C214,-150 300,-54 392,2 C270,-20 140,14 0,16 C-140,14 -270,-20 -392,2 Z';
const LOWER = 'M-378,4 C-262,-14 -140,22 0,24 C140,22 262,-14 378,4 C316,98 172,164 0,164 C-172,164 -316,98 -378,4 Z';
const ALL = 'M-392,2 C-300,-54 -214,-150 -108,-156 C-58,-158 -28,-124 0,-122 C28,-124 58,-158 108,-156 C214,-150 300,-54 392,2 L378,4 C316,98 172,164 0,164 C-172,164 -316,98 -378,4 Z';
// The cracks, main ones first: [path, about its length].
const CRACKS = [
  ['M-20,14 L-34,-24 L-14,-60 L-30,-92 L-22,-122', 150], ['M10,24 L26,62 L4,98 L20,132 L12,166', 155],
  ['M-200,0 L-186,-34 L-212,-66 L-190,-104 L-196,-128', 140], ['M210,2 L196,-32 L222,-62 L204,-96 L212,-126', 140],
  ['M-170,22 L-186,58 L-160,92 L-172,140', 130], ['M184,22 L170,54 L198,88 L184,136', 128],
  ['M-14,-60 L40,-74 L84,-54 L120,-78 L112,-110 L120,-154', 190], ['M-34,-24 L-84,-40 L-118,-20 L-186,-34', 160],
  ['M26,62 L80,72 L112,52 L170,54', 150], ['M4,98 L-52,106 L-88,84 L-160,92', 160],
  ['M222,-62 L262,-46 L296,-60', 80], ['M196,-32 L132,-22 L84,-54', 120], ['M-212,-66 L-262,-44 L-302,-52', 95],
  ['M-186,58 L-240,48 L-274,66 L-300,60', 120], ['M198,88 L250,70 L282,76', 90], ['M-190,-104 L-140,-96 L-104,-116 L-112,-154', 125],
  ['M250,70 L258,36 L286,8', 72], ['M-240,48 L-244,18', 34], ['M80,72 L92,112 L70,158', 90], ['M-88,84 L-96,46 L-70,20', 72],
];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const blend = (a, b, k) => { const p = rgb(a), q = rgb(b); return `rgb(${p.map((v, i) => Math.round(mix(v, q[i], clamp(k)))).join(', ')})`; };

/** The two lips. dry 0 to 1: pink clay to baked clay; crack 0 to 1: how far the cracks have run; coat 0 to 1: a layer of balm, from the right.
 *  over(): drawn on the lips and clipped to them (the puddle). */
export function lips(c, { x = LIPS.x, y = LIPS.y, k = 1, ky = k, dry = 1, crack = 1, coat = 0, gap = 0, over = null } = {}) {
  at(c, x, y, { kx: k, ky }, () => {
    paint(c, 'M-420,120 C-300,196 280,204 430,116 C330,60 -330,60 -420,120 Z', 'rgba(120, 66, 30, 0.35)'); // their shadow on the sand
    const parts = [[LOWER, blend('#E58A86', '#DE8E63', dry), blend('#C9686B', '#BD6B45', dry), gap, 'M-420,96 C-250,150 -60,120 60,134 C220,150 330,60 420,-10 L420,220 L-420,220 Z'],
      [UPPER, blend('#D9747A', '#CC7750', dry), blend('#B9565F', '#A85A38', dry), -gap, 'M-420,30 C-300,-6 -190,-20 -100,-14 C-40,-10 -30,-40 0,-44 C40,-40 60,-8 130,-20 C230,-34 300,-20 420,30 L420,60 L-420,60 Z']];
    for (const [d, fill, shade, dy, dark] of parts) at(c, 0, dy, {}, () => ink(c, d, { fill, line: 8, inside: () => paint(c, dark, shade) }));
    c.save();
    c.clip(path(ALL));
    if (dry > 0.4 && crack > 0) for (const [d, w] of [[-250, 34], [40, 46], [270, 26]]) paint(c, `M${d - w},-110 C${d - w * 0.4},-124 ${d + w * 0.4},-122 ${d + w},-112 C${d + w * 0.3},-104 ${d - w * 0.4},-102 ${d - w},-110 Z`, 'rgba(255, 214, 160, 0.55)');
    if (crack > 0) {
      c.lineCap = 'round';
      c.lineJoin = 'round';
      CRACKS.forEach(([d, len], i) => {
        const p = clamp(crack * 1.9 - (i / CRACKS.length) * 0.9);
        if (p <= 0) return;
        c.setLineDash([len * 1.25 * eo(p), 999]);
        c.save();
        c.translate(4, 4);
        c.strokeStyle = 'rgba(255, 205, 150, 0.7)';
        c.lineWidth = i < 6 ? 9 : 6;
        c.stroke(path(d));
        c.restore();
        c.strokeStyle = '#5A2C1A';
        c.lineWidth = (i < 6 ? 10 : 6.5) * (0.5 + 0.5 * p);
        c.stroke(path(d));
      });
      c.setLineDash([]);
    }
    if (coat > 0) { // a smooth layer on top, with a wavy front edge
      const e = mix(440, -430, clamp(coat));
      c.save();
      c.clip(path(`M460,-220 L${e},-220 C${e + 34},-160 ${e - 22},-110 ${e + 18},-60 C${e + 40},-10 ${e - 20},30 ${e + 22},80 C${e + 36},120 ${e - 10},160 ${e + 10},220 L460,220 Z`));
      paint(c, LOWER, '#F2A09B');
      paint(c, 'M-420,96 C-250,150 -60,120 60,134 C220,150 330,60 420,-10 L420,220 L-420,220 Z', '#DD7F80');
      paint(c, UPPER, '#E98B8D');
      paint(c, 'M-420,30 C-300,-6 -190,-20 -100,-14 C-40,-10 -30,-40 0,-44 C40,-40 60,-8 130,-20 C230,-34 300,-20 420,30 L420,24 C270,-20 140,14 0,16 C-140,14 -270,-20 -420,24 Z', '#CB686F');
      for (const d of ['M-210,58 C-170,74 -120,84 -70,88', 'M-30,92 L2,93', 'M-178,-104 C-150,-124 -128,-128 -104,-128', 'M96,-130 C126,-130 150,-118 170,-102']) pen(c, d, 17, '#FFE3DE');
      c.restore();
    }
    c.restore();
    pen(c, 'M-392,2 C-270,-20 -140,14 0,16 C140,14 270,-20 392,2', 9 + gap, '#4B1F16');
    pen(c, UPPER, 8);
    pen(c, LOWER, 8);
    if (over) { c.save(); c.clip(path(ALL)); over(); c.restore(); }
  });
}
/** Clean water in the fold between the lips, an oasis: k 0 to 1 is how much is left. In the lips' own px, for lips({ over }). */
export function pool(c, t, k) {
  if (k <= 0) return;
  const w = 300 * k, h = 58 * k ** 0.7, s = 5 * Math.sin(t * 6);
  ink(c, `M${-w},14 C${-w * 0.9},${14 - h - s} ${-w * 0.3},${8 - h + s} 0,${10 - h} C${w * 0.4},${8 - h - s} ${w * 0.9},${14 - h + s} ${w},14 C${w * 0.8},${20 + h} ${w * 0.3},${26 + h} 0,${24 + h} C${-w * 0.4},${26 + h} ${-w * 0.85},${20 + h} ${-w},14 Z`, { fill: '#4FBFE8', line: 7, inside: () => {
    paint(c, `M${-w},${24 + h * 0.3} C${-w * 0.3},${40 + h * 0.3} ${w * 0.4},${12 + h * 0.3} ${w},${26 + h * 0.2} L${w},200 L${-w},200 Z`, '#2E9CCB');
    pen(c, `M${-w * 0.6 + s * 2},${-h * 0.2} l${w * 0.24},-5 M${w * 0.2 - s * 2},${h * 0.1} l${w * 0.3},4`, 7, '#D5F4FF');
  } });
}
/** Steam that rises from (x, y). */
export function steam(c, t, x, y, k = 1) {
  c.save();
  c.globalAlpha = 0.85 * clamp(k);
  for (const [dx, ph] of [[-150, 0], [-40, 0.4], [80, 0.15], [180, 0.65]]) {
    const u = (t * 1.3 + ph) % 1, yy = y - 40 - 120 * u;
    c.globalAlpha = 0.85 * clamp(k) * Math.sin(Math.PI * u);
    const d = `M${x + dx},${yy + 50} c-26,-22 26,-40 0,-64 c-22,-20 20,-34 2,-54`;
    pen(c, d, 17);
    pen(c, d, 8, '#FFFFFF');
  }
  c.restore();
}
