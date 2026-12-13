// A digital glitch over the whole frame (reels/page/camera): for amount 0-1 the red and blue channels split
// sideways and a few bands of rows jump left or right, as a camera feed breaking up. seed picks the bands (a
// frame's number, say), so the same frame always glitches the same way.

export function glitch(c, amount, seed) {
  if (amount <= 0.01) return;
  const w = c.canvas.width, h = c.canvas.height;
  const img = c.getImageData(0, 0, w, h), src = new Uint8ClampedArray(img.data), out = img.data;
  let x = (seed * 7919 + 104729) % 233280;
  const rnd = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  const bands = Array.from({ length: 8 }, () => ({ y: rnd() * h, h: 16 + rnd() * 140, dx: Math.round((rnd() - 0.5) * 220 * amount) }));
  const split = Math.round(22 * amount);
  const at = (row, col) => (row * w + Math.min(w - 1, Math.max(0, col))) * 4;
  for (let y = 0; y < h; y++) {
    const band = bands.find((b) => y >= b.y && y < b.y + b.h), shift = band ? band.dx : 0;
    for (let col = 0; col < w; col++) {
      const o = (y * w + col) * 4, base = col - shift;
      out[o] = src[at(y, base - split)];
      out[o + 1] = src[at(y, base) + 1];
      out[o + 2] = src[at(y, base + split) + 2];
    }
  }
  c.putImageData(img, 0, 0);
}
