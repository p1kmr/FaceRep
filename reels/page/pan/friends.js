// Who else lives in the sink: a lobster who knows what too hot is, his duck, the hand soap, and the bits of light and noise.

import { clamp } from '/page/explain.js';
import { eb, mix } from '/page/kit/base.js';
import { LINE, at, ink, letters, paint, pen } from '/page/cole/ink.js';

const disc = (r) => `M${-r},0 a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 Z`;
const RED = '#E8432F', DARK = '#B32A1C';

/** The lobster, standing in the water at (x, y). mood: 'calm' | 'nope' | 'bliss'; claws 0 (down) to 1 (up). */
export function lobster(c, t, x, y, { k = 1, rot = 0, mood = 'calm', claws = 0.4, look = 0, legs = 0, duck = false } = {}) {
  at(c, x, y, { k, rot }, () => {
    for (const m of [-1, 1]) {
      pen(c, new Path2D(`M${m * 26},-214 C${m * 50},-290 ${m * 90},-300 ${m * (118 + 8 * Math.sin(t * 6 + m))},-262`), 15);
      pen(c, new Path2D(`M${m * 26},-214 C${m * 50},-290 ${m * 90},-300 ${m * (118 + 8 * Math.sin(t * 6 + m))},-262`), 6, RED);
      if (legs) for (let i = 0; i < 3; i++) { const s = Math.sin(legs * 9 + i * 2 + m) * 14, d = new Path2D(`M${m * 60},${-60 + i * 34} L${m * 104},${-50 + i * 34 + s} L${m * 122},${-12 + i * 34 + s}`); pen(c, d, 20); pen(c, d, 9, DARK); }
      const ax = m * mix(118, 132, claws), ay = mix(-54, -196, claws), arm = new Path2D(`M${m * 58},-120 Q${m * 120},-112 ${ax},${ay}`);
      pen(c, arm, 34); pen(c, arm, 20, RED);
      at(c, ax, ay, { kx: m, ky: 1, rot: m * mix(0.7, 0.1, claws) }, () => {
        const snap = 0.14 + 0.14 * Math.max(0, Math.sin(t * 15));
        at(c, 2, -10, { rot: -snap }, () => ink(c, 'M-16,6 C-60,-20 -56,-90 -14,-112 C-10,-84 0,-60 4,-30 Z', { fill: RED, line: 7 }));
        at(c, 2, -10, { rot: snap }, () => ink(c, 'M-18,8 C0,-30 0,-70 24,-116 C76,-84 74,-14 26,14 C6,22 -10,20 -18,8 Z', { fill: RED, line: 7, inside: () => paint(c, 'M36,-120 C50,-60 40,-10 10,30 H90 V-120 Z', DARK) }));
      });
    }
    ink(c, 'M-66,60 C-84,-40 -74,-150 -40,-190 C-20,-212 20,-212 40,-190 C74,-150 84,-40 66,60 Z', { fill: RED, line: 8, inside: () => { paint(c, 'M22,-220 C50,-120 46,-20 30,70 H100 V-220 Z', DARK); pen(c, 'M-80,-62 Q0,-34 80,-62 M-80,-20 Q0,8 80,-20 M-80,22 Q0,50 80,22', 7); } });
    for (const m of [-1, 1]) at(c, m * 28, -200, {}, () => {
      pen(c, 'M0,30 V0', 20); pen(c, 'M0,30 V0', 9, RED);
      ink(c, disc(mood === 'nope' ? 29 : 25), { fill: '#FFFFFF', line: 7 });
      if (mood === 'bliss') { ink(c, 'M-26,-26 H26 V4 H-26 Z', { fill: RED, line: 0 }); pen(c, 'M-20,2 Q0,16 20,2', 8); pen(c, 'M-25,0 a25,25 0 0,1 50,0', 7); }
      else { c.fillStyle = LINE; c.beginPath(); c.arc(look * 10, mood === 'nope' ? 0 : 5, mood === 'nope' ? 8 : 11, 0, 7); c.fill(); }
      if (mood === 'calm') { ink(c, 'M-27,-6 C-24,-30 24,-30 27,-6 Z', { fill: RED, line: 6 }); }
    });
    if (mood === 'nope') ink(c, 'M-26,-136 C-20,-152 20,-152 26,-136 C28,-100 14,-90 0,-90 C-14,-90 -28,-100 -26,-136 Z', { fill: '#5A1210', line: 7 });
    else pen(c, 'M-28,-128 Q0,-104 28,-128', 9);
    if (duck) rubberDuck(c, t, 0, -226, 0.52);
  });
}
/** A rubber duck that floats at (x, y). */
export function rubberDuck(c, t, x, y, k = 1) {
  at(c, x, y, { k, rot: 0.07 * Math.sin(t * 5) }, () => {
    ink(c, 'M-104,-60 C-90,-40 -60,-46 -42,-60 C-70,-150 60,-170 62,-84 C62,-66 56,-56 48,-50 C96,-40 92,8 40,14 H-52 C-100,10 -112,-30 -104,-60 Z', { fill: '#FFD233', line: 8, inside: () => paint(c, 'M-110,-8 C-40,10 40,0 100,-30 V30 H-110 Z', '#E3A81E') });
    ink(c, 'M54,-104 C84,-112 100,-100 98,-92 C92,-78 70,-76 56,-82 Z', { fill: '#FF8A2B', line: 7 });
    c.fillStyle = LINE; c.beginPath(); c.arc(26, -106, 9, 0, 7); c.fill();
    pen(c, 'M-46,-24 C-30,-4 0,-4 12,-26', 7, '#B97F10');
  });
}
/** The hand soap, a bottle with a pump and a bad conscience: it stands at (x, y), 330 tall. press 0 to 1: the pump; point: it shows its label. */
export function soap(c, t, x, y, { k = 1, up = 1, press = 0, look = [0, 0], blink = false } = {}) {
  if (up <= 0) return;
  at(c, x, y, { kx: k * eb(up), ky: k * eb(up), rot: 0.03 * Math.sin(t * 4) }, () => {
    const p = 20 * press;
    pen(c, new Path2D(`M0,-232 V${-290 + p}`), 26); pen(c, new Path2D(`M0,-232 V${-290 + p}`), 13, '#DDE6EE');
    at(c, 0, -292 + p, {}, () => ink(c, 'M-34,-22 H58 C84,-22 92,-4 90,16 H66 C66,6 60,4 52,4 H-34 Z', { fill: '#FFFFFF', line: 7, inside: () => paint(c, 'M-40,-6 H100 V20 H-40 Z', '#CFE0EB') }));
    ink(c, 'M-46,-240 H46 V-206 H-46 Z', { fill: '#FFFFFF', line: 7 });
    ink(c, 'M-60,-208 H60 C92,-204 100,-180 100,-156 V-16 C100,-4 92,0 82,0 H-82 C-92,0 -100,-4 -100,-16 V-156 C-100,-180 -92,-204 -60,-208 Z', { fill: '#8FE0A2', line: 8, inside: () => { paint(c, 'M52,-220 H110 V10 H52 Z', '#5DBB74'); pen(c, 'M-80,-172 V-120', 11, '#FFFFFF'); } });
    ink(c, 'M-82,-104 H82 V-14 H-82 Z', { fill: '#FFFFFF', line: 6 });
    letters(c, 'HAND', 0, -78, 50, '#E5322D', { maxW: 146 });
    letters(c, 'SOAP', 0, -34, 40, '#17110F', { maxW: 146 });
    for (const m of [-1, 1]) at(c, m * 28, -152, {}, () => { if (blink) pen(c, 'M-18,0 Q0,12 18,0', 7); else { ink(c, disc(21), { fill: '#FFFFFF', line: 6 }); c.fillStyle = LINE; c.beginPath(); c.arc(look[0] * 9, look[1] * 9, 9, 0, 7); c.fill(); } });
    pen(c, 'M-12,-118 Q0,-126 12,-118', 7);
  });
}

/** A speech bubble, w wide, its tail pointing at `to`. (049's) */
export function says(c, str, x, y, p, { w = 230, h = 104, size = 64, to = [x, y + 130] } = {}) {
  if (p <= 0) return;
  at(c, to[0], to[1], { k: eb(p) }, () => {
    const X = x - to[0], Y = y - to[1], l = X - w / 2, r = X + w / 2, u = Y - h / 2, d = Y + h / 2, n = Math.min(r - 50, Math.max(l + 50, 0));
    ink(c, new Path2D(`M${l + 34},${u} H${r - 34} Q${r},${u} ${r},${u + 34} V${d - 34} Q${r},${d} ${r - 34},${d} H${n + 26} L0,0 L${n - 20},${d} H${l + 34} Q${l},${d} ${l},${d - 34} V${u + 34} Q${l},${u} ${l + 34},${u} Z`), { fill: '#FFFFFF' });
    letters(c, str, X, Y, size, '#17110F', { maxW: w - 36 });
  });
}
/** A glint: a four-pointed star that opens, turns a little and goes. p 0 to 1. */
export function glint(c, x, y, r, p, { hold = false } = {}) {
  const s = clamp(p), k = hold ? eb(s) : Math.sin(Math.PI * Math.min(1, s)) ** 0.6;
  if (p <= 0 || k <= 0.01) return;
  at(c, x, y, { k: (r / 100) * k, rot: 0.35 * (1 - s) }, () => ink(c, 'M0,-100 C8,-26 26,-8 100,0 C26,8 8,26 0,100 C-8,26 -26,8 -100,0 C-26,-8 -8,-26 0,-100 Z', { fill: '#FFFFFF', line: 9 }));
}
/** A noise you can see: white letters with a thick line round them. */
export function noise(c, str, x, y, size, p, { rot = 0, color = '#FFFFFF', out = 1 } = {}) {
  if (p <= 0 || out <= 0) return;
  c.save();
  c.globalAlpha *= clamp(out);
  at(c, x, y, { k: eb(p), rot }, () => { c.font = `${size}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = size * 0.24; c.strokeStyle = LINE; c.strokeText(str, 0, 0); c.fillStyle = color; c.fillText(str, 0, 0); });
  c.restore();
}
/** A sweat drop. */
export const drop = (c, x, y, k, rot = 0) => at(c, x, y, { k, rot }, () => ink(c, 'M0,-22 C12,-4 14,14 0,16 C-14,14 -12,-4 0,-22 Z', { fill: '#9ADDF5', line: 5 }));
/** A little stick arm with a dumbbell; up 0 to 1. m: -1 left, 1 right of the pan. */
export function curl(c, m, up) {
  const hx = m * 232, hy = mix(96, -58, up), d = new Path2D(`M${m * 158},40 L${m * 226},92 L${hx},${hy}`);
  pen(c, d, 34); pen(c, d, 20, '#929DA8');
  at(c, hx, hy, { rot: m * 0.1 }, () => {
    pen(c, 'M-44,0 H44', 24); pen(c, 'M-44,0 H44', 11, '#B9C4CE');
    for (const s of [-1, 1]) ink(c, `M${s * 34},-34 h${s * 26} v68 h${-s * 26} Z`, { fill: '#E5322D', line: 7 });
    ink(c, disc(21), { fill: '#929DA8', line: 7 });
  });
}
/** The gym's board: whose reps, and how many. at0: when the number last changed. */
export function board(c, t, x, y, who, n, at0, { k = 1, color = '#FFD233', p = 1 } = {}) {
  if (p <= 0) return;
  const pop = 1 + 0.35 * Math.exp(-Math.max(0, t - at0) / 0.09) * (t >= at0);
  at(c, x, y, { k: k * eb(p), rot: -0.02 }, () => {
    ink(c, 'M-150,-104 Q-150,-128 -126,-128 H126 Q150,-128 150,-104 V104 Q150,128 126,128 H-126 Q-150,128 -150,104 Z', { fill: '#1B2230', line: 8, inside: () => { paint(c, 'M-160,-140 H160 V-58 H-160 Z', '#E5322D'); paint(c, 'M60,-60 H160 V140 H60 Z', 'rgba(0, 0, 0, 0.22)'); } });
    letters(c, who, 0, -92, 54, '#FFFFFF', { maxW: 270 });
    at(c, -52, 34, { k: pop }, () => letters(c, String(n), 0, 0, 138, color));
    letters(c, n === 1 ? 'REP' : 'REPS', 74, 48, 62, '#FFFFFF');
  });
}
