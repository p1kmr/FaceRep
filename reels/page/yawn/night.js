// Where 058 happens: a park at night. Then the video player that shows he is in a video, the alarm on his jaw, a snail, and a caption that yawns.

import { clamp } from '/page/explain.js';
import { WHITE, eb, eo, mix } from '/page/kit/base.js';
import { LINE, at, ink, letters, paint, pen, rnd } from '/page/cole/ink.js';

export function park(c, t) {
  const g = c.createLinearGradient(0, 0, 0, 1500);
  [[0, '#1A2352'], [0.5, '#33428A'], [1, '#6474BE']].forEach(([a, col]) => g.addColorStop(a, col));
  c.fillStyle = g; c.fillRect(-200, -200, 1480, 2320);
  for (let i = 0; i < 34; i++) { c.globalAlpha = 0.45 + 0.4 * Math.sin(t * 2 + i * 1.7); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(rnd(i) * 1080, rnd(i + 50) * 900, 2.5 + 3 * rnd(i + 90), 0, 7); c.fill(); }
  c.globalAlpha = 1;
  for (const [x, r] of [[-20, 170], [150, 120], [960, 150], [1100, 180], [830, 100]]) ink(c, new Path2D(`M${x - r},1260 C${x - r * 1.3},${1260 - r * 1.2} ${x - r * 0.5},${1250 - r * 2} ${x},${1250 - r * 1.9} C${x + r * 0.5},${1250 - r * 2} ${x + r * 1.3},${1260 - r * 1.2} ${x + r},1260 Z`), { fill: '#27356B', line: 7, color: '#141B3E' });
  ink(c, 'M-200,1240 C200,1196 800,1196 1280,1240 V2100 H-200 Z', { fill: '#2F6B4F', line: 8, inside: () => paint(c, 'M-200,1420 C300,1370 800,1370 1280,1430 V2100 H-200 Z', '#265A42') });
}
/** A video player's bar over the frame, with the reel's own time in it. */
export function player(c, t, total, p) {
  if (p <= 0) return;
  const y = 1436 + 90 * (1 - eo(p)), x0 = 176, x1 = 884, x = mix(x0, x1, clamp(t / total)), at60 = (s) => `0:${String(Math.floor(s)).padStart(2, '0')}`;
  c.save();
  c.globalAlpha = clamp(p * 2);
  ink(c, (() => { const q = new Path2D(); q.roundRect(60, y - 56, 868, 112, 34); return q; })(), { fill: '#17191F', line: 7 });
  for (const m of [0, 1]) { c.fillStyle = WHITE; c.fillRect(100 + m * 26, y - 26, 15, 52); }
  c.lineCap = 'round';
  for (const [to, w, col] of [[x1, 16, '#565B66'], [x, 16, '#E5322D']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0 + 6, y - 14); c.lineTo(to, y - 14); c.stroke(); }
  c.fillStyle = '#E5322D'; c.beginPath(); c.arc(x, y - 14, 20, 0, 7); c.fill();
  letters(c, `${at60(t)} / ${at60(total)}`, 262, y + 32, 38, WHITE);
  letters(c, 'YOU ARE HERE', clamp(x, 420, 760), y + 32, 38, '#FFD233');
  c.restore();
}
/** The alarm: a lamp that turns, on a sign. */
export function alarm(c, t, x, y, p) {
  if (p <= 0) return;
  at(c, x, y, { k: eb(p) }, () => {
    const on = 0.5 + 0.5 * Math.sin(t * 26);
    for (const m of [-1, 1]) { c.fillStyle = `rgba(255, 70, 50, ${0.16 + 0.3 * on})`; c.beginPath(); c.moveTo(0, -120); c.lineTo(m * 700, -270 - 40 * on); c.lineTo(m * 700, 10 + 40 * on); c.closePath(); c.fill(); }
    ink(c, 'M-58,-76 V-120 C-58,-196 58,-196 58,-120 V-76 Z', { fill: on > 0.5 ? '#FF5A46' : '#C5241F', line: 8, inside: () => paint(c, 'M-40,-126 C-38,-160 -20,-168 -8,-168 V-84 H-40 Z', 'rgba(255, 255, 255, 0.45)') });
    ink(c, 'M-84,-86 H84 V-54 H-84 Z', { fill: '#565B66', line: 7 });
    ink(c, 'M-330,-58 H330 V62 H-330 Z', { fill: '#1B2230', line: 8 });
    letters(c, 'YAWN DETECTED', 0, 4, 92, on > 0.35 ? '#FF6A50' : '#FFD233', { maxW: 620 });
  });
}
/** A snail that crosses when nothing else happens. */
export function snail(c, t, x, y, k = 1) {
  const s = 1 + 0.07 * Math.sin(t * 5);
  at(c, x, y, { k }, () => {
    at(c, 0, 0, { kx: s, ky: 1 }, () => ink(c, 'M-110,0 C-60,-26 40,-30 84,-34 C90,-70 104,-96 126,-92 C152,-86 148,-40 130,-14 C124,-2 116,0 100,0 Z', { fill: '#E8C38A', line: 7, inside: () => paint(c, 'M-120,-6 H160 V-20 C60,-8 -40,-12 -120,-4 Z', '#C99C5D') }));
    for (const m of [0, 1]) { pen(c, `M${124 * s + m * 14},-84 L${130 * s + m * 26},-126`, 15); pen(c, `M${124 * s + m * 14},-84 L${130 * s + m * 26},-126`, 7, '#E8C38A'); c.fillStyle = LINE; c.beginPath(); c.arc(130 * s + m * 26, -128, 14, 0, 7); c.fill(); c.fillStyle = WHITE; c.beginPath(); c.arc(130 * s + m * 26, -128, 8, 0, 7); c.fill(); }
    ink(c, 'M-76,-62 a62,60 0 1,0 124,0 a62,60 0 1,0 -124,0 Z', { fill: '#C9673F', line: 7, inside: () => paint(c, 'M10,-130 C50,-80 40,-30 -10,0 H70 V-130 Z', '#A34C2A') });
    pen(c, 'M-14,-60 C-14,-76 10,-76 10,-56 C10,-32 -36,-30 -38,-62 C-38,-98 28,-100 32,-58', 7);
  });
}
/** "to the end?", whose o yawns. o 0 to 1. */
export function endCaption(c, p, o, { y = 1545, size = 86 } = {}) {
  if (p <= 0) return;
  c.save();
  c.translate(540, y); const k = 0.9 + 0.1 * eo(p); c.scale(k, k); c.globalAlpha = clamp(p * 2);
  c.font = `800 ${size}px "Avenir Next", "Helvetica Neue", Arial, sans-serif`; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.textAlign = 'left';
  const r = mix(size * 0.27, size * 0.62, o), ry = mix(size * 0.28, size * 0.82, o), a = c.measureText('t').width, b = c.measureText('the end?').width, gap = size * 0.24, w = a + 2 * r + gap + b + 24, x0 = -w / 2;
  const word = (s, x, dy = 0) => { c.strokeStyle = 'rgba(8, 10, 16, 0.92)'; c.lineWidth = size * 0.2; c.strokeText(s, x, dy); c.fillStyle = '#FFD233'; c.fillText(s, x, dy); };
  word('t', x0); word('the end?', x0 + a + 2 * r + gap + 24);
  const cx = x0 + a + r + 11, cy = size * 0.065 + 10 * o;
  const ring = new Path2D(); ring.ellipse(cx, cy, r, ry, 0, 0, 7);
  c.strokeStyle = 'rgba(8, 10, 16, 0.92)'; c.lineWidth = size * 0.36; c.stroke(ring);
  c.fillStyle = o > 0.1 ? '#5A1C1A' : '#0B0D13'; c.fill(ring);
  if (o > 0.1) { c.save(); c.clip(ring); c.fillStyle = '#F07C7C'; c.beginPath(); c.ellipse(cx, cy + ry * 0.8, r * 0.8, ry * 0.55, 0, 0, 7); c.fill(); c.restore(); }
  c.strokeStyle = '#FFD233'; c.lineWidth = size * 0.17; c.stroke(ring);
  if (o > 0.25) for (const m of [-1, 1]) { const ex = cx + m * r * 0.62, ey = cy - ry - 26; for (const [lw, col] of [[18, 'rgba(8, 10, 16, 0.92)'], [8, '#FFD233']]) pen(c, `M${ex - 14},${ey - 4} Q${ex},${ey + 12} ${ex + 14},${ey - 4}`, lw, col); }
  c.restore();
}
