// What the viewer's own eye sees (040): the side of their nose, big and out of focus, coming in from the left edge of the
// view (the right eye's view, like Ernst Mach's drawing of 1886), and the soft dark edge of an eye's view.

import { clamp, easeBack } from '/page/explain.js';
import { mix } from '/page/kit/base.js';

let made = null;
function noseImage() { // drawn once, 620 x 1200: the bridge, the tip, the nostril and its wing; no one's nose in particular
  if (made) return made;
  const canvasOf = () => Object.assign(document.createElement('canvas'), { width: 620, height: 1200 });
  const v = canvasOf(), b = v.getContext('2d'), out = canvasOf(), o = out.getContext('2d');
  b.beginPath();
  b.moveTo(-80, 20);
  b.bezierCurveTo(70, 130, 150, 470, 330, 742);
  b.bezierCurveTo(396, 842, 372, 930, 288, 944);
  b.bezierCurveTo(250, 950, 232, 936, 206, 940);
  b.bezierCurveTo(168, 1010, 60, 1030, -80, 1010);
  b.closePath();
  const g = b.createLinearGradient(0, 0, 400, 0);
  g.addColorStop(0, '#6B4636');
  g.addColorStop(0.55, '#A9755A');
  g.addColorStop(1, '#D3A286');
  b.fillStyle = g;
  b.fill();
  b.clip();
  b.filter = 'blur(16px)';
  b.strokeStyle = 'rgba(255, 224, 202, 0.6)'; // light along the bridge and on the tip
  b.lineWidth = 34;
  b.lineCap = 'round';
  b.beginPath();
  b.moveTo(-20, 130);
  b.bezierCurveTo(70, 260, 140, 520, 292, 760);
  b.stroke();
  b.fillStyle = 'rgba(255, 230, 212, 0.55)';
  b.beginPath();
  b.ellipse(306, 826, 34, 44, 0.3, 0, Math.PI * 2);
  b.fill();
  b.strokeStyle = 'rgba(58, 30, 22, 0.55)'; // the crease round the wing
  b.lineWidth = 20;
  b.beginPath();
  b.moveTo(214, 850);
  b.bezierCurveTo(150, 740, 20, 770, 6, 900);
  b.stroke();
  b.filter = 'blur(9px)';
  b.fillStyle = 'rgba(38, 18, 14, 0.85)'; // the nostril
  b.beginPath();
  b.ellipse(188, 940, 66, 24, -0.12, 0, Math.PI * 2);
  b.fill();
  o.filter = 'blur(7px)'; // too close to be sharp
  o.drawImage(v, 0, 0);
  made = out;
  return made;
}
// The nose, in from the left edge: k 0 (hidden) to 1, with a little bounce; solid: how see-through it is; size grows it
// from the edge. Its tip is at about (355, 1370) at size 1.
export function ownNose(c, k, { solid = 0.94, size = 1 } = {}) {
  if (k <= 0) return;
  c.save();
  c.globalAlpha *= solid * clamp(k * 2);
  c.translate(mix(-420, 0, easeBack(clamp(k))), 1370);
  c.scale(size, size);
  c.drawImage(noseImage(), 0, -860);
  c.restore();
}
// The dark, soft edge of an eye's view; k 0 to 1.
export function eyeView(c, k = 1) {
  if (k <= 0) return;
  c.save();
  c.globalAlpha *= k;
  c.translate(540, 960);
  c.scale(0.62, 1);
  const g = c.createRadialGradient(0, 0, 700, 0, 0, 1080);
  g.addColorStop(0, 'rgba(3, 5, 9, 0)');
  g.addColorStop(0.7, 'rgba(3, 5, 9, 0.82)');
  g.addColorStop(1, 'rgba(3, 5, 9, 1)');
  c.fillStyle = g;
  c.fillRect(-1000, -1000, 2000, 2000);
  c.restore();
}
