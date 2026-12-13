// What 019-jawline draws on top of the guy's pictures: a glowing trace along his jaw, an arc in the jaw's corner, a
// camera viewfinder, light from above, a flash bloom, and the platysma (the muscle at the front of the neck, red like
// in the app's Chin Lift drawing). Points come from page/jaw/face.js (picture pixels) and reach the screen through
// the shot's camera (toScreen, cam.k).

import { YELLOW, toScreen } from '/page/explain.js';
import { TURN_COLLAR, TURN_CORNER, TURN_FIBER_TOP, TURN_JAW, TURN_NECK } from '/page/jaw/face.js';

const TAU = Math.PI * 2;
const clamp = (x) => Math.min(1, Math.max(0, x));
const lerp = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];

// The point a fraction u along a line through pts, and the piece of the line from fraction a to b.
function along(pts, u) {
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let left = lens.reduce((x, y) => x + y, 0) * clamp(u);
  for (let i = 0; i < lens.length; i++) {
    if (left <= lens[i]) return { at: lerp(pts[i], pts[i + 1], lens[i] ? left / lens[i] : 0), i };
    left -= lens[i];
  }
  return { at: pts.at(-1), i: pts.length - 2 };
}
function piece(pts, a, b) {
  const s = along(pts, a), e = along(pts, b);
  return [s.at, ...pts.slice(s.i + 1, e.i + 1), e.at];
}
// A smooth line through screen points (Catmull-Rom).
function spline(c, s) {
  c.moveTo(...s[0]);
  for (let i = 0; i < s.length - 1; i++) {
    const p0 = s[i - 1] ?? s[i], p1 = s[i], p2 = s[i + 1], p3 = s[i + 2] ?? p2;
    c.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
}

// A glowing line along the jaw (picture points pts), shown from fraction `from` to `to` of its length: draw it on by
// raising `to`, wipe it away by raising `from`.
export function jawTrace(c, cam, pts, { from = 0, to = 1, color = YELLOW, alpha = 1, width = 7 } = {}) {
  if (to - from < 0.005 || alpha <= 0) return;
  const s = piece(pts, from, to).map((p) => toScreen(p, cam));
  c.save();
  c.globalAlpha = alpha;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.strokeStyle = color;
  c.shadowColor = color;
  c.shadowBlur = 26;
  c.lineWidth = width;
  c.beginPath();
  spline(c, s);
  c.stroke();
  c.shadowBlur = 0;
  c.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  c.lineWidth = width * 0.35;
  c.beginPath();
  spline(c, s);
  c.stroke();
  c.fillStyle = '#FFFFFF'; // a bright dot at the moving end
  c.beginPath();
  c.arc(...s.at(-1), width * 1.1, 0, TAU);
  c.fill();
  c.restore();
}

// An arc in the corner of his jaw in the turned picture, between the edge up to the ear and the edge to the chin.
export function cornerArc(c, cam, amount, alpha = 1) {
  if (amount <= 0 || alpha <= 0) return;
  const [x, y] = toScreen(TURN_JAW[TURN_CORNER], cam);
  const up = toScreen(TURN_JAW[0], cam), on = toScreen(TURN_JAW[8], cam);
  const a0 = Math.atan2(up[1] - y, up[0] - x), a1 = Math.atan2(on[1] - y, on[0] - x);
  let d = a0 - a1; // the corner's own angle, the short way round
  while (d > Math.PI) d -= TAU;
  while (d < -Math.PI) d += TAU;
  const r = 46 * cam.k ** 0.5, end = a1 + d * clamp(amount);
  c.save();
  c.globalAlpha = alpha;
  c.fillStyle = 'rgba(255, 210, 51, 0.2)'; // the corner's wedge, lightly filled
  c.beginPath();
  c.moveTo(x, y);
  c.arc(x, y, r, a1, end, d < 0);
  c.closePath();
  c.fill();
  c.strokeStyle = YELLOW;
  c.shadowColor = YELLOW;
  c.shadowBlur = 18;
  c.lineWidth = 6;
  c.lineCap = 'round';
  c.beginPath();
  c.arc(x, y, r, a1, end, d < 0);
  c.stroke();
  c.restore();
}

// A camera viewfinder over the frame: white corner brackets, a centre cross and a blinking red REC dot.
export function viewfinder(c, t, alpha) {
  if (alpha <= 0) return;
  c.save();
  c.globalAlpha = alpha;
  c.strokeStyle = '#FFFFFF';
  c.lineWidth = 7;
  c.lineCap = 'round';
  c.shadowColor = 'rgba(0, 0, 0, 0.5)';
  c.shadowBlur = 8;
  const [l, r, top, bottom, arm] = [70, 1010, 560, 1560, 90];
  for (const [x, y, dx, dy] of [[l, top, 1, 1], [r, top, -1, 1], [l, bottom, 1, -1], [r, bottom, -1, -1]]) {
    c.beginPath();
    c.moveTo(x + dx * arm, y);
    c.lineTo(x, y);
    c.lineTo(x, y + dy * arm);
    c.stroke();
  }
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(540 - 26, 1060);
  c.lineTo(540 + 26, 1060);
  c.moveTo(540, 1060 - 26);
  c.lineTo(540, 1060 + 26);
  c.stroke();
  if (Math.floor(t * 2) % 2 === 0) {
    c.fillStyle = '#FF3B30';
    c.beginPath();
    c.arc(l + 40, bottom + 52, 13, 0, TAU);
    c.fill();
  }
  c.restore();
}

// Warm light streaming down from the top of the frame (0-1): light from above. Soft beams, gone by mid-frame.
export function raysFromAbove(c, amount) {
  if (amount <= 0) return;
  c.save();
  c.globalCompositeOperation = 'screen';
  c.filter = 'blur(26px)';
  const g = c.createLinearGradient(0, 0, 0, 900);
  g.addColorStop(0, `rgba(255, 214, 160, ${0.42 * amount})`);
  g.addColorStop(1, 'rgba(255, 214, 160, 0)');
  c.fillStyle = g;
  for (const [x, w] of [[300, 170], [560, 240], [820, 150]]) { // three soft beams, slightly slanted
    c.beginPath();
    c.moveTo(x - w / 2, -40);
    c.lineTo(x + w / 2, -40);
    c.lineTo(x + w * 0.9 - 50, 900);
    c.lineTo(x - w * 0.9 - 50, 900);
    c.closePath();
    c.fill();
  }
  c.restore();
}

// A white flash bloom from the camera at screen point (x, y), 0-1: front light.
export function bloom(c, amount, [x, y]) {
  if (amount <= 0) return;
  c.save();
  c.globalCompositeOperation = 'screen';
  const g = c.createRadialGradient(x, y, 0, x, y, 900);
  g.addColorStop(0, `rgba(255, 255, 255, ${0.55 * amount})`);
  g.addColorStop(0.5, `rgba(235, 242, 255, ${0.18 * amount})`);
  g.addColorStop(1, 'rgba(235, 242, 255, 0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 1080, 1920);
  c.restore();
}

// The platysma on the turned picture: a thin red sheet from the jaw down to the collar, a soft glow with fine fibers,
// drawn on from the jaw down (amount 0-1), like the red muscle in the app's Chin Lift drawing.
export function platysma(c, cam, amount, alpha = 1) {
  if (amount <= 0 || alpha <= 0) return;
  const sheet = TURN_NECK.map((p) => toScreen(p, cam));
  const ys = sheet.map((p) => p[1]), top = Math.min(...ys), bottom = Math.max(...ys);
  const outline = (pts = sheet) => {
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
    c.closePath();
  };
  const back = TURN_NECK.length - 3; // the sheet's last three points: its back edge, in the middle of the neck
  const room = sheet.map((p, i) => (i >= back ? [p[0] - 60 * cam.k, p[1]] : p)); // room for the glow behind it
  c.save();
  c.beginPath();
  c.rect(0, 0, 1080, top + (bottom - top + 40 * cam.k) * clamp(amount));
  c.clip();
  outline(room);
  c.clip();
  c.globalAlpha = alpha;
  c.filter = `blur(${6 * cam.k}px)`; // the glow, soft at its back edge
  c.globalCompositeOperation = 'multiply';
  c.fillStyle = 'rgb(255, 150, 140)';
  outline();
  c.fill();
  c.globalCompositeOperation = 'screen';
  c.fillStyle = 'rgba(255, 45, 35, 0.4)';
  outline();
  c.fill();
  c.filter = 'none';
  outline();
  c.clip();
  c.lineCap = 'round';
  for (let i = 0; i <= 44; i++) { // fibers from the jaw down to the collar, bowing a little toward the shoulder
    const u = i / 44, a = toScreen(along(TURN_FIBER_TOP, u).at, cam), b = toScreen(along(TURN_COLLAR, u).at, cam);
    const m = [(a[0] + b[0]) / 2 - (22 + 8 * Math.sin(i * 2.3)) * cam.k, (a[1] + b[1]) / 2];
    c.strokeStyle = `rgba(255, ${100 + Math.round(50 * Math.abs(Math.sin(i * 1.7)))}, 90, ${0.3 + 0.25 * Math.abs(Math.sin(i * 3.1))})`;
    c.lineWidth = (0.8 + 0.7 * Math.abs(Math.sin(i * 1.3))) * cam.k;
    c.beginPath();
    c.moveTo(...a);
    c.quadraticCurveTo(...m, ...b);
    c.stroke();
  }
  c.restore();
}
