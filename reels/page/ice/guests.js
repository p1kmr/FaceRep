// Who else is in the bathroom, drawn in code: a goldfish who didn't ask for this, a stick of butter on holiday, an ice cube that means
// it (and the same cube in a cloth, much nicer), an egg timer.

import { clamp } from '/page/explain.js';
import { eb } from '/page/kit/base.js';
import { LINE, at, ink, letters, paint, pen } from '/page/cole/ink.js';

const dot = (c, x, y, r, color, line = 0) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); if (line) { c.strokeStyle = LINE; c.lineWidth = line; c.stroke(); } };

/** The goldfish, looking left, about 190 long at k 1, its middle at (x, y). mouth 0 to 1: an O; wag: its tail; still: frozen stiff. */
export function fish(c, x, y, { k = 1, rot = 0, flip = false, mouth = 0.4, wag = 0, look = [0, 0], band = false, pout = 0, blink = false } = {}) {
  at(c, x, y, { kx: flip ? -k : k, ky: k, rot }, () => {
    at(c, 58, 0, { rot: 0.4 * wag }, () => ink(c, 'M-8,0 C16,-30 40,-60 78,-66 C70,-40 62,-20 58,0 C64,22 72,40 76,64 C40,58 14,28 -8,0 Z', { fill: '#FFA63D', inside: () => { paint(c, 'M-10,8 C30,20 60,30 90,30 L90,80 L-10,60 Z', '#E8741A'); pen(c, 'M20,-16 L52,-36 M22,14 L50,36', 5, '#E8741A'); } }));
    ink(c, 'M-20,-56 C0,-92 40,-88 56,-66 C44,-58 40,-46 38,-34 Z', { fill: '#FFA63D', line: 6 });
    ink(c, 'M-94,4 C-90,-40 -48,-66 0,-62 C40,-58 66,-28 72,0 C64,34 36,60 -6,62 C-52,62 -90,42 -94,4 Z', { fill: '#FF8A1F', inside: () => {
      paint(c, 'M-100,24 C-50,44 20,40 80,6 L80,80 L-100,80 Z', '#E8741A');
      paint(c, 'M-70,-44 C-40,-60 0,-58 18,-50 C-10,-46 -40,-40 -62,-24 Z', '#FFC46B');
      pen(c, 'M10,-22 C22,-12 22,4 10,14 M34,-14 C44,-6 44,6 34,14', 5, '#E8741A');
    } });
    ink(c, 'M2,18 C24,20 38,34 36,52 C18,50 4,38 2,18 Z', { fill: '#FFA63D', line: 6 });
    dot(c, -44, -18, 25, '#FFFFFF', 6);
    if (blink) pen(c, 'M-62,-16 C-50,-8 -38,-8 -26,-16', 7);
    else { dot(c, -47 + 8 * look[0], -18 + 8 * look[1], 11, '#17120F'); dot(c, -51 + 8 * look[0], -22 + 8 * look[1], 4, '#FFFFFF'); }
    if (pout > 0) for (const m of [-1, 1]) ink(c, `M${-88 - 24 * pout},${16 + m * 2} C${-92 - 34 * pout},${16 + m * 22} ${-76 - 10 * pout},${16 + m * 24} -78,${16 + m * 6} Z`, { fill: '#FF6A5A', line: 5 });
    else ink(c, `M${-96},16 a${9 + 5 * mouth},${4 + 14 * mouth} 0 1,0 ${18 + 10 * mouth},0 a${9 + 5 * mouth},${4 + 14 * mouth} 0 1,0 ${-18 - 10 * mouth},0 Z`, { fill: '#7E1F14', line: 6 });
    if (band) { ink(c, 'M-38,-62 C-20,-68 2,-68 18,-62 C10,-50 6,-46 4,-40 C-10,-44 -20,-44 -32,-42 Z', { fill: '#E5322D', line: 5 }); pen(c, 'M-32,-52 C-18,-56 -2,-56 10,-52', 5, '#FFFFFF'); }
  });
}
/** The goldfish in an ice cube of its own. */
export function fishCube(c, t, x, y, { k = 1, rot = 0, shake = 0 } = {}) {
  at(c, x + 5 * shake * Math.sin(t * 70), y, { k, rot }, () => {
    const d = 'M-140,-104 L-104,-140 L148,-134 L148,96 L112,134 L-140,130 Z';
    ink(c, d, { fill: '#A6DDF4', line: 8, inside: () => {
      paint(c, 'M-140,-104 L-104,-140 L148,-134 L112,-98 Z', '#EAF9FF');
      paint(c, 'M112,-98 L150,-136 V100 L112,134 Z', '#66B7E2');
      fish(c, -6, 20, { k: 0.88, mouth: 1 });
      paint(c, 'M-140,-104 L112,-98 V134 H-140 Z', 'rgba(190, 236, 255, 0.26)');
      paint(c, 'M-140,20 L-60,-100 H-24 L-140,76 Z M-140,100 L0,-100 H10 L-140,118 Z', 'rgba(255, 255, 255, 0.62)');
    } });
    pen(c, 'M-140,-104 L112,-98 L112,134 M112,-98 L148,-134', 5, '#FFFFFF');
  });
}
/** What the fish thinks. */
export function bubble(c, str, x, y, p, { size = 74, tail = -1 } = {}) {
  if (p <= 0) return;
  at(c, x, y, { k: eb(p) }, () => {
    const w = 32 + str.length * size * 0.27;
    ink(c, `M${-w},-58 C${-w * 0.5},-76 ${w * 0.5},-76 ${w},-58 C${w + 24},-30 ${w + 24},30 ${w},56 C${w * 0.5},72 ${-w * 0.1},72 ${tail * 26 + 20},66 L${tail * 60},112 L${tail * 26 - 24},64 C${-w * 0.8},64 ${-w},60 ${-w},56 C${-w - 24},30 ${-w - 24},-30 ${-w},-58 Z`, { fill: '#FFFFFF' });
    letters(c, str, 0, 0, size, LINE);
  });
}

/** A stick of butter in the ice bowl: a wool hat, and the sunglasses it puts on (cool 0 to 1). Its feet are in the water at (x, y). */
export function butter(c, t, x, y, { k = 1, cool = 0, rot = 0 } = {}) {
  at(c, x, y, { k, rot }, () => {
    for (const m of [-1, 1]) { pen(c, `M${m * 84},-70 C${m * 130},-64 ${m * 132},-26 ${m * 118},-6`, 22); pen(c, `M${m * 84},-70 C${m * 130},-64 ${m * 132},-26 ${m * 118},-6`, 11, '#FFD95A'); }
    ink(c, 'M-92,60 V-186 L-60,-214 H122 V32 L92,60 Z', { fill: '#FFDF6B', line: 8, inside: () => {
      paint(c, 'M-92,-186 L-60,-214 H122 L92,-186 Z', '#FFF0A8');
      paint(c, 'M92,-186 L126,-216 V60 H92 Z', '#E3AE35');
      paint(c, 'M-100,-46 L-60,-34 L-30,-48 L6,-34 L40,-48 L92,-36 V70 H-100 Z', '#F3F6F8');
      paint(c, 'M92,-36 L124,-62 V60 H92 Z', '#C9D2DA');
      pen(c, 'M-100,-46 L-60,-34 L-30,-48 L6,-34 L40,-48 L92,-36 L124,-62', 6);
    } });
    letters(c, 'FAT', 0, 6, 68, '#E5322D');
    pen(c, 'M-30,-78 C-14,-58 16,-58 32,-80', 9); // a very relaxed smile
    if (cool < 1) for (const m of [-1, 1]) pen(c, `M${m * 36 - 14},-122 C${m * 36 - 6},-134 ${m * 36 + 6},-134 ${m * 36 + 14},-122`, 8);
    at(c, 0, -196, { rot: -0.08 }, () => {
      ink(c, 'M-94,8 C-96,-86 100,-92 104,2 Z', { fill: '#3A6EA8', inside: () => { for (const dx of [-60, -20, 20, 60]) paint(c, `M${dx - 8},10 L${dx * 0.6},-90 h14 L${dx + 10},10 Z`, '#FFFFFF'); paint(c, 'M50,-90 H120 V20 H70 Z', 'rgba(20, 40, 80, 0.25)'); } });
      ink(c, 'M-104,-10 H112 V26 H-104 Z', { fill: '#E5322D', line: 7 });
      dot(c, 4, -82, 27, '#FFFFFF', 7);
    });
    if (cool > 0) at(c, 0, -122 - 260 * (1 - clamp(cool)) ** 2, { rot: 0.5 * (1 - clamp(cool)) }, () => {
      pen(c, 'M-92,-12 H92', 12, '#17120F');
      for (const m of [-1, 1]) ink(c, `M${m * 40 - 34},-14 H${m * 40 + 34} C${m * 40 + 34},22 ${m * 40 + 18},28 ${m * 40},28 C${m * 40 - 18},28 ${m * 40 - 34},22 ${m * 40 - 34},-14 Z`, { fill: '#1D2530', line: 5, inside: () => paint(c, `M${m * 40 - 22},-20 h16 l-20,50 h-16 Z`, '#5E7690') });
    });
  });
}

/** A bare ice cube with a face, 190 wide at k 1. mean: its smile; cold: the lines of cold round it. */
export function cube(c, t, x, y, { k = 1, rot = 0 } = {}) {
  at(c, x, y, { k, rot }, () => {
    ink(c, 'M-94,-66 L-60,-98 L98,-92 L98,62 L66,96 L-94,90 Z', { fill: '#A6DDF4', line: 8, inside: () => {
      paint(c, 'M-94,-66 L-60,-98 L98,-92 L66,-60 Z', '#EAF9FF');
      paint(c, 'M66,-60 L100,-94 V66 L66,96 Z', '#66B7E2');
      paint(c, 'M-94,20 L-50,-62 H-30 L-94,56 Z', 'rgba(255, 255, 255, 0.7)');
    } });
    pen(c, 'M-94,-66 L66,-60 L66,96', 5, '#FFFFFF');
    for (const m of [-1, 1]) { dot(c, -14 + m * 34, -6, 15, '#FFFFFF', 5); dot(c, -17 + m * 34, -3, 7, '#17120F'); pen(c, `M${-14 + m * 54},${-38} L${-14 + m * 16},${-22}`, 9); }
    ink(c, 'M-54,32 C-30,26 10,26 30,32 C24,62 -46,62 -54,32 Z', { fill: '#FFFFFF', line: 6 });
    pen(c, 'M-34,30 V54 M-12,28 V56 M10,30 V54', 4);
  });
}
/** The same cube in a thin cloth, tied on top: calm now. on 0 to 1: how far the cloth has come round it. */
export function bundle(c, t, x, y, { k = 1, rot = 0, on = 1 } = {}) {
  at(c, x, y, { k, rot }, () => {
    if (on < 1) return cube(c, t, 0, 0);
    ink(c, 'M-14,-104 C-50,-168 -96,-150 -78,-116 C-66,-98 -34,-98 -10,-100 Z', { fill: '#FFFFFF', line: 7, inside: () => paint(c, 'M-100,-118 C-60,-104 -30,-104 0,-110 V-90 H-100 Z', '#C9D8E6') });
    ink(c, 'M10,-104 C46,-172 100,-150 80,-114 C66,-96 34,-98 8,-100 Z', { fill: '#FFFFFF', line: 7, inside: () => paint(c, 'M0,-112 C40,-104 70,-106 100,-120 V-90 H0 Z', '#C9D8E6') });
    ink(c, 'M-22,-98 C-86,-84 -116,-40 -110,14 C-108,70 -70,104 0,104 C72,104 112,70 112,14 C116,-40 84,-86 20,-98 Z', { fill: '#FFFFFF', line: 8, inside: () => {
      for (const dy of [58, 78]) pen(c, `M-120,${dy - 14} C-60,${dy + 14} 60,${dy + 14} 120,${dy - 14}`, 9, '#3ED8E4');
      paint(c, 'M56,-100 C96,-40 90,50 20,110 L130,110 V-100 Z', 'rgba(120, 160, 195, 0.34)');
      pen(c, 'M-30,-84 C-50,-70 -62,-56 -68,-40 M28,-86 C48,-74 60,-60 66,-44 M0,-86 V-60', 5, '#A9BDCF');
    } });
    ink(c, 'M-24,-112 C-10,-120 14,-120 26,-112 L24,-90 C10,-84 -10,-84 -24,-90 Z', { fill: '#FFFFFF', line: 7 });
    for (const m of [-1, 1]) { pen(c, `M${m * 36 - 15},-8 C${m * 36 - 6},4 ${m * 36 + 6},4 ${m * 36 + 15},-8`, 8); c.fillStyle = 'rgba(255, 130, 120, 0.6)'; c.beginPath(); c.ellipse(m * 64, 18, 16, 10, 0, 0, 7); c.fill(); }
    pen(c, 'M-18,18 C-8,32 10,32 20,18', 8);
  });
}
/** A square of thin cloth falling over the cube: p 0 to 1. */
export function cloth(c, x, y, p, k = 1) {
  if (p <= 0 || p >= 1) return;
  at(c, x, y - 360 * (1 - p) ** 1.5, { k }, () => ink(c, `M-150,${-60 + 40 * p} C-80,${-130 - 20 * p} 80,${-130 - 20 * p} 150,${-60 + 40 * p} L${130 - 10 * p},${40 + 80 * p} C80,${10 + 80 * p} 40,${60 + 80 * p} 0,${30 + 84 * p} C-40,${60 + 80 * p} -80,${10 + 80 * p} ${-130 + 10 * p},${40 + 80 * p} Z`, { fill: '#FFFFFF', line: 8, inside: () => { paint(c, 'M30,-160 C60,-60 60,40 20,140 L160,140 V-160 Z', '#D3E0EC'); pen(c, `M-160,${10 + 70 * p} C-60,${40 + 70 * p} 60,${40 + 70 * p} 160,${10 + 70 * p}`, 9, '#3ED8E4'); } }));
}

/** An egg timer on the counter, its feet at (x, y). left 1 to 0: the time left; ring 0 to 1. */
export function timer(c, t, x, y, { k = 1, left = 1, ring = 0 } = {}) {
  at(c, x + 7 * ring * Math.sin(t * 90), y, { k, rot: 0.1 * ring * Math.sin(t * 74) }, () => {
    ink(c, 'M-66,0 C-84,-60 -56,-150 0,-150 C56,-150 84,-60 66,0 Z', { fill: '#FFD233', line: 8, inside: () => { paint(c, 'M20,-160 C60,-100 60,-40 40,10 L100,10 V-160 Z', '#E0A51E'); paint(c, 'M-90,-22 H90 V10 H-90 Z', '#FFFFFF'); paint(c, 'M30,-22 H90 V10 H30 Z', '#D5DCE3'); } });
    pen(c, 'M-76,-24 H76', 7);
    dot(c, 0, -78, 42, '#FFFDF6', 6);
    c.fillStyle = '#E5322D';
    c.beginPath();
    c.moveTo(0, -78);
    c.arc(0, -78, 34, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(left));
    c.fill();
    at(c, 0, -78, { rot: Math.PI * 2 * clamp(left) }, () => pen(c, 'M0,0 V-30', 8));
    dot(c, 0, -78, 7, LINE);
    ink(c, 'M-14,-146 L-10,-170 H10 L14,-146 Z', { fill: '#E5322D', line: 6 });
  });
  if (ring > 0) for (const m of [-1, 1]) for (const i of [0, 1]) pen(c, `M${x + m * (96 + i * 26) * k},${y - (150 - i * 6) * k} q${m * 22 * k},${44 * k} 0,${92 * k}`, 9, '#FFFFFF');
}
