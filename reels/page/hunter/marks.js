// What 017-hunter-eyes draws on top of the guy's front picture: forehead creases, the bone around the eyes (an X-ray
// look), lock-on rings, the eyelid bracket, arrows under the lids, stray hairs and brow outlines. Points come from
// page/hunter/face.js (picture pixels) and reach the screen through the shot's camera (toScreen, cam.k).

import { CYAN, YELLOW, toScreen } from '/page/explain.js';
import { BROWS, CREASES, EYES, GLABELLA, LIDS, STRAYS, STRAYS_MIDDLE, THIN_ARCH } from '/page/hunter/face.js';

const RED = '#FF4A3D', TAU = Math.PI * 2;
const clamp = (x) => Math.min(1, Math.max(0, x));

// A smooth line through screen points (Catmull-Rom).
function spline(c, s) {
  c.moveTo(...s[0]);
  for (let i = 0; i < s.length - 1; i++) {
    const p0 = s[i - 1] ?? s[i], p1 = s[i], p2 = s[i + 1], p3 = s[i + 2] ?? p2;
    c.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
}
const screen = (pts, cam) => pts.map((p) => toScreen(p, cam));
const length = (s) => s.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - s[i][0], p[1] - s[i][1]), 0) * 1.1;
function glow(c, color, blur = 20) {
  c.strokeStyle = color;
  c.shadowColor = color;
  c.shadowBlur = blur;
  c.lineCap = 'round';
  c.lineJoin = 'round';
}

// Forehead creases while the brows are up (0-1): multiply, so they darken skin and vanish on hair. warn: a red glow.
export function creases(c, cam, amount, warn = 0) {
  if (amount <= 0.01) return;
  c.save();
  c.lineCap = 'round';
  for (const [x0, x1, y] of CREASES) {
    const w = x1 - x0, s = screen([[x0, y + 6], [x0 + w / 3, y - 6], [x0 + (2 * w) / 3, y - 6], [x1, y + 6]], cam);
    c.globalCompositeOperation = 'multiply';
    c.strokeStyle = `rgba(150, 92, 70, ${0.75 * amount})`;
    c.lineWidth = 3.2 * cam.k;
    c.beginPath();
    spline(c, s);
    c.stroke();
    c.globalCompositeOperation = 'screen';
    c.strokeStyle = `rgba(255, 228, 205, ${0.3 * amount})`;
    c.lineWidth = 1.5 * cam.k;
    c.beginPath();
    spline(c, s.map(([x, y2]) => [x, y2 + 3.5 * cam.k]));
    c.stroke();
    if (warn > 0) {
      c.globalCompositeOperation = 'source-over';
      glow(c, RED, 18);
      c.globalAlpha = 0.9 * warn * amount;
      c.lineWidth = 1.6 * cam.k;
      c.beginPath();
      spline(c, s);
      c.stroke();
      c.globalAlpha = 1;
      c.shadowBlur = 0;
    }
  }
  c.restore();
}

// The bone (0-1, drawn on): the brow ridge over both eyes and the two eye sockets, cyan, X-ray style.
export function bones(c, cam, amount, fade = 1) {
  if (amount <= 0 || fade <= 0) return;
  c.save();
  const ridge = screen([[178, 528], [245, 497], [330, 484], [433, 498], [536, 484], [621, 497], [690, 528]], cam);
  const sockets = EYES.map(([x, y]) => ({ at: toScreen([x, y + 8], cam), rx: 98 * cam.k, ry: 70 * cam.k }));
  for (const [width, alpha] of [[14, 0.22], [5, 1]]) {
    glow(c, CYAN, 26);
    c.lineWidth = width;
    c.globalAlpha = alpha * fade * clamp(amount * 3);
    const L = length(ridge);
    c.setLineDash([L * amount, L]);
    c.beginPath();
    spline(c, ridge);
    c.stroke();
    for (const { at, rx, ry } of sockets) {
      const L2 = Math.PI * (rx + ry);
      c.setLineDash([L2 * amount, L2]);
      c.beginPath();
      c.ellipse(at[0], at[1], rx, ry, 0, -Math.PI / 2, 1.5 * Math.PI);
      c.stroke();
    }
  }
  c.restore();
}

// Rings that lock onto both eyes: lock 0 (wide, turned) to 1 (on the eye).
export function lockOn(c, cam, lock, alpha = 1) {
  if (alpha <= 0) return;
  c.save();
  glow(c, CYAN, 22);
  c.globalAlpha = alpha;
  c.lineWidth = 5;
  for (const eye of EYES) {
    const [x, y] = toScreen(eye, cam), r = 80 * cam.k * (1 + 2.2 * (1 - lock)), turn = 1.6 * (1 - lock);
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.stroke();
    for (let i = 0; i < 4; i++) {
      const a = turn + (i * Math.PI) / 2;
      c.beginPath();
      c.moveTo(x + Math.cos(a) * (r - 16), y + Math.sin(a) * (r - 16));
      c.lineTo(x + Math.cos(a) * (r + 26), y + Math.sin(a) * (r + 26));
      c.stroke();
    }
  }
  c.restore();
}

// How much upper eyelid shows: a cyan bracket over each upper lid, just inside the outer corner, from under the brow
// (which rises with brows) down to the lid line. Returns the left one's middle on screen, for a chip's leader.
export function lidBracket(c, cam, brows, alpha) {
  let left = null;
  for (const [ex, side] of [[EYES[0][0] - 34, -1], [EYES[1][0] + 34, 1]]) {
    const [x, top] = toScreen([ex, 519 - 19 * brows], cam), [, bottom] = toScreen([ex, LIDS.upper - 1], cam);
    left ??= [x, (top + bottom) / 2];
    if (alpha <= 0) continue;
    c.save();
    glow(c, CYAN, 16);
    c.globalAlpha = alpha;
    c.lineWidth = 6;
    const w = 7 * cam.k * side;
    c.beginPath();
    c.moveTo(x + w, top);
    c.lineTo(x, top);
    c.lineTo(x, bottom);
    c.lineTo(x + w, bottom);
    c.stroke();
    c.restore();
  }
  return left;
}

// Up-arrows under both eyes while the lower lids lift: two chevrons each, drifting up.
export function lidArrows(c, cam, t, alpha) {
  if (alpha <= 0) return;
  c.save();
  glow(c, CYAN, 16);
  c.lineWidth = 6;
  for (const [ex] of EYES) {
    for (let i = 0; i < 2; i++) {
      const p = (t * 1.6 + i / 2) % 1, [x, y] = toScreen([ex, 628 - 14 * p], cam), w = 16 * cam.k, h = 7 * cam.k;
      c.globalAlpha = alpha * Math.sin(p * Math.PI);
      c.beginPath();
      c.moveTo(x - w, y + h);
      c.lineTo(x, y);
      c.lineTo(x + w, y + h);
      c.stroke();
    }
  }
  c.restore();
}

// Stray hairs (show 0-1), then cleaned (clean 0-1): the ones between the brows go first, then the rest, each with a
// small sparkle as it goes.
export function strays(c, cam, show, clean) {
  if (show <= 0) return;
  c.save();
  c.lineCap = 'round';
  const M = STRAYS_MIDDLE, rest = STRAYS.length - M;
  STRAYS.forEach(([x, y, a, len], i) => {
    const gone = i < M ? (i / M) * 0.45 : 0.55 + ((i - M) / rest) * 0.4;
    if (clean < gone) { // a fine hair, thicker at the root: two strokes, the brow's dark brown
      const at = (f, bend) => toScreen([x + Math.sin(a) * len * f + Math.cos(a) * bend, y - Math.cos(a) * len * f + Math.sin(a) * bend], cam);
      c.strokeStyle = `rgba(52, 34, 23, ${0.88 * show})`;
      for (const [to, width] of [[1, 0.8], [0.55, 1.5]]) {
        c.lineWidth = width * cam.k;
        c.beginPath();
        c.moveTo(...at(0, 0));
        c.quadraticCurveTo(...at(to / 2, 1.6 * to), ...at(to, 0.8 * to));
        c.stroke();
      }
    } else if (clean < gone + 0.12) {
      const p = (clean - gone) / 0.12, [sx, sy] = toScreen([x, y - len / 2], cam), r = 14 * cam.k * (1 - p) + 4;
      c.fillStyle = YELLOW;
      c.shadowColor = YELLOW;
      c.shadowBlur = 14;
      c.globalAlpha = 1 - p;
      c.beginPath();
      for (let k = 0; k < 8; k++) {
        const rr = k % 2 ? r * 0.28 : r, ang = (k * Math.PI) / 4;
        c.lineTo(sx + Math.cos(ang) * rr, sy + Math.sin(ang) * rr);
      }
      c.fill();
      c.globalAlpha = 1;
      c.shadowBlur = 0;
    }
  });
  c.restore();
}

// The zone to clean: a dashed yellow box between the brows (0-1).
export function middleZone(c, cam, alpha) {
  if (alpha <= 0) return;
  const [x, y] = toScreen(GLABELLA, cam), w = 64 * cam.k, h = 62 * cam.k;
  c.save();
  glow(c, YELLOW, 16);
  c.globalAlpha = alpha;
  c.lineWidth = 5;
  c.setLineDash([16, 12]);
  c.beginPath();
  c.roundRect(x - w / 2, y - h / 2, w, h, 14);
  c.stroke();
  c.restore();
}

// Brow outlines, drawn on (0-1): 'thick' traces each brow's full shape in yellow; 'thin' draws an over-plucked high
// arch in red, with a cross over each.
export function browShape(c, cam, kind, amount) {
  if (amount <= 0) return;
  c.save();
  glow(c, kind === 'thick' ? YELLOW : RED, 18);
  c.lineWidth = 5;
  for (let b = 0; b < 2; b++) {
    const s = kind === 'thick'
      ? screen([...BROWS[b].top.map(([x, y]) => [x, y - 7]), ...BROWS[b].bottom.slice().reverse().map(([x, y]) => [x, y + 7]), [BROWS[b].top[0][0], BROWS[b].top[0][1] - 7]], cam)
      : screen(THIN_ARCH[b], cam);
    c.setLineDash([18, 12]);
    c.globalAlpha = clamp(amount * 1.5);
    c.beginPath();
    spline(c, s.slice(0, Math.max(2, Math.ceil(s.length * amount))));
    c.stroke();
    if (kind === 'thin' && amount >= 1) {
      const [px, py] = s[2], r = 22;
      c.setLineDash([]);
      c.lineWidth = 9;
      c.beginPath();
      c.moveTo(px - r, py - r - 30);
      c.lineTo(px + r, py + r - 30);
      c.moveTo(px + r, py - r - 30);
      c.lineTo(px - r, py + r - 30);
      c.stroke();
      c.lineWidth = 5;
    }
  }
  c.restore();
}
