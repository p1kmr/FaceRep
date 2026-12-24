// YOU: the viewer as a simple line face in a card (038), and the people around them (039), so nobody has to be shown. It only ever smiles; it never rates or
// changes a face.

import { CYAN, clamp } from '/page/explain.js';
import { INK, WHITE, eb, mix } from '/page/kit/base.js';

// The face in the box [x, y, w, h] at time t: k 0 is a flat mouth, 1 a smile. It blinks now and then, the eyes never change size.
// hair: 'short' or 'long'.
export function lineFace(c, [x, y, w, h], t, k = 0, { color = CYAN, r = 44, line = 8, glow = 0, hair = 'short' } = {}) {
  const cx = x + w / 2, cy = y + h * 0.53, s = w / 494;
  c.save();
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#14304A');
  g.addColorStop(1, '#081220');
  c.fillStyle = g;
  c.fill();
  c.save();
  c.clip();
  c.translate(cx, cy);
  c.scale(s, s);
  c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = c.shadowColor = color;
  c.shadowBlur = 18;
  c.lineWidth = 9;
  c.fillStyle = '#12405A';
  c.beginPath(); // the shoulders and the neck, then the head over them
  c.moveTo(-250, 400);
  c.quadraticCurveTo(-235, 300, -92, 272);
  c.lineTo(-92, 150);
  c.moveTo(92, 150);
  c.lineTo(92, 272);
  c.quadraticCurveTo(235, 300, 250, 400);
  c.stroke();
  c.beginPath();
  c.moveTo(-172, -30);
  c.bezierCurveTo(-176, -238, 176, -238, 172, -30);
  c.bezierCurveTo(172, 60, 164, 116, 128, 158);
  c.quadraticCurveTo(76, 214, 0, 214);
  c.quadraticCurveTo(-76, 214, -128, 158);
  c.bezierCurveTo(-164, 116, -172, 60, -172, -30);
  c.fill();
  c.stroke();
  if (hair === 'long') { // down to the shoulders on both sides
    c.beginPath();
    for (const m of [-1, 1]) {
      c.moveTo(m * 176, 214);
      c.bezierCurveTo(m * 232, 60, m * 226, -226, 0, -214);
    }
    c.stroke();
  }
  c.beginPath(); // the hair: one line across the forehead
  c.moveTo(-166, -76);
  c.quadraticCurveTo(-60, -96, 24, -146);
  c.quadraticCurveTo(80, -92, 166, -76);
  c.stroke();
  for (const m of hair === 'long' ? [] : [-1, 1]) { // the ears
    c.beginPath();
    c.moveTo(m * 175, -30);
    c.bezierCurveTo(m * 214, -52, m * 212, 54, m * 170, 56);
    c.stroke();
  }
  c.fillStyle = WHITE;
  const open = (t % 2.6) > 2.45 ? 0.12 : 1;
  for (const m of [-1, 1]) {
    c.beginPath();
    c.ellipse(m * 70, -8, 17, 25 * open, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.strokeStyle = WHITE;
  c.lineWidth = 14;
  c.beginPath();
  const half = mix(48, 92, k), up = mix(0, 32, k);
  c.moveTo(-half, 106 - up);
  c.quadraticCurveTo(0, 106 + mix(0, 56, k), half, 106 - up);
  c.stroke();
  c.restore();
  c.strokeStyle = c.shadowColor = color;
  c.shadowBlur = 60 * glow;
  c.lineWidth = line + 6 * glow;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.stroke();
  c.restore();
}
// A white speech bubble centred on (x, y) with its tail pointing down; p 0 to 1 pops it in.
export function bubble(c, str, x, y, p, { size = 50 } = {}) {
  if (p <= 0) return;
  c.save();
  c.translate(x, y + size);
  c.scale(eb(p), eb(p));
  c.translate(0, -size);
  c.globalAlpha *= clamp(p * 2);
  c.font = `${size}px Anton`;
  const w = c.measureText(str).width + size * 1.1, h = size * 1.6;
  c.shadowColor = 'rgba(0, 0, 0, 0.45)';
  c.shadowBlur = 20;
  c.fillStyle = WHITE;
  c.beginPath();
  c.roundRect(-w / 2, -h / 2, w, h, h * 0.32);
  c.moveTo(-20, h / 2 - 2);
  c.lineTo(4, h / 2 + size * 0.55);
  c.lineTo(26, h / 2 - 2);
  c.fill();
  c.shadowColor = 'transparent';
  c.fillStyle = INK;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(str, 0, size * 0.05);
  c.restore();
}
