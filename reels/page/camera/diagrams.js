// Small diagrams for the camera reels (reels/page/camera), on dark glass cards that pop in: his head from the side
// pushed toward the lens and tipped down (sideView), and the room from above with the window in front of him or
// behind him (topView). Line drawings in code, white and yellow.

import { clamp, easeBack, slam } from '/page/draw.js';
import { YELLOW } from '/page/explain.js';

const MONO = 'Menlo, "SF Mono", monospace';
const GREEN = '#2FBF71', RED = '#FF3B30';

// A glass card w x h centred on x, y, popped in by pop (0-1), with a title in small capitals; draw() in its middle.
function glass(c, { x, y, w, h, pop, title }, draw) {
  if (pop <= 0) return;
  const k = easeBack(clamp(pop));
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  c.globalAlpha = clamp(pop * 2);
  c.fillStyle = 'rgba(12, 14, 20, 0.84)';
  c.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  c.lineWidth = 3;
  c.beginPath();
  c.roundRect(-w / 2, -h / 2, w, h, 28);
  c.fill();
  c.stroke();
  c.fillStyle = 'rgba(255, 255, 255, 0.7)';
  c.font = `bold 22px ${MONO}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(title, 0, -h / 2 + 30);
  draw();
  c.restore();
}

function arrow(c, x0, y0, x1, y1, color) {
  const a = Math.atan2(y1 - y0, x1 - x0);
  c.strokeStyle = color;
  c.fillStyle = color;
  c.lineWidth = 6;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x0, y0);
  c.lineTo(x1, y1);
  c.stroke();
  c.beginPath();
  c.moveTo(x1 + 14 * Math.cos(a), y1 + 14 * Math.sin(a));
  c.lineTo(x1 + 12 * Math.cos(a + 2.3), y1 + 12 * Math.sin(a + 2.3));
  c.lineTo(x1 + 12 * Math.cos(a - 2.3), y1 + 12 * Math.sin(a - 2.3));
  c.closePath();
  c.fill();
}

// A head from the side, facing right, its neck's base at 0, 0.
const HEAD = new Path2D('M -34 70 L -30 6 C -66 -16, -62 -112, -4 -116 C 42 -118, 56 -92, 52 -70 L 56 -56 L 72 -36 ' +
  'L 56 -30 L 58 -20 L 53 -14 L 56 -6 L 50 4 C 44 12, 26 12, 18 14 L 14 70 Z');

// His head from the side: fwd (0-1) pushes it toward the lens (right), down (0-1) tips the chin; the first pose stays
// as a dashed ghost. mark: a red word stamped on the card at markAt (t: the reel's time).
export function sideView(c, { x, y, pop = 1, fwd = 0, down = 0, t = 0, mark = null, markAt = 0 }) {
  glass(c, { x, y, w: 300, h: 330, pop, title: 'SIDE VIEW' }, () => {
    c.save();
    c.translate(-20, 20);
    c.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    c.lineWidth = 3;
    c.setLineDash([8, 7]);
    c.stroke(HEAD);
    c.setLineDash([]);
    c.translate(16 * fwd, 0);
    c.rotate(0.2 * down);
    c.fillStyle = 'rgba(255, 255, 255, 0.16)';
    c.fill(HEAD);
    c.strokeStyle = '#FFFFFF';
    c.lineWidth = 4;
    c.stroke(HEAD);
    c.restore();
    if (fwd > 0.05) arrow(c, 62, -52, 62 + 44 * fwd, -52, YELLOW);
    if (down > 0.05) arrow(c, 40, 44, 40, 44 + 36 * down, YELLOW);
    c.fillStyle = '#3B4250'; // the phone, on the right
    c.beginPath();
    c.roundRect(118, -40, 18, 70, 6);
    c.fill();
    if (mark && t >= markAt) {
      c.save();
      c.translate(0, 124);
      c.rotate(-0.1);
      const k = slam(t, markAt);
      c.scale(k, k);
      c.font = '58px Anton';
      const w = c.measureText(mark).width + 30;
      c.fillStyle = RED;
      c.beginPath();
      c.roundRect(-w / 2, -36, w, 72, 12);
      c.fill();
      c.fillStyle = '#FFFFFF';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(mark, 0, 3);
      c.restore();
    }
  });
}

// The room from above: him (shoulders and head, his nose toward the camera below him), the camera, and the window
// where: 'front' (behind the camera, its light on his face) or 'behind' (behind him, light toward the lens).
export function topView(c, { x, y, pop = 1, where = 'front', label }) {
  const ok = where === 'front';
  glass(c, { x, y, w: 300, h: 360, pop, title: 'FROM ABOVE' }, () => {
    const wy = ok ? 104 : -104, dir = ok ? -1 : 1;
    c.strokeStyle = 'rgba(255, 214, 120, 0.9)'; // light rays from the window
    c.lineWidth = 4;
    c.setLineDash([10, 9]);
    c.beginPath();
    for (const dx of [-40, 0, 40]) {
      c.moveTo(dx * 1.2, wy + dir * 12);
      c.lineTo(dx * 0.5, wy + dir * 70);
    }
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = '#BFE3FF';
    c.fillRect(-70, wy - 8, 140, 16);
    c.fillStyle = '#FFFFFF';
    c.beginPath(); // his shoulders and head, the nose pointing down at the camera
    c.ellipse(0, -20, 58, 20, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#E2B556';
    c.beginPath();
    c.arc(0, -20, 24, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#F2C4A0';
    c.beginPath();
    c.moveTo(-7, 2);
    c.lineTo(7, 2);
    c.lineTo(0, 14);
    c.closePath();
    c.fill();
    c.fillStyle = '#3B4250'; // the camera
    c.beginPath();
    c.roundRect(-26, 46, 52, 22, 6);
    c.fill();
    const bx = 112, by = -134; // the badge
    c.fillStyle = ok ? GREEN : RED;
    c.beginPath();
    c.arc(bx, by, 24, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#FFFFFF';
    c.lineWidth = 6;
    c.lineCap = 'round';
    c.beginPath();
    if (ok) {
      c.moveTo(bx - 11, by);
      c.lineTo(bx - 3, by + 9);
      c.lineTo(bx + 12, by - 8);
    } else {
      c.moveTo(bx - 9, by - 9);
      c.lineTo(bx + 9, by + 9);
      c.moveTo(bx + 9, by - 9);
      c.lineTo(bx - 9, by + 9);
    }
    c.stroke();
    c.fillStyle = ok ? GREEN : RED;
    c.font = '44px Anton';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(label, 0, 150);
  });
}
