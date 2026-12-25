// A crow, drawn in code. Its feet are at (x, y); about 130 tall at k 1, looking right.
//   open 0 to 1: its beak; nod 0 to 1: its head goes down; flap null (sitting) or 0 to 1 (in the air, one beat of its wings)

import { at, ink, paint, pen } from '/page/cole/ink.js';

const BLACK = '#2B2F3A', DARK = '#1A1D25', LIGHT = '#4A5164';
export function crow(c, x, y, { k = 1, rot = 0, flip = false, open = 0, nod = 0, flap = null, blink = false } = {}) {
  at(c, x, y, { kx: flip ? -k : k, ky: k, rot }, () => {
    if (flap === null) pen(c, 'M-12,-26 L-14,0 M-24,0 L-4,0 M10,-26 L10,0 M0,0 L20,0', 6, '#E8902A');
    ink(c, 'M-40,-52 L-104,-26 L-92,-14 L-36,-22 Z', { fill: DARK, line: 6 }); // the tail
    ink(c, 'M34,-78 C46,-44 26,-18 -8,-18 C-42,-18 -58,-40 -46,-66 C-34,-92 22,-104 34,-78 Z', { fill: BLACK, line: 6, inside: () => paint(c, 'M-60,-34 C-20,-20 20,-26 50,-60 L50,0 L-60,0 Z', DARK) });
    at(c, 22, -84, { rot: 0.75 * nod }, () => {
      const jaw = 16 * open;
      ink(c, `M22,-14 L64,${-6 + jaw} L24,4 Z`, { fill: '#C8741C', line: 5 });
      ink(c, `M22,-30 C44,-30 60,-22 70,${-10 - jaw * 0.5} L22,-8 Z`, { fill: '#F0A030', line: 5 });
      ink(c, 'M-26,-14 C-26,-44 28,-48 30,-18 C32,8 10,18 -6,18 C-20,16 -26,2 -26,-14 Z', { fill: BLACK, line: 6, inside: () => paint(c, 'M-30,6 C-4,16 20,8 40,-10 L40,30 L-30,30 Z', DARK) });
      if (blink) pen(c, 'M4,-20 L18,-19', 5, '#FFFFFF');
      else { c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(11, -20, 9, 0, 7); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(14, -19, 4.5, 0, 7); c.fill(); }
    });
    if (flap === null) ink(c, 'M14,-76 C-10,-88 -44,-70 -74,-34 C-48,-32 -4,-34 14,-76 Z', { fill: LIGHT, line: 6, inside: () => paint(c, 'M-80,-30 C-44,-46 -10,-50 20,-72 L20,-20 L-80,-20 Z', BLACK) });
    else at(c, -8, -70, { rot: Math.sin(flap * Math.PI * 2) * 0.95 }, () => ink(c, 'M20,4 C6,-54 -40,-104 -96,-116 C-92,-92 -100,-86 -112,-80 C-98,-62 -96,-52 -104,-42 C-74,-34 -40,2 -18,10 Z', { fill: LIGHT, line: 6, inside: () => paint(c, 'M-120,-60 C-70,-50 -30,-20 20,8 L-30,30 L-120,0 Z', BLACK) }));
  });
}
