// Two relit copies of the guy's front picture (019-jawline art/01-front.png), made once, in picture pixels. Only the
// light changes; nothing in the picture moves, so a shot can crossfade them over the picture.
//   flat: flat front light, like a phone flash: brighter and flatter, the shadow under the jaw filled in and the jaw's
//         drawn edge softened, so the jaw blends into the neck;
//   top:  light from above: the top of the face lit, a deep shadow under the jaw, so its edge stands out.
//   const { flat, top } = relit(img['01-front']);

import { FRONT_JAW, FRONT_LIT, FRONT_NECK } from '/page/jaw/face.js';

const W = 864, H = 1536;
const UNDER = FRONT_JAW.slice(2, -2); // the jaw from one corner round the chin to the other
const blank = () => Object.assign(document.createElement('canvas'), { width: W, height: H });
let cache = null;

function path(c, pts) {
  c.beginPath();
  c.moveTo(...pts[0]);
  for (const p of pts.slice(1)) c.lineTo(...p);
}
// The part of the picture below the jaw's edge.
function clipBelowJaw(c) {
  c.beginPath();
  c.moveTo(0, FRONT_JAW[0][1]);
  for (const p of FRONT_JAW) c.lineTo(...p);
  c.lineTo(W, FRONT_JAW.at(-1)[1]);
  c.lineTo(W, H);
  c.lineTo(0, H);
  c.closePath();
  c.clip();
}
// A soft band along the jaw, below its edge: strongest right under the edge, fading down the neck and out toward the
// sides of the neck. Drawn onto c with the blend op.
function band(c, color, width, blur, op) {
  const layer = blank(), l = layer.getContext('2d');
  clipBelowJaw(l);
  l.filter = `blur(${blur}px)`;
  l.strokeStyle = color;
  l.lineWidth = width;
  l.lineJoin = 'round';
  l.lineCap = 'round';
  path(l, UNDER);
  l.stroke();
  l.filter = 'none';
  l.globalCompositeOperation = 'destination-in';
  const [x0, x1] = FRONT_NECK, g = l.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, 'rgba(0, 0, 0, 0)');
  g.addColorStop(0.12, 'rgba(0, 0, 0, 1)');
  g.addColorStop(0.88, 'rgba(0, 0, 0, 1)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  l.fillStyle = g;
  l.fillRect(0, 0, W, H);
  c.save();
  c.globalCompositeOperation = op;
  c.drawImage(layer, 0, 0);
  c.restore();
}
function glow(c, x, y, r, rgb, a) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb}, ${a})`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}

function flatLight(img) {
  const out = blank(), c = out.getContext('2d');
  c.filter = 'brightness(1.12) contrast(0.78) saturate(0.82)';
  c.drawImage(img, 0, 0);
  c.filter = 'none';
  band(c, 'rgb(84, 66, 54)', 190, 34, 'screen'); // the shadow under the jaw, filled with light
  band(c, 'rgb(36, 28, 22)', 60, 10, 'screen');
  // The jaw's drawn edge, softened: a blurred copy, kept only along the edge.
  const soft = blank(), s = soft.getContext('2d');
  s.filter = 'blur(5px)';
  s.drawImage(out, 0, 0);
  s.filter = 'blur(5px)';
  s.globalCompositeOperation = 'destination-in';
  s.lineWidth = 24;
  s.lineJoin = 'round';
  s.lineCap = 'round';
  path(s, UNDER);
  s.stroke();
  c.drawImage(soft, 0, 0);
  // The flash: a white bloom on the middle of the face and a cool tint.
  c.globalCompositeOperation = 'screen';
  glow(c, 432, 660, 360, '255, 255, 255', 0.2);
  c.fillStyle = 'rgba(190, 210, 240, 0.06)';
  c.fillRect(0, 0, W, H);
  return out;
}

function topLight(img) {
  const out = blank(), c = out.getContext('2d');
  c.filter = 'contrast(1.1) saturate(1.06) brightness(0.94)';
  c.drawImage(img, 0, 0);
  c.filter = 'none';
  band(c, 'rgb(134, 108, 102)', 260, 46, 'multiply'); // the neck falls into shade
  band(c, 'rgb(104, 82, 78)', 80, 12, 'multiply'); // and the deepest shadow sits right under the edge
  c.globalCompositeOperation = 'screen';
  for (const [x, y, r] of FRONT_LIT) glow(c, x, y, r, '255, 226, 190', 0.2);
  c.globalCompositeOperation = 'multiply'; // the bottom of the frame darker, away from the light
  const g = c.createLinearGradient(0, 1050, 0, H);
  g.addColorStop(0, 'rgba(255, 255, 255, 1)');
  g.addColorStop(1, 'rgba(120, 120, 130, 1)');
  c.fillStyle = g;
  c.fillRect(0, 1050, W, H - 1050);
  return out;
}

export function relit(img) {
  cache ??= { flat: flatLight(img), top: topLight(img) };
  return cache;
}
