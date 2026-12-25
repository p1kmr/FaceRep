// The last hair on his head: one brown strand with a mind of its own. Its root is at (0, 0) and it stands about 180 tall at k 1.
//   strand(c, x, y, { k, rot, lean, tall, mood, look, arms, run, hold, color })
// lean: how far its tip hangs over (px, below 0: to the left); tall: 1, less when it is squashed, more when it stretches.
// mood: happy | calm | sad | strain | shock | cool | asleep. look: [-1..1, -1..1]. blink: true.
// arms: [left, right], each the angle of the arm in radians from straight down, outwards (0 hangs, 1.6 points sideways, 2.8 is up).
// reach: how long its arms are (62). run: steps so far (its legs move); with no run it stands on its root. hold(c, side): draws a thing in its hand (side -1 or 1).

import { LINE, at, ink, paint, path, pen } from '/page/cole/ink.js';

const BROWN = '#5A3823', DARK = '#3A2316', LIGHT = '#7A5135';
const cubic = (a, b, c, d, u) => { const v = 1 - u; return a * v * v * v + 3 * b * v * v * u + 3 * c * v * u * u + d * u * u * u; };

/** The middle line of the strand at u, 0 (root) to 1 (tip): a wave up to the eyes, then a long hook that hangs over to one side. */
function spine(u, lean, tall) {
  if (u < 0.6) { const v = u / 0.6; return [cubic(0, -24, 24, 4, v), -cubic(0, 44, 82, 122, v) * tall]; }
  const v = (u - 0.6) / 0.4, s = lean / 50;
  return [4 + s * cubic(0, -16, 34, 66, v), -122 * tall - cubic(0, 38, 84, 34, v) * Math.sqrt(tall)];
}
function shape(lean, tall, fat) {
  const L = [], R = [], n = 40;
  for (let i = 0; i <= n; i++) {
    const u = i / n, [x, y] = spine(u, lean, tall), [a, b] = spine(Math.min(1, u + 0.01), lean, tall), [p, q] = spine(Math.max(0, u - 0.01), lean, tall);
    const len = Math.hypot(a - p, b - q) || 1, w = fat * (u < 0.08 ? 0.8 + u * 2.5 : 1 - ((u - 0.08) / 0.92) ** 1.5 + 0.03);
    L.push([x + ((b - q) / len) * w, y - ((a - p) / len) * w]);
    R.push([x - ((b - q) / len) * w, y + ((a - p) / len) * w]);
  }
  const p = new Path2D(), pts = [...L, ...R.reverse()];
  pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  p.closePath();
  return p;
}
/** Where its right hand is, for a thing that both hands hold. */
export const handAt = (a, reach = 62) => [16 + Math.sin(a) * reach + spine(0.34, 50, 1)[0], spine(0.34, 50, 1)[1] + 14 + Math.cos(a) * reach];
const limb = (c, pts, w = 6) => { const p = new Path2D(); p.moveTo(...pts[0]); p.quadraticCurveTo(...pts[1], ...pts[2]); pen(c, p, w); };

export function strand(c, x, y, { k = 1, rot = 0, lean = 50, tall = 1, mood = 'happy', look = [0, 0], blink = false, arms = [0.5, 0.5], reach = 62, run = null, hold = null, wear = null, color = BROWN, dark = DARK, light = LIGHT } = {}) {
  at(c, x, y, { k, rot }, () => {
    const up = run === null ? 0 : -34 - 8 * Math.abs(Math.sin(run * Math.PI)), fat = 11 * Math.min(1.5, 1 / Math.sqrt(Math.max(0.3, tall)));
    if (run !== null) for (const m of [0, 1]) { // two legs, half a step apart
      const a = Math.sin((run + m) * Math.PI) * 0.95, kx = Math.sin(a) * 26 + 8, foot = [Math.sin(a) * 34, -2 - Math.max(0, Math.cos((run + m) * Math.PI)) * 16];
      limb(c, [[0, up + 4], [kx, up + 20], foot]);
      pen(c, new Path2D(`M${foot[0]},${foot[1]} l15,-1`), 8);
    }
    c.save();
    c.translate(0, up);
    const S = [spine(0.34, lean, tall)[0], spine(0.34, lean, tall)[1] + 14];
    const hands = arms.map((a, i) => { const m = i ? 1 : -1; return [S[0] + m * (16 + Math.sin(a) * reach), S[1] + Math.cos(a) * reach, m]; });
    const arm = (i) => limb(c, [[S[0], S[1]], [S[0] + hands[i][2] * (18 + Math.sin(arms[i] - 0.6) * reach * 0.55), S[1] + Math.cos(arms[i] - 0.6) * reach * 0.48 + 8], hands[i]]);
    arm(0);
    ink(c, shape(lean, tall, fat), { fill: color, line: 6, inside: () => {
      c.save(); c.translate(5, 0); c.fillStyle = light; c.fill(shape(lean, tall, fat * 0.28)); c.restore();
      c.save(); c.translate(-fat * 0.95, 0); c.fillStyle = dark; c.fill(shape(lean, tall, fat * 0.7)); c.restore();
    } });
    arm(1);
    for (const [hx, hy, m] of hands) { ink(c, new Path2D(`M${hx - 9},${hy} a9,9 0 1 0 18,0 a9,9 0 1 0 -18,0 Z`), { fill: '#FFFFFF', line: 4 }); if (hold) at(c, hx, hy, {}, () => hold(c, m)); }
    face(c, spine(0.55, lean, tall), mood, look, blink);
    if (wear) at(c, ...spine(0.86, lean, tall), {}, () => wear(c));
    c.restore();
  });
}
function face(c, [x, y], mood, [lx, ly], blink) {
  const wide = mood === 'shock' ? 21 : 18, shut = blink || mood === 'asleep' || mood === 'strain';
  at(c, x, y, {}, () => {
    for (const m of [-1, 1]) {
      const ex = m * 18;
      ink(c, new Path2D(`M${ex - wide},0 a${wide},${wide * 1.1} 0 1 0 ${wide * 2},0 a${wide},${wide * 1.1} 0 1 0 ${-wide * 2},0 Z`), { fill: '#FFFFFF', line: 5 });
      if (shut) {
        if (mood === 'strain') pen(c, new Path2D(`M${ex - m * 9},-7 L${ex + -m * -5},0 L${ex - m * 9},7`), 5);
        else pen(c, new Path2D(`M${ex - 10},0 Q${ex},9 ${ex + 10},0`), 5);
      } else paint(c, new Path2D(`M${ex + lx * 8 - 7.5},${ly * 7} a7.5,8.5 0 1 0 15,0 a7.5,8.5 0 1 0 -15,0 Z`), LINE);
      if (mood === 'sad') pen(c, new Path2D(`M${ex - m * 10},-32 L${ex + m * 11},-24`), 5);
      if (mood === 'cool') { ink(c, new Path2D(`M${ex - 20},-10 L${ex + 20},-10 C${ex + 20},17 ${ex - 20},17 ${ex - 20},-10 Z`), { fill: '#15181D', line: 4 }); pen(c, new Path2D(`M${ex - 8},-3 l6,6`), 3, '#7D8794'); }
    }
    if (mood === 'cool') pen(c, 'M-38,-10 L38,-10', 6);
    const my = 31;
    if (mood === 'happy') ink(c, `M-17,${my - 4} C-8,${my + 1} 8,${my + 1} 17,${my - 4} C15,${my + 19} -15,${my + 19} -17,${my - 4} Z`, { fill: '#D9584C', line: 4.5 });
    else if (mood === 'shock') ink(c, `M-7,${my + 4} a7,10 0 1 0 14,0 a7,10 0 1 0 -14,0 Z`, { fill: '#7C1F1B', line: 4.5 });
    else if (mood === 'sad') pen(c, `M-9,${my + 7} Q0,${my - 3} 9,${my + 7}`, 5);
    else if (mood === 'strain') ink(c, `M-12,${my - 1} L12,${my - 1} L12,${my + 9} L-12,${my + 9} Z`, { fill: '#FFFFFF', line: 4.5, inside: () => pen(c, `M-12,${my + 4} L12,${my + 4} M-4,${my - 2} L-4,${my + 10} M4,${my - 2} L4,${my + 10}`, 2.5) });
    else pen(c, `M-9,${my + 1} Q1,${my + 8} 11,${my}`, 5);
  });
}
export { path };
