// Everything else in "You're going bald": the suspect's wall and board, confetti, the X-ray lens on the hat, the parachutes, the doctor's
// magnifier, the comments, the tiny barbell.

import { LINE, at, ink, letters, paint, pen, rnd } from '/page/cole/ink.js';
import { clamp } from '/page/explain.js';
import { eb } from '/page/kit/base.js';

const disc = (x, y, r) => new Path2D(`M${x - r},${y} a${r},${r} 0 1 0 ${2 * r},0 a${r},${r} 0 1 0 ${-2 * r},0 Z`);

/** A police wall: lines and heights. */
export function lineup(c) {
  c.fillStyle = '#E9E3D6';
  c.fillRect(-200, -200, 1480, 2320);
  for (let i = 0; i < 15; i++) {
    const y = 120 + i * 118;
    c.fillStyle = i % 2 ? '#D3CBBA' : '#BDB29C';
    c.fillRect(-200, y, 1480, i % 2 ? 6 : 10);
    if (!(i % 2)) for (const x of [58, 1022]) if (y < (x > 540 ? 1200 : 1600)) letters(c, `${7 - i / 2}'`, x, y - 34, 48, '#A79B83');
  }
}
/** The board he holds. */
export function board(c, x, y, a, b, { rot = 0, k = 1, color = '#23262B' } = {}) {
  at(c, x, y, { k, rot }, () => {
    ink(c, 'M-218,-62 H218 V62 H-218 Z', { fill: color, inside: () => paint(c, 'M-218,-62 H-190 V62 H-218 Z', 'rgba(255, 255, 255, 0.12)') });
    letters(c, a, 0, b ? -33 : 0, b ? 40 : 62, b ? '#FFD233' : '#FFFFFF');
    if (b) letters(c, b, 0, 18, 58, '#FFFFFF');
  });
}
export function confetti(c, t, start, x, y, { n = 34, r = 520 } = {}) {
  const s = t - start;
  if (s < 0 || s > 1.6) return;
  const colors = ['#FFD233', '#FF5A4F', '#3ED8E4', '#FFFFFF', '#57C288'];
  for (let i = 0; i < n; i++) {
    const a = -Math.PI * (0.12 + 0.76 * rnd(i)), v = r * (0.55 + 0.75 * rnd(i + 50)), q = 1 - Math.exp(-s * 3.4);
    const px = x + Math.cos(a) * v * q, py = y + Math.sin(a) * v * q + 420 * s * s;
    at(c, px, py, { rot: s * (4 + 8 * rnd(i + 9)) + i, ky: Math.cos(s * 9 + i), kx: 1 }, () => { c.globalAlpha = clamp((1.6 - s) / 0.3); ink(c, 'M-13,-8 H13 V8 H-13 Z', { fill: colors[i % 5], line: 3 }); });
  }
}
/** A round look inside the hat: the cloth above, his scalp below; inside(c) draws the hair, (0, 0) is where it grows, about r / 2 below the middle. */
export function xray(c, x, y, r, { pop = 1, roof = 0, squeeze = 0 } = {}, inside) {
  if (pop <= 0) return;
  at(c, x, y, { k: eb(pop) }, () => {
    c.save(); c.shadowColor = 'rgba(0, 0, 0, 0.4)'; c.shadowBlur = 26; c.shadowOffsetY = 8; c.fillStyle = '#FFFFFF'; c.fill(disc(0, 0, r + 16)); c.restore();
    ink(c, disc(0, 0, r), { fill: '#123F2A', line: 8, inside: () => {
      c.fillStyle = '#1B5A3C';
      for (let i = -9; i < 10; i++) c.fillRect(i * 34 - 6, -r, 12, 2 * r);
      const ry = -r + 52 + roof, sx = r - 58 - squeeze;
      ink(c, `M${-r - 20},${-r - 20} H${r + 20} V${ry + 30} Q0,${ry - 26} ${-r - 20},${ry + 30} Z`, { fill: '#2E9E63', line: 7 });
      for (const m of [-1, 1]) ink(c, new Path2D(`M${m * (r + 20)},${-r} L${m * (sx + 24)},${-r} Q${m * (sx - 14)},0 ${m * (sx + 24)},${r} L${m * (r + 20)},${r} Z`), { fill: '#2E9E63', line: 7 });
      ink(c, `M${-r - 20},${r * 0.62} Q0,${r * 0.42} ${r + 20},${r * 0.62} V${r + 20} H${-r - 20} Z`, { fill: '#F8BC99', line: 7 });
      at(c, 0, r * 0.54, {}, () => inside(c));
    } });
  });
}
/** A lounger and a parasol, for a hair with time on its hands: (0, 0) is where it stands. */
export function holiday(c, p) {
  if (p <= 0) return;
  at(c, 58, 6, { k: eb(p) }, () => {
    pen(c, 'M0,0 L-10,-196', 8);
    ink(c, 'M-100,-178 C-86,-244 60,-256 86,-190 C60,-202 40,-200 24,-186 C4,-200 -20,-198 -36,-182 C-54,-194 -76,-194 -100,-178 Z', { fill: '#FFD233', line: 6, inside: () => { paint(c, 'M-60,-260 L-20,-260 L-36,-182 C-54,-194 -60,-194 -76,-190 Z', '#FF5A4F'); paint(c, 'M20,-260 L70,-260 L86,-180 L24,-186 Z', '#FF5A4F'); } });
  });
}
/** A drink with a straw, for its hand. */
export const drink = (c) => { ink(c, 'M-13,-30 L13,-30 L9,6 L-9,6 Z', { fill: '#FFB347', line: 4.5, inside: () => paint(c, 'M-14,-32 H14 V-20 H-14 Z', '#FFF3D2') }); pen(c, 'M3,-28 L12,-52 L22,-54', 4.5, '#FF5A4F'); };
/** Something for a hair to float down on. (0, 0) is where its hands hold on. */
export function chute(c, color) {
  pen(c, 'M-52,-6 L-88,-112 M-52,-6 L-24,-122 M52,-6 L88,-112 M52,-6 L24,-122', 4);
  ink(c, 'M-94,-108 C-94,-196 94,-196 94,-108 C74,-126 48,-126 32,-112 C14,-126 -14,-126 -32,-112 C-48,-126 -74,-126 -94,-108 Z', { fill: color, line: 6, inside: () => { paint(c, 'M-32,-108 C-40,-150 -20,-172 0,-176 C20,-172 40,-150 32,-108 Z', '#FFFFFF'); } });
}
export const suitcase = (c) => { pen(c, 'M-10,8 L-10,0 L10,0 L10,8', 5); ink(c, 'M-24,8 H24 V42 H-24 Z', { fill: '#C27A3E', line: 5, inside: () => paint(c, 'M-24,8 H-14 V42 H-24 Z M14,8 H24 V42 H14 Z', '#8A5128') }); };
export const hankie = (c, wave) => ink(c, `M0,0 C14,${-20 + wave * 8} 26,${-8 - wave * 10} 42,${-22 + wave * 8} L52,${8 + wave * 8} C34,${20 - wave * 10} 22,${10 + wave * 8} 8,24 Z`, { fill: '#FFFFFF', line: 4.5 });
/** The doctor's magnifier, the handle to the right; what it shows is drawn by inside(c), clipped to the glass. */
export function magnifier(c, x, y, r, inside) {
  at(c, x, y, {}, () => {
    ink(c, `M${r + 4},-17 H${r + 236} C${r + 252},-17 ${r + 252},17 ${r + 236},17 H${r + 4} Z`, { fill: '#30343B', inside: () => paint(c, `M${r},4 H${r + 250} V20 H${r} Z`, '#1D2025') });
    ink(c, disc(0, 0, r + 20), { fill: '#C9D2DB', inside: () => paint(c, `M${-r - 30},${-r - 30} H${-r * 0.3} C${-r * 1.15},${-r * 0.3} ${-r * 1.05},${r * 0.5} 0,${r + 30} H${-r - 30} Z`, '#97A3AF') });
    ink(c, disc(0, 0, r), { fill: '#CDEBFB', inside: () => { inside(c); paint(c, `M${-r * 0.78},${-r * 0.1} C${-r * 0.74},${-r * 0.5} ${-r * 0.5},${-r * 0.74} ${-r * 0.14},${-r * 0.8} L${-r * 0.12},${-r * 0.66} C${-r * 0.42},${-r * 0.6} ${-r * 0.6},${-r * 0.4} ${-r * 0.64},${-r * 0.08} Z`, 'rgba(255, 255, 255, 0.75)'); } });
  });
}
/** A white coat's sleeve along an arm that comes in from the right: (0, 0) is the wrist. */
export const sleeve = (c) => { ink(c, 'M0,-74 H700 V82 H0 C-14,40 -14,-36 0,-74 Z', { fill: '#FFFFFF', inside: () => paint(c, 'M-20,30 H700 V90 H-20 Z', '#D5DDE6') }); pen(c, 'M34,-72 C24,-30 24,36 34,80', 5, '#97A3AF'); };
/** One comment under his video. */
export function comment(c, x, y, who, words, color, p, rot = 0) {
  if (p <= 0) return;
  at(c, x, y, { k: 0.6 + 0.4 * eb(p), rot }, () => {
    c.save();
    c.globalAlpha = clamp(p * 2);
    ink(c, 'M-372,-54 H372 Q396,-54 396,-30 V30 Q396,54 372,54 H-372 Q-396,54 -396,30 V-30 Q-396,-54 -372,-54 Z', { fill: '#FFFFFF', line: 6 });
    ink(c, disc(-338, 0, 34), { fill: color, line: 5 });
    paint(c, disc(-338, -8, 11), '#FFFFFF');
    paint(c, 'M-358,20 C-354,4 -322,4 -318,20 Z', '#FFFFFF');
    c.textBaseline = 'middle';
    c.fillStyle = '#7A828C';
    c.font = '600 26px -apple-system, system-ui, "Helvetica Neue", Arial, sans-serif';
    c.fillText(who, -284, -24);
    c.fillStyle = '#15181D';
    c.font = '800 38px -apple-system, system-ui, "Helvetica Neue", Arial, sans-serif';
    c.fillText(words, -284, 17, 640);
    c.restore();
  });
}
/** A barbell for something very small. (0, 0) is its middle. */
export function tinyBar(c) {
  pen(c, 'M-58,0 L58,0', 7);
  for (const m of [-1, 1]) { ink(c, new Path2D(`M${m * 58 - 8},-24 h16 v48 h-16 Z`), { fill: '#FF5A4F', line: 5 }); ink(c, new Path2D(`M${m * 73 - 6},-15 h12 v30 h-12 Z`), { fill: '#23262B', line: 5 }); }
}
/** Drops of sweat that fly off. */
export function drops(c, t, x, y, { r = 90, n = 6, k = 1 } = {}) {
  for (let i = 0; i < n; i++) {
    const s = (t * 1.9 + i / n) % 1, a = -Math.PI * (0.08 + (0.84 * i) / (n - 1));
    at(c, x + Math.cos(a) * r * (0.5 + s), y + Math.sin(a) * r * (0.5 + s) + 50 * s * s, { k: k * (1 - 0.6 * s), rot: a + Math.PI / 2 }, () => ink(c, 'M0,-14 C10,0 10,12 0,12 C-10,12 -10,0 0,-14 Z', { fill: '#7FD0F5', line: 4 }));
  }
}
/** The air that a tight hat lets go: puffs to one side (dir -1 or 1). */
export function puffs(c, t, start, x, y, dir) {
  const s = t - start;
  if (s < 0 || s > 0.9) return;
  for (let i = 0; i < 6; i++) {
    const p = clamp((s - i * 0.05) / 0.6);
    if (p <= 0 || p >= 1) continue;
    const r = (24 + 26 * rnd(i)) * (0.5 + p);
    c.save(); c.globalAlpha = 1 - p * p;
    ink(c, disc(x + dir * (30 + 190 * p * (0.6 + rnd(i + 4) * 0.6)), y - 60 * p * rnd(i + 8) + (i % 3) * 22 - 20, r), { fill: '#FFFFFF', line: 5 });
    c.restore();
  }
}
