// The pan that stands in for his face: his hair, his brows, his blue eyes, his mouth, on a frying pan. The brush works on the pan, so
// nothing ever touches Cole. Clean, it is a mirror. Its middle is at (0, 0), radius 170 at k 1; the handle goes to the left.

import { mix } from '/page/kit/base.js';
import { LINE, at, ink, paint, path, pen, rnd } from '/page/cole/ink.js';

const disc = (r) => `M${-r},0 a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 Z`;
const HAIR = 'M-138,-96 C-178,-126 -174,-176 -140,-184 C-148,-214 -108,-236 -82,-218 C-72,-252 -20,-252 0,-230 C26,-258 80,-248 90,-218 C126,-228 152,-198 142,-176 C174,-162 170,-120 138,-94 C128,-118 110,-126 98,-128 C94,-106 80,-94 60,-86 C66,-104 60,-120 50,-128 C38,-102 16,-86 -10,-80 C0,-98 -2,-118 -12,-128 C-34,-104 -58,-94 -82,-94 C-72,-108 -70,-120 -78,-128 C-104,-124 -124,-116 -138,-96 Z';
const FRIZZ = (() => { let d = ''; for (let i = 0; i <= 40; i++) { const a = Math.PI * (1.1 - (1.2 * i) / 40), r = i % 2 ? 128 : 196 + 26 * rnd(i); d += `${i ? 'L' : 'M'}${(Math.cos(a) * r * 1.02).toFixed(1)},${(-96 - Math.sin(a) * r * 0.62).toFixed(1)} `; } return `${d}C80,-60 -80,-60 -150,-70 Z`; })();
const smear = (c, x, y, r, rot = 0) => at(c, x, y, { rot }, () => paint(c, `M${-r},0 C${-r},${-r * 0.7} ${-r * 0.2},${-r * 0.4} ${r * 0.2},${-r * 0.6} C${r},${-r * 0.7} ${r * 1.2},${r * 0.1} ${r * 0.6},${r * 0.4} C${r * 0.1},${r * 0.7} ${-r * 0.8},${r * 0.7} ${-r},0 Z`, 'rgba(74, 52, 34, 0.5)'));

const EYES = {
  open: (c, m, [lx, ly]) => { // his own: calm, the lid low
    ink(c, 'M-34,2 C-28,-22 26,-24 34,-2 C26,20 -22,22 -34,2 Z', { fill: '#FFFFFF', line: 5, inside: () => { c.fillStyle = '#4C96D6'; c.beginPath(); c.arc(lx * 13, -3 + ly * 8, 18, 0, 7); c.fill(); c.fillStyle = '#10202E'; c.beginPath(); c.arc(lx * 13, -3 + ly * 8, 9, 0, 7); c.fill(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(lx * 13 - 6, -9 + ly * 8, 5, 0, 7); c.fill(); } });
    pen(c, 'M-38,2 C-28,-24 26,-26 38,-4', 9);
  },
  ouch: (c, m) => pen(c, m < 0 ? 'M-26,-22 L20,0 L-26,22' : 'M26,-22 L-20,0 L26,22', 13),
  shut: (c) => pen(c, 'M-32,-4 Q0,20 32,-4', 11),
  bliss: (c) => pen(c, 'M-32,10 Q0,-22 32,10', 11),
  half: (c, m, look) => { EYES.open(c, m, look); ink(c, 'M-40,-30 H40 V0 H-40 Z', { fill: '#8D99A6', line: 0 }); pen(c, 'M-36,0 H36', 10); },
  dizzy: (c, m, look, t) => { let d = ''; for (let i = 0; i < 26; i++) { const a = i * 0.55 + t * 11 * m, r = 3 + i * 1.05; d += `${i ? 'L' : 'M'}${Math.cos(a) * r},${Math.sin(a) * r} `; } ink(c, disc(33), { fill: '#FFFFFF', line: 6 }); pen(c, new Path2D(d), 6); },
};
const MOUTHS = {
  flat: (c) => pen(c, 'M-34,0 C-14,-5 14,-5 34,0', 9),
  ouch: (c) => { ink(c, 'M-48,-16 H48 V20 H-48 Z', { fill: '#FFFFFF', line: 8 }); pen(c, 'M-48,2 H48 M-24,-16 V20 M0,-16 V20 M24,-16 V20', 5); },
  yell: (c) => ink(c, 'M-36,-12 C-30,-30 30,-30 36,-12 C40,30 22,44 0,44 C-22,44 -40,30 -36,-12 Z', { fill: '#5A1D1A', line: 8, inside: () => paint(c, 'M-30,46 C-20,16 20,16 30,46 Z', '#EC8387') }),
  smile: (c) => pen(c, 'M-40,-8 Q0,28 40,-8', 10),
  melt: (c) => ink(c, 'M-36,-8 Q0,2 36,-8 Q30,30 0,30 Q-30,30 -36,-8 Z', { fill: '#5A1D1A', line: 8, inside: () => paint(c, 'M-24,34 C-14,10 14,10 24,34 Z', '#EC8387') }),
  oh: (c) => ink(c, 'M-13,2 a13,16 0 1,0 26,0 a13,16 0 1,0 -26,0 Z', { fill: '#5A1D1A', line: 7 }),
  puff: (c) => { pen(c, 'M-14,0 H14', 9); for (const m of [-1, 1]) pen(c, `M${m * 34},-20 Q${m * 62},4 ${m * 32},26`, 7); },
};

/** o: eyes, look, mouth, brow (px down), hair 'his' | 'frizz' | none, dirt 1 to 0, shine 0 to 1, spin (the handle's angle), t; mirror: fn drawn in the clean pan instead of the face. */
export function pan(c, x, y, { k = 1, rot = 0, eyes = 'open', look = [0, 0], mouth = 'flat', brow = 0, hair = 'his', dirt = 1, shine = 0, handle = 0, t = 0, mirror = null, over = null } = {}) {
  at(c, x, y, { k, rot }, () => {
    at(c, 0, 0, { rot: handle }, () => {
      ink(c, 'M-150,-26 L-372,-20 C-394,-20 -394,24 -372,24 L-150,28 Z', { fill: '#3A3F47', line: 8, inside: () => paint(c, 'M-400,6 H-140 V40 H-400 Z', '#22262C') });
      ink(c, 'M-370,2 a10,10 0 1,0 20,0 a10,10 0 1,0 -20,0 Z', { fill: '#CFE9F8', line: 5 });
    });
    const g = (a, b) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], shine))).join(',')})`;
    ink(c, disc(170), { fill: g([108, 118, 130], [170, 184, 198]), line: 9, inside: () => paint(c, 'M70,-180 C160,-60 120,110 -70,180 H190 V-180 Z', g([78, 86, 97], [128, 143, 158])) });
    ink(c, disc(146), { fill: g([146, 157, 168], [222, 234, 243]), line: 6, inside: () => {
      if (mirror) { mirror(); return; }
      paint(c, 'M64,-160 C140,-50 110,90 -60,150 H160 V-160 Z', g([120, 131, 143], [190, 206, 219]));
      if (dirt > 0) { c.save(); c.globalAlpha *= dirt; for (const [dx, dy, r, a] of [[-96, 40, 34, 0.4], [-40, 112, 40, -0.2], [104, 34, 30, 1], [70, 104, 34, 2.2], [-112, -40, 22, 1.2], [8, 30, 16, 0.6]]) smear(c, dx, dy, r, a); c.restore(); }
      if (shine > 0) { c.save(); c.globalAlpha *= shine * 0.8; paint(c, 'M-150,40 L30,-150 L74,-150 L-150,92 Z M-130,120 L104,-140 L122,-126 L-116,140 Z', '#FFFFFF'); c.restore(); }
    } });
    if (mirror) return;
    if (dirt > 0.4) at(c, -92, 98, { k: 0.94 * Math.min(1, dirt * 1.4), rot: -0.3 }, () => { ink(c, 'M-46,2 C-52,-26 -24,-38 0,-30 C26,-42 54,-20 44,2 C56,22 26,36 4,28 C-18,40 -48,26 -46,2 Z', { fill: '#FFFFFF', line: 6 }); ink(c, 'M-17,-2 a17,15 0 1,0 34,0 a17,15 0 1,0 -34,0 Z', { fill: '#FFC83A', line: 5 }); });
    for (const m of [-1, 1]) {
      at(c, m * 58, -26, { k: 0.98 }, () => EYES[eyes](c, m, look, t));
      at(c, m * 58, -66 + brow, {}, () => ink(c, m < 0 ? 'M-44,4 C-26,-12 10,-12 40,2 L38,16 C10,4 -20,4 -42,14 Z' : 'M44,4 C26,-12 -10,-12 -40,2 L-38,16 C-10,4 20,4 42,14 Z', { fill: '#3A2014', line: 5 }));
    }
    pen(c, 'M4,-8 C10,12 14,22 -8,24', 6);
    at(c, 0, 68, {}, () => MOUTHS[mouth](c));
    if (hair) at(c, 0, -14, { kx: 1, ky: 0.86 }, () => ink(c, hair === 'frizz' ? FRIZZ : HAIR, { fill: '#6B4028', line: 8, inside: () => {
      paint(c, 'M40,-270 C110,-200 90,-140 60,-60 H260 V-270 Z', '#4A2A18');
      pen(c, 'M-104,-140 C-100,-180 -70,-204 -36,-206 M-46,-128 C-40,-164 -10,-190 24,-196 M30,-140 C40,-170 62,-186 86,-186', 7, '#8E5B3C');
    } }));
    over?.();
  });
}

/** What the pan wears: a night cap, a sweat band, a beard of foam. */
export const WEAR = {
  cap: (c, t) => {
    ink(c, 'M-142,-108 C-130,-250 40,-318 150,-236 C190,-206 214,-160 222,-104 C190,-128 160,-160 138,-168 L140,-104 Z', { fill: '#4B63D6', line: 8, inside: () => { paint(c, 'M60,-330 C120,-240 110,-170 100,-90 H240 V-330 Z', '#3547A8'); for (const [x, y] of [[-70, -170], [0, -224], [20, -150], [90, -200]]) paint(c, `M${x},${y - 16} l5,11 l12,1 l-9,8 l3,12 l-11,-6 l-11,6 l3,-12 l-9,-8 l12,-1 Z`, '#FFE27A'); } });
    ink(c, 'M-160,-122 C-60,-150 60,-150 160,-122 C168,-104 166,-92 158,-84 C60,-112 -60,-112 -158,-84 C-166,-92 -168,-104 -160,-122 Z', { fill: '#FFFFFF', line: 8 });
    at(c, 222, -92 + 5 * Math.sin(t * 6), {}, () => ink(c, disc(28), { fill: '#FFFFFF', line: 7 }));
  },
  band: (c) => ink(c, 'M-152,-112 C-60,-140 60,-140 152,-112 L160,-74 C60,-102 -60,-102 -160,-74 Z', { fill: '#3ED8E4', line: 8, inside: () => paint(c, 'M-170,-102 C-60,-128 60,-128 170,-102 L170,-92 C60,-118 -60,-118 -170,-92 Z', '#FFFFFF') }),
};
export { LINE, path };
