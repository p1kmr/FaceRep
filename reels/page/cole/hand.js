// A hand in Cole's colours, drawn in code. Its wrist is at (0, 0) and it points up; the arm goes on down to y = arm. About 380 tall at k 1.
//   hand(c, 'claw' | 'pen' | 'point' | 'thumb', x, y, { k, rot, flip, arm, dirt, wiggle })
// claw: open, the palm to us (it grabs the air); pen: holds a marker, whose tip is at PEN_TIP; point: one finger up, its tip at POINT_TIP;
// thumb: a thumbs-up.

import { LINE, SKIN, SKIN_DEEP, SKIN_SHADE, at, ink, paint, path, pen } from '/page/cole/ink.js';

export const PEN_TIP = [-168, -262], POINT_TIP = [-34, -372];
const OUT = 14; // twice the outline's width

// A finger: a round line through its joints. All of a group's outlines go down first, then the colours, so they grow out of one another.
function fingers(c, list) {
  c.save();
  c.lineCap = c.lineJoin = 'round';
  const line = ([d, w], color, width, dx = 0, dy = 0) => {
    c.save();
    c.translate(dx, dy);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke(path(d));
    c.restore();
  };
  list.forEach((f) => line(f, LINE, f[1] + OUT));
  list.forEach((f) => line(f, SKIN_SHADE, f[1]));
  list.forEach((f) => line(f, SKIN, f[1] * 0.72, -f[1] * 0.13, -f[1] * 0.06));
  c.restore();
}
const nail = (c, x, y, rot, k = 1) => at(c, x, y, { k, rot }, () => ink(c, 'M-12,14 C-15,-8 -10,-20 0,-20 C10,-20 15,-8 12,14 C6,18 -6,18 -12,14 Z', { fill: '#FBDCCB', line: 4, color: SKIN_DEEP }));

function arm(c, to) { // no line across the wrist: the hand grows out of it
  const left = `M-51,2 C-54,60 -66,130 -70,${to}`, right = `M51,2 C54,60 66,130 70,${to}`;
  paint(c, `${left} L70,${to} C66,130 54,60 51,2 L51,-12 L-51,-12 Z`, SKIN);
  paint(c, `M27,-12 C28,60 38,130 40,${to} L70,${to} C66,130 54,60 51,2 L51,-12 Z`, SKIN_SHADE);
  pen(c, left, 7);
  pen(c, right, 7);
}

// The back of a fist: its line stays open at the wrist.
function back(c, d, { inside }) {
  ink(c, d, { fill: SKIN, inside });
}

/** A fist round a bar that runs left to right through (x, y): four knuckles over it, the arm going down behind. Draw the bar in between: grip.arm, the bar, grip.fist. */
export const grip = {
  arm: (c, x, y, { k = 1, rot = 0, arm: to = 700 } = {}) => at(c, x, y, { k, rot }, () => arm(c, to)),
  fist: (c, x, y, { k = 1, rot = 0 } = {}) => at(c, x, y, { k, rot }, () => {
    [-51, -17, 17, 51].forEach((dx, i) => fingers(c, [[`M${dx},${i % 3 ? -28 : -23} C${dx - 3},-8 ${dx - 3},8 ${dx},${i % 3 ? 26 : 22}`, 36]]));
  }),
};

const POSES = {
  claw(c, { wiggle = 0 }) {
    const s = wiggle * 10, f = (n) => Math.round(Math.sin(n * 2.1 + wiggle * 5) * 9 * Math.min(1, Math.abs(wiggle) * 9));
    fingers(c, [
      [`M-50,-168 C-78,-226 -122,-262 ${-84 + f(1)},${-312 + s}`, 46],
      [`M-18,-186 C-28,-256 -62,-316 ${-14 + f(2)},${-354 + s}`, 48],
      [`M22,-184 C36,-250 78,-300 ${36 + f(3)},${-344 + s}`, 46],
      [`M54,-164 C82,-206 132,-234 ${96 + f(4)},${-286 + s}`, 40],
      [`M-46,-70 C-100,-88 -154,-128 ${-126 + f(5)},-184`, 50],
    ]);
    c.save();
    const PALM = 'M-52,10 C-60,-34 -82,-70 -78,-128 C-76,-176 -60,-204 0,-206 C58,-206 80,-184 80,-134 C82,-76 60,-34 52,10 Z';
    paint(c, PALM, SKIN);
    c.clip(path(PALM));
    paint(c, 'M27,30 C36,-40 62,-100 54,-168 L120,-200 L110,30 Z', SKIN_SHADE);
    c.restore();
    pen(c, 'M-51,4 C-54,-16 -58,-30 -64,-42', 7);
    pen(c, 'M51,4 C58,-30 78,-66 80,-150', 7);
    pen(c, 'M-77,-118 C-79,-132 -78,-146 -76,-156', 7);
    pen(c, 'M-44,-62 C-18,-84 -6,-116 -14,-150', 5, SKIN_DEEP);
    pen(c, 'M-42,-150 C-10,-134 24,-132 56,-148', 5, SKIN_DEEP);
    pen(c, 'M-30,-118 C0,-104 26,-104 52,-116', 5, SKIN_DEEP);
  },
  pen(c, { ink: color = '#18B6C6' }) {
    at(c, -100, -178, { rot: -0.68 }, () => { // the marker, behind the fingers
      ink(c, 'M-15,-86 L-9,-108 L9,-108 L15,-86 Z', { fill: '#23262B', line: 6 });
      ink(c, 'M-25,-88 L25,-88 L25,146 C25,158 -25,158 -25,146 Z', { fill: color, line: 7, inside: () => { paint(c, 'M8,-90 L30,-90 L30,160 L8,160 Z', 'rgba(0, 0, 0, 0.18)'); paint(c, 'M-26,-30 L26,-30 L26,-4 L-26,-4 Z', '#FFFFFF'); } });
    });
    back(c, 'M-51,4 C-66,-40 -70,-100 -48,-150 C-30,-186 30,-196 62,-160 C88,-124 74,-50 51,4', { inside: () => paint(c, 'M27,20 C42,-40 62,-110 34,-190 L120,-200 L110,20 Z', SKIN_SHADE) });
    fingers(c, [['M24,-150 C-10,-190 -46,-206 -96,-196', 44]]);
    nail(c, -98, -200, -1.25, 0.9);
    fingers(c, [['M12,-112 C-24,-140 -52,-146 -82,-134', 42]]);
    fingers(c, [['M6,-72 C-22,-96 -44,-98 -66,-88', 40]]);
    fingers(c, [['M4,-36 C-18,-56 -32,-56 -50,-50', 36]]);
  },
  point(c) {
    fingers(c, [['M-32,-150 C-36,-220 -38,-290 -34,-346', 50]]);
    back(c, 'M-51,4 C-62,-30 -78,-70 -74,-126 C-72,-166 -50,-184 -8,-184 C50,-186 80,-168 80,-124 C80,-72 62,-30 51,4', { inside: () => paint(c, 'M27,20 C36,-40 64,-100 48,-200 L120,-200 L110,20 Z', SKIN_SHADE) });
    paint(c, 'M-53,-196 L-15,-196 L-15,-150 L-53,-150 Z', SKIN);
    [[10, 44], [42, 42], [70, 36]].forEach(([x, w], i) => fingers(c, [[`M${x - 4},${-158 + i * 7} C${x + 2},${-140 + i * 7} ${x},${-122 + i * 6} ${x - 6},${-100 + i * 6}`, w]]));
    fingers(c, [['M-56,-66 C-30,-86 2,-92 34,-82', 46]]);
    nail(c, 38, -82, 1.45, 0.9);
  },
  thumb(c) {
    fingers(c, [['M-26,-150 C-36,-196 -28,-236 -40,-286', 56]]);
    back(c, 'M-51,4 C-60,-20 -70,-60 -66,-120 C-62,-160 -40,-182 6,-180 C50,-178 74,-160 76,-120 C78,-60 60,-20 51,4', { inside: () => paint(c, 'M27,20 C36,-20 44,-60 44,-200 L120,-200 L110,20 Z', SKIN_SHADE) });
    paint(c, 'M-49,-200 L-6,-196 L-4,-150 L-50,-134 Z', SKIN);
    [-152, -114, -77, -42].forEach((y, i) => fingers(c, [[`M${62 - i * 3},${y} C${34},${y - 10} ${10},${y - 8} ${-6 + i * 4},${y + 2}`, [44, 44, 42, 36][i]]]));
    pen(c, 'M-63,-212 C-60,-190 -60,-170 -65,-140', 7);
    nail(c, -42, -290, -0.12, 0.95);
  },
};

export function hand(c, pose, x, y, { k = 1, rot = 0, flip = false, arm: to = 700, dirt = false, ...more } = {}) {
  at(c, x, y, { kx: flip ? -k : k, ky: k, rot }, () => {
    arm(c, to);
    POSES[pose](c, more);
    if (dirt) for (const [dx, dy, r] of [[-30, 58, 13], [20, 104, 17], [-26, 168, 15], [30, -14, 9], [-40, -92, 10], [44, 190, 11], [6, 30, 6], [-4, 132, 6], [40, 60, 6], [-52, 214, 9]]) {
      paint(c, `M${dx - r},${dy} C${dx - r * 1.1},${dy - r} ${dx - r * 0.2},${dy - r * 0.7} ${dx + r * 0.2},${dy - r} C${dx + r * 1.3},${dy - r * 0.8} ${dx + r},${dy + r * 0.2} ${dx + r * 0.9},${dy + r * 0.6} C${dx + r * 0.4},${dy + r * 1.2} ${dx - r * 0.6},${dy + r * 0.5} ${dx - r},${dy} Z`, '#8A5A38');
    }
  });
}
