// Cole's living room, drawn in code: purple wallpaper and the dark sideboard in front of him. Scene px (1080 x 1920).

import { at, ink, paint, pen } from '/page/cole/ink.js';

let kept = null;
const PAD = 360;
/** The wallpaper: stripes and small diamonds. */
export function wall(c) {
  if (!kept) {
    kept = Object.assign(document.createElement('canvas'), { width: 1080 + PAD * 2, height: 1920 + PAD * 2 });
    const v = kept.getContext('2d');
    v.fillStyle = '#7A5CC0';
    v.fillRect(0, 0, 1800, 2640);
    for (let i = 0; i < 10; i++) { v.fillStyle = '#6C4FB0'; v.fillRect(i * 180, 0, 90, 2640); v.fillStyle = '#8D71D0'; v.fillRect(i * 180 + 90, 0, 5, 2640); v.fillRect(i * 180 + 85 + 90, 0, 5, 2640); }
    for (let j = 0; j < 20; j++) for (let i = 0; i < 20; i++) at(v, i * 90 + 45, j * 150 + (i % 2 ? 75 : 0), { k: i % 2 ? 1 : 0.7 }, () => paint(v, 'M0,-24 L15,0 L0,24 L-15,0 Z', i % 2 ? '#9A80DA' : '#8468C6'));
  }
  c.drawImage(kept, -PAD, -PAD);
}
export const TOP = 1420; // where things stand on it
/** The sideboard. */
export function table(c) {
  ink(c, 'M-400,1392 H1480 V1476 H-400 Z', { fill: '#B8763F', inside: () => { paint(c, 'M-400,1450 H1480 V1480 H-400 Z', '#8E5629'); pen(c, 'M-300,1412 H40 M180,1426 H520 M700,1410 H1000', 5, '#D39355'); } });
  ink(c, 'M-400,1476 H1480 V2400 H-400 Z', { fill: '#5A3324', inside: () => {
    paint(c, 'M-400,1476 H1480 V1500 H-400 Z', '#3E2116');
    for (const x of [-26, 552]) { c.strokeStyle = '#3E2116'; c.lineWidth = 9; c.beginPath(); c.roundRect(x + 24, 1620, 510, 420, 18); c.stroke(); }
  } });
}
export const shade = (c, x, y, w) => { c.fillStyle = 'rgba(50, 20, 10, 0.28)'; c.beginPath(); c.ellipse(x, y, w, w * 0.13, 0, 0, 7); c.fill(); };
