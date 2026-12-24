// A bathroom mirror, drawn in code (037): a tiled wall, a framed mirror with a lamp over it, the room behind him blurred in the
// glass, streaks and water drops on it, the sink, a tap and toothbrushes with their own reflection, and the back of his head
// out of focus in front. Everything that doesn't move is drawn once and kept.

import { WHITE, mix } from '/page/kit/base.js';

export const GLASS = [96, 622, 888, 930]; // the glass on screen when the camera is at 1: x, y, w, h
const R = 46, FRAME = 16, MID = [540, 1060], KEPT = {};
const kept = (name, draw) => {
  if (!KEPT[name]) {
    const v = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 });
    draw(v.getContext('2d'));
    KEPT[name] = v;
  }
  return KEPT[name];
};
const fall = (c, x0, y0, x1, y1, ...stops) => {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([at, color]) => g.addColorStop(at, color));
  return g;
};
const glow = (c, x, y, r, color, a) => {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${color}, ${a})`);
  g.addColorStop(1, `rgba(${color}, 0)`);
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
};
let seed = 11;
const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const box = (c, [x, y, w, h], r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };

// The wall: tall teal tiles, darker towards the edges, the lamp's light on them.
const wall = () => kept('wall', (c) => {
  c.fillStyle = '#12201F';
  c.fillRect(0, 0, 1080, 1920);
  for (let i = -1; i < 11; i++) for (let j = -1; j < 9; j++) {
    const x = i * 108, y = j * 236 + (i % 2 ? 118 : 0), v = 0.86 + 0.28 * rand();
    c.fillStyle = `rgb(${36 * v}, ${78 * v}, ${76 * v})`;
    box(c, [x + 3, y + 3, 102, 230], 8);
    c.fill();
    c.fillStyle = fall(c, x, y, x + 102, y + 230, [0, 'rgba(255, 255, 255, 0.13)'], [0.35, 'rgba(255, 255, 255, 0.02)'], [1, 'rgba(0, 0, 0, 0.16)']);
    c.fill();
  }
  glow(c, 540, 560, 900, '255, 226, 178', 0.42);
  c.fillStyle = fall(c, 0, 0, 0, 1920, [0, 'rgba(6, 12, 14, 0.62)'], [0.26, 'rgba(6, 12, 14, 0.1)'], [0.7, 'rgba(6, 12, 14, 0.15)'], [1, 'rgba(6, 12, 14, 0.7)']);
  c.fillRect(0, 0, 1080, 1920);
});
// The room behind him, as the mirror shows it: a warm wall, a door, a towel on a rail, out of focus.
const room = () => kept('room', (c) => {
  c.filter = 'blur(15px)';
  c.fillStyle = fall(c, 0, 560, 0, 1560, [0, '#D9C7AC'], [0.6, '#B79F82'], [1, '#8C7660']);
  c.fillRect(0, 500, 1080, 1160);
  c.fillStyle = '#6E5846';
  c.fillRect(640, 690, 300, 960); // the door frame
  c.fillStyle = fall(c, 660, 0, 920, 0, [0, '#4B3C33'], [1, '#2E2622']);
  c.fillRect(664, 716, 300, 940);
  c.fillStyle = '#D9B978';
  c.fillRect(690, 1180, 44, 14); // its handle
  c.fillStyle = '#5A4A3E';
  c.fillRect(110, 860, 300, 12); // the rail
  c.fillStyle = fall(c, 150, 0, 340, 0, [0, '#F2EEE6'], [0.5, '#D8D0C4'], [1, '#EDE7DD']);
  c.fillRect(140, 866, 210, 420);
  c.fillStyle = '#4F7F7B';
  c.fillRect(140, 1190, 210, 34);
  c.filter = 'none';
  glow(c, 540, 600, 640, '255, 236, 200', 0.5);
});
// On the glass: light streaks, drops, a little steam at the bottom, and the bevel along the edge.
const glass = () => kept('glass', (c) => {
  const [x, y, w, h] = GLASS;
  c.save();
  box(c, GLASS, R);
  c.clip();
  for (const [a, b, s] of [[70, 230, 0.15], [275, 315, 0.13], [760, 830, 0.08]]) {
    c.fillStyle = fall(c, 0, y, 0, y + h, [0, `rgba(255, 255, 255, ${s})`], [1, `rgba(255, 255, 255, ${s * 0.3})`]);
    c.beginPath();
    c.moveTo(x + a, y);
    c.lineTo(x + b, y);
    c.lineTo(x + b - 330, y + h);
    c.lineTo(x + a - 330, y + h);
    c.fill();
  }
  c.filter = 'blur(26px)';
  c.fillStyle = 'rgba(235, 243, 245, 0.42)';
  for (const [fx, fy, rx, ry] of [[x + 40, y + h, 250, 120], [x + w - 60, y + h, 260, 170], [x + w, y + h - 250, 60, 220], [x, y + h - 200, 46, 200]]) {
    c.beginPath();
    c.ellipse(fx, fy, rx, ry, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.filter = 'none';
  for (let i = 0; i < 46; i++) { // drops, mostly near the edges so they stay off his face
    const side = rand() < 0.5 ? rand() * 0.17 : 0.83 + rand() * 0.16, px = x + w * side, py = y + h * (0.3 + 0.68 * rand()), r = 3 + 7 * rand() ** 2;
    c.fillStyle = 'rgba(20, 30, 34, 0.22)';
    c.beginPath();
    c.ellipse(px + 1, py + 2, r, r * 1.2, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(255, 255, 255, 0.3)';
    c.beginPath();
    c.ellipse(px, py, r * 0.9, r * 1.1, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = 'rgba(255, 255, 255, 0.85)';
    c.beginPath();
    c.arc(px - r * 0.3, py - r * 0.4, r * 0.26, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
  c.lineWidth = 5;
  c.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  box(c, [x + 13, y + 13, w - 26, h - 26], R - 10);
  c.stroke();
});
// The frame, its shadow, and the lamp over it.
const frame = () => kept('frame', (c) => {
  const [x, y, w, h] = GLASS;
  c.save();
  c.shadowColor = 'rgba(0, 0, 0, 0.6)';
  c.shadowBlur = 46;
  c.shadowOffsetY = 20;
  c.lineWidth = FRAME * 2;
  c.strokeStyle = '#17191C';
  box(c, [x - FRAME, y - FRAME, w + FRAME * 2, h + FRAME * 2], R + FRAME);
  c.stroke();
  c.restore();
  c.lineWidth = 3;
  c.strokeStyle = 'rgba(255, 230, 190, 0.55)';
  box(c, [x - FRAME * 1.7, y - FRAME * 1.7, w + FRAME * 3.4, h + FRAME * 3.4], R + FRAME * 1.6);
  c.stroke();
});
// Two toothbrushes in a cup, standing on the counter at (x, y).
function brushes(c, x, y) {
  for (const [lean, color, dx] of [[-0.16, '#3FD8E4', -14], [0.2, '#FFD233', 16]]) {
    c.save();
    c.translate(x + dx, y - 60);
    c.rotate(lean);
    c.fillStyle = color;
    box(c, [-8, -200, 16, 220], 8);
    c.fill();
    c.fillStyle = WHITE;
    box(c, [-22, -226, 18, 58], 4);
    c.fill();
    c.fillStyle = color;
    box(c, [-8, -232, 14, 70], 6);
    c.fill();
    c.restore();
  }
  c.fillStyle = fall(c, x - 58, 0, x + 58, 0, [0, '#B9C6C8'], [0.3, '#F6FBFB'], [0.75, '#C4D0D2'], [1, '#8FA0A3']);
  c.beginPath();
  c.moveTo(x - 58, y - 142);
  c.lineTo(x + 58, y - 142);
  c.lineTo(x + 48, y);
  c.lineTo(x - 48, y);
  c.fill();
}
const chrome = (c, x0, x1) => fall(c, x0, 0, x1, 0, [0, '#7D878C'], [0.22, '#F7FAFB'], [0.42, '#98A3A8'], [0.6, '#E9EFF1'], [0.85, '#6B757A'], [1, '#B5BFC3']);
function tap(c, x, y) {
  c.fillStyle = chrome(c, x - 24, x + 24);
  box(c, [x - 24, y - 170, 48, 176], 14);
  c.fill();
  c.lineWidth = 34;
  c.lineCap = 'round';
  c.strokeStyle = '#B9C3C7';
  c.beginPath();
  c.moveTo(x, y - 158);
  c.quadraticCurveTo(x, y - 196, x, y - 120);
  c.stroke();
  c.fillStyle = fall(c, 0, y - 150, 0, y - 60, [0, '#F5F9FA'], [0.5, '#9AA5AA'], [1, '#D7DEE1']);
  box(c, [x - 28, y - 142, 56, 104], 22);
  c.fill();
  c.fillStyle = '#DDE4E6';
  box(c, [x - 62, y - 206, 124, 26], 13);
  c.fill();
}
const TAP = [600, 1772], CUP = [905, 1700];
// The counter with the sink, the tap and the toothbrushes; and what the mirror shows of them (a little smaller and higher).
const counter = () => kept('counter', (c) => {
  c.fillStyle = fall(c, 0, 1640, 0, 1920, [0, '#F0EAE0'], [0.12, '#CFC6B8'], [1, '#8F877B']);
  c.fillRect(0, 1640, 1080, 280);
  c.fillStyle = 'rgba(255, 255, 255, 0.75)';
  c.fillRect(0, 1640, 1080, 6);
  c.fillStyle = fall(c, 0, 1720, 0, 1900, [0, '#8E9698'], [0.3, '#DfE4E5'], [1, '#FFFFFF']);
  c.beginPath();
  c.ellipse(600, 1868, 330, 92, 0, 0, Math.PI * 2);
  c.fill();
  c.lineWidth = 12;
  c.strokeStyle = '#FFFFFF';
  c.stroke();
  c.save();
  c.shadowColor = 'rgba(0, 0, 0, 0.4)';
  c.shadowBlur = 22;
  c.shadowOffsetY = 8;
  tap(c, ...TAP);
  brushes(c, ...CUP);
  c.restore();
});
const echoes = () => kept('echoes', (c) => {
  c.filter = 'blur(3px) brightness(0.86)';
  c.translate(0, 1556);
  c.scale(0.9, 0.9);
  c.translate(60, -1700);
  brushes(c, CUP[0] - 40, 1700);
  tap(c, TAP[0], 1796);
  c.filter = 'none';
});

// The whole scene. him(c) draws his reflection (in screen px at camera 1, clipped to the glass). z: the camera's push; lit 0 to 1:
// the lamp; back: { pic, x, y, k } the back of his head in front of it all, moving a little more than the rest.
export function bathroom(c, { him, z = 1, lit = 1, glint = -1, back = null }) {
  const [x, y, w, h] = GLASS;
  c.save();
  c.translate(...MID);
  c.scale(z, z);
  c.translate(-MID[0], -MID[1]);
  c.drawImage(wall(), 0, 0);
  c.drawImage(frame(), 0, 0);
  c.save();
  box(c, GLASS, R);
  c.clip();
  c.drawImage(room(), 0, 0);
  him(c);
  c.drawImage(echoes(), 0, 0);
  if (glint > 0 && glint < 1) {
    c.globalAlpha = 0.34 * Math.sin(Math.PI * glint);
    c.fillStyle = WHITE;
    const at = x - 220 + 1500 * glint;
    c.beginPath();
    c.moveTo(at, y);
    c.lineTo(at + 190, y);
    c.lineTo(at - 140, y + h);
    c.lineTo(at - 330, y + h);
    c.fill();
    c.globalAlpha = 1;
  }
  c.restore();
  c.drawImage(glass(), 0, 0);
  // the lamp: a warm bar along the top of the frame
  c.save();
  c.shadowColor = `rgba(255, 232, 190, ${lit})`;
  c.shadowBlur = 90;
  c.fillStyle = lit > 0.5 ? '#FFF6E0' : '#6F7478';
  box(c, [x + 150, y - 40, w - 300, 22], 11);
  c.fill();
  c.fill();
  c.restore();
  c.drawImage(counter(), 0, 0);
  if (lit < 1) {
    c.fillStyle = `rgba(6, 10, 16, ${0.42 * (1 - lit)})`;
    c.fillRect(-60, -60, 1200, 2040);
  }
  c.restore();
  if (back) {
    const k = back.k * mix(1, z, 2.2);
    c.drawImage(back.pic, back.x - (back.pic.width * k) / 2, back.y, back.pic.width * k, back.pic.height * k);
  }
  c.fillStyle = fall(c, 0, 1500, 0, 1920, [0, 'rgba(5, 8, 12, 0)'], [1, 'rgba(5, 8, 12, 0.55)']);
  c.fillRect(0, 1500, 1080, 420);
}
