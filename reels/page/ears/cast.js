// Who else is in 061: a bag of chips, a cat, a very great grandpa, and a face muscle nobody ever thinks about.

import { clamp } from '/page/explain.js';
import { eb } from '/page/kit/base.js';
import { LINE, at, ink, letters, paint, pen, rnd } from '/page/cole/ink.js';

const disc = (x, y, rx, ry = rx) => new Path2D(`M${x - rx},${y} a${rx},${ry} 0 1 0 ${2 * rx},0 a${rx},${ry} 0 1 0 ${-2 * rx},0 Z`);
const dot = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
/** A bag of chips, 220 tall, its middle at (0, 0). open 0 to 1: the top is torn and it rains chips (from second `at0`). */
export function chips(c, t, x, y, { k = 1, rot = 0, open = 0, shake = 0 } = {}) {
  at(c, x + shake * 5 * Math.sin(t * 57), y, { k, rot: rot + shake * 0.05 * Math.sin(t * 49) }, () => {
    const chip = (px, py, r, q) => at(c, px, py, { k: q, rot: r }, () => ink(c, 'M-26,4 C-24,-18 18,-26 28,-4 C32,14 -20,26 -26,4 Z', { fill: '#FFD86B', line: 5.5, inside: () => paint(c, 'M-30,8 C-10,20 20,14 34,-2 V30 H-30 Z', '#E9AE34') }));
    if (open > 0) for (let i = 0; i < 6; i++) { const u = (t * 1.5 + i / 6) % 1, a = -Math.PI / 2 + (rnd(i) - 0.5) * 1.5; if (u < open) chip(Math.cos(a) * 170 * u, -96 + Math.sin(a) * 190 * u + 190 * u * u, t * 5 + i, 0.75); }
    if (open > 0.3) [[-34, -112, 0.4], [6, -122, -0.3], [38, -110, 0.9]].forEach(([a, b, r]) => chip(a, b, r, 0.95));
    ink(c, open > 0.3 ? 'M-84,-96 L-62,-84 L-44,-100 L-22,-82 L0,-100 L22,-82 L46,-100 L62,-84 L86,-98 C78,-40 78,40 88,104 L66,94 L44,106 L22,94 L0,106 L-22,94 L-44,106 L-66,94 L-88,104 C-78,40 -78,-40 -84,-96 Z'
      : 'M-84,-104 L-64,-94 L-44,-106 L-22,-94 L0,-106 L22,-94 L44,-106 L64,-94 L84,-104 C78,-40 78,40 88,104 L66,94 L44,106 L22,94 L0,106 L-22,94 L-44,106 L-66,94 L-88,104 C-78,40 -78,-40 -84,-104 Z', { fill: '#E5322D', line: 7, inside: () => {
      paint(c, 'M36,-120 H100 V120 H50 C40,40 40,-40 36,-120 Z', '#B92522'); paint(c, 'M-60,-70 C-66,-20 -66,20 -60,70 L-46,70 C-52,20 -52,-20 -46,-70 Z', '#FF7A6E');
      paint(c, 'M-100,-34 C-40,-52 40,-52 100,-34 V38 C40,54 -40,54 -100,38 Z', '#FFD233');
    } });
    letters(c, 'CHIPS', 0, 1, 60, '#24140D', { maxW: 140 });
  });
}
/** A cat, sitting, its paws at (0, 0), 330 tall. ear -1 to 1: where its ears point. */
export function cat(c, t, x, y, { k = 1, ear = 0, look = [0, 0], eyes = 'bored', kx = 1 } = {}) {
  const O = '#F2A24B', D = '#D47F2A', W = '#FFF6E6';
  at(c, x, y, { kx: k * kx, ky: k }, () => {
    const s = 9 * Math.sin(t * 2);
    pen(c, new Path2D(`M70,-24 C150,-14 170,-80 ${146 + s},-130`), 40); pen(c, new Path2D(`M70,-24 C150,-14 170,-80 ${146 + s},-130`), 26, O); pen(c, new Path2D(`M${157 + s * 0.6},-104 L${146 + s},-130`), 26, W);
    ink(c, 'M-88,0 C-112,-110 -70,-196 0,-196 C70,-196 112,-110 88,0 Z', { fill: O, inside: () => { paint(c, 'M30,-200 H120 V10 H60 C78,-60 70,-140 30,-200 Z', D); paint(c, 'M-40,10 C-52,-80 -30,-140 0,-140 C30,-140 52,-80 40,10 Z', W); } });
    for (const m of [-1, 1]) ink(c, disc(m * 40, -6, 32, 18), { fill: W, line: 6 });
    at(c, 0, -236, {}, () => {
      for (const m of [-1, 1]) at(c, m * 66, -58, { kx: m * (1 - 0.42 * Math.max(0, -m * ear)), ky: 1, rot: ear * 0.55 }, () => { ink(c, 'M-40,24 C-34,-26 -8,-70 18,-86 C34,-56 44,-16 40,30 Z', { fill: O, line: 6.5 }); paint(c, 'M-18,14 C-14,-18 0,-44 14,-56 C24,-34 28,-8 24,18 Z', '#F7A8A0'); });
      ink(c, 'M-104,8 C-108,-62 -60,-94 0,-94 C60,-94 108,-62 104,8 C98,62 52,84 0,84 C-52,84 -98,62 -104,8 Z', { fill: O, inside: () => {
        paint(c, 'M44,-100 H130 V100 H20 C80,60 90,-30 44,-100 Z', D);
        paint(c, 'M-14,-100 L-8,-54 L0,-100 Z M10,-100 L18,-58 L30,-100 Z M-40,-100 L-30,-62 L-22,-100 Z M-120,-6 L-78,2 L-120,14 Z M-120,24 L-80,24 L-120,40 Z M120,-6 L78,2 L120,14 Z M120,24 L80,24 L120,40 Z', '#B9651C');
        paint(c, 'M-46,40 C-40,16 -16,14 0,20 C16,14 40,16 46,40 C44,70 20,90 0,90 C-20,90 -44,70 -46,40 Z', W);
      } });
      for (const m of [-1, 1]) {
        ink(c, disc(m * 44, -8, 22, 20), { fill: '#C9F07A', line: 5.5, inside: () => { paint(c, disc(m * 44 + look[0] * 9, -8 + look[1] * 6, eyes === 'wide' ? 12 : 6, 17), LINE); if (eyes === 'bored') { paint(c, `M${m * 44 - 26},-32 h52 v22 h-52 Z`, O); } } });
        if (eyes === 'bored') pen(c, `M${m * 44 - 21},-11 h42`, 6);
        pen(c, `M${m * 58},30 L${m * 128},20 M${m * 58},40 L${m * 126},46`, 4.5);
      }
      ink(c, 'M-11,20 H11 L0,33 Z', { fill: '#F0797A', line: 4.5 }); pen(c, 'M0,34 C-2,48 -20,50 -24,42 M0,34 C2,48 20,50 24,42', 5);
    });
  });
}
/** His very great grandpa, from the chest up, for a frame: Cole's hair, Cole's brows, bigger ears. ear -1 to 1. */
export function ancestor(c, ear = 0, look = 0) {
  const F = '#8B5E3F', S = '#6E4730', M = '#F0C49A';
  ink(c, 'M-190,300 C-180,170 -90,140 0,140 C90,140 180,170 190,300 Z', { fill: F, inside: () => paint(c, 'M60,120 H200 V310 H110 Z', S) });
  for (const m of [-1, 1]) at(c, m * 128, -4, { kx: 1 - 0.5 * Math.max(0, -m * ear), ky: 1.06, rot: ear * 0.3 }, () => { ink(c, disc(m * 34, 0, 58, 66), { fill: F, line: 7 }); ink(c, disc(m * 36, 4, 36, 44), { fill: '#E3A17E', line: 5 }); });
  ink(c, 'M-140,0 C-146,-96 -84,-140 0,-140 C84,-140 146,-96 140,0 C136,96 80,156 0,156 C-80,156 -136,96 -140,0 Z', { fill: F, inside: () => paint(c, 'M70,-150 H160 V170 H40 C120,90 120,-60 70,-150 Z', S) });
  ink(c, 'M0,-52 C-34,-84 -104,-72 -106,-10 C-106,24 -92,40 -86,62 C-80,116 -46,138 0,138 C46,138 80,116 86,62 C92,40 106,24 106,-10 C104,-72 34,-84 0,-52 Z', { fill: M, line: 6, inside: () => paint(c, 'M60,-80 H120 V150 H20 C80,110 90,0 60,-80 Z', '#DDA679') });
  for (const m of [-1, 1]) { ink(c, disc(m * 46, -8, 21, 17), { fill: '#FFFFFF', line: 5 }); dot(c, m * 46 + look * 8, -6, 11, '#3E7FA6'); dot(c, m * 46 + look * 8, -6, 5.5, LINE); ink(c, `M${m * 16},-34 L${m * 76},-46 L${m * 88},-30 L${m * 18},-20 Z`, { fill: '#4A2D1C', line: 4 }); }
  pen(c, 'M-14,40 q6,7 12,0 M4,40 q6,7 12,0', 5.5); pen(c, 'M-46,84 Q0,98 46,84', 7);
  ink(c, 'M-128,-66 C-160,-92 -140,-122 -124,-124 C-140,-160 -96,-176 -84,-168 C-76,-200 -26,-204 -14,-184 C6,-210 56,-202 62,-178 C92,-192 128,-160 118,-136 C148,-130 150,-90 126,-66 C112,-86 96,-96 84,-98 C74,-84 62,-78 52,-78 C54,-90 52,-98 46,-104 C30,-84 4,-74 -12,-64 C-8,-82 -10,-94 -18,-102 C-40,-84 -62,-80 -78,-76 C-74,-86 -76,-94 -82,-98 C-100,-92 -116,-82 -128,-66 Z', { fill: '#5A3420', line: 7, inside: () => pen(c, 'M-96,-130 C-60,-150 -40,-150 -20,-140 M10,-150 C40,-160 70,-150 90,-130', 6, '#8E5C3E') });
}
/** A face muscle on two short legs, 150 tall, its feet at (0, 0). wave 0 to 1; hold(c): between its hands, up 0 to 1. */
export function muscle(c, t, x, y, { k = 1, seed = 0, wave = 0, up = null, hold = null, eyes = 'open', look = [0, 0], halo = 12 } = {}) {
  at(c, x, y, { k }, () => {
    const s = Math.sin(t * 11 + seed * 2), d = 'M-26,-26 C-46,-60 -44,-112 -10,-136 C-4,-142 4,-142 10,-136 C44,-112 46,-60 26,-26 C18,-14 -18,-14 -26,-26 Z';
    const arms = up !== null ? [-1, 1].map((m) => `M${m * 34},-78 Q${m * 62},${-74 - 30 * up} ${m * 44},${-70 - 96 * up}`) : [`M-34,-78 Q-62,-70 -54,-44`, `M34,-78 Q62,${-76 - 20 * wave} ${mix2(54, 62 + 12 * s, wave)},${mix2(-44, -132, wave)}`];
    const legs = 'M-14,-22 L-15,-3 l-9,1 M14,-22 L15,-3 l9,1';
    if (halo) { for (const a of [...arms, legs]) pen(c, new Path2D(a), 11 + halo, '#FFFFFF'); pen(c, d, 7 + halo, '#FFFFFF'); }
    for (const a of [...arms, legs]) { pen(c, new Path2D(a), 13); pen(c, new Path2D(a), 5, '#F98A80'); }
    ink(c, d, { fill: '#E5474B', line: 6.5, inside: () => { pen(c, 'M-18,-20 C-34,-60 -30,-110 -4,-138 M0,-18 C-4,-60 -4,-100 0,-140 M18,-20 C34,-60 30,-110 4,-138', 8, '#F98A80'); pen(c, 'M-9,-18 C-20,-60 -18,-110 -2,-138 M9,-18 C20,-60 18,-110 2,-138', 2.5, '#A8262C'); paint(c, 'M-20,-150 H20 V-126 C8,-120 -8,-120 -20,-126 Z M-30,-28 C-10,-20 10,-20 30,-28 V0 H-30 Z', '#FFF3E4'); } });
    for (const m of [-1, 1]) { if (eyes === 'shut') pen(c, `M${m * 15 - 9},-80 Q${m * 15},-72 ${m * 15 + 9},-80`, 5); else { ink(c, disc(m * 15, -82, 12.5), { fill: '#FFFFFF', line: 4 }); dot(c, m * 15 + look[0] * 5, -82 + look[1] * 5, 5.5, LINE); } }
    pen(c, eyes === 'shut' ? 'M-8,-56 h16' : 'M-11,-60 Q0,-46 11,-60', 5);
    if (up !== null && hold) at(c, 0, -70 - 96 * up, {}, () => hold(c));
  });
}
const mix2 = (a, b, p) => a + (b - a) * clamp(p);
export { disc, dot, eb };
