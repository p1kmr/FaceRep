// The color that lies on a head like paint: freckles, a soft red, stubble, and the short faded hair at the sides. Drawn once per
// person, laid round the head. White leaves the skin as it is; a color multiplies it.
import { dice } from '../engine/ease.js';
import { skinAt } from './head.js';
import { rootsOf } from './locks.js';
const W = 2000, H = 1000, RECT = [-Math.PI, -1.2, 2 * Math.PI, 2.6]; // radians: once round, from the neck to over the hair
export function paintFace(who, picture) { return picture({ key: `face ${who.name} ${who.look ?? ''} ${who.cut ?? ''}`, mode: 'head', w: W, h: H, rect: RECT, draw: (c) => draw(c, who) }); }
function draw(c, who) {
  const X = (a) => ((a - RECT[0]) / RECT[2]) * W, Y = (b) => (1 - (b - RECT[1]) / RECT[3]) * H, u = W / RECT[2], d = dice(who.seed ?? 7); // u: pixels in a radian
  c.fillStyle = '#FFFFFF';
  c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'multiply';
  const cloud = (a, b, rx, ry, color, k) => { c.save(); c.translate(X(a), Y(b)); c.scale(rx * u, ry * u); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${color},${k})`); g.addColorStop(0.55, `rgba(${color},${k * 0.5})`); g.addColorStop(1, `rgba(${color},0)`); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore(); };
  who.redness?.forEach(([a, b, r, k]) => cloud(a, b, r, r * 0.8, '244,150,134', k));
  if (who.shade) { // a beard's shade: jaw, chin and over the lip
    for (let i = 0; i < 5200; i++) { const s = d() > 0.5 ? 1 : -1, a = s * d() * 1.35, low = -0.62 - 0.02 * Math.abs(a) + 0.46 * Math.max(0, Math.abs(a) - 0.62) ** 1.2, b = d() < 0.16 && Math.abs(a) < 0.3 ? -0.475 - d() * 0.06 : low - d() * 0.42; if (Math.abs(a) < 0.24 && b > -0.70 && b < -0.53) continue; c.fillStyle = `rgba(96,72,62,${0.34 * who.shade})`; c.fillRect(X(a), Y(b), 1.3, 2.4); }
    cloud(0, -0.9, 0.7, 0.3, '176,156,150', 0.55 * who.shade); for (const s of [-1, 1]) cloud(s * 0.85, -0.62, 0.42, 0.34, '176,156,150', 0.55 * who.shade); cloud(0, -0.5, 0.26, 0.05, '176,156,150', 0.5 * who.shade);
  }
  if (who.tired) for (const s of [-1, 1]) cloud(s * 0.42, -0.2, 0.24, 0.10, '168,128,160', who.tired);
  if (who.cut) { // the skin under his hair: a soft dark round each root, so the hair begins softly
    const n = parseInt(who.hair[0].slice(1), 16), rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(46 + v * 0.7));
    for (const q of rootsOf(who, who.cut)) { const a = Math.atan2(q.x, -q.z), b = Math.atan2(q.y, Math.hypot(q.x, q.z)), r = 2.2 + 1.6 * d(); c.fillStyle = `rgba(${rgb},${(0.07 + 0.24 * q.into) * (1 - 0.72 * q.bare)})`; c.beginPath(); c.ellipse(X(a), Y(b), r * 1.2, r * 1.6, 0, 0, 7); c.fill(); }
  } else if (who.fade) sides(c, who, X, Y, u, d);
  const at = skinAt(who); // his spots: a soft red round, never more than that
  who.spots?.forEach(([x, y, r]) => { const [a, b, z] = at(x, y).at, h = Math.atan2(a, -z), v = Math.atan2(b, Math.hypot(a, z)); cloud(h, v, r * 0.22, r * 0.21, '246,168,154', 0.75); cloud(h, v, r * 0.11, r * 0.105, '242,150,138', 0.6); });
  for (let i = 0; i < (who.freckles ?? 0); i++) {
    const s = i % 2 ? 1 : -1, nose = i % 7 === 0, a = nose ? (d() - 0.5) * 0.3 : s * (0.18 + (d() + d()) * 0.30), b = nose ? -0.2 - d() * 0.13 : -0.25 - (d() + d()) * 0.11, q = (0.0045 + 0.006 * d() * d()) * u;
    c.fillStyle = `rgba(${204 + d() * 18},${150 + d() * 20},${118 + d() * 16},${0.35 + d() * 0.35})`;
    c.beginPath(); c.ellipse(X(a), Y(b), q, q * (0.75 + d() * 0.3), d() * 3, 0, 7); c.fill();
  }
  c.globalCompositeOperation = 'source-over';
  // a soft red has only so many steps in a picture: a little noise hides them, or the brush would draw every step as a ring
  const im = c.getImageData(0, 0, W, H), p = im.data; let s = 12345;
  for (let i = 0; i < p.length; i += 4) { s = (s * 1664525 + 1013904223) >>> 0; const n = ((s >>> 16) & 1023) / 1023 * 5 - 2.5; for (let q = 0; q < 3; q++) p[i + q] = p[i + q] === 255 && n > -1 ? 255 : p[i + q] + n; }
  c.putImageData(im, 0, 0);
}
/** Clippered sides: dark under the top hair, thinner and thinner toward the ear and the neck. */
function sides(c, who, X, Y, u, d) {
  const n = parseInt(who.hair[0].slice(1), 16), rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(38 + v * 0.75));
  for (const s of [-1, 1]) {
    const edge = [[0.98, 0.86], [1.02, 0.60], [1.10, 0.46], [1.22, 0.36], [1.25, 0.10], [1.27, -0.10], [1.36, -0.11], [1.44, 0.16], [1.62, 0.22], [1.86, 0.10], [1.98, -0.25], [2.2, -0.46], [Math.PI + 0.05, -0.50], [Math.PI + 0.05, 1.3], [0.98, 1.3]];
    c.save(); c.beginPath(); edge.forEach(([a, b], i) => (i ? c.lineTo : c.moveTo).call(c, X(s * a), Y(b))); c.closePath();
    c.save(); c.shadowColor = `rgb(${rgb})`; c.shadowBlur = 9; const g = c.createLinearGradient(0, Y(0.75), 0, Y(-0.5)); g.addColorStop(0, `rgba(${rgb},0.96)`); g.addColorStop(0.45, `rgba(${rgb},0.74)`); g.addColorStop(0.75, `rgba(${rgb},0.42)`); g.addColorStop(1, `rgba(${rgb},0.12)`); c.fillStyle = g; c.fill(); c.restore();
    c.clip();
    for (let i = 0; i < 9000; i++) { const a = s * (0.95 + d() * 2.25), b = -0.5 + d() * 1.4, k = Math.min(1, Math.max(0, (b + 0.5) / 1.0)); c.fillStyle = d() > 0.45 ? `rgba(${rgb.map((v) => v * 0.6)},${0.25 + 0.4 * k})` : `rgba(255,240,226,${0.10})`; c.fillRect(X(a), Y(b), 1.2, 4 + d() * 5); }
    c.restore();
  }
  void u;
}
