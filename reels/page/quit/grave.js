// The gym shoes' funeral, drawn in code: the hills behind Cole, the gravestone, the shovel, the mound with its hole, the earth that
// falls in, and the earth that flies out. Scene px (1080 x 1920); the sky and the hills go behind him, the rest in front.

import { clamp } from '/page/explain.js';
import { eb, eo, mix } from '/page/kit/base.js';
import { LINE, at, ink, letters, paint, path, pen, rnd } from '/page/cole/ink.js';
import { blueSky } from '/page/cole/cut.js';

const EARTH = '#8A5A38', EARTH_DARK = '#5F3B23', EARTH_LIGHT = '#A9744B', GRASS = '#6DB544', GRASS_DARK = '#4C8F33', GRASS_LIGHT = '#8FD05F';

function cloud(c, x, y, k, fill, shade) {
  at(c, x, y, { k }, () => {
    const d = 'M-130,30 C-172,24 -168,-28 -122,-30 C-116,-78 -50,-90 -28,-56 C-4,-96 74,-86 76,-38 C130,-46 150,22 104,30 Z';
    c.fillStyle = fill;
    c.fill(path(d));
    c.save();
    c.clip(path(d));
    paint(c, 'M-200,40 L200,40 L200,4 C120,24 40,-6 -30,10 C-90,22 -130,0 -200,10 Z', shade);
    c.restore();
  });
}
function cypress(c, x, y, k, dark) {
  at(c, x, y, { k }, () => {
    ink(c, 'M-8,0 L-8,-40 L8,-40 L8,0 Z', { fill: '#6B4426', line: 5 });
    ink(c, 'M0,-330 C46,-250 62,-120 34,-36 C20,-20 -20,-20 -34,-36 C-62,-120 -46,-250 0,-330 Z', { fill: dark ? '#3C6B3A' : '#4F8E46', line: 6, inside: () => {
      paint(c, 'M10,-340 C70,-250 80,-120 50,-20 L6,-20 C34,-100 34,-220 10,-340 Z', dark ? '#2B5030' : '#3A7238');
    } });
  });
}
const farStone = (c, x, y, k, cross) => at(c, x, y, { k }, () => ink(c, cross
  ? 'M-12,0 L-12,-62 L-40,-62 L-40,-86 L-12,-86 L-12,-122 L12,-122 L12,-86 L40,-86 L40,-62 L12,-62 L12,0 Z'
  : 'M-42,0 L-42,-70 C-42,-122 42,-122 42,-70 L42,0 Z', { fill: '#A9B4BE', line: 6, inside: () => paint(c, 'M16,-140 L60,-140 L60,10 L16,10 Z', '#8794A0') }));

/** Behind him. gloom 0 to 1: the sky goes from his own blue to a storm; drift moves the clouds. */
export function hills(c, t, { gloom = 0, bolt = 0 } = {}) {
  blueSky(c);
  if (gloom > 0) {
    const g = c.createLinearGradient(0, 0, 0, 1500);
    g.addColorStop(0, '#3B3A5E');
    g.addColorStop(1, '#9A8FB0');
    c.save();
    c.globalAlpha = clamp(gloom);
    c.fillStyle = g;
    c.fillRect(-200, -200, 1480, 2320);
    c.restore();
  }
  const sad = gloom > 0.5;
  cloud(c, 170 + t * 14, 640, 1.15, sad ? '#6E6A8C' : '#FFFFFF', sad ? '#565276' : '#DCEEFB');
  cloud(c, 960 - t * 10, 520, 1.3, sad ? '#6E6A8C' : '#FFFFFF', sad ? '#565276' : '#DCEEFB');
  if (bolt > 0) {
    c.save();
    c.globalAlpha = clamp(bolt);
    ink(c, 'M930,120 L836,430 L904,424 L820,760 L1010,360 L934,368 L1010,120 Z', { fill: '#FFF3A8', line: 8, color: '#F2C230' });
    c.restore();
  }
  ink(c, 'M-60,1150 C160,1050 380,1096 560,1130 C760,1080 980,1040 1140,1130 L1140,2000 L-60,2000 Z', { fill: sad ? '#5E8F58' : '#7CC257', line: 7 });
  cypress(c, 70, 1130, 1.12, sad);
  cypress(c, 1010, 1110, 1.3, sad);
  cypress(c, 906, 1112, 0.86, sad);
  farStone(c, 190, 1140, 0.95, false);
  farStone(c, 830, 1150, 0.9, true);
}

/** The grass in front, from y down, with blades along its edge. */
export function lawn(c, y = 1440, gloom = 0) {
  let d = `M-60,${y + 20} `;
  for (let i = 0; i <= 38; i++) d += `L${-50 + i * 31},${y - 16 - 26 * rnd(i)} L${-36 + i * 31},${y + 6} `;
  ink(c, `${d} L1140,2100 L-60,2100 Z`, { fill: gloom > 0.5 ? '#4F8440' : GRASS, inside: () => {
    paint(c, `M-60,${y + 130} C240,${y + 90} 760,${y + 150} 1140,${y + 100} L1140,2100 L-60,2100 Z`, gloom > 0.5 ? '#3B6A33' : GRASS_DARK);
    for (let i = 0; i < 26; i++) { const gx = rnd(i + 60) * 1080, gy = y + 40 + rnd(i + 90) * 380; pen(c, `M${gx},${gy} l-9,-24 M${gx + 4},${gy} l3,-30 M${gx + 8},${gy} l13,-20`, 5, gy > y + 110 ? GRASS : GRASS_LIGHT); }
  } });
}

/** R.I.P. MY GYM SHOES. Stands on (x, y), 340 wide, 356 tall at k 1. */
export function stone(c, x, y, { k = 1, rot = 0 } = {}) {
  at(c, x, y, { k, rot }, () => {
    ink(c, 'M-128,6 L-128,-206 C-128,-388 176,-388 176,-206 L176,6 Z', { fill: '#7F8B97' }); // its side
    ink(c, 'M-166,6 L-166,-206 C-166,-392 142,-392 142,-206 L142,6 Z', { fill: '#C3CCD4', inside: () => {
      paint(c, 'M-170,-200 C-170,-386 40,-396 100,-316 C20,-366 -132,-350 -136,-206 L-136,20 L-170,20 Z', '#DDE4E9');
      paint(c, 'M-170,-24 C-120,-60 -80,-14 -30,-34 C20,-50 60,-8 150,-40 L150,20 L-170,20 Z', '#7FA55C'); // moss
      paint(c, 'M-170,-6 C-110,-30 -60,0 -10,-14 C40,-26 90,4 150,-16 L150,20 L-170,20 Z', '#5E8443');
    } });
    pen(c, 'M84,-334 L62,-300 L80,-282 L58,-246', 5, '#6F7B87');
    pen(c, 'M142,-120 L112,-112 L104,-90', 5, '#6F7B87');
    letters(c, 'R.I.P.', -12, -266, 84, '#4A545E');
    letters(c, 'MY GYM SHOES', -12, -176, 50, '#3A434C', { maxW: 270 });
    letters(c, 'JAN 1 TO JAN 9', -12, -112, 42, '#5C6670', { maxW: 250 });
  });
}

/** The shovel, its blade's tip at (x, y), the handle up. */
export function shovel(c, x, y, { k = 1, rot = 0, load = 0 } = {}) {
  at(c, x, y, { k, rot }, () => {
    ink(c, 'M-13,-150 L-11,-560 L11,-560 L13,-150 Z', { fill: '#C98B4E', inside: () => paint(c, 'M3,-600 L20,-600 L20,-140 L3,-140 Z', '#9C6632') });
    ink(c, 'M-52,-560 C-56,-606 56,-606 52,-560 L30,-556 C28,-576 -28,-576 -30,-556 Z', { fill: '#3E454E', line: 6 });
    ink(c, 'M-66,-168 C-68,-90 -46,-26 0,0 C46,-26 68,-90 66,-168 C40,-184 -40,-184 -66,-168 Z', { fill: '#98A5B1', inside: () => { paint(c, 'M10,-190 L90,-190 L60,10 L0,10 C30,-50 30,-110 10,-190 Z', '#74828F'); paint(c, 'M-40,-170 L-24,-170 C-30,-110 -20,-60 -6,-30 C-34,-60 -44,-110 -40,-170 Z', '#C9D3DB'); } });
    if (load > 0) at(c, 0, -96, { k: load }, () => ink(c, 'M-84,40 C-96,-10 -56,-60 -10,-56 C20,-84 82,-50 84,-4 C96,30 60,52 0,56 C-40,60 -76,56 -84,40 Z', { fill: EARTH, inside: () => paint(c, 'M-100,20 C-40,44 40,40 100,0 L100,80 L-100,80 Z', EARTH_DARK) }));
  });
}

/** The heap of earth. back: what is behind the shoes (the hole's far side); front: what hides them as they sink. */
export const mound = {
  back(c, x, y) {
    ink(c, `M${x - 250},${y + 20} C${x - 220},${y - 60} ${x - 120},${y - 96} ${x},${y - 98} C${x + 130},${y - 98} ${x + 210},${y - 50} ${x + 246},${y + 20} Z`, { fill: EARTH_LIGHT, inside: () => {
      ink(c, `M${x - 176},${y - 16} C${x - 160},${y - 74} ${x + 160},${y - 74} ${x + 176},${y - 16} C${x + 160},${y + 26} ${x - 160},${y + 26} ${x - 176},${y - 16} Z`, { fill: '#2E1A0F', line: 6 });
    } });
  },
  /** heap 0 to 1: how high the earth is over the hole. */
  front(c, x, y, heap = 0) {
    const top = mix(-6, -112, heap), dip = mix(26, -26, heap);
    ink(c, `M${x - 270},${y + 78} C${x - 268},${y + 20} ${x - 232},${y - 14} ${x - 178},${y - 14 + top * 0.3} C${x - 110},${y + dip + top * 0.62} ${x - 40},${y + dip * 0.6 + top} ${x + 10},${y + dip + top} C${x + 70},${y + dip + top * 0.94} ${x + 120},${y + dip * 0.8 + top * 0.5} ${x + 178},${y - 14 + top * 0.3} C${x + 236},${y - 12} ${x + 268},${y + 24} ${x + 266},${y + 78} C${x + 130},${y + 104} ${x - 130},${y + 104} ${x - 270},${y + 78} Z`, { fill: EARTH, inside: () => {
      paint(c, `M${x - 300},${y + 44} C${x - 120},${y + 70} ${x + 80},${y + 58} ${x + 300},${y + 20} L${x + 300},${y + 120} L${x - 300},${y + 120} Z`, EARTH_DARK);
      for (let i = 0; i < 15; i++) { const px = x - 220 + rnd(i) * 440, py = y + mix(20, -60, heap) * rnd(i + 20) + 44 * rnd(i + 40); at(c, px, py, { k: 0.6 + 0.7 * rnd(i + 7) }, () => ink(c, 'M-14,2 C-14,-10 4,-14 12,-6 C18,4 6,12 -4,11 C-10,11 -14,8 -14,2 Z', { fill: i % 3 ? EARTH_LIGHT : '#C7B7A3', line: 4 })); }
    } });
  },
};
const CLOD = 'M-26,4 C-30,-18 -6,-28 8,-22 C28,-20 32,4 22,16 C8,28 -22,24 -26,4 Z';
export const clod = (c, x, y, k, rot, i = 0) => at(c, x, y, { k, rot }, () => ink(c, CLOD, { fill: i % 3 === 0 ? EARTH_LIGHT : EARTH, line: 6 / Math.max(0.6, k), inside: () => paint(c, 'M-40,10 C-10,18 10,12 40,-6 L40,40 L-40,40 Z', EARTH_DARK) }));

/** A shovelful falling into the hole: from (x0, y0) down to y1, in 0.42 s. */
export function pour(c, t, at0, x0, y0, y1) {
  for (let i = 0; i < 9; i++) {
    const s = (t - at0 - i * 0.022) / 0.36;
    if (s <= 0 || s >= 1) continue;
    clod(c, x0 + (rnd(i + at0 * 9) - 0.5) * 210 - 30 * s, mix(y0, y1, s * s), 0.5 + 0.9 * rnd(i + 3), rnd(i) * 6 + s * 5, i);
  }
}
/** The ground breaks open at `at0`: clods fly up and fall back. */
export function blast(c, t, at0, x, y, { n = 26, power = 1 } = {}) {
  const s = t - at0;
  if (s <= 0 || s > 1.5) return;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (rnd(i + 31) - 0.5) * 2.1, v = (900 + 1150 * rnd(i + 12)) * power, px = x + Math.cos(a) * v * s, py = y + Math.sin(a) * v * s + 2100 * s * s;
    if (py < y + 160) clod(c, px, py, 0.5 + 1.1 * rnd(i + 5), rnd(i) * 6 + s * (rnd(i + 2) - 0.5) * 22, i);
  }
}
/** A ring of dust going out along the ground. */
export function dust(c, t, at0, x, y, { r = 300, dur = 0.55 } = {}) {
  const s = (t - at0) / dur;
  if (s <= 0 || s >= 1) return;
  c.save();
  c.globalAlpha = 0.8 * (1 - s);
  for (const [color, grow, up] of [['#B8976F', 1, 0], ['#D9C2A3', 0.8, 10]]) { // one cloud, not a row of see-through rings
    c.fillStyle = color;
    c.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = Math.PI + (i / 11) * Math.PI, d = r * eo(s) * (0.7 + 0.5 * rnd(i)), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.42 - up, pr = (34 + 40 * s * rnd(i + 4)) * grow;
      c.moveTo(px + pr, py);
      c.arc(px, py, pr, 0, 7);
    }
    c.fill();
  }
  c.restore();
}
/** A little bunch of flowers lying on the grass. */
export function flowers(c, x, y, { k = 1, rot = 0 } = {}) {
  at(c, x, y, { k, rot }, () => {
    for (const [dx, dy] of [[-70, -30], [-78, 6], [-60, 30]]) pen(c, `M60,4 C10,${dy * 0.3} -30,${dy * 0.6} ${dx},${dy}`, 8, GRASS_DARK);
    ink(c, 'M10,-26 L70,-14 C78,0 78,10 70,20 L10,30 C-4,12 -4,-8 10,-26 Z', { fill: '#F7F3EA', line: 5 });
    [[-70, -32, '#FF8FB1'], [-86, 6, '#FFD233'], [-62, 34, '#FFFFFF']].forEach(([fx, fy, col]) => {
      for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; ink(c, `M${fx + Math.cos(a) * 15 - 10},${fy + Math.sin(a) * 15} a10,10 0 1,0 20,0 a10,10 0 1,0 -20,0 Z`, { fill: col, line: 4 }); }
      c.fillStyle = '#E8902A';
      c.beginPath();
      c.arc(fx, fy, 9, 0, 7);
      c.fill();
    });
  });
}
export { eb, LINE };
