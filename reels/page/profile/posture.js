// Forward-head posture, made in code on a picture of a guy standing straight, seen from the side (from 014): his head
// slides forward over a leaning neck, and the soft skin under his chin fills the corner above his neck, with a crease
// under the chin bone: a double chin. Any amount from 0 (the picture as it is) to 1. Nothing else in the picture
// moves, so the two postures always line up and his head can glide between them.
//   const guy = posture(img, spec);   guy.draw(c, amount): the picture at that posture, in picture pixels
//                                     guy.at([x, y], amount): where a point of the straight picture went
// spec, in picture pixels: head [dx, dy], how far the head goes at amount 1; neck [top, base]: the head moves fully
// above top and not at all below base; chin { at, r, push }: the push under the jaw ([dx, dy] at `at`, none at r from
// it); shade, crease, light: lines on the straight picture, painted at amount 1 (the shadow under the chin bone, the
// crease in it, the light on top of the pouch).

import { clamp } from '/page/draw.js';

const LEVELS = 40; // the amounts between 0 and 1, each made once, when first drawn
const SHADOW = [172 / 255, 128 / 255, 108 / 255], LIGHT = [70 / 255, 52 / 255, 40 / 255];
const smooth = (x) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const bump = (d, sigma) => Math.exp(-(d * d) / (2 * sigma * sigma));

// Distance from (x, y) to a line through pts.
function toLine(x, y, pts) {
  let best = Infinity;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
    const dx = bx - ax, dy = by - ay;
    const f = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy));
    best = Math.min(best, Math.hypot(x - ax - f * dx, y - ay - f * dy));
  }
  return best;
}

export function posture(img, { head, neck: [top, base], chin, shade, crease, light }) {
  const W = img.naturalWidth, H = img.naturalHeight, rows = Math.min(H, Math.ceil(base));
  const read = Object.assign(document.createElement('canvas'), { width: W, height: H });
  const rc = read.getContext('2d', { willReadFrequently: true });
  rc.drawImage(img, 0, 0);
  const src = rc.getImageData(0, 0, W, H).data;
  const [cx, cy] = chin.at, r2 = chin.r * chin.r;
  const lines = [...shade, ...crease, ...light];
  const near = [Math.min(...lines.map((p) => p[0])) - 20, Math.min(...lines.map((p) => p[1])) - 20,
    Math.max(...lines.map((p) => p[0])) + 20, Math.max(...lines.map((p) => p[1])) + 20];
  const levels = new Map();

  // Where the pixel at (x, y) comes from in the straight picture, at amount a: undo the head's slide, then the push.
  function back(x, y, a, out = [0, 0]) {
    const w = smooth((base - y) / (base - top)) * a;
    const qx = x - head[0] * w, qy = y - head[1] * w;
    const d2 = ((qx - cx) ** 2 + (qy - cy) ** 2) / r2;
    const v = d2 < 1 ? (1 - d2) ** 2 * a : 0;
    out[0] = qx - chin.push[0] * v;
    out[1] = qy - chin.push[1] * v;
    return out;
  }

  // The rows above the neck's base at amount a (the rest of the picture is the same at every amount).
  function level(a) {
    const out = new ImageData(W, rows), px = out.data, from = [0, 0], rgb = [0, 0, 0];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < W; x++) {
        back(x + 0.5, y + 0.5, a, from);
        const sx = clamp(from[0] - 0.5, 0, W - 1.001), sy = clamp(from[1] - 0.5, 0, H - 1.001);
        const x0 = sx | 0, y0 = sy | 0, fx = sx - x0, fy = sy - y0;
        const i = (y0 * W + x0) * 4, j = i + W * 4, o = (y * W + x) * 4;
        for (let ch = 0; ch < 3; ch++) {
          const up = src[i + ch] + (src[i + 4 + ch] - src[i + ch]) * fx;
          const down = src[j + ch] + (src[j + 4 + ch] - src[j + ch]) * fx;
          rgb[ch] = up + (down - up) * fy;
        }
        if (sx > near[0] && sx < near[2] && sy > near[1] && sy < near[3]) {
          const skin = clamp((rgb[0] - rgb[2] - 12) / 14) * a; // never on the blue-grey background
          const dark = 0.35 * bump(toLine(sx, sy, shade), 5.6) * skin, fold = 0.59 * bump(toLine(sx, sy, crease), 1.5) * skin;
          const lit = 0.25 * bump(toLine(sx, sy, light), 4.4) * skin;
          for (let ch = 0; ch < 3; ch++) {
            const v = rgb[ch] * (1 - dark * (1 - SHADOW[ch])) * (1 - fold * (1 - SHADOW[ch]));
            rgb[ch] = v + lit * LIGHT[ch] * (255 - v);
          }
        }
        px[o] = rgb[0];
        px[o + 1] = rgb[1];
        px[o + 2] = rgb[2];
        px[o + 3] = 255;
      }
    }
    const canvas = Object.assign(document.createElement('canvas'), { width: W, height: rows });
    canvas.getContext('2d').putImageData(out, 0, 0);
    return canvas;
  }

  return {
    draw(c, amount) {
      c.imageSmoothingQuality = 'high';
      const n = Math.round(clamp(amount) * LEVELS);
      if (!n) return c.drawImage(img, 0, 0);
      if (!levels.has(n)) levels.set(n, level(n / LEVELS));
      c.drawImage(img, 0, 0);
      c.drawImage(levels.get(n), 0, 0);
    },
    at([x, y], amount) {
      const a = Math.round(clamp(amount) * LEVELS) / LEVELS;
      let px = x, py = y;
      for (let k = 0; k < 8; k++) {
        const [bx, by] = back(px, py, a);
        px += x - bx;
        py += y - by;
      }
      return [px, py];
    },
  };
}
