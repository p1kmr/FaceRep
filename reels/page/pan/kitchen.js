// Cole's kitchen, drawn in code: the tiles, two little pans on the wall who see everything, a window, the sink with its suds, the tap, the
// steam and the thermometer. (0, 0) of a thing is where it stands.

import { clamp } from '/page/explain.js';
import { eb, mix } from '/page/kit/base.js';
import { LINE, at, ink, letters, paint, pen, rnd } from '/page/cole/ink.js';

export const RIM = 1352; // the edge of the sink
const disc = (r) => `M${-r},0 a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 Z`;

/** The wall. day 1: sun, 0: moon. see: where the two little pans look, [-1..1, -1..1]; shut: they can't watch. */
export function room(c, t, { day = 1, see = [0.5, 0.6], shut = false, air = 0 } = {}) {
  const night = 1 - day;
  c.fillStyle = '#CFE9F8';
  c.fillRect(-200, -200, 1480, 2320);
  c.fillStyle = '#B4D8EE';
  for (let y = -160; y < 1400; y += 132) c.fillRect(-200, y, 1480, 7);
  for (let row = 0; row < 12; row++) for (let x = -200 + (row % 2) * 90; x < 1300; x += 180) c.fillRect(x, -160 + row * 132, 7, 132);
  // the window
  at(c, 948, 716, {}, () => {
    ink(c, 'M-128,-168 H200 V168 H-128 Z', { fill: '#FFFFFF', line: 8 });
    ink(c, 'M-104,-144 H200 V144 H-104 Z', { fill: day > 0.5 ? '#7CC4F7' : '#26306B', line: 6, inside: () => {
      if (day > 0.5) at(c, 10, -26, { rot: t * 0.5 }, () => {
        for (let i = 0; i < 9; i++) at(c, 0, 0, { rot: (i * Math.PI) / 4.5 }, () => ink(c, 'M-11,-58 L0,-88 L11,-58 Z', { fill: '#FFC83A', line: 5 }));
        ink(c, disc(47), { fill: '#FFD95C', line: 6 });
      });
      else {
        at(c, 4, -20, { k: 0.95 }, () => ink(c, 'M20,-62 C-40,-58 -66,-14 -54,24 C-42,62 6,76 44,52 C4,50 -18,24 -16,-8 C-14,-34 0,-52 20,-62 Z', { fill: '#FFF0B0', line: 6 }));
        c.fillStyle = '#FFFFFF';
        for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-90 + 210 * rnd(i), -130 + 250 * rnd(i + 30), 3 + 2 * Math.sin(t * 6 + i), 0, 7); c.fill(); }
      }
      paint(c, 'M-120,96 C-40,62 60,120 220,74 V160 H-120 Z', day > 0.5 ? '#6DBB5A' : '#2C5A4E');
    } });
    pen(c, 'M-104,-2 H200', 9, '#FFFFFF');
  });
  if (air) bubbles(c, t, air); // behind the pans, so their faces stay clear
  // the rail, with two little pans on it
  pen(c, 'M-30,560 H262', 22);
  pen(c, 'M-30,560 H262', 9, '#AEB9C4');
  for (const [x, r, s] of [[70, 62, 0], [196, 48, 1]]) at(c, x, 566, { rot: 0.05 * Math.sin(t * 2.4 + s * 2) }, () => {
    ink(c, 'M-11,-14 H11 V118 H-11 Z', { fill: '#3A3F47', line: 6 });
    at(c, 0, 118 + r, {}, () => {
      ink(c, disc(r), { fill: s ? '#D9534A' : '#59636F', line: 7, inside: () => paint(c, `M${r * 0.3},${-r} C${r * 0.75},${-r * 0.2} ${r * 0.5},${r * 0.7} ${-r * 0.3},${r} L${r},${r} L${r},${-r} Z`, 'rgba(0, 0, 0, 0.24)') });
      const blink = shut || (t + 0.9 + s * 0.7) % 2.3 < 0.1;
      for (const m of [-1, 1]) at(c, m * r * 0.36, -r * 0.08, { k: r / 62 }, () => {
        if (blink) pen(c, 'M-14,2 Q0,12 14,2', 7, '#FFFFFF');
        else { ink(c, disc(17), { fill: '#FFFFFF', line: 5 }); c.fillStyle = LINE; c.beginPath(); c.arc(see[0] * 8, see[1] * 8, 7, 0, 7); c.fill(); }
      });
      ink(c, `M${-r * 0.17},${r * 0.46} a${r * 0.17},${r * (shut ? 0.08 : 0.2)} 0 1,0 ${r * 0.34},0 a${r * 0.17},${r * (shut ? 0.08 : 0.2)} 0 1,0 ${-r * 0.34},0 Z`, { fill: '#2A1210', line: 4 });
    });
  });
  if (night > 0.5) { c.fillStyle = 'rgba(18, 26, 80, 0.42)'; c.fillRect(-200, -200, 1480, 2320); }
}

const heap = (c, all) => { // a heap of foam: one outline round all of it, then the white with its shadow
  const list = all.filter(([, , r]) => r > 4);
  c.fillStyle = LINE;
  for (const [x, y, r] of list) { c.beginPath(); c.arc(x, y, r + Math.min(7, r * 0.4), 0, 7); c.fill(); }
  c.fillStyle = '#BFDDF0';
  for (const [x, y, r] of list) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  c.fillStyle = '#FFFFFF';
  for (const [x, y, r] of list) { c.beginPath(); c.arc(x - r * 0.12, y - r * 0.14, r * 0.84, 0, 7); c.fill(); }
};
export { heap as foam };
const SUDS = [[118, 1360, 46], [196, 1338, 40], [262, 1356, 34], [326, 1362, 38], [392, 1352, 30], [450, 1366, 34], [520, 1370, 30], [596, 1366, 36], [664, 1354, 32], [728, 1364, 38], [798, 1350, 36], [866, 1360, 44], [946, 1354, 38]];

/** The sink in front of him, and the cupboard under it. suds 0 to 1: how much foam stands over the edge; water: a flat surface shows. */
export function sink(c, t, { suds = 1 } = {}) {
  if (suds > 0) heap(c, SUDS.map(([x, y, r], i) => [x + 3 * Math.sin(t * 3 + i * 2), y + (1 - suds) * 40, r * mix(0.7, 1, suds) * (1 + 0.04 * Math.sin(t * 5 + i))]));
  ink(c, 'M-60,1372 H1140 V2000 H-60 Z', { fill: '#2C7A8C', line: 8, inside: () => { paint(c, 'M-60,1440 H1140 V1458 H-60 Z', '#1F5C6B'); } });
  for (const x of [60, 560]) ink(c, `M${x},1600 H${x + 460} V2010 H${x} Z`, { fill: '#33889B', line: 7, inside: () => paint(c, `M${x + 416},1600 H${x + 460} V2010 H${x + 416} Z`, '#256B7B') });
  ink(c, 'M40,1362 H1030 V1406 C1030,1434 1010,1444 980,1444 H90 C60,1444 40,1434 40,1406 Z', { fill: '#FFFFFF', line: 8, inside: () => { paint(c, 'M30,1420 C300,1434 800,1434 1040,1412 V1520 H30 Z', '#CFE0EB'); paint(c, 'M970,1362 H1040 V1520 H970 Z', '#CFE0EB'); } });
  ink(c, 'M20,1346 H1050 V1384 H20 Z', { fill: '#FFFFFF', line: 8, inside: () => paint(c, 'M20,1372 H1050 V1390 H20 Z', '#CFE0EB') });
}
/** Foam hanging over the edge, in front of it. */
export const drips = (c, t) => heap(c, [[150, 1378, 30], [196, 1392, 24], [820, 1382, 30], [868, 1396, 22], [908, 1380, 26]].map(([x, y, r], i) => [x, y + 2 * Math.sin(t * 3 + i), r]));

/** One soap bubble. */
export function bubble(c, x, y, r, { fill = 'rgba(190, 230, 252, 0.5)' } = {}) {
  at(c, x, y, { k: r / 40 }, () => { ink(c, disc(40), { fill, line: 6 }); pen(c, 'M-24,-6 C-22,-20 -12,-26 -2,-27', 7, '#FFFFFF'); paint(c, 'M14,20 a6,6 0 1,0 12,-4 a6,6 0 1,0 -12,4 Z', '#FFFFFF'); });
}
/** Bubbles going up on both sides of him. */
export function bubbles(c, t, n = 12, pace = 0.22) {
  for (let i = 0; i < n; i++) {
    const u = (t * (pace + 0.08 * rnd(i)) + rnd(i + 50)) % 1, side = i % 2 ? mix(850, 1050, rnd(i + 9)) : mix(20, 250, rnd(i + 9));
    bubble(c, side + 22 * Math.sin(t * 2 + i), mix(1330, 380, u), (18 + 26 * rnd(i + 70)) * Math.min(1, u * 8) * (1 - clamp((u - 0.94) / 0.06)));
  }
}

/** The tap: it stands left of the middle and its mouth is at (540, 1158). flow 0 to 1; hot: the water steams. */
export function tap(c, t, flow, { hot = false } = {}) {
  if (flow > 0) {
    const w = 24 * flow, d = (y) => 3 * Math.sin(t * 40 + y);
    ink(c, new Path2D(`M${540 - w},1150 C${540 - w + d(1)},1220 ${540 - w + d(2)},1290 ${540 - w - 8},1370 H${540 + w + 8} C${540 + w + d(3)},1290 ${540 + w + d(4)},1220 ${540 + w},1150 Z`), { fill: '#8FD6F5', line: 6, inside: () => { paint(c, `M${540 + w * 0.3},1140 H${540 + w + 12} V1380 H${540 + w * 0.3} Z`, '#5FB9E3'); pen(c, new Path2D(`M${540 - w * 0.4},${1160 + ((t * 700) % 90)} v60 M${540 - w * 0.1},${1240 + ((t * 700) % 90)} v40`), 7, '#FFFFFF'); } });
  }
  const PIPE = 'M392,1390 V1150 C392,1066 540,1066 540,1128';
  pen(c, PIPE, 62);
  pen(c, PIPE, 48, '#9DAAB7');
  at(c, -9, -7, {}, () => pen(c, PIPE, 16, '#E8EFF5'));
  ink(c, 'M508,1120 H572 V1158 H508 Z', { fill: '#7E8B99', line: 7 });
  ink(c, 'M352,1318 H432 V1390 H352 Z', { fill: '#7E8B99', line: 7, inside: () => paint(c, 'M410,1310 H440 V1400 H410 Z', '#5E6A77') });
  at(c, 352, 1262, { rot: hot ? 0.35 : -0.35 }, () => { ink(c, 'M-86,-13 C-96,-13 -96,13 -86,13 H16 V-13 Z', { fill: '#9DAAB7', line: 7 }); ink(c, disc(23), { fill: hot ? '#E5322D' : '#3EA7E0', line: 6 }); });
  if (flow > 0) heap(c, [-52, -18, 18, 52].map((dx, i) => [540 + dx + 5 * Math.sin(t * 22 + i * 2), 1352 - 9 * Math.abs(Math.sin(t * 17 + i)), 24]));
}

/** Steam: fat white curls that go up beside him. xs: where they start (draw them before cole when they pass his head). */
export function steam(c, t, xs, { from = 1330, to = 700, a = 1, k = 1 } = {}) {
  c.save();
  xs.forEach((x, i) => { for (let j = 0; j < 3; j++) {
    const u = (t * 0.75 + j / 3 + rnd(i + 3)) % 1, y = mix(from, to, u);
    c.globalAlpha = a * 0.85 * Math.sin(Math.PI * Math.min(1, u * 1.15));
    at(c, x + 26 * Math.sin(u * 7 + i * 2), y, { k: k * (0.7 + 0.8 * u), rot: 0.3 * Math.sin(u * 5 + i) }, () => ink(c, 'M-40,18 C-62,14 -60,-20 -34,-22 C-28,-48 16,-50 24,-26 C52,-30 60,8 38,18 C24,34 -22,34 -40,18 Z', { fill: '#FFFFFF', line: 5, color: '#8FB4CB' }));
  } });
  c.restore();
}

/** The thermometer. level 0 to 1: the red; up to 1 it boils over. Its middle zone is the good one. */
export function thermometer(c, t, x, y, level, { k = 1, shake = 0, good = false } = {}) {
  at(c, x + shake * 7 * Math.sin(t * 90), y, { k, rot: shake * 0.05 * Math.sin(t * 70) }, () => {
    ink(c, 'M-44,-410 a44,44 0 0,1 88,0 V-70 a72,72 0 1,1 -88,0 Z', { fill: '#FFFFFF', line: 8, inside: () => {
      paint(c, 'M-60,-470 H60 V-318 H-60 Z', '#FFD9D5');
      paint(c, 'M-60,-318 H60 V-186 H-60 Z', '#BFF0CF');
      paint(c, 'M-60,-186 H60 V-60 H-60 Z', '#CFE9FA');
    } });
    const top = mix(-80, -424, clamp(level)), col = good ? '#22A95A' : '#E5322D';
    pen(c, new Path2D(`M0,-12 V${top}`), 40);
    pen(c, new Path2D(`M0,-12 V${top}`), 26, col);
    ink(c, disc(52), { fill: col, line: 7, inside: () => { c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.ellipse(-20, -20, 12, 17, 0.6, 0, 7); c.fill(); } });
    for (let i = 0; i < 9; i++) pen(c, `M44,${-120 - i * 36} h${i % 2 ? -16 : -28}`, 6);
    if (good) { pen(c, 'M-20,2 L-5,18 L24,-16', 24); pen(c, 'M-20,2 L-5,18 L24,-16', 11, '#FFFFFF'); } // the good zone: a tick on the bulb
  });
}
export { eb, letters };
