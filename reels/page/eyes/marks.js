// What 017-hunter-eyes draws over the close-up face (reels/page/eyes): the bone around the eyes as an X-ray, the ring
// of muscle around each eye (the app's red), a gauge for the lower lid, a pair of glasses that drops on, sparkles,
// and a camera's viewfinder (labels.js has the words and badges). Face-space marks take explain.js's camera; nothing
// is random.

import { clamp, easeBack, easeOut } from '/page/draw.js';
import { CYAN, YELLOW, camera, toScreen } from '/page/explain.js';

// The skull under the face as an X-ray: the bone glows pale cyan with the two eye sockets and the nose's opening
// dark, their rims bright, the cheekbones and the nose's bones, the eyeballs faint in the sockets. a: 0 to 1.
const SOCKET = (s) => new Path2D(`M ${s * 95} -70 C ${s * 150} -150 ${s * 380} -160 ${s * 470} -95 C ${s * 530} -40 ` +
  `${s * 520} 90 ${s * 455} 135 C ${s * 360} 185 ${s * 190} 175 ${s * 120} 135 C ${s * 70} 100 ${s * 60} -10 ${s * 95} -70 Z`);
const NOSE_HOLE = new Path2D('M 0 214 C -40 224 -80 300 -72 370 C -62 420 -22 432 0 402 C 22 432 62 420 72 370 C 80 300 40 224 0 214 Z');
export function orbit(c, cam, a) {
  if (a <= 0) return;
  c.save();
  c.globalAlpha = a;
  c.fillStyle = 'rgba(2, 10, 18, 0.74)';
  c.fillRect(0, 0, 1080, 1920);
  camera(c, cam, () => {
    const bone = new Path2D(), g = c.createRadialGradient(0, -120, 80, 0, -120, 780);
    bone.rect(-1000, -1000, 2000, 1700);
    for (const s of [-1, 1]) bone.addPath(SOCKET(s));
    bone.addPath(NOSE_HOLE);
    g.addColorStop(0, 'rgba(205, 242, 255, 0.36)');
    g.addColorStop(0.65, 'rgba(160, 225, 245, 0.17)');
    g.addColorStop(1, 'rgba(160, 225, 245, 0)');
    c.fillStyle = g;
    c.fill(bone, 'evenodd');
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.shadowColor = CYAN;
    c.shadowBlur = 22;
    c.strokeStyle = 'rgba(150, 220, 240, 0.35)'; // the eyeballs
    c.lineWidth = 3;
    for (const s of [-1, 1]) {
      c.beginPath();
      c.arc(s * 289, -4, 124, 0, Math.PI * 2);
      c.stroke();
    }
    c.strokeStyle = '#C4F6FF';
    c.lineWidth = 10;
    for (const s of [-1, 1]) c.stroke(SOCKET(s));
    c.lineWidth = 6;
    c.stroke(NOSE_HOLE);
    c.strokeStyle = 'rgba(196, 246, 255, 0.7)';
    c.lineWidth = 8;
    for (const s of [-1, 1]) {
      c.stroke(new Path2D(`M ${s * 140} 196 Q ${s * 360} 236 ${s * 620} 140`)); // the cheekbone
      c.stroke(new Path2D(`M ${s * 18} -92 L ${s * 40} 204`)); // the nose's bones
    }
  });
  c.restore();
}

// The ring of muscle round each eye (orbicularis oculi), drawn round from the top in the app's red. sweep: 0 to 1.
export function rings(c, cam, sweep, a = 1, pulse = 0) {
  if (sweep <= 0 || a <= 0) return;
  c.save();
  c.globalAlpha = a;
  camera(c, cam, () => {
    for (const s of [-1, 1]) {
      const from = -Math.PI / 2, to = from + s * sweep * Math.PI * 2;
      c.lineCap = 'round';
      c.strokeStyle = `rgba(229, 50, 45, ${0.42 + 0.25 * pulse})`;
      c.lineWidth = 56;
      c.beginPath();
      c.ellipse(s * 289, -12, 236, 152, 0, from, to, s < 0);
      c.stroke();
      c.strokeStyle = 'rgba(255, 150, 140, 0.45)';
      c.lineWidth = 2.5;
      for (const d of [-20, -7, 7, 20]) {
        c.beginPath();
        c.ellipse(s * 289, -12, 236 + d, 152 + d * 0.8, 0, from, to, s < 0);
        c.stroke();
      }
    }
  });
  c.restore();
}

// The lower lid's gauge on the eye of side s: a dashed line where the lid rests (base) and a solid one where it is
// now, with an arrow up between them. Heights in face units.
export function lidGauge(c, cam, s, base, now, a = 1) {
  if (a <= 0) return;
  const [x0, y0] = toScreen([s * 289 - 120, base], cam), [x1] = toScreen([s * 289 + 120, base], cam), [, yn] = toScreen([0, now], cam);
  c.save();
  c.globalAlpha = a;
  c.strokeStyle = CYAN;
  c.shadowColor = CYAN;
  c.shadowBlur = 16;
  c.lineWidth = 6;
  c.lineCap = 'round';
  c.setLineDash([16, 14]);
  c.beginPath();
  c.moveTo(x0, y0 + 26);
  c.lineTo(x1, y0 + 26);
  c.stroke();
  c.setLineDash([]);
  c.beginPath();
  c.moveTo(x0, yn + 26);
  c.lineTo(x1, yn + 26);
  c.stroke();
  const ax = x1 + 40;
  if (y0 - yn > 14) {
    c.beginPath();
    c.moveTo(ax, y0 + 26);
    c.lineTo(ax, yn + 30);
    c.moveTo(ax - 16, yn + 46);
    c.lineTo(ax, yn + 28);
    c.lineTo(ax + 16, yn + 46);
    c.stroke();
  }
  c.restore();
}

// Black glasses that drop on from above and bounce (drop: 0 to 1, from when they start falling).
export function glasses(c, cam, drop) {
  if (drop <= 0) return;
  const e = easeBack(clamp(drop)), y = -1500 * (1 - e), tilt = 0.06 * Math.sin(drop * 14) * (1 - clamp(drop));
  camera(c, cam, () => {
    c.save();
    c.translate(0, y - 8);
    c.rotate(tilt);
    for (const s of [-1, 1]) {
      const lens = new Path2D();
      lens.roundRect(s * 289 - 200, -126, 400, 236, 78);
      c.fillStyle = 'rgba(170, 214, 255, 0.14)';
      c.fill(lens);
      c.save();
      c.clip(lens);
      c.fillStyle = 'rgba(255, 255, 255, 0.22)';
      c.beginPath();
      c.moveTo(s * 289 - 120, -140);
      c.lineTo(s * 289 - 40, -140);
      c.lineTo(s * 289 - 180, 120);
      c.lineTo(s * 289 - 260, 120);
      c.fill();
      c.restore();
      c.strokeStyle = '#121214';
      c.lineWidth = 28;
      c.stroke(lens);
      c.strokeStyle = 'rgba(255, 255, 255, 0.18)';
      c.lineWidth = 5;
      c.stroke(lens);
      c.strokeStyle = '#121214';
      c.lineWidth = 22;
      c.beginPath();
      c.moveTo(s * 489, -70);
      c.lineTo(s * 600, -86);
      c.stroke();
    }
    c.lineWidth = 24;
    c.beginPath();
    c.moveTo(-89, -42);
    c.quadraticCurveTo(0, -84, 89, -42);
    c.stroke();
    c.restore();
  });
}

// A four-point sparkle at screen x, y.
export function sparkle(c, x, y, r, a = 1) {
  if (a <= 0 || r <= 0) return;
  c.save();
  c.globalAlpha = a;
  c.fillStyle = '#FFFFFF';
  c.shadowColor = '#FFFFFF';
  c.shadowBlur = 18;
  c.beginPath();
  c.moveTo(x, y - r);
  c.quadraticCurveTo(x, y, x + r, y);
  c.quadraticCurveTo(x, y, x, y + r);
  c.quadraticCurveTo(x, y, x - r, y);
  c.quadraticCurveTo(x, y, x, y - r);
  c.fill();
  c.restore();
}

// A camera's viewfinder: white corners, and a yellow focus box round the eyes that snaps in.
export function viewfinder(c, cam, a, snap) {
  if (a <= 0) return;
  c.save();
  c.globalAlpha = a;
  c.strokeStyle = '#FFFFFF';
  c.lineWidth = 8;
  c.lineCap = 'round';
  for (const [x, y, dx, dy] of [[70, 150, 1, 1], [1010, 150, -1, 1], [70, 1770, 1, -1], [1010, 1770, -1, -1]]) {
    c.beginPath();
    c.moveTo(x, y + dy * 90);
    c.lineTo(x, y);
    c.lineTo(x + dx * 90, y);
    c.stroke();
  }
  const [x0, y0] = toScreen([-428, -170], cam), [x1, y1] = toScreen([428, 112], cam);
  const k = 1 + 0.25 * (1 - easeOut(clamp(snap))), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  c.translate(cx, cy);
  c.scale(k, k);
  c.strokeStyle = YELLOW;
  c.lineWidth = 6;
  c.shadowColor = YELLOW;
  c.shadowBlur = 14;
  c.beginPath();
  c.roundRect(x0 - cx, y0 - cy, x1 - x0, y1 - y0, 26);
  c.stroke();
  c.restore();
}

