// On his own mouth, in picture px (864 x 1536): a tongue that licks, two front teeth that bite, and the pout pushed at the viewer.

import { camera, clamp } from '/page/explain.js';
import { ink, paint, path, pen } from '/page/cole/ink.js';

// The line between his lips on 01-front, left corner to right.
const LINE_OF = 'M340,819 C372,818 392,808 414,811 C426,813 438,813 450,811 C474,808 496,818 527,818';
const BELOW = `${LINE_OF} L560,1000 L300,1000 Z`;

/** The tongue. out 0 to 1; side -1 to 1: from one corner of his mouth to the other. */
export function tongue(c, cam, out, side) {
  if (out <= 0) return;
  camera(c, cam, () => {
    c.save();
    c.clip(path(BELOW));
    const x = 433 + side * 58, y = 812 + Math.abs(side) * 5, h = 58 * clamp(out);
    c.translate(x, y);
    c.rotate(-side * 0.5);
    ink(c, `M-35,-30 L-36,${h - 28} C-36,${h + 10} 36,${h + 10} 36,${h - 28} L35,-30 Z`, { fill: '#EC8387', line: 5.5, inside: () => paint(c, `M14,-40 C20,0 18,${h - 20} 0,${h + 20} L50,${h + 20} L50,-40 Z`, '#D5666E') });
    pen(c, `M0,-20 L0,${h - 30}`, 4.5, '#C2525C');
    c.restore();
    pen(c, LINE_OF, 5, '#4A2219');
  });
}
/** His upper front teeth on his lower lip. */
export function bite(c, cam, k = 1) {
  camera(c, cam, () => {
    c.save();
    c.clip(path(BELOW));
    const h = 25 * k;
    ink(c, `M392,800 L394,${812 + h * 0.7} C396,${820 + h} 411,${820 + h} 412,${813 + h * 0.7} L412,800 Z M454,800 L454,${813 + h * 0.7} C456,${820 + h} 471,${820 + h} 473,${812 + h * 0.7} L475,800 Z`, { fill: '#F3EFE9', line: 4, color: '#4A2219' });
    ink(c, `M412,800 L412,${816 + h * 0.8} C413,${826 + h} 432,${826 + h} 433,${816 + h * 0.8} C434,${826 + h} 453,${826 + h} 454,${816 + h * 0.8} L454,800 Z`, { fill: '#FFFFFF', line: 4, color: '#4A2219' });
    pen(c, `M433,805 L433,${818 + h * 0.8}`, 4, '#4A2219');
    c.restore();
    pen(c, LINE_OF, 5, '#4A2219');
  });
}
/** 08-pout's lips again, bigger: they come at you. k 1 is the picture itself. */
export function push(c, cam, pic, k) {
  if (k <= 1.001) return;
  camera(c, cam, () => {
    c.translate(433, 836);
    c.scale(k, k);
    c.drawImage(pic, 350 - 433, 760 - 836);
  });
}
