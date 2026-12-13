// The mouth X-ray on his profile (02-straight, 720 x 1280; page/xray.js's points, 021's look), and the hum waves
// from his throat.

import { CYAN, RED_LINE, YELLOW, clamp, toScreen } from '/page/explain.js';
import { catmull } from '/page/scanfx/muscle.js';
import { lens } from '/page/scanfx/lens.js';
import { CYAN_RGB, rgba, xrayPicture } from '/page/scanfx/xray.js';
import { tongueTop } from '/page/xray.js';
import { YELLOW_RGB, mix } from '/page/kit/base.js';
export { tongueTop };

export const MOUTH = [494, 566]; // the lens's centre
const ROOF = [[548, 553], [530, 542], [506, 534], [476, 531], [446, 535], [419, 543], [396, 555]];
const TOP_TEETH = [546, 545], LOW_TEETH = [544, 569];
const UNDER = [[390, 630], [430, 612], [465, 608], [498, 605], [523, 597], [539, 588]];
const line = (c, pts) => { c.beginPath(); c.moveTo(...pts[0]); for (const p of pts.slice(1)) c.lineTo(...p); };
// tongueTop(tip, body) is page/xray.js's: tip and body each 0 (low) to 1 (up, flat under the roof, the tip just behind
// the top teeth). tip 1 with body 0 is the tongue press: only the front up.
// The inside of the lens (P: picture px to screen, s: screen px per picture px): the tongue, red while low and cyan
// once up; edge: the colour of its top edge instead (grey for "neither moves bone"); front / back: a glow on the
// front or the back half (0 to 1); dim: everything fainter.
export function mouthInside(cc, P, s, { tip, body, front = 0, back = 0, edge = null, dim = 0 }) {
  const top = catmull(tongueTop(tip, body).map(P), 6), under = catmull(UNDER.map(P), 6), up = Math.max(tip, body);
  cc.save();
  cc.globalAlpha *= 1 - 0.55 * dim;
  cc.lineJoin = 'round';
  cc.lineCap = 'round';
  cc.fillStyle = `rgba(235, ${Math.round(mix(95, 120, up))}, ${Math.round(mix(120, 140, up))}, 0.88)`;
  line(cc, [...top, ...under]);
  cc.closePath();
  cc.fill();
  cc.strokeStyle = 'rgba(255, 170, 185, 0.59)'; // a lighter band under the edge: the tongue's upper surface
  cc.lineWidth = 10 * s;
  line(cc, top.map(([x, y]) => [x, y + 14 * s]));
  cc.stroke();
  cc.strokeStyle = edge ?? (up > 0.5 ? CYAN : RED_LINE);
  cc.lineWidth = 7 * s;
  line(cc, top);
  cc.stroke();
  for (const [part, k] of [[top.slice(0, Math.ceil(top.length / 3)), front], [top.slice(Math.floor(top.length / 2)), back]]) {
    if (k <= 0) continue;
    cc.strokeStyle = rgba(YELLOW_RGB, clamp(k));
    cc.shadowColor = YELLOW;
    cc.shadowBlur = 18;
    cc.lineWidth = 12 * s;
    line(cc, part);
    cc.stroke();
    cc.shadowBlur = 0;
  }
  cc.fillStyle = 'rgba(240, 246, 255, 0.94)';
  for (const [[x, y], h] of [[TOP_TEETH, 18], [LOW_TEETH, 17]]) {
    const [ax, ay] = P([x, y]), [bx, by] = P([x + 10, y + h]);
    cc.beginPath();
    cc.roundRect(ax, ay, bx - ax, by - ay, 4 * s);
    cc.fill();
  }
  const roof = catmull(ROOF.map(P), 4); // the roof of the mouth, dashed
  cc.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  cc.lineWidth = 5 * s;
  cc.beginPath();
  for (let i = 0; i < roof.length - 1; i++) if (i % 3 !== 2) { cc.moveTo(...roof[i]); cc.lineTo(...roof[i + 1]); }
  cc.stroke();
  cc.restore();
}

// The mouth lens on a camera (021's look, radius 100 picture px): the X-ray of his mouth with the tongue state
// { tip, body, front, back, edge, dim } inside; p opens it (0 to 1). A dim lens has no radar beam.
export function mouthLens(c, pic, cam, t, p, state, ring = CYAN_RGB) {
  const s = cam.k, P = (q) => toScreen(q, cam);
  lens(c, P(MOUTH), 100 * s, p, t, {
    show: (cc) => xrayPicture(cc, pic, cam),
    inside: (cc) => mouthInside(cc, P, s, state),
    ring,
    beam: !state.dim,
  });
}
// Sound waves from his throat (02-straight), facing forward, for a hum that starts at `from`: three rings that grow
// and fade, on 0 to 1.
export const LARYNX = [446, 700];
export function humWaves(c, cam, t, from, on) {
  if (on <= 0) return;
  const [x, y] = toScreen(LARYNX, cam), s = cam.k;
  c.save();
  c.lineCap = 'round';
  c.shadowColor = YELLOW;
  c.shadowBlur = 12;
  for (let i = 0; i < 3; i++) {
    const ph = ((((t - from) * 1.6 + i / 3) % 1) + 1) % 1, r = (24 + 70 * ph) * s;
    c.strokeStyle = rgba(YELLOW_RGB, on * (1 - ph) * 0.95);
    c.lineWidth = 5 * s * (1 - 0.5 * ph);
    c.beginPath();
    c.arc(x, y, r, -0.75, 0.75);
    c.stroke();
  }
  c.restore();
}
