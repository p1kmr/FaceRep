// A gym shoe from the side, toe to the right, standing on y 0 with its heel at x 0. 326 wide, 176 tall.

import { at, ink, paint, pen } from '/page/cole/ink.js';

const UPPER = 'M14,-42 C2,-84 6,-124 14,-148 C28,-164 42,-160 50,-148 C60,-130 86,-124 110,-138 L132,-168 C144,-178 162,-172 165,-158 C176,-128 206,-106 244,-96 C292,-86 318,-70 318,-42 Z';
export function shoe(c, x, y, { k = 1, rot = 0, flip = false, color = '#E5322D', dark = '#A81F1C', stripe = '#FFFFFF', bow = true } = {}) {
  at(c, x, y, { kx: flip ? -k : k, ky: k, rot }, () => {
    ink(c, 'M52,-150 C70,-166 112,-172 140,-166 L120,-128 C92,-116 64,-124 52,-150 Z', { fill: '#3A1412', line: 6 }); // the opening
    ink(c, UPPER, { fill: color, inside: () => {
      paint(c, 'M0,-60 C80,-46 200,-54 330,-70 L330,-30 L0,-30 Z', dark);
      paint(c, 'M0,-170 L34,-170 C26,-130 28,-80 40,-40 L0,-40 Z', dark);
      ink(c, 'M246,-98 C294,-88 320,-70 320,-36 L222,-36 C222,-62 230,-84 246,-98 Z', { fill: '#F4F1EC', line: 5, inside: () => paint(c, 'M210,-56 C250,-48 290,-50 330,-58 L330,-30 L210,-30 Z', '#CFC8C0') });
      for (const dx of [0, 34]) paint(c, `M${92 + dx},-36 L${132 + dx},-122 L${150 + dx},-116 L${114 + dx},-36 Z`, stripe);
      for (const [hx, hy] of [[242, -78], [256, -70], [270, -64]]) { c.fillStyle = '#A79F97'; c.beginPath(); c.arc(hx, hy, 3.4, 0, 7); c.fill(); }
    } });
    ink(c, 'M8,-4 C-4,-14 -2,-40 8,-46 L304,-46 C326,-44 332,-26 324,-8 C320,0 308,2 292,2 L26,2 C16,2 12,0 8,-4 Z', { fill: '#FFFFFF', inside: () => {
      paint(c, 'M-10,-18 L340,-18 L340,10 L-10,10 Z', '#C9CDD3');
      for (let i = 0; i < 9; i++) paint(c, `M${26 + i * 32},-10 l16,0 l0,14 l-16,0 Z`, '#8D949E');
    } });
    for (const [x0, y0] of [[150, -148], [172, -130], [196, -116]]) { // the laces: a dark line under each white one
      pen(c, `M${x0 - 20},${y0 - 6} L${x0 + 18},${y0 + 14}`, 19);
      pen(c, `M${x0 - 20},${y0 - 6} L${x0 + 18},${y0 + 14}`, 9, '#FFFFFF');
    }
    if (bow) {
      for (const d of ['M150,-158 C120,-196 96,-186 108,-168 C116,-156 138,-154 150,-158', 'M150,-158 C166,-204 196,-206 192,-184 C188,-166 168,-158 150,-158']) { pen(c, d, 17); pen(c, d, 8, '#FFFFFF'); }
      c.fillStyle = '#FFFFFF';
      c.beginPath();
      c.arc(150, -158, 8, 0, 7);
      c.fill();
    }
  });
}
