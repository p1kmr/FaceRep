// What works on the pan: a rubber glove round a handle, the steel brush, bare fingertips, the washcloth and the towel.

import { LINE, SKIN, SKIN_DEEP, SKIN_SHADE, at, ink, paint, path, pen } from '/page/cole/ink.js';

const YELLOW = '#FFC83A', GOLD = '#DF9A1E';
function rods(c, list, [base, shade] = [SKIN, SKIN_SHADE]) { // fingers: all outlines first, then the colours
  c.save();
  c.lineCap = c.lineJoin = 'round';
  const line = ([d, w], color, width, dx = 0, dy = 0) => { c.save(); c.translate(dx, dy); c.strokeStyle = color; c.lineWidth = width; c.stroke(path(d)); c.restore(); };
  list.forEach((f) => line(f, LINE, f[1] + 14));
  list.forEach((f) => line(f, shade, f[1]));
  list.forEach((f) => line(f, base, f[1] * 0.7, -f[1] * 0.13, -f[1] * 0.06));
  c.restore();
}
/** A yellow glove round a bar that runs left to right through (x, y), the arm going down. bar: draws what it holds, between the arm and the fingers; fist: only the fingers. */
export function glove(c, x, y, { k = 1, rot = 0, arm = 0, bar = null, fist = false } = {}) {
  at(c, x, y, { k }, () => {
    if (!fist) at(c, 0, 0, { rot: arm }, () => {
      ink(c, 'M-58,-10 C-62,60 -70,110 -76,190 H76 C70,110 62,60 58,-10 Z', { fill: YELLOW, line: 8, inside: () => paint(c, 'M24,-20 C28,60 34,120 38,200 H90 V-20 Z', GOLD) });
      ink(c, 'M-60,240 L-64,700 H64 L60,240 Z', { fill: SKIN, line: 7, inside: () => paint(c, 'M26,230 L30,700 H80 V230 Z', SKIN_SHADE) });
      ink(c, 'M-90,176 H90 C98,196 98,226 90,246 H-90 C-98,226 -98,196 -90,176 Z', { fill: YELLOW, line: 8, inside: () => paint(c, 'M36,170 H100 V250 H36 Z', GOLD) });
    });
    if (!fist) ink(c, 'M-66,18 C-72,-34 -40,-52 0,-52 C42,-52 72,-32 66,18 Z', { fill: YELLOW, line: 8, inside: () => paint(c, 'M26,-60 C40,-20 38,10 34,30 H80 V-60 Z', GOLD) });
    bar?.();
    at(c, 0, 0, { rot }, () => rods(c, [-54, -18, 18, 54].map((dx, i) => [`M${dx},-26 C${dx - 3},-8 ${dx - 3},10 ${dx},${i % 3 ? 28 : 23}`, 38]), [YELLOW, GOLD]));
  });
}
/** A glove with nobody in it. */
export const empty = (c, x, y, k, rot) => at(c, x, y, { k, rot }, () => {
  rods(c, [['M-44,-40 C-60,-90 -58,-120 -66,-140', 36], ['M-14,-50 C-18,-110 -14,-140 -18,-164', 38], ['M18,-50 C22,-110 26,-130 24,-156', 38], ['M46,-36 C62,-80 66,-100 66,-124', 34], ['M-56,20 C-90,0 -104,-16 -112,-34', 36]], [YELLOW, GOLD]);
  ink(c, 'M-64,-40 C-70,30 -76,80 -84,140 H84 C76,80 70,30 64,-40 C40,-60 -40,-60 -64,-40 Z', { fill: YELLOW, line: 8, inside: () => paint(c, 'M20,-70 C30,30 34,90 40,150 H100 V-70 Z', GOLD) });
  ink(c, 'M-94,132 H94 C102,152 102,176 94,194 H-94 C-102,176 -102,152 -94,132 Z', { fill: '#FFE08A', line: 8 });
  paint(c, 'M-60,-52 H56 V-30 H-60 Z', YELLOW);
});

/** The steel brush: held at (0, 0), its head going up, the wires pointing left. bend: how far they are pressed over. */
export function brush(c, { bend = 0 } = {}) {
  for (let i = 0; i < 15; i++) { const y = -288 + i * 14; pen(c, new Path2D(`M-20,${y} Q-60,${y} ${-92 + Math.abs(bend) * 8},${y + bend * 26 + (i % 3) * 3}`), 11); }
  for (let i = 0; i < 15; i++) { const y = -288 + i * 14; pen(c, new Path2D(`M-20,${y} Q-60,${y} ${-92 + Math.abs(bend) * 8},${y + bend * 26 + (i % 3) * 3}`), 5, i % 2 ? '#E8EFF5' : '#AEBBC7'); }
  ink(c, 'M-26,-304 C-26,-318 26,-318 28,-304 L30,-80 C26,-50 24,60 26,110 C24,130 -20,130 -22,110 C-20,60 -20,-50 -26,-80 Z', { fill: '#C9824A', line: 8, inside: () => { paint(c, 'M8,-330 H60 V140 H8 Z', '#985A2B'); pen(c, 'M-10,-290 C-6,-230 -14,-180 -8,-100', 5, '#985A2B'); } });
}

/** Bare fingertips: the middle of the tips is at (x, y); the hand comes from below. press 0 to 1. */
export function tips(c, x, y, { k = 1, rot = 0, flip = false, press = 0, t = 0 } = {}) {
  at(c, x, y, { kx: flip ? -k : k, ky: k, rot }, () => {
    const w = (i) => 7 * Math.sin(t * 16 + i * 1.3);
    ink(c, 'M-60,250 C-62,330 -72,420 -78,900 H78 C72,420 64,330 58,250 Z', { fill: SKIN, line: 8, inside: () => paint(c, 'M22,230 C28,330 36,420 42,900 H100 V230 Z', SKIN_SHADE) });
    rods(c, [['M-60,250 C-96,220 -112,180 -106,136', 46]]);
    ink(c, 'M-62,262 C-84,220 -86,170 -70,134 H70 C88,170 80,226 60,262 Z', { fill: SKIN, line: 8, inside: () => paint(c, 'M26,120 C40,180 34,230 24,270 H110 V120 Z', SKIN_SHADE) });
    const F = [[-54, 26, 42], [-18, 4, 44], [19, 0, 44], [55, 18, 40]];
    rods(c, F.map(([dx, dy, fw], i) => [new Path2D(`M${dx * 0.98},150 C${dx - 6 * press},100 ${dx + 5 * press},60 ${dx},${dy + w(i)}`), fw]));
    paint(c, 'M-72,140 H72 V188 H-72 Z', SKIN);
    paint(c, 'M30,140 H72 V188 H34 Z', SKIN_SHADE);
    F.forEach(([dx, dy], i) => at(c, dx, dy + w(i) - 2, {}, () => ink(c, 'M-12,14 C-15,-8 -10,-18 0,-18 C10,-18 15,-8 12,14 C6,18 -6,18 -12,14 Z', { fill: '#FBDCCB', line: 4, color: SKIN_DEEP })));
    pen(c, 'M-36,150 v14 M0,146 v16 M36,150 v14', 5, SKIN_DEEP);
  });
}

/** The washcloth, wet, with a face of its own: hung over a thing at (0, 0), 300 wide. sag 0 to 1. */
export function cloth(c, x, y, { k = 1, rot = 0, sag = 1 } = {}) {
  at(c, x, y, { k, rot }, () => {
    const d = 150 * sag;
    ink(c, new Path2D(`M-156,-40 C-90,-84 90,-84 156,-40 C168,20 160,${60 + d * 0.4} 172,${70 + d * 0.7} C140,${96 + d} 118,${50 + d * 0.8} 84,${78 + d} C50,${108 + d} 26,${60 + d * 0.8} -6,${84 + d} C-40,${106 + d} -66,${56 + d * 0.8} -98,${78 + d} C-130,${98 + d} -150,${60 + d * 0.8} -172,${66 + d * 0.7} C-160,${50 + d * 0.4} -168,10 -156,-40 Z`), { fill: '#FF9A8F', line: 8, inside: () => {
      paint(c, 'M70,-90 C100,20 86,120 60,300 H200 V-90 Z', '#E8756A');
      pen(c, new Path2D(`M-170,${40 + d * 0.5} C-90,${66 + d * 0.62} 90,${66 + d * 0.62} 176,${42 + d * 0.5}`), 14, '#FFFFFF');
      for (const [m, n] of [[-90, 0], [-36, -34], [40, -24], [104, 4], [-60, 44], [70, 48]]) pen(c, `M${m},${n} q8,-10 16,0`, 5, '#D9635A');
    } });
    for (const [dx, dy] of [[-120, 104], [10, 116], [128, 100]]) at(c, dx, dy + d, {}, () => ink(c, 'M0,-18 C10,-4 12,12 0,14 C-12,12 -10,-4 0,-18 Z', { fill: '#8FD6F5', line: 5 }));
  });
}
/** The towel, pulled tight between two hands: from (x1, y1) over the point (mx, my) to (x2, y2). */
export function strap(c, [x1, y1], [mx, my], [x2, y2], w = 92) {
  const d = new Path2D(`M${x1},${y1} Q${mx},${2 * my - (y1 + y2) / 2} ${x2},${y2}`);
  c.save();
  c.lineCap = 'butt';
  c.strokeStyle = LINE; c.lineWidth = w + 16; c.stroke(d);
  c.strokeStyle = '#FFFFFF'; c.lineWidth = w; c.stroke(d);
  c.strokeStyle = '#3ED8E4'; c.lineWidth = w * 0.42; c.stroke(d);
  c.strokeStyle = '#FFFFFF'; c.lineWidth = w * 0.14; c.stroke(d);
  c.restore();
}
/** The same towel, folded soft, in one hand that comes from the right: its front at (x, y). */
export function pad(c, x, y, { k = 1, rot = 0, squash = 0 } = {}) {
  at(c, x, y, { k, rot }, () => {
    ink(c, 'M96,30 C150,90 220,190 300,560 L170,600 C130,300 90,200 40,130 Z', { fill: SKIN, line: 8, inside: () => paint(c, 'M40,130 C90,200 130,300 170,600 L212,590 C170,330 130,220 70,130 Z', SKIN_SHADE) });
    c.scale(1 - 0.22 * squash, 1 + 0.12 * squash);
    ink(c, 'M10,-96 C40,-120 110,-112 128,-84 C150,-40 146,50 122,92 C98,118 34,116 12,96 C-14,50 -14,-50 10,-96 Z', { fill: '#FFFFFF', line: 8, inside: () => { paint(c, 'M84,-120 C116,-40 110,60 76,120 H170 V-120 Z', '#D2E2ED'); pen(c, 'M46,-120 C20,-40 20,50 44,120', 16, '#3ED8E4'); } });
    c.scale(1 / (1 - 0.22 * squash), 1 / (1 + 0.12 * squash));
    rods(c, [['M150,-40 C140,-52 112,-56 92,-50', 38], ['M158,-4 C140,-14 112,-16 88,-10', 40], ['M156,34 C140,24 114,22 92,28', 38], ['M146,70 C134,62 114,60 98,64', 34]]);
    paint(c, 'M130,-30 C160,-20 166,50 150,80 L120,60 Z', SKIN);
  });
}
/** A power drill with a wire wheel on it, held at (0, 0) by its grip; the wheel is at DRILL_WHEEL, on the left. */
export const DRILL_WHEEL = [-214, -112];
export function drill(c, t) {
  pen(c, 'M-120,-112 H-200', 26); pen(c, 'M-120,-112 H-200', 12, '#C7D1DA');
  at(c, ...DRILL_WHEEL, { rot: t * 40 }, () => {
    let d = '';
    for (let i = 0; i < 26; i++) { const a = (i * Math.PI) / 13; d += `M${Math.cos(a) * 30},${Math.sin(a) * 30} L${Math.cos(a + 0.2) * (74 + (i % 3) * 7)},${Math.sin(a + 0.2) * (74 + (i % 3) * 7)} `; }
    const p = path(d);
    pen(c, p, 15); pen(c, p, 7, '#D5DEE6');
    ink(c, 'M-32,0 a32,32 0 1,0 64,0 a32,32 0 1,0 -64,0 Z', { fill: '#8C98A5', line: 7, inside: () => paint(c, 'M4,-40 H40 V40 H4 Z', '#5E6A77') });
  });
  ink(c, 'M-128,-138 L-96,-160 H92 C124,-160 128,-64 92,-64 H-96 L-128,-86 Z', { fill: '#E5322D', line: 8, inside: () => { paint(c, 'M-140,-92 H140 V-50 H-140 Z', '#A81F1C'); paint(c, 'M-70,-138 H20 V-122 H-70 Z', '#FF8A80'); } });
  ink(c, 'M-34,-66 H36 L46,96 H-36 Z', { fill: '#2F353D', line: 8, inside: () => paint(c, 'M14,-70 H60 V100 H14 Z', '#171B20') });
}
