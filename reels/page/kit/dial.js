// The hold timer or rep counter beside the title, and the rep timing it counts.

import { CYAN, YELLOW, clamp, easeOut } from '/page/explain.js';
import { WHITE, eb } from '/page/kit/base.js';

// A dial beside the title: a dark disc, a ring that fills (fill 0 to 1), a big number and a small line under it (a
// hold timer: '12', 'HOLD'; a rep counter: '7/10', 'REPS'). A kick of scale when the number changes (changedAt) and
// one yellow burst when it is done (doneAt).
export function dial(c, t, { x = 948, y = 300, r = 82, big, small, fill, changedAt = null, doneAt = null, color = CYAN, at = -1 }) {
  if (t < at) return;
  const since = doneAt == null ? -1 : t - doneAt;
  if (since >= 0 && since < 0.45) {
    const k = easeOut(since / 0.45);
    c.save();
    c.strokeStyle = c.shadowColor = YELLOW;
    c.shadowBlur = 22;
    c.globalAlpha = 1 - k;
    c.lineWidth = 12 * (1 - k) + 2;
    c.beginPath();
    c.arc(x, y, r + 90 * k, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  }
  const kick = changedAt == null ? 0 : 1 - clamp((t - changedAt) / 0.12);
  const grow = eb((t - at) / 0.25);
  if (grow <= 0.02) return;
  c.save();
  c.translate(x, y);
  c.scale(grow * (1 + 0.08 * kick), grow * (1 + 0.08 * kick));
  c.fillStyle = 'rgba(6, 16, 28, 0.84)';
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fill();
  c.lineWidth = 12;
  c.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  c.beginPath();
  c.arc(0, 0, r - 12, 0, Math.PI * 2);
  c.stroke();
  if (fill > 0) {
    c.strokeStyle = c.shadowColor = color;
    c.shadowBlur = 14;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(0, 0, r - 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(fill));
    c.stroke();
    c.shadowBlur = 0;
  }
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = WHITE;
  c.font = `${Math.round(r * 0.78)}px Anton`;
  c.fillText(big, 0, -r * 0.12, r * 1.5);
  c.font = `bold ${Math.round(r * 0.26)}px Menlo, "SF Mono", monospace`;
  c.fillStyle = color;
  c.fillText(small, 0, r * 0.48);
  c.restore();
}
// n reps spread over [a, b]: { n: reps started (0..n), k: 0 → 1 → 0 inside the current rep, changedAt }.
export function reps(t, a, b, n) {
  const x = clamp((t - a) / (b - a)) * n, i = Math.min(n - 1, Math.floor(x));
  const started = t < a ? 0 : Math.min(n, i + 1);
  return { n: started, k: t < a || t >= b ? 0 : Math.sin(Math.PI * (x - i)), changedAt: started ? a + ((started - 1) / n) * (b - a) : null };
}
