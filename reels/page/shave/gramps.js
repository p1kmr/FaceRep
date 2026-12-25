// The old blade: a plain steel safety razor (no brand) with a face on its head, and, the older it is, a white beard, bushy brows, glasses, a
// cobweb and a walking stick. Its feet are at (0, 0) and it is about 330 tall at k 1.
//   razor(c, t, x, y, { k, rot, age, flip, eyes, mouth, look, left, right, item, cane, legs, cap, talk })
// age 0 (new, a gleam) to 1 (the full beard). eyes: open, shut, happy, shades, shock, sleepy. mouth: smile, flat, oh, grin, shout.
// left / right: how far each arm is raised (0 hangs, 1 up). item (in the hand on its right side of the picture): cane is drawn there by itself at age 1.

import { clamp } from '/page/explain.js';
import { eb, mix } from '/page/kit/base.js';
import { LINE, at, ink, paint, path, pen } from '/page/cole/ink.js';
import { puffs } from '/page/shave/foam.js';

const STEEL = '#C9D4DD', DARK = '#93A3B1', LIGHT = '#F1F6F9', HAIR = '#FFFFFF', HAIR_SHADE = '#D3DEE7', HAIR_LINE = '#A9BAC8';
const disc = (c, x, y, r, fill, line = 0) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); if (line) { c.strokeStyle = LINE; c.lineWidth = line; c.stroke(); } };
function limb(c, d, w = 13) { pen(c, d, w + 11); pen(c, d, w, STEEL); }

function eyesOf(c, t, { eyes, look, old }) {
  const [lx, ly] = look, Y = -284;
  if (eyes === 'shades') {
    pen(c, `M-66,${Y - 12} L66,${Y - 12}`, 9, '#17181C');
    for (const m of [-1, 1]) ink(c, `M${m * 33 - 27},${Y - 16} h54 c0,34 -14,40 -27,40 c-13,0 -27,-6 -27,-40 Z`, { fill: '#17181C', line: 4, inside: () => paint(c, `M${m * 33 - 18},${Y - 14} h14 l-14,24 Z`, '#8FA9BD') });
    return;
  }
  for (const m of [-1, 1]) {
    const x = m * 33;
    if (eyes === 'shut') pen(c, `M${x - 13},${Y - 2} Q${x},${Y + 11} ${x + 13},${Y - 2}`, 6);
    else if (eyes === 'happy') pen(c, `M${x - 13},${Y + 6} Q${x},${Y - 12} ${x + 13},${Y + 6}`, 6);
    else {
      const r = eyes === 'shock' ? 21 : 17;
      disc(c, x, Y, r, '#FFFFFF', 5);
      disc(c, x + lx * 7, Y + ly * 6, eyes === 'shock' ? 5 : 8, LINE);
      if (eyes === 'sleepy') { ink(c, `M${x - 21},${Y - 1} h42 v-24 h-42 Z`, { fill: STEEL, line: 0 }); pen(c, `M${x - 19},${Y - 1} h38`, 6); }
    }
    if (old > 0.75) { c.strokeStyle = '#B07A1E'; c.lineWidth = 5; c.beginPath(); c.arc(x, Y + 1, 25, 0, 7); c.stroke(); }
  }
  if (old > 0.75) pen(c, `M-9,${Y - 2} Q0,${Y - 9} 9,${Y - 2}`, 5, '#B07A1E');
}
function mouthOf(c, mouth) {
  const Y = -248;
  if (mouth === 'smile') pen(c, `M-17,${Y - 4} Q0,${Y + 9} 17,${Y - 4}`, 6);
  else if (mouth === 'flat') pen(c, `M-14,${Y} h28`, 6);
  else if (mouth === 'grin') ink(c, `M-24,${Y - 8} Q0,${Y - 2} 24,${Y - 8} Q20,${Y + 12} 0,${Y + 12} Q-20,${Y + 12} -24,${Y - 8} Z`, { fill: '#FFFFFF', line: 5 });
  else { const h = mouth === 'shout' ? 17 : 11; ink(c, `M-13,${Y} a13,${h} 0 1,1 26,0 a13,${h} 0 1,1 -26,0 Z`, { fill: '#6B2A22', line: 5 }); }
}
// The beard: long locks from under its moustache down to its feet; it swings a little.
function beard(c, len, sway) {
  const L = mix(40, 236, len), w = mix(40, 66, len), top = -252, tip = top + L, s = sway * len;
  const pts = [[-w, top + 6], [0, top - 4], [w, top + 6], [w * 1.04 + s * 0.3, top + L * 0.34], [w * 0.82 + s * 0.6, top + L * 0.62], [w * 0.42 + s * 0.85, top + L * 0.84], [s, tip], [-w * 0.42 + s * 0.85, top + L * 0.84], [-w * 0.82 + s * 0.6, top + L * 0.62], [-w * 1.04 + s * 0.3, top + L * 0.34]];
  ink(c, new Path2D(puffs(pts, 0.2)), { fill: HAIR, line: 7, inside: () => {
    paint(c, new Path2D(`M${w * 0.35},${top - 20} C${w * 0.5},${top + L * 0.4} ${w * 0.3},${top + L * 0.7} ${s},${tip + 10} L${w * 2},${tip + 10} L${w * 2},${top - 20} Z`), HAIR_SHADE);
    if (len > 0.4) pen(c, new Path2D(`M${-w * 0.5},${top + L * 0.3} q-6,${L * 0.16} 8,${L * 0.28} M${-w * 0.02},${top + L * 0.34} q-8,${L * 0.2} 4,${L * 0.38} M${w * 0.5},${top + L * 0.28} q4,${L * 0.16} -8,${L * 0.28}`), 5, HAIR_LINE);
  } });
}
export function cane(c, x, y, { k = 1, rot = 0 } = {}) { // held at its handle, (0, 0)
  at(c, x, y, { k, rot }, () => { const d = 'M-34,8 C-38,-26 6,-30 6,2 L6,146'; pen(c, d, 23); pen(c, d, 11, '#A8693A'); pen(c, 'M6,136 L6,148', 13, '#2B2018'); });
}
export function razor(c, t, x, y, { k = 1, rot = 0, age = 1, flip = false, eyes = 'open', mouth = 'smile', look = [0, 0], left = 0.2, right = 0.35, item = null, cane: stick = age > 0.9, caneRot = 0, legs = 0, cap = false, towel = false, sway = null, web = age > 0.95, squash = 0, gleam = 0 } = {}) {
  at(c, x, y, { kx: (flip ? -k : k) * (1 + squash * 0.4), ky: k * (1 - squash), rot }, () => {
    const s = Math.sin(legs * Math.PI * 2), hop = legs ? 6 * Math.abs(s) : 0;
    for (const m of [-1, 1]) limb(c, new Path2D(`M${m * 13},-46 L${m * 17 + (legs ? m * s * 20 : 0)},${-7 - (legs ? Math.max(0, m * s) * 10 : 0)} l${flip ? 11 : 11},1`), 12);
    c.translate(0, -hop);
    const LX = mix(-74, -98, left), LY = mix(-96, -238, left), RX = mix(74, 100, right), RY = mix(-96, -238, right);
    limb(c, new Path2D(`M-12,-176 C-40,-176 ${LX - 6},${mix(-150, -160, left)} ${LX},${LY}`));
    ink(c, 'M-19,-222 L19,-222 L17,-166 L22,-152 L22,-46 C22,-30 -22,-30 -22,-46 L-22,-152 L-17,-166 Z', { fill: STEEL, line: 7, inside: () => { // the handle, with its cross-cut grip
      paint(c, 'M6,-230 H40 V-20 H6 Z', DARK);
      for (let i = 0; i < 8; i++) pen(c, `M-26,${-146 + i * 14} l52,14 M26,${-146 + i * 14} l-52,14`, 3, '#7D8E9C');
      paint(c, 'M-15,-226 H-9 V-168 H-15 Z', LIGHT);
    } });
    // the guard with its teeth, the thin blade, and the cap that is its face
    ink(c, 'M-114,-236 H114 V-222 H108 V-206 H92 V-220 H78 V-206 H62 V-220 H48 V-206 H32 V-220 H-32 V-206 H-48 V-220 H-62 V-206 H-78 V-220 H-92 V-206 H-108 V-222 H-114 Z', { fill: DARK, line: 6 });
    ink(c, 'M-138,-248 H138 L128,-235 H-128 Z', { fill: age > 0.6 ? '#D9B48E' : '#FFFFFF', line: 5 });
    ink(c, 'M-122,-246 C-128,-296 -112,-322 -74,-328 C-30,-334 30,-334 74,-328 C112,-322 128,-296 122,-246 Z', { fill: STEEL, line: 7, inside: () => {
      paint(c, 'M72,-350 C96,-310 92,-270 82,-236 H140 V-350 Z', DARK);
      paint(c, 'M-104,-266 C-106,-296 -92,-312 -62,-318 C-82,-304 -90,-294 -90,-266 Z', LIGHT);
      if (age > 0.75) for (const [rx, ry, r] of [[92, -262, 13], [80, -250, 9], [-100, -252, 10], [60, -330, 9]]) disc(c, rx, ry, r, '#C98A55'); // rust: this one is old
    } });
    if (web) pen(c, 'M124,-232 L166,-190 M124,-232 L176,-232 M124,-232 L126,-176 M125,-206 Q142,-208 150,-232 M126,-188 Q152,-196 168,-232', 3.5, '#FFFFFF');
    if (age > 0.12) beard(c, clamp((age - 0.12) / 0.88), (sway ?? Math.sin(t * 3.1) * 6));
    if (towel) ink(c, 'M-62,-166 C-30,-150 30,-150 62,-166 L70,-44 C40,-34 -40,-34 -70,-44 Z', { fill: '#FFFFFF', line: 7, inside: () => { paint(c, 'M20,-180 H90 V-20 H34 Z', '#D9E6EC'); paint(c, 'M-90,-84 H90 V-68 H-90 Z', '#3ED8E4'); } });
    eyesOf(c, t, { eyes, look, old: age });
    if (age > 0.45) for (const m of [-1, 1]) ink(c, m < 0 ? 'M-64,-302 C-66,-322 -46,-322 -40,-316 C-32,-326 -14,-318 -12,-304 C-24,-306 -30,-308 -38,-304 C-46,-306 -54,-298 -64,-302 Z' : 'M64,-302 C66,-322 46,-322 40,-316 C32,-326 14,-318 12,-304 C24,-306 30,-308 38,-304 C46,-306 54,-298 64,-302 Z', { fill: HAIR, line: 5 });
    if (age > 0.12) { // the moustache, and a mouth when it talks
      if (mouth !== 'smile' && mouth !== 'flat') at(c, 0, 14, {}, () => mouthOf(c, mouth));
      ink(c, 'M0,-258 C-14,-272 -44,-270 -58,-244 C-40,-238 -16,-238 0,-248 C16,-238 40,-238 58,-244 C44,-270 14,-272 0,-258 Z', { fill: HAIR, line: 6 });
    } else mouthOf(c, mouth);
    if (cap) { // a shower cap
      ink(c, new Path2D(puffs([[-122, -300], [-104, -352], [-56, -384], [0, -392], [56, -384], [104, -352], [122, -300]], 0.16, false) + 'L-122,-300 Z'), { fill: '#FF9EC0', line: 7, inside: () => { paint(c, 'M50,-400 H140 V-290 H60 Z', '#E9769F'); for (const [px, py] of [[-70, -340], [-20, -366], [30, -334], [76, -350], [-36, -322]]) disc(c, px, py, 9, '#FFFFFF'); } });
      ink(c, new Path2D(puffs([[-126, -296], [-84, -300], [-42, -302], [0, -303], [42, -302], [84, -300], [126, -296]], 0.3, false) + 'L126,-290 L-126,-290 Z'), { fill: '#FFC4D8', line: 6 });
    }
    if (stick) cane(c, RX, RY - 8, { rot: (rot ? -rot : 0) + caneRot });
    if (item) at(c, RX, RY, {}, () => item(c));
    limb(c, new Path2D(`M12,-176 C40,-176 ${RX + 6},${mix(-150, -160, right)} ${RX},${RY}`));
    if (gleam > 0) { const g = Math.sin(Math.PI * clamp(gleam)); at(c, -78, -316, { k: g * 1.1, rot: gleam }, () => ink(c, 'M0,-54 C5,-12 12,-5 54,0 C12,5 5,12 0,54 C-5,12 -12,5 -54,0 C-12,-5 -5,-12 0,-54 Z', { fill: '#FFFFFF', line: 5, color: '#5A7F98' })); }
  });
}
export { eb, path };
