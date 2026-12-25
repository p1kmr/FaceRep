// The mouthwash that dresses him up, and the dentist who isn't fooled. Drawn in code; no brand.

import { clamp } from '/page/explain.js';
import { LINE, at, ink, letters, paint, pen, rnd } from '/page/cole/ink.js';

const ball = (c, x, y, r, fill, line = 0) => { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); if (line) { c.strokeStyle = LINE; c.lineWidth = line; c.stroke(); } };
/** The bottle, its foot at (x, y), with a perfume spray on top that points right. press 0 to 1. */
export function wash(c, x, y, { k = 1, rot = 0, press = 0 } = {}) {
  at(c, x, y, { k, rot }, () => {
    ink(c, new Path2D(`M-34,${-318 + 14 * press} H34 V-270 H-34 Z`), { fill: '#F4F6FA', line: 7, inside: () => paint(c, 'M10,-340 H50 V-260 H10 Z', '#C9D2DA') });
    ink(c, new Path2D(`M-44,${-354 + 14 * press} H52 L70,${-338 + 14 * press} L52,${-314 + 14 * press} H-44 Z`), { fill: '#17A7B8', line: 7 });
    ink(c, 'M-40,-276 H40 C44,-240 96,-226 96,-176 V-14 C96,2 84,8 70,8 H-70 C-84,8 -96,2 -96,-14 V-176 C-96,-226 -44,-240 -40,-276 Z', { fill: '#7CEBD8', line: 9, inside: () => { paint(c, 'M36,-290 C40,-230 74,-220 74,-170 V20 H120 V-290 Z', '#3EC4B2'); paint(c, 'M-110,-290 H110 V-222 C60,-206 -60,-234 -110,-214 Z', '#E4FBF6'); paint(c, 'M-110,-160 H110 V-50 H-110 Z', '#FFFFFF'); pen(c, 'M-72,-190 V-172 M-72,-30 V-14', 11, '#E4FBF6'); } });
    letters(c, 'MOUTH', 0, -130, 56, '#17110F', { maxW: 170 }); letters(c, 'WASH', 0, -80, 56, '#17A7B8', { maxW: 170 });
  });
}
/** Its mist, from (x, y) to the right. s 0 to 1. */
export function mist(c, x, y, s, { len = 330, dy = -60 } = {}) {
  if (s <= 0 || s >= 1) return;
  c.save(); c.globalAlpha = Math.min(1, 2.4 * (1 - s));
  for (let i = 0; i < 22; i++) { const q = clamp(s * 1.7 - 0.5 * rnd(i)), a = (rnd(i + 9) - 0.5) * 0.9, px = x + len * q * Math.cos(a), py = y + dy * q + len * q * Math.sin(a); ball(c, px, py, 6 + 22 * q * (0.5 + rnd(i + 20) * 0.7), '#D9FBF4', 5); }
  c.restore();
}
/** Small stars of freshness. */
export function sparkle(c, t, list) {
  for (const [i, [x, y, k]] of list.entries()) { const s = ((t * 1.5 + i * 0.37) % 1 + 1) % 1; at(c, x, y, { k: k * Math.sin(Math.PI * s), rot: s }, () => ink(c, 'M0,-52 C5,-12 12,-5 52,0 C12,5 5,12 0,52 C-5,12 -12,5 -52,0 C-12,-5 -5,-12 0,-52 Z', { fill: '#FFFFFF', line: 6 })); }
}
/** The dentist's lamp on its arm: the lamp's middle at (x, y), shining towards rot; its arm comes from (ax, ay). on 0 to 1. */
export function lampArm(c, x, y, ax, ay) {
  const d = new Path2D(`M${ax},${ay} L${(x + ax) / 2 - 60},${(y + ay) / 2 + 10} L${x},${y}`);
  pen(c, d, 34); pen(c, d, 19, '#DDE4EC');
  ball(c, (x + ax) / 2 - 60, (y + ay) / 2 + 10, 24, '#17A7B8', 7);
}
export function beam(c, x, y, rot, on, { len = 700, w = 250 } = {}) {
  if (on <= 0) return;
  c.save(); c.globalAlpha = 0.5 * on; at(c, x, y, { rot }, () => { const g = c.createLinearGradient(0, 0, 0, len); g.addColorStop(0, 'rgba(255, 246, 190, 1)'); g.addColorStop(1, 'rgba(255, 246, 190, 0.15)'); paint(c, new Path2D(`M-84,20 L${-w},${len} H${w} L84,20 Z`), g); }); c.restore();
}
export function lamp(c, x, y, rot, on) {
  at(c, x, y, { rot }, () => {
    ink(c, 'M-104,24 C-104,-66 104,-66 104,24 Z', { fill: '#FFFFFF', line: 9, inside: () => paint(c, 'M30,-70 H120 V40 H54 Z', '#CBD5E2') });
    ink(c, 'M-112,18 C-60,46 60,46 112,18 C96,56 -96,56 -112,18 Z', { fill: on > 0.5 ? '#FFF3A6' : '#8C97A8', line: 8 });
  });
}
/** A blue glove that holds the little round mirror up; the mirror's middle at (x, y); the arm goes down. see(c): what is in the mirror. */
export function mirror(c, x, y, { k = 1, rot = 0 } = {}, see) {
  at(c, x, y, { k, rot }, () => {
    pen(c, 'M0,70 L46,330', 25); pen(c, 'M0,70 L46,330', 12, '#C9D2DA');
    ink(c, 'M-80,0 a80,80 0 1,0 160,0 a80,80 0 1,0 -160,0 Z', { fill: '#BFE6F7', line: 0, inside: () => see?.(c) });
    c.strokeStyle = LINE; c.lineWidth = 25; c.beginPath(); c.arc(0, 0, 80, 0, 7); c.stroke();
    c.strokeStyle = '#DDE4EC'; c.lineWidth = 12; c.stroke();
    pen(c, 'M-48,-30 Q-38,-52 -16,-58', 8, '#FFFFFF');
    const G = '#58A9F2', S = '#2F7FCB';
    ink(c, 'M20,470 C10,560 10,760 0,1100 H190 C180,760 160,560 150,470 Z', { fill: '#FFFFFF', line: 9, inside: () => paint(c, 'M110,440 H220 V1110 H120 Z', '#CBD5E2') });
    ink(c, 'M14,500 C-10,440 -14,380 4,330 C24,290 110,286 140,320 C168,360 170,440 156,500 Z', { fill: G, line: 9, inside: () => paint(c, 'M96,280 C120,360 116,440 90,510 H200 V280 Z', S) });
    for (const [i, y0] of [322, 358, 394, 430].entries()) { const d = new Path2D(`M${104 - i * 3},${y0 - 6} C70,${y0 - 14} 40,${y0 - 12} ${18 + i * 5},${y0 + 4}`); pen(c, d, 46 - i * 2); pen(c, d, 32 - i * 2, G); }
    const th = 'M20,410 C-20,380 -14,330 22,292'; pen(c, th, 48); pen(c, th, 34, G);
    ink(c, 'M6,486 H164 V520 H6 Z', { fill: G, line: 8, inside: () => paint(c, 'M100,480 H170 V530 H100 Z', S) });
  });
}
