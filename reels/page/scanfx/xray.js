// The neon X-ray of a picture (reels/lib/scanfx.py's xray_of, moved here from 024's reel.js): navy soft tissue,
// every edge lit cyan to white, a bloom round the edges and fine scan lines. Also the scan's colours, which the
// other scanfx files share.

import { camera, clamp } from '/page/explain.js';

export const NAVY = [6, 18, 38], CYAN_RGB = [62, 216, 228], WHITE_RGB = [240, 252, 255];
export const rgba = ([r, g, b], a) => `rgba(${r}, ${g}, ${b}, ${a})`;
// A box blur of r px on a w x h float array, run twice (close to scanfx's Gaussian blur).
function blurred(a, w, h, r) {
  let src = a, dst = new Float32Array(a.length);
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < h; y++) { // across
      let sum = 0;
      for (let x = -r; x <= r; x++) sum += src[y * w + clamp(x, 0, w - 1)];
      for (let x = 0; x < w; x++) {
        dst[y * w + x] = sum / (2 * r + 1);
        sum += src[y * w + Math.min(w - 1, x + r + 1)] - src[y * w + Math.max(0, x - r)];
      }
    }
    [src, dst] = [dst, src];
    for (let x = 0; x < w; x++) { // down
      let sum = 0;
      for (let y = -r; y <= r; y++) sum += src[clamp(y, 0, h - 1) * w + x];
      for (let y = 0; y < h; y++) {
        dst[y * w + x] = sum / (2 * r + 1);
        sum += src[Math.min(h - 1, y + r + 1) * w + x] - src[Math.max(0, y - r) * w + x];
      }
    }
    [src, dst] = [dst, src];
  }
  return src;
}
// scanfx.xray_of: the picture as a scanner sees it, navy soft tissue, every edge lit cyan to white, a bloom round
// the edges and fine scan lines. Made once per picture, the picture's own size, so it zooms with the same camera.
const XRAYS = new Map();
export function xrayOf(pic) {
  if (XRAYS.has(pic)) return XRAYS.get(pic);
  const w = pic.naturalWidth || pic.width, h = pic.naturalHeight || pic.height; // a picture, or a canvas (023's lift)
  const cv = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const x = cv.getContext('2d', { willReadFrequently: true });
  x.drawImage(pic, 0, 0);
  const im = x.getImageData(0, 0, w, h), px = im.data, gray = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) gray[i] = (0.299 * px[4 * i] + 0.587 * px[4 * i + 1] + 0.114 * px[4 * i + 2]) / 255;
  const soft = blurred(gray, w, h, 1), sm = blurred(gray, w, h, 1), edges = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let i = y * w + 1; i < y * w + w - 1; i++) { // PIL's FIND_EDGES, clipped at 0
    const e = 8 * sm[i] - sm[i - 1] - sm[i + 1] - sm[i - w] - sm[i + w] - sm[i - w - 1] - sm[i - w + 1] - sm[i + w - 1] - sm[i + w + 1];
    edges[i] = clamp(e * 5.5);
  }
  const bloom = blurred(edges, w, h, 4);
  for (let i = 0; i < w * h; i++) {
    const v = clamp(0.02 + 0.13 * soft[i] + 0.95 * edges[i] + 0.75 * bloom[i]);
    const lo = clamp(v / 0.65) ** 1.4, hi = clamp((v - 0.6) / 0.4), dim = Math.floor(i / w) % 4 === 1 ? 0.78 : 1;
    for (let k = 0; k < 3; k++) {
      const base = NAVY[k] + (CYAN_RGB[k] - NAVY[k]) * lo;
      px[4 * i + k] = (base + (WHITE_RGB[k] - base) * hi) * dim;
    }
    px[4 * i + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  XRAYS.set(pic, cv);
  return cv;
}
export const xrayPicture = (c, pic, cam) => camera(c, cam, () => c.drawImage(xrayOf(pic), 0, 0));
