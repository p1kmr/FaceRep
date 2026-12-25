// A day on the slopes, on Cole's own pictures: his skin goes pink, flat, all but where the ski goggles sat. Only the colour changes, on skin
// pixels alone (hair, brows, eyes and teeth keep theirs), so his line and his face stay as they are. No sore look: one flat cartoon tint.

import { clamp } from '/page/explain.js';
import { paint, path } from '/page/cole/ink.js';

// Picture px (864 x 1536): the goggles on his face, and the strap to the edge of his head, over his ears.
export const RIM = 'M214,528 C212,494 236,480 288,476 C380,470 486,470 578,476 C630,480 654,494 652,528 C658,574 652,630 628,666 C606,698 540,706 504,690 C478,678 460,650 433,650 C406,650 388,678 362,690 C326,706 260,698 238,666 C214,630 208,574 214,528 Z';
export const STRAP = ['M222,512 L140,466 L140,540 L222,588 Z', 'M644,512 L728,466 L728,540 L644,588 Z'];
const MADE = new Map();
const PINK = [0.985, 0.63, 0.66], PALE = [255, 236, 222];

/** pic with sunburnt skin and a pale goggle mark: made once. */
export function burnt(pic) {
  if (MADE.has(pic)) return MADE.get(pic);
  const w = pic.naturalWidth || pic.width, h = pic.naturalHeight || pic.height, make = () => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const out = make(), c = out.getContext('2d'), m = make(), mc = m.getContext('2d');
  paint(mc, RIM, '#FFFFFF');
  STRAP.forEach((d) => paint(mc, d, '#FFFFFF'));
  c.drawImage(pic, 0, 0);
  const im = c.getImageData(0, 0, w, h), d = im.data, mark = mc.getImageData(0, 0, w, h).data;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const r = d[i], g = d[i + 1], b = d[i + 2], skin = clamp((r - 118) / 60) * clamp((r - b - 34) / 26), k = mark[i + 3] / 255;
    if (!skin) continue;
    const pink = [r * PINK[0], g * PINK[1], b * PINK[2]], pale = [r + (PALE[0] - r) * 0.5, g + (PALE[1] - g) * 0.5, b + (PALE[2] - b) * 0.5];
    for (let j = 0; j < 3; j++) d[i + j] += ((pink[j] * (1 - k) + pale[j] * k) - d[i + j]) * skin;
  }
  c.putImageData(im, 0, 0);
  MADE.set(pic, out);
  return out;
}
/** The mark plays it is still glass: a light that slides over the pale skin, p 0 to 1. Picture px. */
export function gleam(c, p) {
  if (p <= 0 || p >= 1) return;
  const x = -80 + 1000 * p;
  c.save();
  c.clip(path(RIM));
  c.globalAlpha *= 0.8;
  for (const [dx, wide] of [[0, 62], [92, 22]]) paint(c, new Path2D(`M${x + dx},460 l${wide},0 l-90,260 l${-wide},0 Z`), '#FFFFFF');
  c.restore();
}
