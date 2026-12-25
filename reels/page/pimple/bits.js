// The rest of his life: a speech bubble, the rep board, a suitcase, the scar who moves in, the cream and the weeks.

import { clamp } from '/page/explain.js';
import { eb, eo, mix } from '/page/kit/base.js';
import { at, ink, letters, paint, pen, rnd } from '/page/cole/ink.js';

/** A speech bubble, w wide, its tail pointing at (tx, ty). */
export function says(c, str, x, y, p, { w = 230, h = 104, size = 64, to = [x, y + 130] } = {}) {
  if (p <= 0) return;
  at(c, to[0], to[1], { k: eb(p) }, () => {
    const X = x - to[0], Y = y - to[1], l = X - w / 2, r = X + w / 2, u = Y - h / 2, d = Y + h / 2, n = clamp(0, l + 50, r - 50);
    ink(c, new Path2D(`M${l + 34},${u} H${r - 34} Q${r},${u} ${r},${u + 34} V${d - 34} Q${r},${d} ${r - 34},${d} H${n + 26} L0,0 L${n - 20},${d} H${l + 34} Q${l},${d} ${l},${d - 34} V${u + 34} Q${l},${u} ${l + 34},${u} Z`), { fill: '#FFFFFF' });
    letters(c, str, X, Y, size, '#17110F', { maxW: w - 36 });
  });
}
/** The gym's board: whose reps, and how many. at0: when the number last changed. */
export function board(c, t, x, y, who, n, at0, { k = 1, color = '#FFD233', p = 1 } = {}) {
  if (p <= 0) return;
  const pop = 1 + 0.35 * Math.exp(-Math.max(0, t - at0) / 0.09) * (t >= at0);
  at(c, x, y, { k: k * eb(p), rot: -0.02 }, () => {
    ink(c, 'M-150,-104 Q-150,-128 -126,-128 H126 Q150,-128 150,-104 V104 Q150,128 126,128 H-126 Q-150,128 -150,104 Z', { fill: '#1B2230', line: 8, inside: () => { paint(c, 'M-160,-140 H160 V-58 H-160 Z', '#E5322D'); paint(c, 'M60,-60 H160 V140 H60 Z', 'rgba(0, 0, 0, 0.22)'); } });
    letters(c, who, 0, -92, 54, '#FFFFFF', { maxW: 270 });
    at(c, -52, 34, { k: pop }, () => letters(c, String(n), 0, 0, 138, color));
    letters(c, n === 1 ? 'REP' : 'REPS', 74, 48, 62, '#FFFFFF');
  });
}
export function suitcase(c, x, y, k = 1, rot = 0) {
  at(c, x, y, { k, rot }, () => {
    pen(c, 'M-20,-2 C-20,-24 20,-24 20,-2', 14);
    pen(c, 'M-20,-2 C-20,-24 20,-24 20,-2', 5, '#C98360');
    ink(c, 'M-62,0 H62 V84 H-62 Z', { fill: '#B8743F', line: 7, inside: () => { paint(c, 'M20,-4 H70 V90 H20 Z', '#8F5528'); paint(c, 'M-42,-4 H-26 V90 H-42 Z M26,-4 H42 V90 H26 Z', '#5F3517'); } });
    at(c, 0, 46, { rot: -0.2 }, () => paint(c, 'M-18,-12 H18 V12 H-18 Z', '#3ED8E4'));
  });
}
/** What he thinks will happen: a cloud (its middle at x, y), with fn drawn inside. */
export function thinks(c, x, y, p, dots, fn) {
  if (p <= 0) return;
  dots.forEach(([dx, dy, r], i) => at(c, dx, dy, { k: eb(p * 3 - i * 0.5) }, () => ink(c, new Path2D(`M${-r},0 a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 Z`), { fill: '#FFFFFF' })));
  at(c, x, y, { k: 1.16 * eb(p * 1.6 - 0.6) }, () => {
    const CLOUD = 'M-160,60 C-214,48 -214,-30 -160,-44 C-172,-112 -92,-146 -50,-112 C-18,-164 70,-156 88,-104 C146,-122 196,-72 172,-22 C214,8 194,76 138,80 C116,124 44,128 18,100 C-20,134 -92,124 -104,88 C-124,92 -148,82 -160,60 Z';
    ink(c, CLOUD, { fill: '#FFFFFF', line: 8, inside: () => { paint(c, 'M-240,56 C-100,110 100,110 240,30 V160 H-240 Z', '#D9ECF9'); fn(); } });
  });
}
/** The scar: a pale little crescent in slippers who has come to stay. */
export function scar(c, x, y, k, { t = 0, up = 0 } = {}) {
  at(c, x, y, { k, rot: 0.03 * Math.sin(t * 5) }, () => {
    const F = '#F7DCCF', S = '#DDB09A';
    pen(c, 'M-24,56 L-26,82 M20,56 L22,82', 18);
    pen(c, 'M-24,56 L-26,82 M20,56 L22,82', 8, F);
    for (const m of [-26, 22]) at(c, m, 86, {}, () => ink(c, 'M-24,8 C-24,-12 22,-12 22,8 Z', { fill: '#5B6BD6', line: 5 }));
    pen(c, new Path2D(`M52,10 L84,${mix(30, -20, up)}`), 20);
    pen(c, new Path2D(`M52,10 L84,${mix(30, -20, up)}`), 9, F);
    ink(c, 'M-30,-92 C34,-86 84,-30 58,30 C40,72 -26,76 -62,52 C-20,40 0,8 -4,-28 C-8,-60 -20,-80 -30,-92 Z', { fill: F, inside: () => paint(c, 'M-70,60 C0,70 50,20 40,-60 L110,-60 L110,90 L-70,90 Z', S) });
    for (const m of [14, 42]) { pen(c, new Path2D(`M${m - 9},-24 Q${m},-16 ${m + 9},-24`), 6); pen(c, new Path2D(`M${m - 11},-40 L${m + 11},-41`), 7); }
    ink(c, 'M28,0 C16,-10 4,-4 -4,8 C10,12 22,14 28,8 C36,14 48,12 62,4 C54,-6 40,-10 28,0 Z', { fill: '#6B4A35', line: 4 });
    pen(c, 'M18,26 Q28,32 38,25', 5);
  });
}
/** The sign he puts up: it drops in at p 0 to 1. (x, y) is the foot of its post. */
export function sign(c, x, y, p, { k = 1 } = {}) {
  if (p <= 0) return;
  at(c, x, y - 500 * (1 - eo(p)), { k, rot: -0.05 + 0.1 * Math.sin(p * 9) * (1 - clamp(p)) }, () => {
    ink(c, 'M-13,-150 H13 V6 L0,22 L-13,6 Z', { fill: '#A8703F', line: 7 });
    ink(c, 'M-176,-330 H176 V-140 H-176 Z', { fill: '#FFF6DF', line: 8, inside: () => { paint(c, 'M-190,-340 H190 V-262 H-190 Z', '#2F7F4F'); paint(c, 'M120,-262 H190 V-130 H120 Z', 'rgba(120, 80, 30, 0.14)'); } });
    letters(c, 'NOW LIVING HERE', 0, -296, 46, '#FFFFFF', { maxW: 320 });
    letters(c, 'THE SCAR', 0, -200, 84, '#17110F', { maxW: 320 });
  });
}
/** The cream, with no brand: its nozzle at (0, 0), pointing down. */
export function tube(c, x, y, k, rot, press = 0) {
  at(c, x, y, { k, rot }, () => {
    ink(c, 'M-22,-46 H22 L16,0 H-16 Z', { fill: '#17A7B8', line: 7 });
    ink(c, new Path2D(`M-34,-46 H34 L${72 - press * 16},-120 L78,-330 H-78 L${-72 + press * 16},-120 Z`), { fill: '#FFFFFF', line: 8, inside: () => { paint(c, 'M30,-40 H100 V-340 H30 Z', '#D9E6EC'); paint(c, 'M-100,-256 H100 V-120 H-100 Z', '#3ED8E4'); paint(c, 'M36,-256 H100 V-120 H36 Z', '#1FB3C2'); } });
    ink(c, 'M-84,-362 H84 V-326 H-84 Z', { fill: '#D9E6EC', line: 7 });
    at(c, 0, -190, { rot: Math.PI }, () => { letters(c, 'PIMPLE', 0, -28, 54, '#0B0D10', { maxW: 128 }); letters(c, 'CREAM', 0, 30, 54, '#0B0D10', { maxW: 128 }); });
  });
}
/** A swirl of it on his head, in mint: on a ball of radius 100. */
export const swirl = (c, p) => p > 0 && at(c, 0, -92, { k: eb(p) }, () => {
  const M = '#C9F5E8', D = '#8FDCC8';
  ink(c, 'M-62,8 C-74,-26 74,-26 62,8 C50,26 -50,26 -62,8 Z', { fill: M, line: 6, inside: () => paint(c, 'M20,-30 H80 V30 H20 Z', D) });
  ink(c, 'M-44,-18 C-50,-46 52,-46 44,-18 C34,-6 -34,-6 -44,-18 Z', { fill: M, line: 6, inside: () => paint(c, 'M14,-50 H60 V0 H14 Z', D) });
  ink(c, 'M-26,-40 C-28,-62 4,-62 8,-86 C28,-70 32,-50 24,-40 C14,-30 -18,-30 -26,-40 Z', { fill: M, line: 6 });
});
/** A desk calendar that counts the weeks; flip 0 to 1: the last page on its way over the top. */
export function weeks(c, x, y, n, flip, { k = 1 } = {}) {
  at(c, x, y, { k, rot: 0.02 }, () => {
    const page = (num) => { ink(c, 'M-150,-118 H150 V130 H-150 Z', { fill: '#FFFDF6', line: 8, inside: () => paint(c, 'M-160,-130 H160 V-48 H-160 Z', '#17A7B8') }); letters(c, 'WEEK', 0, -82, 60, '#FFFFFF'); letters(c, String(num), 0, 44, 164, '#17110F'); };
    ink(c, 'M-162,-104 H162 L184,146 H-184 Z', { fill: '#3A2417', line: 8 });
    page(n);
    if (flip < 1 && n > 1) { const s = 1 - 2 * flip; c.save(); c.translate(0, -118); c.scale(1, s || 0.01); c.translate(0, 118); if (s > 0) page(n - 1); else ink(c, 'M-150,-118 H150 V130 H-150 Z', { fill: '#E9E4D6', line: 8 }); c.restore(); }
    for (const m of [-90, 0, 90]) pen(c, new Path2D(`M${m},-100 V-140`), 14, '#C7CED6');
  });
}
/** The sky from night (0) to day (1), with a moon that goes down and a sun that comes up on the left. */
export function skyAt(c, day, t) {
  const mixc = (a, b) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], day))).join(',')})`, g = c.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, mixc([24, 30, 74], [152, 205, 253]));
  g.addColorStop(0.6, mixc([52, 60, 122], [185, 223, 252]));
  g.addColorStop(1, mixc([60, 66, 130], [170, 216, 252]));
  c.fillStyle = g;
  c.fillRect(-200, -200, 1480, 2320);
  c.save();
  c.globalAlpha = 1 - day;
  c.fillStyle = '#FFFFFF';
  for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(1080 * rnd(i), 1000 * rnd(i + 60), 2 + 3 * rnd(i + 9) * (0.7 + 0.3 * Math.sin(t * 6 + i)), 0, 7); c.fill(); }
  c.restore();
  at(c, 150, mix(700, 1500, day), { k: 1.1 }, () => ink(c, 'M20,-62 C-40,-58 -66,-14 -54,24 C-42,62 6,76 44,52 C4,50 -18,24 -16,-8 C-14,-34 0,-52 20,-62 Z', { fill: '#FFF0B0' }));
  at(c, 150, mix(1500, 700, day), { rot: t * 0.6 }, () => { for (let i = 0; i < 10; i++) at(c, 0, 0, { rot: (i * Math.PI) / 5 }, () => ink(c, 'M-13,-78 L0,-112 L13,-78 Z', { fill: '#FFC83A', line: 6 })); ink(c, 'M-64,0 a64,64 0 1,0 128,0 a64,64 0 1,0 -128,0 Z', { fill: '#FFD95C' }); });
}
/** Snow round a cold thing. */
export function flakes(c, t, x, y, r, a) {
  c.save();
  c.globalAlpha = a;
  for (let i = 0; i < 9; i++) {
    const s = (t * 0.5 + rnd(i)) % 1, fx = x + r * 2.2 * (rnd(i + 20) - 0.62) + 14 * Math.sin(t * 4 + i), fy = y - r * 1.3 + r * 2.4 * s;
    at(c, fx, fy, { k: 0.8 + 0.6 * rnd(i + 40), rot: t * 2 + i }, () => { for (const [w, col] of [[11, '#2F7FD0'], [5, '#FFFFFF']]) pen(c, 'M-13,0 H13 M-6.5,-11 L6.5,11 M-6.5,11 L6.5,-11', w, col); });
  }
  c.restore();
}
/** Short lines that throb round a sore thing, on its free side. */
export function throb(c, x, y, r, p, color = '#E5322D') {
  let d = '';
  for (let i = 0; i < 6; i++) { const a = Math.PI * (0.62 + i * 0.13), u = Math.cos(a), v = -Math.sin(a); d += `M${x + u * r * (1.3 + 0.12 * p)},${y + v * r * (1.3 + 0.12 * p)} L${x + u * r * (1.55 + 0.3 * p)},${y + v * r * (1.55 + 0.3 * p)} `; }
  pen(c, new Path2D(d), 18);
  pen(c, new Path2D(d), 9, color);
}
