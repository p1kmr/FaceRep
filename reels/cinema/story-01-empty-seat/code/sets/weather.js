// What is outside the windows: a street in the rain, or in the sun. Painted for every frame, soft, because the window is out of focus.
import { dice } from '../engine/ease.js';
import { picture } from '../engine/pictures.js';

/** go: how far the bus has driven. sun: 0 rain to 1 morning. */
export function street({ key, t, sun = 0, w = 420, h = 260, go = t * 60, rect, glow = 1, mode = 'floor', drops = 1 }) {
  return picture({ key: `street ${key} ${t.toFixed(3)} ${sun}`, w, h, rect, glow, mode, draw: (c) => (sun > 0.5 ? morning(c, w, h, go) : rain(c, w, h, t, go, drops)) });
}
function blob(c, x, y, r, color, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${color},${a})`); g.addColorStop(0.6, `rgba(${color},${a * 0.55})`); g.addColorStop(1, `rgba(${color},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
function rain(c, w, h, t, go, drops) {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#8FA3B8'); g.addColorStop(0.5, '#5F748A'); g.addColorStop(1, '#2F3D4E');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  const d = dice(5);
  for (let i = 0; i < 9; i++) { const bw = 40 + d() * 70, x = ((d() * w * 1.6 + go * 0.5) % (w * 1.6)) - 100, top = h * (0.05 + d() * 0.4); c.fillStyle = `rgba(${40 + d() * 26},${54 + d() * 26},${72 + d() * 26},0.62)`; c.fillRect(x, top, bw, h); }
  for (let i = 0; i < 16; i++) { const x = ((d() * w * 1.7 + go * (0.7 + 0.5 * d())) % (w * 1.7)) - 120, y = h * (0.35 + d() * 0.5), warm = d(); blob(c, x, y, 10 + d() * 22, warm > 0.62 ? '255,196,120' : warm > 0.4 ? '255,96,72' : '190,220,255', 0.55); }
  if (!drops) return;
  // drops sit on the glass; some run down and pull a clear line behind them
  for (let i = 0; i < 150; i++) { const x = d() * w, y = d() * h, r = 0.8 + d() * d() * 3.2; c.fillStyle = 'rgba(225,238,250,0.55)'; c.beginPath(); c.arc(x, y - r * 0.2, r, 0, 7); c.fill(); c.fillStyle = 'rgba(28,40,54,0.42)'; c.beginPath(); c.arc(x, y + r * 0.45, r * 0.7, 0, 7); c.fill(); }
  for (let i = 0; i < 22; i++) { const x = d() * w, v = 40 + d() * 90, y = ((d() * h * 1.6 + t * v) % (h * 1.6)) - h * 0.2, wob = (yy) => x + Math.sin(yy * 0.06 + i) * 3; const s = c.createLinearGradient(0, y - 80, 0, y); s.addColorStop(0, 'rgba(200,218,236,0)'); s.addColorStop(1, 'rgba(210,226,242,0.6)'); c.strokeStyle = s; c.lineWidth = 1.8; c.beginPath(); for (let q = -80; q <= 0; q += 8) c.lineTo(wob(y + q), y + q); c.stroke(); c.fillStyle = 'rgba(238,246,252,0.85)'; c.beginPath(); c.ellipse(wob(y), y, 2.4, 3.6, 0, 0, 7); c.fill(); }
}
function morning(c, w, h, go) {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#CFE6F7'); g.addColorStop(0.45, '#FFF0CE'); g.addColorStop(1, '#F2C98A');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  const d = dice(8);
  for (let i = 0; i < 9; i++) { const bw = 40 + d() * 60, x = ((d() * w * 1.6 + go * 0.5) % (w * 1.6)) - 100, top = h * (0.18 + d() * 0.34); c.fillStyle = `rgba(${226 + d() * 20},${186 + d() * 24},${146 + d() * 30},0.75)`; c.fillRect(x, top, bw, h); }
  for (let i = 0; i < 14; i++) { const x = ((d() * w * 1.7 + go * (0.9 + 0.3 * d())) % (w * 1.7)) - 120; blob(c, x, h * (0.5 + d() * 0.35), 26 + d() * 34, d() > 0.4 ? '120,160,84' : '214,190,92', 0.8); }
  blob(c, w * 0.62, h * 0.2, h * 0.8, '255,246,214', 0.9);
}
