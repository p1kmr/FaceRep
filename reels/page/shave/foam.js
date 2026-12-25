// Shaving foam in Cole's cartoon: white puffs, one hard blue-grey shadow, his brown outline. foamBeard sits on his own picture (picture px,
// 864 x 1536): cheeks, moustache, jaw and chin, with his mouth free. It is a drawing on top; the picture under it never changes.

import { camera, clamp } from '/page/explain.js';
import { LINE, ink, paint, path, pen } from '/page/cole/ink.js';

export const FOAM = '#FFFFFF', SHADE = '#CFE0EC', DEEP = '#A9C3D6';
/** A closed line of puffs through the points (clockwise): bulge is how far each puff swells out, as a part of its length. */
export function puffs(pts, bulge = 0.42, close = true) {
  let d = `M${pts[0].join()} `;
  for (let i = 0; i < pts.length - (close ? 0 : 1); i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length], dx = bx - ax, dy = by - ay, nx = dy * bulge, ny = -dx * bulge;
    d += `C${ax + nx * 1.25 + dx * 0.02},${ay + ny * 1.25 + dy * 0.02} ${bx + nx * 1.25 - dx * 0.02},${by + ny * 1.25 - dy * 0.02} ${bx},${by} `;
  }
  return close ? d + 'Z' : d;
}
const both = (right) => [...right, ...right.slice(0, -1).reverse().map(([x, y]) => [866 - x, y])];
// Clockwise from the middle of the moustache: along its top to his left cheek, down the edge of the jaw, round the chin, and back.
const RIGHT = [[433, 771], [486, 767], [540, 778], [590, 771], [634, 747], [659, 762], [657, 812], [640, 858], [598, 906], [552, 951], [500, 986], [433, 996]];
const OUTER = both(RIGHT);
const HOLES = { // his mouth, a little margin round the lips, counter-clockwise so it stays open
  calm: 'M433,791 C405,783 372,794 318,818 C330,842 380,868 433,868 C486,868 536,842 548,818 C494,794 461,783 433,791 Z',
  grin: 'M433,779 C380,775 325,776 281,786 C290,852 360,890 433,890 C506,890 576,852 585,786 C541,776 486,775 433,779 Z',
};
/** The beard of foam on his picture, seen through cam. k 0 to 1: it swells out of his chin (over 1 for a moment is fine). mouth: calm or grin. */
export function foamBeard(c, cam, { k = 1, mouth = 'calm' } = {}) {
  if (k <= 0) return;
  camera(c, cam, () => {
    c.save();
    if (k < 1) { // it fills up from the chin
      c.beginPath();
      c.rect(100, 1040 - 330 * clamp(k), 700, 400);
      c.clip();
    }
    const swell = 1 + 0.05 * Math.max(0, k - 1);
    c.translate(433, 880); c.scale(swell, swell); c.translate(-433, -880);
    const d = puffs(OUTER, 0.3) + ' ' + HOLES[mouth];
    ink(c, d, { fill: FOAM, line: 6.5, color: LINE, inside: () => {
      paint(c, 'M668,730 C650,830 600,880 540,925 C480,962 380,966 320,930 C270,900 236,868 214,838 L190,900 L330,1060 L560,1060 L720,860 L700,730 Z', SHADE);
      paint(c, HOLES[mouth], FOAM);
      pen(c, 'M262,800 C270,784 292,784 300,798 M566,806 C574,790 598,790 606,804 M330,896 C340,880 364,882 370,896 M470,902 C480,886 506,886 514,900 M286,846 C292,836 306,836 312,846', 5, DEEP);
      for (const [x, y, r] of [[246, 828, 7], [392, 912, 8], [420, 930, 5], [556, 858, 7], [624, 780, 6]]) { c.strokeStyle = DEEP; c.lineWidth = 4; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); }
    } });
    c.restore();
  });
}
/** One blob of foam, r wide, its middle at (x, y). */
export function blob(c, x, y, r, seed = 0, line = 6) {
  if (r < 9) return;
  const n = 7, pts = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + seed; return [x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.72]; });
  ink(c, new Path2D(puffs(pts, 0.3)), { fill: FOAM, line, inside: () => { c.fillStyle = SHADE; c.beginPath(); c.ellipse(x + r * 0.5, y + r * 0.75, r * 1.1, r * 0.62, -0.3, 0, 7); c.fill(); } });
}
export { path };
