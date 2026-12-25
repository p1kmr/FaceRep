// "Deeper": a cutaway like a level of a video game. A finger pushes him down the lift, floor by floor, and in the basement there is a gym.

import { clamp } from '/page/explain.js';
import { mix } from '/page/kit/base.js';
import { LINE, SKIN, SKIN_SHADE, at, ink, letters, paint, pen, rnd } from '/page/cole/ink.js';

export const TOP = 660, FLOOR = 1418, SHAFT = 420, STOPS = [640, 850, 1060, 1328]; // his middle at each stop
const LAYERS = [[TOP, SKIN, '#EBA682'], [840, '#F2A083', '#DE866B'], [1050, '#DE7F70', '#C9665A']];
export function underground(c, t, lit) {
  const g = c.createLinearGradient(0, 0, 0, TOP);
  g.addColorStop(0, '#98CDFD');
  g.addColorStop(1, '#C4E5FC');
  c.fillStyle = g;
  c.fillRect(-200, -200, 1480, 1400);
  LAYERS.forEach(([y, fill, dot], i) => {
    const w = (x) => y + (i ? 12 : 5) * Math.sin(x / 95 + i * 2);
    let d = `M-40,${w(-40)}`;
    for (let x = 0; x <= 1120; x += 40) d += ` L${x},${w(x)}`;
    ink(c, new Path2D(`${d} V2100 H-40 Z`), { fill, line: i ? 6 : 9, inside: () => {
      for (let n = 0; n < 16; n++) { const x = rnd(n + i * 31) * 1080, yy = y + 46 + rnd(n + 9 + i * 17) * 130; paint(c, new Path2D(`M${x - 15},${yy} a15,11 0 1,0 30,0 a15,11 0 1,0 -30,0 Z`), dot); }
    } });
  });
  // the lift's shaft
  ink(c, new Path2D(`M${SHAFT - 118},${TOP - 4} H${SHAFT + 118} V1300 H${SHAFT - 118} Z`), { fill: '#8E3F3C', line: 8, inside: () => {
    paint(c, new Path2D(`M${SHAFT + 60},${TOP} H${SHAFT + 130} V1310 H${SHAFT + 60} Z`), '#74302F');
    for (let y = TOP + 30; y < 1300; y += 62) pen(c, new Path2D(`M${SHAFT - 116},${y} h22 M${SHAFT + 94},${y} h22`), 9, '#C9665A');
  } });
  // the gym
  ink(c, new Path2D(`M70,1150 Q70,1120 100,1120 H880 Q910,1120 910,1150 V${FLOOR + 40} H70 Z`), { fill: lit ? '#3A3F66' : '#26263A', line: 9, inside: () => {
    paint(c, new Path2D(`M60,${FLOOR} H920 V${FLOOR + 60} H60 Z`), lit ? '#6A5A8C' : '#3A3450');
    if (lit) paint(c, new Path2D(`M640,1120 L520,${FLOOR} H880 L770,1120 Z`), 'rgba(255, 233, 150, 0.16)');
  } });
  paint(c, new Path2D(`M${SHAFT - 114},1108 H${SHAFT + 114} V1134 H${SHAFT - 114} Z`), '#8E3F3C'); // the lift comes out of the ceiling
  [['1', 850], ['2', 1060]].forEach(([n, y]) => { ink(c, new Path2D(`M${SHAFT + 142},${y - 42} h84 v84 h-84 Z`), { fill: '#FFF6DF', line: 6 }); letters(c, `-${n}`, SHAFT + 184, y, 58, '#17110F'); });
  if (lit) {
    c.save();
    c.shadowColor = '#FFD233';
    c.shadowBlur = 40;
    letters(c, 'GYM', 726, 1194, 104, '#FFD233');
    c.restore();
  } else letters(c, 'GYM', 726, 1194, 104, '#4A4A66');
  pen(c, new Path2D(`M600,${FLOOR - 74} H850`), 22);
  pen(c, new Path2D(`M600,${FLOOR - 74} H850`), 10, '#B9C4CE');
  for (const [x, w, h, col] of [[616, 26, 64, '#E5322D'], [646, 20, 48, '#F2B632'], [808, 26, 64, '#E5322D'], [784, 20, 48, '#F2B632']]) ink(c, new Path2D(`M${x},${FLOOR - 74 - h} h${w} v${h * 2 - 2} h${-w} Z`), { fill: lit ? col : '#4A4A66', line: 6 });
  for (const x of [140, 214]) at(c, x, FLOOR - 26, {}, () => { pen(c, 'M-22,0 H22', 16); for (const m of [-30, 14]) ink(c, `M${m},-22 h16 v44 h-16 Z`, { fill: lit ? '#3ED8E4' : '#4A4A66', line: 5 }); });
}
/** Where he is on the way down: jumps[i] is when the finger pushes him to stop i + 1. */
export function depth(t, jumps) {
  let y = STOPS[0];
  jumps.forEach((x, i) => { const s = clamp((t - x) / 0.16); y = mix(y, STOPS[i + 1], s * s * (3 - 2 * s)); });
  return y;
}
/** The finger from above, its tip at (x, y). */
export function poker(c, x, y) {
  c.save();
  c.lineCap = 'round';
  for (const [color, w, dx] of [[LINE, 114, 0], [SKIN_SHADE, 100, 0], [SKIN, 72, -13]]) { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(x + dx, y - 50); c.lineTo(x + dx + 10, y - 1500); c.stroke(); }
  c.restore();
  pen(c, new Path2D(`M${x - 40},${y - 200} q40,14 78,0 M${x - 40},${y - 224} q40,14 78,0`), 5, '#C98360');
  at(c, x, y - 60, { rot: Math.PI, k: 1.9 }, () => ink(c, 'M-15,18 C-18,-8 -12,-20 0,-20 C12,-20 18,-8 15,18 C8,23 -8,23 -15,18 Z', { fill: '#FBDCCB', line: 3, color: '#C98360' }));
}
