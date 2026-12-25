// The tiny cactus that moves in on his dry lips, and won't leave. Its foot is at (0, 0) and it is about 210 tall at k 1.
//   cactus(c, t, x, y, { k, rot, up, eyes, mouth, left, right, item, legs, look, flower })
// up 0 to 1: it grows out of the ground. eyes: open, shut, squint, shades, hearts, dots. mouth: smile, flat, oh, kiss, whistle, grin.
// left / right: how far each arm is raised (0 hangs, 1 up). item: { stop: [words], drink, case, camera } is held in its right-hand arm.

import { clamp } from '/page/explain.js';
import { eb, mix } from '/page/kit/base.js';
import { LINE, at, ink, letters, paint, path, pen } from '/page/cole/ink.js';

const GREEN = '#5FB65A', DARK = '#3C8A45', LIGHT = '#93D67E';

function limb(c, d, w) {
  c.save();
  c.lineCap = c.lineJoin = 'round';
  for (const [color, ww, dx, dy] of [[LINE, w + 13, 0, 0], [DARK, w, 0, 0], [GREEN, w * 0.66, -w * 0.14, -w * 0.08]]) {
    c.strokeStyle = color;
    c.lineWidth = ww;
    c.save();
    c.translate(dx, dy);
    c.stroke(path(d));
    c.restore();
  }
  c.restore();
}
const heart = 'M0,20 C-34,-4 -26,-30 -8,-28 C-3,-27 0,-22 0,-18 C0,-22 3,-27 8,-28 C26,-30 34,-4 0,20 Z';
export { heart };

function face(c, t, { eyes, mouth, look }) {
  const [lx, ly] = look;
  if (eyes === 'shades') {
    pen(c, 'M-50,-136 L50,-136', 9, '#17181C');
    for (const m of [-1, 1]) ink(c, `M${m * 22 - 20},-142 L${m * 22 + 20},-142 C${m * 22 + 20},-112 ${m * 22 + 10},-108 ${m * 22},-108 C${m * 22 - 10},-108 ${m * 22 - 20},-112 ${m * 22 - 20},-142 Z`, { fill: '#17181C', line: 4, inside: () => paint(c, `M${m * 22 - 14},-140 l12,0 l-12,18 Z`, '#8FA9BD') });
  } else for (const m of [-1, 1]) {
    const x = m * 21;
    if (eyes === 'shut') pen(c, `M${x - 11},-128 C${x - 5},-120 ${x + 5},-120 ${x + 11},-128`, 6);
    else if (eyes === 'happy') pen(c, `M${x - 11},-120 C${x - 5},-134 ${x + 5},-134 ${x + 11},-120`, 6);
    else if (eyes === 'hearts') at(c, x, -124, { k: 0.72 + 0.1 * Math.sin(t * 16) }, () => ink(c, heart, { fill: '#F0435A', line: 6 }));
    else {
      c.fillStyle = '#FFFFFF';
      c.strokeStyle = LINE;
      c.lineWidth = 5;
      c.beginPath();
      c.ellipse(x, -126, 15, 17, 0, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.fillStyle = LINE;
      c.beginPath();
      c.arc(x + lx * 6, -125 + ly * 6, 7.5, 0, Math.PI * 2);
      c.fill();
      if (eyes === 'squint') { // a green lid over the upper half
        ink(c, `M${x - 17},-128 L${x + 17},-128 L${x + 17},-148 L${x - 17},-148 Z`, { fill: GREEN, line: 0 });
        pen(c, `M${x - 17},${m < 0 ? -131 : -124} L${x + 17},${m < 0 ? -124 : -131}`, 6);
      }
    }
  }
  if (mouth === 'smile') pen(c, 'M-15,-96 C-7,-84 7,-84 15,-96', 6);
  else if (mouth === 'flat') pen(c, 'M-13,-91 L13,-91', 6);
  else if (mouth === 'sad') pen(c, 'M-14,-86 C-6,-98 6,-98 14,-86', 6);
  else if (mouth === 'grin') ink(c, 'M-20,-98 C-10,-92 10,-92 20,-98 C18,-74 -18,-74 -20,-98 Z', { fill: '#FFFFFF', line: 5 });
  else if (mouth === 'oh') ink(c, 'M-9,-90 A9,11 0 1 1 9,-90 A9,11 0 1 1 -9,-90 Z', { fill: '#6B2A22', line: 5 });
  else if (mouth === 'kiss') ink(c, 'M-15,-90 C-12,-102 -4,-104 0,-99 C4,-104 12,-102 15,-90 C10,-76 -10,-76 -15,-90 Z', { fill: '#E8606B', line: 5, inside: () => pen(c, 'M-16,-90 C-6,-86 6,-86 16,-90', 4) });
  else if (mouth === 'whistle') { ink(c, 'M-4,-96 L26,-96 C40,-96 42,-74 26,-74 C14,-74 14,-86 -4,-86 Z', { fill: '#FFD233', line: 5 }); }
}

const ITEMS = {
  stop(c, words) { // a crossing guard's paddle, held at (0, 0)
    pen(c, 'M0,20 L0,-70', 17);
    pen(c, 'M0,20 L0,-70', 8, '#E9D9BE');
    at(c, 0, -142, {}, () => {
      ink(c, 'M-34,-82 L34,-82 L82,-34 L82,34 L34,82 L-34,82 L-82,34 L-82,-34 Z', { fill: '#FFFFFF', line: 8 });
      ink(c, 'M-29,-70 L29,-70 L70,-29 L70,29 L29,70 L-29,70 L-70,29 L-70,-29 Z', { fill: '#E23A32', line: 0, inside: () => paint(c, 'M24,-80 C40,-20 40,30 10,80 L90,80 L90,-80 Z', '#C32B28') });
      if (words.length === 1) letters(c, words[0], 0, 0, 58, '#FFFFFF', { maxW: 124 });
      else words.forEach((w, i) => letters(c, w, 0, (i - (words.length - 1) / 2) * 40, 38, '#FFFFFF', { maxW: 122 }));
    });
  },
  drink(c) {
    pen(c, 'M8,-44 L24,-92', 11); pen(c, 'M8,-44 L24,-92', 6, '#F0435A');
    ink(c, 'M-24,-52 L24,-52 L16,16 L-16,16 Z', { fill: '#FFD98A', line: 6, inside: () => paint(c, 'M-30,-34 L30,-34 L20,20 L-20,20 Z', '#FF9D3C') });
  },
  case(c) {
    pen(c, 'M-18,14 C-18,-10 18,-10 18,14', 11);
    ink(c, 'M-46,14 L46,14 C52,14 54,18 54,24 L54,70 C54,76 52,80 46,80 L-46,80 C-52,80 -54,76 -54,70 L-54,24 C-54,18 -52,14 -46,14 Z', { fill: '#B8743C', line: 7, inside: () => { paint(c, 'M10,10 L60,10 L60,90 L10,90 Z', '#985A2B'); paint(c, 'M-34,8 L-22,8 L-22,90 L-34,90 Z M22,8 L34,8 L34,90 L22,90 Z', '#F0C98B'); } });
  },
};

export function cactus(c, t, x, y, { k = 1, rot = 0, up = 1, eyes = 'open', mouth = 'smile', left = 1, right = 1, item = null, legs = 0, look = [0, 0], flower = true, squash = 0, flip = false } = {}) {
  if (up <= 0) return;
  c.save();
  if (up < 1) { // still partly under the ground
    c.beginPath();
    c.rect(x - 400 * k, y - 700 * k, 800 * k, 706 * k);
    c.clip();
  }
  at(c, x, y + 230 * k * (1 - up), { kx: (flip ? -k : k) * (1 + squash * 0.5), ky: k * (1 - squash), rot }, () => {
    if (legs) { // two little legs, running
      for (const m of [-1, 1]) { const a = Math.sin(legs * Math.PI * 2 + (m > 0 ? Math.PI : 0)); limb(c, `M${m * 18},-22 L${m * 18 + a * 20},${8 - Math.max(0, a) * 8} l12,2`, 15); }
      c.translate(0, -26 - 7 * Math.abs(Math.sin(legs * Math.PI * 2)));
    }
    const LX = mix(-92, -88, left), LY = mix(-30, -112, left), RX = mix(92, 90, right), RY = mix(-34, -116, right);
    limb(c, `M-40,-62 C-70,-60 -90,${mix(-62, -58, left)} ${LX},${LY}`, 31);
    if (item && !item.front) at(c, RX, RY, { kx: (flip ? -1 : 1) * (item.k ?? 1), ky: item.k ?? 1, rot: item.rot ?? 0 }, () => Object.entries(item).forEach(([n, v]) => ITEMS[n]?.(c, v)));
    limb(c, `M40,-62 C70,-60 92,${mix(-64, -60, right)} ${RX},${RY}`, 31);
    ink(c, 'M-47,2 L-49,-140 C-50,-212 50,-212 49,-140 L47,2 C30,10 -30,10 -47,2 Z', { fill: GREEN, line: 7, inside: () => {
      paint(c, 'M20,-220 C34,-150 32,-60 24,20 L70,20 L70,-220 Z', DARK);
      pen(c, 'M-28,-176 C-34,-150 -34,-150 -34,-146', 8, LIGHT);
      for (const dx of [-24, 6]) pen(c, `M${dx},-64 L${dx},4`, 5, DARK);
    } });
    for (const [sx, sy] of [[-49, -160], [-48, -40], [49, -166], [48, -30], [-14, -46], [16, -32], [-32, -20]]) pen(c, `M${sx - 7},${sy - 5} L${sx + 7},${sy + 5} M${sx - 7},${sy + 5} L${sx + 7},${sy - 5}`, 4, '#24452A');
    if (flower) at(c, 8, -196, { rot: 0.1 }, () => {
      for (let i = 0; i < 5; i++) at(c, 0, 0, { rot: (i / 5) * Math.PI * 2 }, () => ink(c, 'M0,0 C-16,-10 -14,-32 0,-32 C14,-32 16,-10 0,0 Z', { fill: '#FF7FA6', line: 5 }));
      ink(c, 'M-9,0 A9,9 0 1 1 9,0 A9,9 0 1 1 -9,0 Z', { fill: '#FFD84D', line: 4 });
    });
    face(c, t, { eyes, mouth, look });
  });
  c.restore();
}
/** How far up it is, s seconds after it starts to grow. */
export const sprout = (s, dur = 0.35) => (s <= 0 ? 0 : Math.max(0, eb(clamp(s / dur))));
