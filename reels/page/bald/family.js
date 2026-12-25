// The family wall: three framed men with the same shiny head, and an empty frame for Cole. Simple faces in his line and colours.
//   portrait(c, x, y, who, { k, rot, up })   who: great | grandpa | dad. up 0..1: his eyes look up, at whoever runs over his head.

import { LINE, SKIN, SKIN_SHADE, at, ink, letters, paint, pen } from '/page/cole/ink.js';

export const CROWN_Y = -122; // the top of a head from the middle of its portrait, at k 1
const HEAD = 'M-80,10 C-94,-36 -92,-118 0,-122 C92,-118 94,-36 80,10 C78,62 50,104 0,106 C-50,104 -78,62 -80,10 Z';
const CLOTHES = 'M-34,96 L34,96 L38,128 C96,136 134,152 146,240 L-146,240 C-134,152 -96,136 -38,128 Z';
const WHO = {
  great: { name: 'GREAT-GRANDPA', wall: '#D9BE8F', coat: '#4B3A2D', tash: '#CFC7BC', brow: '#B8AFA3' },
  grandpa: { name: 'GRANDPA', wall: '#9CC7B4', coat: '#7A5A8E', tash: '#F1EEE8', brow: '#E3DED5' },
  dad: { name: 'DAD', wall: '#F0B77A', coat: '#35608F', tash: '#5A3823', brow: '#4A2D1C' },
};
/** A gold frame round w x h, its middle at (0, 0), with a name on a plate. */
export function frame(c, w, h, wall, name, inside, { size = 30 } = {}) {
  const box = (g) => new Path2D(`M${-w / 2 - g},${-h / 2 - g} H${w / 2 + g} V${h / 2 + g} H${-w / 2 - g} Z`);
  c.save(); c.translate(-14, 16); c.fillStyle = 'rgba(36, 20, 13, 0.22)'; c.fill(box(26)); c.restore();
  ink(c, box(26), { fill: '#E2A93B', inside: () => { paint(c, `M${-w / 2 - 26},${-h / 2 - 26} L${-w / 2 - 2},${-h / 2 - 2} L${-w / 2 - 2},${h / 2 + 2} L${w / 2 + 2},${h / 2 + 2} L${w / 2 + 26},${h / 2 + 26} H${-w / 2 - 26} Z`, '#B97F1F'); } });
  c.save(); c.clip(box(0)); c.fillStyle = wall; c.fill(box(0)); inside(); c.restore();
  ink(c, box(0), { line: 6 });
  c.font = `${size}px Anton`;
  const pw = c.measureText(name).width / 2 + 18, py = h / 2 + 8;
  ink(c, new Path2D(`M${-pw},${py - size * 0.8} H${pw} V${py + size * 0.8} H${-pw} Z`), { fill: '#FFF3D2', line: 5 });
  letters(c, name, 0, py, size, LINE);
}
const oval = (x, y, rx, ry) => new Path2D(`M${x - rx},${y} a${rx},${ry} 0 1 0 ${2 * rx},0 a${rx},${ry} 0 1 0 ${-2 * rx},0 Z`);
function man(c, who, up) {
  const { coat, tash, brow } = WHO[who];
  ink(c, CLOTHES, { fill: coat, inside: () => paint(c, 'M-160,120 L-70,120 C-92,160 -96,200 -92,250 L-160,250 Z', 'rgba(0, 0, 0, 0.22)') });
  ink(c, 'M-34,90 L34,90 L36,126 L0,158 L-36,126 Z', { fill: SKIN, line: 0 });
  ink(c, 'M-38,126 L0,162 L38,126 L52,150 L16,190 L0,164 L-16,190 L-52,150 Z', { fill: '#FFFFFF', line: 5 });
  if (who === 'dad') ink(c, 'M-11,166 L11,166 L18,250 L-18,250 Z', { fill: '#D9584C', line: 5 });
  else ink(c, 'M0,170 L-34,152 L-34,192 Z M0,170 L34,152 L34,192 Z', { fill: who === 'great' ? '#24140D' : '#D9584C', line: 5 });
  for (const m of [-1, 1]) ink(c, oval(m * 86, 18, 17, 25), { fill: m < 0 ? SKIN_SHADE : SKIN, line: 6 });
  ink(c, HEAD, { fill: SKIN, inside: () => {
    paint(c, 'M-110,-130 L-44,-130 C-72,-90 -76,20 -56,120 L-110,120 Z', SKIN_SHADE);
    paint(c, 'M26,-104 C52,-98 68,-76 72,-52 C73,-44 64,-44 62,-50 C56,-70 44,-82 24,-90 C18,-94 20,-104 26,-104 Z', 'rgba(255, 240, 226, 0.95)');
  } });
  for (const m of [-1, 1]) {
    if (who === 'great' && up < 0.3) pen(c, `M${m * 34 - 15},12 Q${m * 34},24 ${m * 34 + 15},12`, 6); // he sleeps until somebody steps on him
    else { ink(c, oval(m * 34, 12, 15, 13), { fill: '#FFFFFF', line: 5 }); paint(c, oval(m * 34, 12 - 6 * up, 7, 8), '#3E7FA6'); paint(c, oval(m * 34, 12 - 6 * up, 3.4, 4), LINE); }
    ink(c, `M${m * 12},-10 L${m * 52},-20 L${m * 60},-8 L${m * 14},-1 Z`, { fill: brow, line: 4 }); // Cole's straight thick brows
    if (who === 'grandpa') pen(c, oval(m * 34, 12, 25, 23), 5.5);
  }
  if (who === 'grandpa') pen(c, 'M-10,8 Q0,2 10,8', 5.5);
  ink(c, 'M-10,30 C-24,40 -18,56 0,54 C18,56 24,40 10,30', { fill: SKIN, line: 5.5 });
  if (who === 'great') ink(c, 'M0,60 C-20,50 -44,60 -56,72 C-66,80 -78,74 -76,60 C-94,72 -84,98 -60,94 C-36,92 -12,84 0,76 C12,84 36,92 60,94 C84,98 94,72 76,60 C78,74 66,80 56,72 C44,60 20,50 0,60 Z', { fill: tash, line: 5.5 });
  if (who === 'grandpa') ink(c, 'M0,60 C-22,48 -50,58 -58,92 C-34,104 -12,96 0,88 C12,96 34,104 58,92 C50,58 22,48 0,60 Z', { fill: tash, line: 5.5 });
  if (who === 'dad') ink(c, 'M0,62 C-16,54 -36,60 -42,80 C-24,80 -10,78 0,76 C10,78 24,80 42,80 C36,60 16,54 0,62 Z', { fill: tash, line: 5.5 });
}
export function portrait(c, x, y, who, { k = 1, rot = 0, up = 0 } = {}) {
  at(c, x, y, { k, rot }, () => frame(c, 236, 330, WHO[who].wall, WHO[who].name, () => man(c, who, up)));
}
/** The wallpaper. */
export function wall(c) {
  c.fillStyle = '#7FA9C9';
  c.fillRect(-200, -200, 1480, 2320);
  c.fillStyle = '#8DB6D4';
  for (let x = -160; x < 1300; x += 120) c.fillRect(x, -200, 60, 2320);
}
