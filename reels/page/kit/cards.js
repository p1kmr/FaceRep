// Two pictures of him beside each other: cards, their labels, the blurred him behind them, and his mirror image (037).

import { clamp } from '/page/explain.js';
import { INK, WHITE, eb } from '/page/kit/base.js';
import { picture, view, vignette } from '/page/kit/camera.js';

const canvasOf = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const FLIPPED = new Map(), BEHIND = new Map();

// The picture as a mirror shows it: left and right swapped (made once for each picture).
export function flipped(pic) {
  if (!FLIPPED.has(pic)) {
    const w = pic.naturalWidth || pic.width, h = pic.naturalHeight || pic.height, v = canvasOf(w, h), c = v.getContext('2d');
    c.translate(w, 0);
    c.scale(-1, 1);
    c.drawImage(pic, 0, 0);
    FLIPPED.set(pic, v);
  }
  return FLIPPED.get(pic);
}
// Him dark and blurred, filling the frame behind the cards (01-front; made once).
export function backdrop(c, pic) {
  if (!BEHIND.has(pic)) {
    const v = canvasOf(1080, 1920), b = v.getContext('2d');
    picture(b, pic, view(864, 1536, 433, 700, 1.25), 'blur(26px) brightness(0.42) saturate(0.9)');
    vignette(b, 0.6);
    BEHIND.set(pic, v);
  }
  c.drawImage(BEHIND.get(pic), 0, 0);
}
// The camera of a card at [x, y, w, h]: picture point (fx, fy) in its middle.
export const cardCam = ([x, y, w, h], { k, fx = 433, fy }) => ({ fx, fy, sx: x + w / 2, sy: y + h / 2, k });
// A picture in a rounded card. glow 0 to 1 lights the ring up, dim 0 to 1 darkens the card.
// filter: a picture's own grade instead of the reels' dark one.
export function card(c, pic, box, at, { ring = WHITE, r = 44, line = 8, glow = 0, dim = 0, filter } = {}) {
  c.save();
  c.shadowColor = 'rgba(0, 0, 0, 0.6)';
  c.shadowBlur = 50;
  c.shadowOffsetY = 18;
  c.fillStyle = INK;
  c.beginPath();
  c.roundRect(...box, r);
  c.fill();
  c.shadowColor = 'transparent';
  c.clip();
  picture(c, pic, cardCam(box, at), filter);
  c.fillStyle = `rgba(5, 8, 14, ${0.62 * dim})`;
  c.fillRect(...box);
  c.restore();
  c.save();
  c.globalAlpha = 1 - 0.5 * dim;
  c.strokeStyle = c.shadowColor = ring;
  c.shadowBlur = 60 * glow;
  c.lineWidth = line + 6 * glow;
  c.beginPath();
  c.roundRect(...box, r);
  c.stroke();
  c.restore();
}
// A label in a rounded box, centred on (x, y); k 0 to 1 pops it in; back: written as a mirror shows it.
export function pill(c, str, x, y, { size = 50, bg = 'rgba(6, 16, 28, 0.92)', fg = WHITE, back = false, k = 1 } = {}) {
  if (k <= 0) return;
  c.save();
  c.translate(x, y);
  c.scale((back ? -1 : 1) * eb(k), eb(k));
  c.globalAlpha *= clamp(k * 2);
  c.font = `${size}px Anton`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const w = c.measureText(str).width + size * 1.36, h = size * 1.5;
  c.fillStyle = bg;
  c.beginPath();
  c.roundRect(-w / 2, -h / 2, w, h, h * 0.28);
  c.fill();
  c.fillStyle = fg;
  c.fillText(str, 0, size * 0.05);
  c.restore();
}
