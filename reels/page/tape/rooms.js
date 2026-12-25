// Where he argues: a court, a classroom, a desk with ten studies. Then his bed at night and in the morning. Drawn flat, in his picture's style.

import { mix } from '/page/kit/base.js';
import { camera, cole } from '/page/cole/cut.js';
import { at, ink, letters, paint, pen } from '/page/cole/ink.js';

const rect = (c, x, y, w, h, fill) => { c.fillStyle = fill; c.fillRect(x, y, w, h); };
export function court(c) {
  rect(c, 0, 0, 1080, 1920, '#B87A4B');
  for (let i = 0; i < 6; i++) { rect(c, i * 190 - 20, 0, 12, 1920, '#99602F'); for (const [y, h] of [[60, 420], [540, 520]]) { rect(c, i * 190 + 14, y, 134, h, '#A86C3E'); rect(c, i * 190 + 14, y, 134, 8, '#8A5227'); rect(c, i * 190 + 14, y, 8, h, '#8A5227'); rect(c, i * 190 + 26, y + h - 8, 122, 8, '#CE9361'); } }
}
/** The judge's bench: its top edge at y, from x0 to x1. */
export function bench(c, x0, x1, y) {
  ink(c, `M${x0},${y} H${x1} V${y + 1200} H${x0} Z`, { fill: '#7C4521', line: 8, inside: () => { rect(c, x1 - 60, y, 60, 1300, '#5F3215'); ink(c, `M${x0 + 34},${y + 86} H${x1 - 90} V${y + 1300} H${x0 + 34} Z`, { fill: '#8E5329', line: 5, color: '#5F3215' }); } });
  ink(c, `M${x0 - 24},${y - 22} H${x1 + 24} V${y + 26} H${x0 - 24} Z`, { fill: '#A0612F', line: 8, inside: () => rect(c, x0 - 30, y + 6, x1 - x0 + 70, 30, '#7C4521') });
}
/** A suit over his T-shirt, in his picture's pixels. */
export function suit(c, cam, tie = '#E5322D', deep = '#A81F1C') {
  camera(c, cam, () => {
    ink(c, 'M196,1086 C250,1190 350,1236 433,1236 C516,1236 616,1190 668,1086 L760,1112 L700,3200 H170 L110,1112 Z', { fill: '#FFFFFF', line: 7, inside: () => paint(c, 'M470,1240 C560,1230 640,1170 676,1080 H800 V3200 H560 Z', '#D5DDE8') });
    ink(c, 'M392,1236 H474 L488,1300 H378 Z', { fill: tie, line: 7 });
    ink(c, 'M384,1300 H482 L540,1840 L433,1960 L326,1840 Z', { fill: tie, line: 7, inside: () => paint(c, 'M440,1290 H600 V1980 H470 Z', deep) });
    for (const m of [-1, 1]) at(c, 433, 0, { kx: m, ky: 1 }, () => {
      ink(c, 'M230,1074 C300,1090 400,1092 440,1102 C520,1130 594,1164 624,1228 C662,1290 668,1500 674,3200 H40 L60,1860 L196,1500 Z', { fill: '#2F3E63', line: 7, inside: () => paint(c, 'M450,1240 C520,1400 540,1700 540,3200 H720 V1200 Z', '#24304F') });
      ink(c, 'M236,1084 L320,1108 L352,1290 L262,1330 L298,1390 L60,1860 L196,1470 Z', { fill: '#3B4D79', line: 7 });
      ink(c, 'M180,1120 L238,1084 L262,1186 L150,1290 L60,1238 Z', { fill: '#FFFFFF', line: 7 });
    });
  });
}
/** The suit's sleeve on an arm that goes down from a hand (in the hand's own frame): a white cuff, then blue. */
export const cuff = (c, x, y, { k = 1, rot = 0 } = {}) => at(c, x, y, { k, rot }, () => {
  ink(c, 'M-74,150 H74 L84,2600 H-84 Z', { fill: '#2F3E63', line: 8, inside: () => paint(c, 'M34,140 H100 V2600 H44 Z', '#24304F') });
  ink(c, 'M-64,112 H64 L68,152 H-68 Z', { fill: '#FFFFFF', line: 7, inside: () => paint(c, 'M30,100 H80 V160 H34 Z', '#D5DDE8') });
});
/** A classroom's green board, with the lecture. n 0 to 1: how much of it is written. */
export function lecture(c, x, y, w, h, n) {
  ink(c, `M${x - 18},${y - 18} H${x + w + 18} V${y + h + 18} H${x - 18} Z`, { fill: '#B8834A', line: 8 });
  ink(c, `M${x},${y} H${x + w} V${y + h} H${x} Z`, { fill: '#2E6B52', line: 6, inside: () => paint(c, `M${x},${y + h} L${x + w},${y + h * 0.4} V${y + h} Z`, '#28604A') });
  const on = (a, f) => n >= a && f(), chalk = (d, q = 7) => pen(c, d, q, '#F3F7F2');
  at(c, x, y, {}, () => {
    on(0.55, () => letters(c, 'MMPH + MMPH = JAW', w / 2, 58, 64, '#F3F7F2', { maxW: w - 50 }));
    on(0.8, () => chalk(`M46,106 C160,118 360,98 ${w - 56},108`));
    c.translate(-30, 126);
    on(0, () => { chalk('M70,40 C66,140 78,210 118,262 L190,304 L262,262 C302,210 314,140 310,40', 8); chalk('M150,236 C176,246 204,246 230,236'); chalk('M190,120 L176,172 H204'); chalk('M128,110 h30 M222,110 h30'); });
    on(0.2, () => { chalk('M346,254 L276,254 M292,241 L276,254 L292,267'); letters(c, 'MMPH', 432, 254, 62, '#FFD233'); });
    on(0.4, () => { chalk('M366,112 L322,112 M338,99 L322,112 L338,125'); letters(c, 'MMPH?', 466, 112, 62, '#FFFFFF'); });
  });
}
/** His bedroom: the wall, a window with a moon or the sun (day 0 to 1). */
export function bedroom(c, day, t, wx = 830, wy = 700) {
  const m = (a, b) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], day))).join(',')})`;
  rect(c, 0, 0, 1080, 1920, m([43, 50, 96], [178, 216, 246]));
  for (let i = 0; i < 7; i++) rect(c, i * 170 + 40, 0, 66, 1920, m([48, 56, 106], [190, 224, 249]));
  ink(c, `M${wx - 150},${wy - 190} H${wx + 150} V${wy + 170} H${wx - 150} Z`, { fill: m([20, 26, 62], [255, 244, 205]), line: 9, inside: () => {
    if (day < 1) { ink(c, `M${wx + 24},${wy - 128} C${wx - 40},${wy - 118} ${wx - 52},${wy - 34} ${wx + 6},${wy - 14} C${wx + 30},${wy - 6} ${wx + 56},${wy - 14} ${wx + 68},${wy - 32} C${wx + 20},${wy - 30} ${wx - 4},${wy - 84} ${wx + 24},${wy - 128} Z`, { fill: '#FFF0B0', line: 6 }); for (const [a, b] of [[-100, -130], [-80, 60], [100, 40], [-20, 90]]) { c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(wx + a, wy + b, 5, 0, 7); c.fill(); } }
    else { at(c, wx, wy - 10, { rot: t * 0.7 }, () => { for (let i = 0; i < 10; i++) at(c, 0, 0, { rot: (i * Math.PI) / 5 }, () => ink(c, 'M-14,-84 L0,-122 L14,-84 Z', { fill: '#FFC83A', line: 6 })); ink(c, 'M-68,0 a68,68 0 1,0 136,0 a68,68 0 1,0 -136,0 Z', { fill: '#FFD95C' }); }); }
  } });
  pen(c, `M${wx},${wy - 190} V${wy + 170} M${wx - 150},${wy - 10} H${wx + 150}`, 20);
  pen(c, `M${wx},${wy - 190} V${wy + 170} M${wx - 150},${wy - 10} H${wx + 150}`, 9, m([150, 160, 200], [255, 255, 255]));
}
export function pillow(c, x, y, k, color = '#DDE6F6', deep = '#AEBCDC') {
  at(c, x, y, { k }, () => ink(c, 'M-420,-210 C-300,-250 300,-250 420,-210 C400,-90 400,90 430,220 C300,260 -300,260 -430,220 C-400,90 -400,-90 -420,-210 Z', { fill: color, line: 9, inside: () => { paint(c, 'M-440,120 C-200,190 200,190 440,120 V280 H-440 Z', deep); pen(c, 'M-380,-170 L-300,-120 M380,-170 L300,-120', 7, deep); } }));
}
/** A blanket over everything below y; it goes up and down with his breath (b). */
export function blanket(c, y, b = 0) {
  ink(c, new Path2D(`M-40,${y + 30} C200,${y - 26 - b} 420,${y - 40 - b * 1.4} 560,${y - 38 - b * 1.4} C760,${y - 36 - b} 940,${y - 10} 1120,${y + 30} V2000 H-40 Z`), { fill: '#4C7FC4', line: 9, inside: () => {
    paint(c, new Path2D(`M-60,${y + 60} C200,${y + 6 - b} 860,${y + 2 - b} 1140,${y + 66} V${y - 90} H-60 Z`), '#F4F7FC');
    for (let i = 0; i < 7; i++) paint(c, `M${i * 190 - 60},${y - 100} L${i * 190 + 20},${y - 100} L${i * 190 - 20},2000 L${i * 190 - 110},2000 Z`, 'rgba(255, 255, 255, 0.16)');
  } });
}
export { cole };
