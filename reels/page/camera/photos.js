// The photos the camera takes (reels/page/camera). A print is the picture at the shutter's moment with a white edge,
// made once on demand and then kept, so stills in any order match the video. After the shutter a print flies out of
// the viewfinder into the stack on the thumbnail or into the trash bin; dump() lays the good ones out at the end,
// each with its name and a green tick.

import { clamp, easeBack } from '/page/draw.js';
import { BOTTOM, TOP } from './viewfinder.js';

const ASPECT = (BOTTOM - TOP) / 1080, kept = new Map();

// The print `id`: drawFrame(ctx) draws a whole 1080 x 1920 frame's picture; the print keeps the viewfinder's part at
// half size.
export function print(id, drawFrame) {
  if (kept.has(id)) return kept.get(id);
  const full = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 });
  drawFrame(full.getContext('2d'));
  const h = BOTTOM - TOP, pic = Object.assign(document.createElement('canvas'), { width: 540, height: Math.round(h / 2) });
  pic.getContext('2d').drawImage(full, 0, TOP, 1080, h, 0, 0, 540, pic.height);
  kept.set(id, pic);
  return pic;
}

function badge(c, x, y, r, ok) {
  c.fillStyle = ok ? '#2FBF71' : '#FF3B30';
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#FFFFFF';
  c.lineWidth = r * 0.26;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.beginPath();
  if (ok) {
    c.moveTo(x - r * 0.45, y + r * 0.02);
    c.lineTo(x - r * 0.1, y + r * 0.36);
    c.lineTo(x + r * 0.48, y - r * 0.32);
  } else {
    c.moveTo(x - r * 0.38, y - r * 0.38);
    c.lineTo(x + r * 0.38, y + r * 0.38);
    c.moveTo(x + r * 0.38, y - r * 0.38);
    c.lineTo(x - r * 0.38, y + r * 0.38);
  }
  c.stroke();
}

// One print centred on x, y, its picture w wide, turned rot: a white edge (edge, part of w), a shadow, an optional
// name under the picture in Anton and a badge (ok true: a green tick, false: a red cross).
export function card(c, pic, { x, y, w, rot = 0, edge = 0.045, label = null, ok = null, alpha = 1 }) {
  const h = w * ASPECT, e = w * edge, foot = label ? w * 0.17 : e;
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.globalAlpha = alpha;
  c.shadowColor = 'rgba(0, 0, 0, 0.45)';
  c.shadowBlur = Math.min(60, w * 0.08);
  c.shadowOffsetY = Math.min(24, w * 0.03);
  c.fillStyle = '#FFFFFF';
  c.fillRect(-w / 2 - e, -h / 2 - e, w + 2 * e, h + e + foot);
  c.shadowColor = 'transparent';
  c.drawImage(pic, -w / 2, -h / 2, w, h);
  if (label) {
    c.fillStyle = '#0B0D10';
    c.font = `${Math.round(w * 0.115)}px Anton`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(label, 0, h / 2 + foot / 2 + 2, w);
  }
  if (ok !== null) badge(c, w / 2 - w * 0.07, -h / 2 + w * 0.07, w * 0.085, ok);
  c.restore();
}

const inOut = (p) => (p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2);

// A print on its way from filling the viewfinder (at `at`) down to [x, y, w, rot] in 0.45 s, along a small arc.
export function flight(c, pic, t, at, [tx, ty, tw, trot], opts = {}) {
  const p = clamp((t - at) / 0.45);
  if (p <= 0 || p >= 1) return;
  const e = inOut(p), y0 = (TOP + BOTTOM) / 2;
  card(c, pic, {
    ...opts, x: 540 + (tx - 540) * e, y: y0 + (ty - y0) * e - 140 * Math.sin(Math.PI * e), w: 1080 + (tw - 1080) * e,
    rot: trot * e, edge: 0.045 * clamp(p * 5),
  });
}

// The stack on the thumbnail at [x, y]: the prints that have landed, newest on top, each a little turned.
export function stack(c, pics, [x, y]) {
  pics.forEach((pic, i) => card(c, pic, { x: x + (i % 2 ? 5 : -5), y: y - 3 * i, w: 96, rot: [-0.14, 0.1, -0.05, 0.12, -0.08][i % 5] }));
}

// The photo dump: items [{ pic, label }] laid out two by two, flying in from [x, y] one after another from `at`.
export const DUMP = { w: 360, rows: [690, 1265], cols: [290, 790] };
export function dump(c, items, t, at, [fx, fy]) {
  items.forEach(({ pic, label }, i) => {
    const p = clamp((t - at - 0.09 * i) / 0.42);
    if (p <= 0) return;
    const k = easeBack(p), gx = DUMP.cols[i % 2], gy = DUMP.rows[i < 2 ? 0 : 1];
    card(c, pic, {
      x: fx + (gx - fx) * k, y: fy + (gy - fy) * k, w: 96 + (DUMP.w - 96) * Math.min(1, k),
      rot: [-0.05, 0.04, 0.035, -0.045][i % 4] * k, label, ok: true,
    });
  });
}
