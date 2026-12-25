// The hand that can't leave him alone: a thumb and a finger that pinch, the oven mitt that ends it, and the ice in its cloth.

import { LINE, SKIN, SKIN_DEEP, SKIN_SHADE, at, ink, paint, pen } from '/page/cole/ink.js';

const REACH = 300;
function finger(c, d, w) {
  const p = new Path2D(d);
  c.save();
  c.lineCap = c.lineJoin = 'round';
  for (const [color, width, dx, dy] of [[LINE, w + 14, 0, 0], [SKIN_SHADE, w, 0, 0], [SKIN, w * 0.72, -w * 0.13, -w * 0.06]]) {
    c.save(); c.translate(dx, dy); c.strokeStyle = color; c.lineWidth = width; c.stroke(p); c.restore();
  }
  c.restore();
}
const nail = (c, x, y, rot) => at(c, x, y, { rot }, () => ink(c, 'M-11,13 C-14,-8 -9,-18 0,-18 C9,-18 14,-8 11,13 C6,17 -6,17 -11,13 Z', { fill: '#FBDCCB', line: 4, color: SKIN_DEEP }));

/** The pinching hand. (x, y) is the point between the two fingertips, gap the room between them (screen px); rot 0 points up. */
export function pinch(c, x, y, { gap = 120, k = 0.8, rot = 0.8, arm = 1100, between = null, mitt = 0 } = {}) {
  at(c, x, y, { k, rot }, () => {
    c.translate(0, REACH);
    const h = gap / k / 2 + 21, left = `M-51,2 C-54,60 -66,130 -72,${arm}`, right = `M51,2 C54,60 66,130 72,${arm}`;
    paint(c, `${left} L72,${arm} C66,130 54,60 51,2 L51,-14 L-51,-14 Z`, SKIN);
    paint(c, `M27,-12 C28,60 38,130 42,${arm} L72,${arm} C66,130 54,60 51,2 L51,-12 Z`, SKIN_SHADE);
    pen(c, left, 7);
    pen(c, right, 7);
    if (mitt < 1) {
      finger(c, `M34,-140 C${h + 34},-176 ${h + 40},-236 ${h},${-REACH}`, 44);
      ink(c, 'M-51,4 C-66,-30 -78,-70 -72,-118 C-66,-158 -30,-172 10,-170 C52,-168 78,-146 78,-108 C78,-62 62,-28 51,4', { fill: SKIN, inside: () => paint(c, 'M27,20 C36,-40 62,-90 44,-190 L120,-200 L110,20 Z', SKIN_SHADE) });
      paint(c, 'M14,-168 L58,-168 L56,-128 L18,-128 Z', SKIN);
      [[-122, 42], [-86, 42], [-52, 36]].forEach(([yy, w], i) => finger(c, `M${70 - i * 4},${yy} C${44},${yy - 12} ${22},${yy - 8} ${10 + i * 4},${yy + 4}`, w));
      finger(c, `M-44,-88 C${-h - 30},-130 ${-h - 40},-226 ${-h},${-REACH}`, 46);
      nail(c, h - 1, -REACH + 2, -0.42);
      nail(c, -h + 1, -REACH + 2, 0.42);
    }
    between?.(-REACH, h);
    if (mitt > 0) at(c, 0, -420 * (1 - mitt), { k: 1.06 }, () => {
      ink(c, 'M-74,-30 C-128,-66 -150,-126 -132,-168 C-116,-204 -84,-188 -76,-150 C-92,-250 -56,-330 8,-330 C78,-330 104,-250 92,-150 L80,24 L-74,24 Z', { fill: '#FFC83A', line: 8, inside: () => {
        paint(c, 'M44,-340 C70,-240 60,-100 40,40 L140,40 L140,-340 Z', '#E09A1C');
        for (const [dx, dy] of [[-20, -260], [30, -210], [-30, -160], [24, -106], [-26, -66], [-108, -140]]) paint(c, `M${dx},${dy + 14} C${dx - 24},${dy - 6} ${dx - 10},${dy - 22} ${dx},${dy - 8} C${dx + 10},${dy - 22} ${dx + 24},${dy - 6} ${dx},${dy + 14} Z`, '#E5322D');
      } });
      ink(c, 'M-86,-6 H92 V52 H-86 Z', { fill: '#E5322D', line: 8, inside: () => paint(c, 'M44,-10 H100 V60 H44 Z', '#A81F1C') });
    });
  });
}

/** Ice in a cloth: the cloth is what touches him, the cubes look out at the back, by the hand. About 250 tall at k 1, its front at (0, 0). */
export function icePack(c, k = 1) {
  at(c, 0, 0, { k }, () => {
    for (const [x, y, r] of [[-46, 142, -0.25], [34, 150, 0.2], [-4, 172, 0.05]]) at(c, x, y, { rot: r }, () => ink(c, 'M-34,-34 H34 V34 H-34 Z', { fill: '#C9EEFB', line: 6, inside: () => { paint(c, 'M8,-40 H40 V40 H8 Z', '#93D3EE'); pen(c, 'M-22,-6 V-22 H-8', 6, '#FFFFFF'); } }));
    ink(c, 'M-24,-2 C-74,-6 -112,36 -108,86 C-106,118 -92,134 -78,146 C-58,122 -34,138 -12,124 C14,140 44,122 78,146 C98,128 110,108 106,76 C102,30 60,-8 24,-2 C8,2 -8,2 -24,-2 Z', { fill: '#FFFFFF', line: 7, inside: () => {
      paint(c, 'M46,-10 C70,40 66,100 40,160 L130,160 L130,-10 Z', '#D5E3EE');
      pen(c, 'M-104,52 C-40,30 50,30 112,54 M-112,98 C-50,78 50,78 112,100', 9, '#3EA7E0');
      pen(c, 'M-60,0 C-50,60 -52,110 -58,150 M56,0 C52,60 54,110 58,150', 9, '#3EA7E0');
    } });
    pen(c, 'M-12,14 C-16,40 -14,60 -8,80', 5, '#A9BECD');
  });
}
