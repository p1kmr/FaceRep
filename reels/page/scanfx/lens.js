// The X-ray lens (scanfx.lens, moved here from 024's reel.js): a round window onto the X-ray, with a grid, a radar
// beam, the anatomy inside, a glowing ring, turning ticks, a yellow progress arc and a label.

import { YELLOW, clamp, easeBack } from '/page/explain.js';
import { hudTag } from '/page/scanfx/hud.js';
import { CYAN_RGB, WHITE_RGB, rgba } from '/page/scanfx/xray.js';

// scanfx.lens: a round X-ray window at screen (cx, cy), radius r, opening with a spring over p (0 to 1). Inside: the
// X-ray of that spot (show), a faint grid, a radar beam turning with t, and inside(c) for anatomy; round it a thick
// glowing ring, a thin outer ring with ticks that turn, a yellow progress arc and a label. beam: false leaves out the
// radar wedge and its line (022's cheekbones).
export function lens(c, [cx, cy], r, p, t, { show, inside = null, progress = 0, ring = CYAN_RGB, label = null, beam = true }) {
  const k = easeBack(clamp(p));
  if (k <= 0.02) return;
  const R = r * k;
  c.save();
  c.globalAlpha = clamp(p * 2);
  c.shadowColor = 'rgba(0, 4, 12, 0.6)'; // a dark halo so the window lifts off the picture
  c.shadowBlur = 28;
  c.fillStyle = 'rgba(0, 4, 12, 0.6)';
  c.beginPath();
  c.arc(cx, cy, R + 8, 0, Math.PI * 2);
  c.fill();
  c.shadowBlur = 0;
  c.save();
  c.beginPath();
  c.arc(cx, cy, R, 0, Math.PI * 2);
  c.clip();
  show(c);
  c.strokeStyle = rgba(CYAN_RGB, 28 / 255);
  c.lineWidth = 1;
  c.beginPath();
  for (let g = -R; g <= R; g += 26) { c.moveTo(cx + g, cy - R); c.lineTo(cx + g, cy + R); c.moveTo(cx - R, cy + g); c.lineTo(cx + R, cy + g); }
  c.stroke();
  const ang = ((t * 200) % 360) * Math.PI / 180;
  for (let i = 0; i < (beam ? 14 : 0); i++) { // the radar wedge, brightest at its leading edge
    c.fillStyle = rgba(CYAN_RGB, (60 / 255) * (1 - i / 14));
    c.beginPath();
    c.moveTo(cx, cy);
    c.arc(cx, cy, R, ang - (i + 1) * 0.0524, ang - i * 0.0524);
    c.closePath();
    c.fill();
  }
  if (beam) {
    c.strokeStyle = rgba(WHITE_RGB, 150 / 255);
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(cx, cy);
    c.lineTo(cx + Math.cos(ang) * R, cy + Math.sin(ang) * R);
    c.stroke();
  }
  if (inside) {
    c.shadowColor = 'rgba(255, 90, 79, 0.8)';
    c.shadowBlur = 18;
    inside(c);
    c.shadowBlur = 0;
  }
  c.restore();
  c.shadowColor = rgba(ring, 1);
  for (const blur of [20, 10]) { // the glow, twice, then the ring itself
    c.shadowBlur = blur;
    c.strokeStyle = rgba(ring, 1);
    c.lineWidth = 7;
    c.beginPath();
    c.arc(cx, cy, R, 0, Math.PI * 2);
    c.stroke();
  }
  c.shadowBlur = 0;
  const R2 = R + 16;
  c.strokeStyle = rgba(ring, 120 / 255);
  c.lineWidth = 2;
  c.beginPath();
  c.arc(cx, cy, R2, 0, Math.PI * 2);
  c.stroke();
  c.strokeStyle = rgba(ring, 200 / 255);
  c.beginPath();
  for (let i = 0; i < 36; i++) {
    const a = (i * 10 - t * 40) * Math.PI / 180, ln = i % 3 === 0 ? 14 : 7;
    c.moveTo(cx + Math.cos(a) * R2, cy + Math.sin(a) * R2);
    c.lineTo(cx + Math.cos(a) * (R2 + ln), cy + Math.sin(a) * (R2 + ln));
  }
  c.stroke();
  if (progress > 0) {
    c.strokeStyle = YELLOW;
    c.shadowColor = YELLOW;
    c.shadowBlur = 16;
    c.lineWidth = 10;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(cx, cy, R + 34, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(progress));
    c.stroke();
    c.shadowBlur = 0;
  }
  if (label && p > 0.5) hudTag(c, [cx, cy - R - 58], label, rgba(ring, 1));
  c.restore();
}
