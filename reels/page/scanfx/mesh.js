// The face-point mesh (scanfx.landmarks, moved here from 024's reel.js): points that pop in, each at its own time,
// and join their nearest neighbours; and when a scanner bar reaches each point.

import { CYAN, clamp, easeBack } from '/page/explain.js';
import { CYAN_RGB, WHITE_RGB, rgba } from '/page/scanfx/xray.js';

// scanfx.landmarks: each point pops in at its own time and joins its 3 nearest shown neighbours.
export function landmarks(c, pts, t, times, alpha = 0.9) {
  const shown = pts.map((p, i) => i).filter((i) => t >= times[i]);
  if (!shown.length || alpha <= 0) return;
  c.save();
  c.shadowColor = CYAN;
  c.shadowBlur = 12;
  c.strokeStyle = rgba(CYAN_RGB, (120 / 255) * alpha);
  c.lineWidth = 2;
  c.beginPath();
  for (const i of shown) {
    const near = shown.filter((j) => j !== i).map((j) => [Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]), j])
      .sort((a, b) => a[0] - b[0]).slice(0, 3);
    for (const [, j] of near) { c.moveTo(...pts[i]); c.lineTo(...pts[j]); }
  }
  c.stroke();
  c.lineWidth = 3;
  for (const i of shown) {
    const r = 7 * easeBack(clamp((t - times[i]) / 0.15));
    c.fillStyle = rgba(WHITE_RGB, alpha);
    c.strokeStyle = rgba(CYAN_RGB, alpha);
    c.beginPath();
    c.arc(pts[i][0], pts[i][1], Math.max(0, r), 0, Math.PI * 2);
    c.fill();
    c.stroke();
  }
  c.restore();
}
// When a scanner bar that runs from screen height y0 to y1 between at and at + dur, easing out (easeOut), reaches each
// point: easeOut's inverse. Points above y0 are there from the start (at - 1).
export const barTimes = (pts, { at = 0, dur, y0, y1 }) =>
  pts.map(([, py]) => (py < y0 ? at - 1 : at + dur * (1 - (1 - clamp((py - y0) / (y1 - y0))) ** (1 / 3))));
