// Pixel warps for the camera reels (reels/page/camera), on a canvas made with willReadFrequently: a wide lens up
// close (the middle of a circle magnified, so the nose looks bigger) and a camera from below or a little above (the
// bottom of the frame bigger and the top smaller, or the other way). They read the pixels, sample them again with
// bilinear filtering and write them back, so every render is the same.

// Bilinear sample of src (RGBA, w x h) at (x, y), written into out at index o.
function sample(src, w, h, x, y, out, o) {
  x = x < 0 ? 0 : x > w - 1.001 ? w - 1.001 : x;
  y = y < 0 ? 0 : y > h - 1.001 ? h - 1.001 : y;
  const x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0;
  const i = (y0 * w + x0) * 4, j = i + w * 4;
  for (let ch = 0; ch < 4; ch++) {
    const a = src[i + ch] + (src[i + 4 + ch] - src[i + ch]) * fx;
    const b = src[j + ch] + (src[j + 4 + ch] - src[j + ch]) * fx;
    out[o + ch] = a + (b - a) * fy;
  }
}

// The wide lens: inside the circle (cx, cy, r) the picture is magnified most at the centre, 1.3 times for k 1 (a
// selfie from a foot away makes the nose look about 30% wider), fading to none at the circle's edge.
export function bulge(c, { cx, cy, r, k }) {
  if (k <= 0.001) return;
  const x0 = Math.max(0, Math.floor(cx - r)), y0 = Math.max(0, Math.floor(cy - r));
  const x1 = Math.min(c.canvas.width, Math.ceil(cx + r)), y1 = Math.min(c.canvas.height, Math.ceil(cy + r));
  const w = x1 - x0, h = y1 - y0;
  if (w <= 2 || h <= 2) return;
  const img = c.getImageData(x0, y0, w, h), src = new Uint8ClampedArray(img.data), out = img.data;
  const a = (1 - 1 / 1.3) * k, lx = cx - x0, ly = cy - y0, r2 = r * r;
  for (let y = 0; y < h; y++) {
    const dy = y - ly;
    for (let x = 0; x < w; x++) {
      const dx = x - lx, d2 = dx * dx + dy * dy;
      if (d2 >= r2) continue;
      const rho = Math.sqrt(d2) / r, f = 1 - a * (1 - rho) * (1 - rho);
      sample(src, w, h, lx + dx * f, ly + dy * f, out, (y * w + x) * 4);
    }
  }
  c.putImageData(img, x0, y0);
}

// A camera from below (q > 0: the bottom of the frame bigger, the top smaller) or a little above (q < 0), about the
// row cy and the column cx. The scale changes by q for every 960 pixels down from cy, as a tilted picture does.
export function keystone(c, { cx = 540, cy = 960, q }) {
  if (Math.abs(q) < 0.002) return;
  const w = c.canvas.width, h = c.canvas.height, L = 960;
  const img = c.getImageData(0, 0, w, h), src = new Uint8ClampedArray(img.data), out = img.data;
  for (let y = 0; y < h; y++) {
    const disc = 1 + (2 * q * (y - cy)) / L;
    if (disc <= 0) {
      out.fill(0, y * w * 4, (y + 1) * w * 4);
      continue;
    }
    const u = (Math.sqrt(disc) - 1) / q, ys = cy + u * L, m = 1 + q * u; // the source row and its scale
    for (let x = 0; x < w; x++) sample(src, w, h, cx + (x - cx) / m, ys, out, (y * w + x) * 4);
  }
  c.putImageData(img, 0, 0);
}
