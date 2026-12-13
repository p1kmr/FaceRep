// The camera on a picture: view() frames it, picture() draws it in the darker grade, vignette() darkens the edges.

import { camera, clamp } from '/page/explain.js';
import { GRADE } from '/page/kit/base.js';

// view(w, h, x, y, z): a w x h picture z times closer than "fills the frame", centred on its point (x, y) but never
// past its edges. sx: the frame point it centres on (270 or 810 for half a split frame).
export function view(w, h, x, y, z = 1, { sx = 540, half = 540 } = {}) {
  const k = (1080 / w) * z, hw = half / k, hh = 960 / k;
  return { fx: clamp(x, hw, w - hw), fy: clamp(y, hh, h - hh), sx, k };
}
export const picture = (c, pic, cam, filter = GRADE) => camera(c, cam, () => {
  c.filter = filter;
  c.drawImage(pic, 0, 0);
  c.filter = 'none';
});
export function vignette(c, dark = 0.55) {
  const g = c.createRadialGradient(540, 900, 420, 540, 960, 1300);
  g.addColorStop(0, 'rgba(3, 5, 9, 0)');
  g.addColorStop(1, `rgba(3, 5, 9, ${dark})`);
  c.fillStyle = g;
  c.fillRect(-300, -300, 1680, 2520); // past the frame, so a push or a tip never leaves an edge undarkened
}
