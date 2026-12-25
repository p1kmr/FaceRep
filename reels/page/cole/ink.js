// The pen for things drawn in code beside Cole: flat colours, one hard-edged shadow and a dark brown outline, like his picture.

export const LINE = '#24140D', SKIN = '#F8BC99', SKIN_SHADE = '#E3A17E', SKIN_DEEP = '#C98360';
const KEPT = new Map();
/** An SVG path ('M0,0 L…'), made once. */
export const path = (d) => {
  if (typeof d !== 'string') return d;
  if (!KEPT.has(d)) KEPT.set(d, new Path2D(d));
  return KEPT.get(d);
};
/** One shape: its colour, then inside(c) clipped to it (the shadow, a light, stripes), then the outline over both. */
export function ink(c, d, { fill, line = 7, color = LINE, inside = null } = {}) {
  const p = path(d);
  c.save();
  c.lineJoin = c.lineCap = 'round';
  if (fill) { c.fillStyle = fill; c.fill(p); }
  if (inside) { c.save(); c.clip(p); inside(c); c.restore(); }
  if (line) { c.strokeStyle = color; c.lineWidth = line; c.stroke(p); }
  c.restore();
}
/** Paint without an outline (inside a shape), and a pen line. */
export const paint = (c, d, fill) => { c.fillStyle = fill; c.fill(path(d)); };
export function pen(c, d, width = 5, color = LINE) {
  c.save();
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke(path(d));
  c.restore();
}
/** Draws fn at (x, y), scaled, turned (radians), mirrored if kx is below 0. */
export function at(c, x, y, { k = 1, kx = k, ky = k, rot = 0 } = {}, fn) {
  c.save();
  c.translate(x, y);
  if (rot) c.rotate(rot);
  c.scale(kx, ky);
  fn(c);
  c.restore();
}
/** A number from 0 to 1 that is always the same for the same n: scattered things, never a random frame. */
export const rnd = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
/** Anton words flat on a thing (no box), their capitals centred on (x, y). Set by the baseline: Chrome's 'middle' puts Anton 0.15 of its size too high. */
export function letters(c, str, x, y, size, color, { maxW } = {}) {
  c.save();
  c.font = `${size}px Anton`;
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  c.fillStyle = color;
  c.fillText(str, x, y + size * 0.43, maxW); // half of Anton's capitals (0.86 of the size)
  c.restore();
}
