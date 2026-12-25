// The snow plays tennis: it sends every serve of the sun right back, into Cole.

import { mix } from '/page/kit/base.js';
import { at, ink, letters, paint, pen } from '/page/cole/ink.js';
import { limb } from '/page/burn/sun.js';

/** A racket held at (0, 0), pointing up. */
export function racket(c, color = '#E5322D') {
  ink(c, 'M-9,24 V-84 H9 V24 Z', { fill: '#2B2F3A', line: 7 });
  pen(c, 'M-6,-80 L-30,-116 M6,-80 L30,-116', 16); pen(c, 'M-6,-80 L-30,-116 M6,-80 L30,-116', 6, color);
  c.save(); c.beginPath(); c.ellipse(0, -186, 62, 82, 0, 0, 7); c.fillStyle = 'rgba(255, 255, 255, 0.35)'; c.fill(); c.clip();
  for (let i = -60; i <= 60; i += 20) pen(c, `M${i},-280 V-100 M-70,${-186 + i * 1.3} H70`, 3, '#FFFFFF');
  c.restore();
  for (const [w, col] of [[24, '#24140D'], [11, color]]) { c.save(); c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.ellipse(0, -186, 62, 82, 0, 0, 7); c.stroke(); c.restore(); }
}
const ball = (c, x, y, r) => ink(c, new Path2D(`M${x - r},${y} a${r},${r * 0.94} 0 1,0 ${2 * r},0 a${r},${r * 0.94} 0 1,0 ${-2 * r},0 Z`), { fill: '#FFFFFF', line: 8, inside: () => { c.fillStyle = '#C6D8EE'; c.beginPath(); c.arc(x + r * 0.16, y - r * 0.14, r * 1.02, 0, 7); c.rect(x + r * 2, y - r * 2, -r * 4, r * 4); c.fill('evenodd'); } });
/** The snowman, its foot at (x, y), about 500 tall, facing left. swing 0 (ready) to 1 (it has hit). win: it celebrates. */
export function snowman(c, x, y, k, { swing = 0, win = 0, t = 0, hop = 0 } = {}) {
  at(c, x, y - hop, { k, rot: -0.05 * swing }, () => {
    limb(c, [[90, -270], [170, -290], [168, mix(-190, -380, win)]], '#8A5A33', 8);
    ball(c, 0, -96, 128); ball(c, 0, -268, 96);
    for (const y0 of [-306, -262, -218]) { c.fillStyle = '#24140D'; c.beginPath(); c.arc(-26, y0, 9, 0, 7); c.fill(); }
    ball(c, -8, -408, 80);
    ink(c, 'M-86,-436 C-60,-452 40,-452 70,-436 L74,-404 C40,-420 -60,-420 -90,-404 Z', { fill: '#FF3D81', line: 7, inside: () => paint(c, 'M-100,-430 C-60,-440 40,-440 80,-428 L80,-418 C40,-430 -60,-430 -100,-418 Z', '#FFFFFF') });
    for (const m of [-1, 1]) { const ex = -30 + m * 25; c.fillStyle = '#24140D'; c.beginPath(); c.arc(ex, -388, 9, 0, 7); c.fill(); if (!win) pen(c, new Path2D(`M${ex + m * 15},-412 L${ex - m * 12},-402`), 9); }
    ink(c, 'M-34,-378 C-70,-376 -120,-362 -138,-352 C-110,-346 -60,-350 -32,-358 Z', { fill: '#FF8A1F', line: 6 });
    if (win) ink(c, 'M-44,-346 C-20,-338 10,-342 24,-352 C20,-318 -30,-318 -44,-346 Z', { fill: '#24140D', line: 5 }); else pen(c, 'M-36,-338 Q-10,-344 14,-338', 7);
    const a = mix(mix(-1.75, 0.1, win), -0.3, swing), hx = -86 + mix(mix(-34, -74, win), -84, swing), hy = mix(mix(-222, -330, win), -300, swing);
    limb(c, [[-84, -290], [-130, mix(-200, -280, swing)], [hx - 20, hy]], '#8A5A33', 8);
    at(c, hx - 20, hy, { rot: a, k: 0.95 }, () => racket(c));
  });
}
/** The score. */
export function score(c, x, y, k, snow, you, pop = 0) {
  at(c, x, y, { k, rot: -0.03 }, () => {
    ink(c, 'M-176,-96 Q-176,-116 -156,-116 H156 Q176,-116 176,-96 V96 Q176,116 156,116 H-156 Q-176,116 -176,96 Z', { fill: '#17503B', line: 9, inside: () => paint(c, 'M-180,0 H180 V130 H-180 Z', '#103C2C') });
    pen(c, 'M-160,0 H160', 4, '#FFFFFF');
    letters(c, 'SNOW', -72, -56, 80, '#FFFFFF'); letters(c, 'YOU', -72, 58, 80, '#FFFFFF');
    at(c, 96, -56, { k: 1 + 0.4 * pop }, () => letters(c, String(snow), 0, 0, 92, '#FFD233'));
    letters(c, String(you), 96, 58, 92, '#FFD233');
  });
}
