// What passes through the desert on his lips: a sign, a tumbleweed, a camel with a straw, a palm, the huge balm stick, the parasol, hearts.

import { clamp } from '/page/explain.js';
import { eb, eo, mix } from '/page/kit/base.js';
import { LINE, at, ink, letters, paint, pen } from '/page/cole/ink.js';
import { heart } from '/page/lips/cactus.js';

/** A wooden sign; its foot at (x, y). lines: [words, size]. */
export function sign(c, x, y, lines, { k = 1, rot = 0, w = 250, h = 150 } = {}) {
  at(c, x, y, { k, rot }, () => {
    ink(c, 'M-14,10 L-12,-120 L12,-120 L14,10 Z', { fill: '#9A6236', line: 7 });
    ink(c, `M${-w / 2},${-h - 80} L${w / 2 - 8},${-h - 90} L${w / 2 + 4},${-92} L${-w / 2 + 6},${-84} Z`, { fill: '#C98A4E', line: 8, inside: () => {
      paint(c, `M${-w},-112 L${w},-120 L${w},-60 L${-w},-60 Z`, '#A96F3A');
      pen(c, `M${-w / 2 + 14},${-h - 40} l40,-3 M${w / 2 - 60},-140 l36,-2`, 5, '#A96F3A');
    } });
    let yy = -h - 85 + 14;
    const total = lines.reduce((a, [, s]) => a + s * 1.12, 0);
    yy = -(h + 170) / 2 - total / 2;
    at(c, 0, 0, { rot: -0.035 }, () => { for (const [s, size, color = '#24140D'] of lines) { letters(c, s, 0, yy + size * 0.56, size, color, { maxW: w - 30 }); yy += size * 1.12; } });
  });
}

/** A tumbleweed at (x, y), turned by rot. */
export function tumbleweed(c, x, y, r, rot) {
  at(c, x, y, { k: r / 60, rot }, () => {
    const d = 'M0,-58 C40,-60 62,-30 58,6 C56,42 26,60 -6,58 C-44,56 -62,26 -58,-8 C-54,-40 -30,-58 0,-58 Z', twigs = 'M-50,-20 C-20,-50 30,-40 46,-14 C56,16 10,44 -22,34 C-52,20 -34,-24 0,-28 C32,-30 34,12 6,16 C-18,18 -20,-6 -2,-8 M-40,34 C-10,10 20,50 50,20 M-20,-54 C-30,-20 -54,0 -54,16 M20,-54 C50,-20 20,10 40,44';
    ink(c, d, { fill: '#D9A552', line: 7 });
    pen(c, twigs, 9, '#7A4D1F');
    pen(c, twigs, 4, '#F0CB82');
  });
}

/** A camel with a straw in its mouth, walking right; its feet at (x, y). step: how far it has walked (in strides). sad: the straw drops. */
export function camel(c, x, y, { k = 1, step = 0, sad = 0, flip = false } = {}) {
  at(c, x, y - 4 * Math.abs(Math.sin(step * Math.PI)), { kx: flip ? -k : k, ky: k }, () => {
    const leg = (dx, ph, color) => { const a = Math.sin(step * Math.PI + ph) * 16; const d = `M${dx},-80 L${dx + a * 0.5},-40 L${dx + a},-6 l10,0`; pen(c, d, 28); pen(c, d, 15, color); };
    leg(-52, Math.PI, '#B8803F'); leg(56, 0, '#B8803F');
    pen(c, 'M-92,-120 C-112,-110 -110,-84 -104,-70', 9);
    leg(-70, 0, '#DDA35C'); leg(40, Math.PI, '#DDA35C');
    const dip = 26 * sad; // the head sinks
    ink(c, `M-92,-88 C-104,-140 -80,-160 -58,-166 C-52,-214 -14,-214 -6,-168 C6,-214 46,-212 52,-160 C76,-150 88,-128 96,-140 C104,-160 100,-190 112,${-226 + dip} C122,${-252 + dip} 150,${-250 + dip} 160,${-236 + dip} L190,${-222 + dip} C202,${-214 + dip} 198,${-194 + dip} 182,${-192 + dip} L150,${-192 + dip} C142,-150 134,-112 104,-90 C70,-66 -70,-64 -92,-88 Z`, { fill: '#DDA35C', line: 7, inside: () => paint(c, 'M-110,-104 C-40,-84 60,-84 110,-130 L160,-120 L160,-40 L-110,-40 Z', '#B8803F') });
    ink(c, `M118,${-240 + dip} C108,${-262 + dip} 122,${-268 + dip} 130,${-246 + dip} Z`, { fill: '#DDA35C', line: 6 });
    c.fillStyle = LINE;
    c.beginPath();
    c.arc(150, -224 + dip, 6, 0, Math.PI * 2);
    c.fill();
    pen(c, `M138,${-234 + dip} C146,${-238 + dip} 156,${-238 + dip} 162,${-232 + dip}`, 5);
    const a = mix(-0.55, 1.15, sad);
    at(c, 186, -202 + dip, { rot: a }, () => { pen(c, 'M0,0 L62,0', 17); pen(c, 'M0,0 L62,0', 9, '#FFFFFF'); pen(c, 'M8,0 l8,0 M28,0 l8,0 M48,0 l8,0', 9, '#F0435A'); });
  });
}

/** The balm: a huge plain stick, upside down, whose tip touches (x, y). */
export function balm(c, x, y, { k = 1, rot = 0 } = {}) {
  at(c, x, y, { k, rot }, () => {
    ink(c, 'M-58,-150 L-58,-34 C-58,4 -20,8 58,-22 L58,-150 Z', { fill: '#FFF1D6', line: 8, inside: () => paint(c, 'M22,-160 L70,-160 L70,20 L22,20 Z', '#F0D7AC') });
    ink(c, 'M-72,-206 L72,-206 L72,-140 L-72,-140 Z', { fill: '#C9D2DA', line: 8, inside: () => { paint(c, 'M26,-210 L80,-210 L80,-130 L26,-130 Z', '#9FACB8'); paint(c, 'M-58,-210 L-44,-210 L-44,-130 L-58,-130 Z', '#F4F8FA'); } });
    ink(c, 'M-86,-470 C-86,-484 -80,-490 -66,-490 L66,-490 C80,-490 86,-484 86,-470 L86,-200 L-86,-200 Z', { fill: '#2FA7B8', line: 8, inside: () => { paint(c, 'M34,-500 L100,-500 L100,-190 L34,-190 Z', '#1F8797'); paint(c, 'M-70,-500 L-56,-500 L-56,-190 L-70,-190 Z', '#7FD3DE'); paint(c, 'M-90,-462 L90,-462 L90,-226 L-90,-226 Z', '#FFFFFF'); paint(c, 'M46,-462 L100,-462 L100,-226 L46,-226 Z', '#DCE7EA'); } });
    at(c, -4, -344, { rot: -Math.PI / 2 }, () => { letters(c, 'PLAIN', 0, -40, 78, '#17303A'); letters(c, 'BALM', 0, 42, 78, '#17303A'); }); // along the stick: it is always held on its side
  });
}

/** A parasol whose foot is at (x, y); open 0 to 1. */
export function parasol(c, x, y, { k = 1, rot = 0, open = 1, words = 'SPF 30' } = {}) {
  at(c, x, y, { k, rot }, () => {
    pen(c, 'M0,0 L0,-330', 23);
    pen(c, 'M0,0 L0,-330', 11, '#F2E3C8');
    const w = mix(40, 420, open), h = 170, y0 = -300;
    at(c, 0, y0, {}, () => {
      const edge = (n) => -w + (2 * w * n) / 4, d = `M${-w},0 C${-w * 0.92},${-h * 0.9} ${-w * 0.4},${-h * 1.12} 0,${-h * 1.12} C${w * 0.4},${-h * 1.12} ${w * 0.92},${-h * 0.9} ${w},0 ` + [3, 2, 1, 0].map((n) => `Q${(edge(n) + edge(n + 1)) / 2},${-26 * open} ${edge(n)},0`).join(' ') + ' Z';
      ink(c, d, { fill: '#FFFFFF', line: 9, inside: () => {
        const rib = (n) => `M0,${-h * 1.2} C${edge(n) * 0.6},${-h * 0.95} ${edge(n) * 0.98},${-h * 0.5} ${edge(n)},20 L${edge(n + 1)},20 C${edge(n + 1) * 0.98},${-h * 0.5} ${edge(n + 1) * 0.6},${-h * 0.95} 0,${-h * 1.2} Z`;
        paint(c, rib(0), '#FF9D3C');
        paint(c, rib(3), '#E07F22');
        paint(c, `M${w * 0.5},-300 L${w * 1.1},-300 L${w * 1.1},30 L${w * 0.62},30 Z`, 'rgba(120, 60, 20, 0.16)');
      } });
      if (open > 0.5) letters(c, words, 0, -h * 0.5, 92 * open, '#24140D', { maxW: w * 0.94 });
      ink(c, `M-10,${-h * 1.12} L0,${-h * 1.12 - 34} L10,${-h * 1.12} Z`, { fill: '#FF9D3C', line: 6 });
    });
  });
}

/** A burst of small hearts from (x, y), upwards and outwards, never past `side` px to the left. */
export function hearts(c, t, at0, x, y, { n = 5, reach = 190, dur = 0.8, dirs = null, k = 1 } = {}) {
  for (let i = 0; i < n; i++) {
    const s = (t - at0 - i * 0.07) / dur;
    if (s <= 0 || s >= 1) continue;
    const a = dirs ? dirs[i % dirs.length] : -Math.PI / 2 + (i / (n - 1) - 0.5) * 2;
    at(c, x + Math.cos(a) * reach * eo(s), y + Math.sin(a) * reach * eo(s) - 30 * s, { k: k * eb(s / 0.25) * (s > 0.75 ? (1 - s) * 4 : 1), rot: 0.25 * Math.sin(s * 9 + i) }, () => ink(c, heart, { fill: '#F0435A', line: 7, inside: () => paint(c, 'M6,-40 C30,-20 20,10 0,24 L40,24 L40,-40 Z', '#C92C46') }));
  }
}
/** Sun rays that come down on the parasol and bounce off. */
export function bounce(c, t, from, hits) {
  for (const [at0, [hx, hy], [ox, oy]] of hits) {
    const s = (t - at0) / 0.42;
    if (s <= 0 || s >= 1) continue;
    const p = s < 0.45 ? [mix(from[0], hx, s / 0.45), mix(from[1], hy, s / 0.45)] : [mix(hx, ox, (s - 0.45) / 0.55), mix(hy, oy, (s - 0.45) / 0.55)];
    const [dx, dy] = s < 0.45 ? [hx - from[0], hy - from[1]] : [ox - hx, oy - hy], a = Math.atan2(dy, dx);
    at(c, p[0], p[1], { rot: a }, () => { pen(c, 'M-34,0 L34,0', 24); pen(c, 'M-34,0 L34,0', 12, '#FFD233'); });
  }
}
export const inRange = (t, a, b) => clamp((t - a) / (b - a));
