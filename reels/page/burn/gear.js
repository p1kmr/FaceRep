// What Cole wears on the slope, in his pictures' pixels: the mirrored goggles, a loud old ski jacket, and a mitten that can hold things.

import { INK, eb, mix } from '/page/kit/base.js';
import { clamp } from '/page/explain.js';
import { LINE, at, ink, letters, paint, path, pen } from '/page/cole/ink.js';
import { RIM, STRAP } from '/page/burn/skin.js';

export const MID = [433, 582]; // the middle of the goggles on his face
const LENS = 'M236,532 C234,508 252,500 294,497 C382,491 484,491 572,497 C614,500 632,508 630,532 C636,574 630,620 610,650 C592,676 544,682 514,670 C486,656 470,628 433,628 C396,628 380,656 352,670 C322,682 274,676 256,650 C236,620 230,574 236,532 Z';
/** The goggles. x, y: how far they are from his face; k, rot around their own middle. see(c): what the glass shows, over its mountains, drawn
 *  around (0, 0) = the middle of the glass. worn: the strap goes round his head; off, it hangs in a loop. loop: how far it hangs down (below 0: it trails above, as the goggles come up or down over his hair). */
export function goggles(c, { x = 0, y = 0, k = 1, rot = 0, see = null, worn = true, loop = 1, glare = 0, frost = 0 } = {}) {
  at(c, MID[0] + x, MID[1] + y, { k, rot }, () => {
    c.translate(-MID[0], -MID[1]);
    if (worn) STRAP.forEach((d, i) => {
      c.save();
      c.beginPath(); c.rect(i ? 640 : 146, 300, i ? 72 : 90, 500); c.clip();
      ink(c, d, { fill: '#FF3D81', line: 6, inside: () => paint(c, i ? 'M640,540 L730,498 L730,516 L640,558 Z' : 'M226,540 L136,498 L136,516 L226,558 Z', '#FFD233') });
      c.restore();
    });
    else at(c, 0, 582 * (1 - loop), { kx: 1, ky: loop }, () => { const L = 'M224,540 C60,560 70,800 260,836 C360,856 520,856 610,832 C800,790 806,560 642,540'; pen(c, L, 58); pen(c, L, 45, '#FF3D81'); pen(c, L, 11, '#FFD233'); });
    ink(c, RIM, { fill: '#F6F8FB', line: 8, inside: () => paint(c, 'M200,600 C300,730 560,730 670,590 L670,740 L200,740 Z', '#BFC8D6') });
    ink(c, LENS, { line: 6, inside: () => {
      const g = c.createLinearGradient(230, 490, 630, 690);
      [[0, '#3EE0D0'], [0.42, '#2F8FF0'], [0.75, '#6A4BE8'], [1, '#C23BD8']].forEach(([s, color]) => g.addColorStop(s, color));
      c.fillStyle = g; c.fillRect(200, 460, 470, 260);
      paint(c, 'M200,650 L262,596 L306,632 L372,570 L436,634 L500,588 L560,628 L612,586 L680,648 L680,740 L200,740 Z', 'rgba(24, 28, 92, 0.55)');
      paint(c, 'M352,590 L372,570 L394,592 L380,588 L372,600 L364,590 Z M598,598 L612,586 L630,602 L614,600 Z', 'rgba(255, 255, 255, 0.85)');
      if (see) { c.save(); c.translate(...MID); see(c); c.restore(); }
      paint(c, 'M258,470 L318,470 L236,690 L176,690 Z M340,470 L360,470 L278,690 L258,690 Z', 'rgba(255, 255, 255, 0.42)');
      if (glare > 0 && glare < 1) paint(c, new Path2D(`M${120 + 640 * glare},460 l70,0 l-90,260 l-70,0 Z`), 'rgba(255, 255, 255, 0.85)');
      if (frost > 0) for (const [px, py, r] of [[250, 520, 70], [616, 520, 76], [262, 660, 60], [606, 660, 58], [433, 500, 44]]) { c.fillStyle = `rgba(232, 246, 255, ${0.75 * frost})`; c.beginPath(); c.arc(px, py, r * frost, 0, 7); c.fill(); }
    } });
  });
}
const TEAL = '#12B3A8', TEAL2 = '#0A8480', NAVY = '#26305F', NAVY2 = '#1A2147';
const BODY = 'M168,1008 C120,1038 40,1054 -62,1088 C-190,1132 -246,1270 -262,1420 C-276,1600 -276,1900 -276,3000 L1142,3000 C1142,1900 1142,1600 1128,1420 C1112,1270 1060,1132 932,1088 C826,1054 746,1038 698,1008 C660,1160 560,1212 433,1212 C306,1212 206,1160 168,1008 Z';
const zig = (y, h, dy) => { let d = `M-300,${y}`; for (let i = 0; i <= 12; i++) d += ` L${-300 + i * 122},${y + (i % 2 ? h : 0)}`; for (let i = 12; i >= 0; i--) d += ` L${-300 + i * 122},${y + dy + (i % 2 ? h : 0)}`; return `${d} Z`; };
const Z1 = zig(1262, 62, 34), Z2 = zig(1310, 62, 34), YOKE = `M-300,1000 L1180,1000 L1180,1262 ${Array.from({ length: 13 }, (_, i) => `L${1164 - i * 122},${1262 + (i % 2 ? 62 : 0)}`).join(' ')} Z`;
/** The jacket, over his T-shirt: open at the neck, zipped below. */
export function jacket(c) {
  ink(c, BODY, { fill: NAVY, line: 8, inside: () => {
    paint(c, YOKE, TEAL);
    paint(c, 'M-300,1000 L40,1000 C-90,1110 -130,1230 -140,1300 L-300,1300 Z', TEAL2);
    paint(c, Z1, '#FFD233'); paint(c, Z2, '#FF3D81');
    paint(c, 'M-300,1372 L-140,1372 C-128,1500 -120,1700 -120,3000 L-300,3000 Z', NAVY2);
  } });
  pen(c, 'M-128,1390 C-116,1500 -112,1640 -112,3000', 6);
  pen(c, 'M994,1390 C982,1500 978,1640 978,3000', 6);
  pen(c, 'M433,1150 L433,3000', 13); pen(c, 'M433,1150 L433,3000', 5, '#C9D2DE');
  const COLLAR = 'M168,1004 C178,984 204,986 214,1006 C246,1088 334,1132 433,1132 C532,1132 620,1088 652,1006 C662,986 690,984 698,1004 C712,1056 716,1108 716,1152 C640,1236 226,1236 150,1152 C150,1108 154,1056 168,1004 Z';
  ink(c, COLLAR, { fill: '#FF3D81', line: 8, inside: () => paint(c, 'M140,1090 C240,1206 330,1190 433,1192 C540,1190 640,1170 730,1070 L730,1260 L140,1260 Z', '#C81F5E') });
  ink(c, 'M421,1140 h24 v52 h-24 Z', { fill: '#C9D2DE', line: 5 });
}
/** A mitten round something at (x, y), the arm in its sleeve going down. Draw the thing between back and front. */
export const mitt = {
  back(c, x, y, { k = 1, rot = 0, arm = 2800 } = {}) {
    at(c, x, y, { k, rot }, () => {
      ink(c, new Path2D(`M-66,120 C-84,260 -104,420 -108,${arm} L108,${arm} C104,420 84,260 66,120 Z`), { fill: TEAL, line: 8, inside: () => { paint(c, new Path2D(`M-120,100 L-34,100 C-50,260 -58,420 -60,${arm} L-120,${arm} Z`), TEAL2); paint(c, 'M-140,300 L140,300 L140,336 L-140,336 Z', '#FFD233'); paint(c, 'M-140,350 L140,350 L140,372 L-140,372 Z', '#FF3D81'); } });
      ink(c, 'M-62,40 C-78,-10 -74,-64 -30,-74 C20,-84 72,-66 76,-10 C78,30 70,60 62,92 L-58,92 Z', { fill: '#FF3D81', line: 8, inside: () => paint(c, 'M-90,-90 L-34,-90 C-50,-20 -44,40 -30,110 L-90,110 Z', '#C81F5E') });
      ink(c, 'M-78,84 C-40,100 40,100 78,84 L82,136 C40,154 -40,154 -82,136 Z', { fill: '#FFFFFF', line: 8, inside: () => paint(c, 'M-90,120 C-40,138 40,138 90,118 L90,170 L-90,170 Z', '#C9D2DE') });
    });
  },
  front(c, x, y, { k = 1, rot = 0 } = {}) {
    at(c, x, y, { k, rot }, () => ink(c, 'M52,54 C22,64 -28,50 -44,18 C-56,-8 -26,-34 0,-20 C24,-6 52,-8 66,10 Z', { fill: '#FF5C96', line: 8, inside: () => paint(c, 'M-60,20 C-20,56 30,50 80,30 L80,80 L-60,80 Z', '#C81F5E') }));
  },
};
/** Cole's own speech bubble, as big as a title: his excuse. (x, y): its middle; to: where it points; side: its tail leaves on the right. */
export function excuse(c, lines, x, y, p, { to, w = 760, size = 136, wob = 0, fill = '#FFFFFF', side = false } = {}) {
  if (p <= 0) return;
  const h = lines.length * size * 1.08 + 70;
  at(c, to[0], to[1], { k: eb(clamp(p)), rot: wob }, () => {
    const X = x - to[0], Y = y - to[1], l = X - w / 2, r = X + w / 2, u = Y - h / 2, d = Y + h / 2, n = clamp(0, l + 90, r - 90), q = 62;
    if (side) ink(c, new Path2D(`M${l + q},${u} H${r - q} Q${r},${u} ${r},${u + q} V${Y - 20} L0,0 L${r},${Y + 24} V${d - q} Q${r},${d} ${r - q},${d} H${l + q} Q${l},${d} ${l},${d - q} V${u + q} Q${l},${u} ${l + q},${u} Z`), { fill, line: 9 });
    else ink(c, new Path2D(`M${l + q},${u} H${r - q} Q${r},${u} ${r},${u + q} V${d - q} Q${r},${d} ${r - q},${d} H${n + 44} L0,0 L${n - 40},${d} H${l + q} Q${l},${d} ${l},${d - q} V${u + q} Q${l},${u} ${l + q},${u} Z`), { fill, line: 9 });
    lines.forEach((s, i) => letters(c, s, X, Y + (i - (lines.length - 1) / 2) * size * 1.08, size, INK, { maxW: w - 70 }));
  });
}
export { LINE, mix };
