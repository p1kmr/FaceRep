// The scanner sweep (scanfx.sweep, moved here from 024's reel.js): a bar going down the frame that wipes the X-ray
// on above it, with a cyan trail, a glow, a white core and sparks.

import { CYAN_RGB, WHITE_RGB, rgba } from '/page/scanfx/xray.js';

// A small seeded random, so the sparks are the same in every render.
// Park-Miller; the seed is folded into 1..2147483646 first (the outro's bar starts above the frame, so y + 7 can be
// negative, and a negative seed gave negative spark sizes).
export const seeded = (seed) => {
  seed = (Math.abs(Math.round(seed)) % 2147483646) + 1;
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
};
// scanfx.sweep: the bar at screen height y going down; the X-ray shows above it (show(c) draws it), a cyan trail
// fades behind it, a wide glow, a white core and sparks riding it.
export function sweep(c, y, show, alpha = 1) {
  if (y > 0) {
    c.save();
    c.beginPath();
    c.rect(0, 0, 1080, Math.min(1920, y));
    c.clip();
    show(c);
    c.restore();
  }
  if (alpha <= 0 || y > 1980) return;
  c.save();
  for (let i = 0; i < 220; i += 6) {
    c.fillStyle = rgba(CYAN_RGB, (70 / 255) * (1 - i / 220) ** 2 * alpha);
    c.fillRect(0, y - i - 6, 1080, 6);
  }
  for (const [w, a] of [[34, 50], [18, 90], [8, 170]]) {
    c.fillStyle = rgba(CYAN_RGB, (a / 255) * alpha);
    c.fillRect(0, y - w, 1080, 2 * w);
  }
  c.fillStyle = rgba(WHITE_RGB, alpha);
  c.fillRect(0, y - 3, 1080, 6);
  const rnd = seeded(Math.round(y) + 7);
  for (let i = 0; i < 26; i++) {
    const x = rnd() * 1080, off = (rnd() - 0.5) * 28, s = 2 + rnd() * 4;
    c.fillStyle = rgba(WHITE_RGB, (0.47 + rnd() * 0.53) * alpha);
    c.beginPath();
    c.arc(x, y + off, s, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}
