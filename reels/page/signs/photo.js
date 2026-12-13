// Instant-photo cards of a picture (020-three-signs: his face in the mirror and for real) and a green check.

import { clamp, easeBack } from '/page/draw.js';

const TAU = Math.PI * 2;
export const GREEN = '#2FBF71';

// A green check in a circle, popped in (0-1).
export function checkBadge(c, x, y, pop, r = 54) {
  if (pop <= 0) return;
  const k = easeBack(clamp(pop));
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  c.shadowColor = 'rgba(0, 0, 0, 0.25)';
  c.shadowBlur = 16;
  c.fillStyle = GREEN;
  c.beginPath();
  c.arc(0, 0, r, 0, TAU);
  c.fill();
  c.shadowColor = 'transparent';
  c.strokeStyle = '#FFFFFF';
  c.lineWidth = r * 0.22;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(-r * 0.42, 0);
  c.lineTo(-r * 0.1, r * 0.32);
  c.lineTo(r * 0.45, -r * 0.3);
  c.stroke();
  c.restore();
}

// An instant photo of part of a picture (crop [sx, sy, sw, sh]), mirrored or not, centred on x, y, the picture w wide,
// turned rot, with a label in its white strip. dim 0-1 greys it; ring 0-1 a green frame and a check.
export function photoCard(c, pic, { x, y, w, crop, rot = 0, scale = 1, mirror = false, label = '', dim = 0, ring = 0, alpha = 1 }) {
  if (alpha <= 0) return;
  const [sx, sy, sw, sh] = crop, ph = (w * sh) / sw, pad = Math.round(w * 0.06), foot = Math.round(w * 0.22);
  const H = pad + ph + foot, top = -H / 2 + pad;
  c.save();
  c.globalAlpha = alpha;
  c.translate(x, y);
  c.rotate(rot);
  c.scale(scale, scale);
  if (ring > 0) {
    c.save();
    c.globalAlpha = alpha * clamp(ring);
    c.shadowColor = GREEN;
    c.shadowBlur = 40;
    c.strokeStyle = GREEN;
    c.lineWidth = 14;
    c.beginPath();
    c.roundRect(-w / 2 - pad - 12, -H / 2 - 12, w + 2 * pad + 24, H + 24, 28);
    c.stroke();
    c.restore();
  }
  c.shadowColor = 'rgba(20, 30, 60, 0.35)';
  c.shadowBlur = 40;
  c.shadowOffsetY = 16;
  c.fillStyle = '#FFFFFF';
  c.beginPath();
  c.roundRect(-w / 2 - pad, -H / 2, w + pad * 2, H, 18);
  c.fill();
  c.shadowColor = 'transparent';
  c.save();
  c.beginPath();
  c.rect(-w / 2, top, w, ph);
  c.clip();
  if (mirror) c.scale(-1, 1);
  c.drawImage(pic, sx, sy, sw, sh, -w / 2, top, w, ph);
  c.restore();
  if (dim > 0) {
    c.fillStyle = `rgba(90, 100, 120, ${0.5 * clamp(dim)})`;
    c.fillRect(-w / 2, top, w, ph);
  }
  c.fillStyle = '#16181C';
  c.font = `${Math.round(foot * 0.6)}px Anton`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(label, 0, top + ph + foot / 2 + 2);
  if (ring > 0) checkBadge(c, w / 2 + pad - 8, -H / 2 + 8, ring);
  c.restore();
}
