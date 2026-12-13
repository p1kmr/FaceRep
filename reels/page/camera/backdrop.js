// The camera reels' background (reels/page/camera): a dark room out of focus, its lights as soft round bokeh around
// the point (cx, cy) that grow when the camera steps back and zooms in (zoom, the dolly zoom), the ceiling and its
// lamp for a camera from below (low, 0-1), a bright window right behind him (back, 0-1) and warm light falling on the
// room from the front (warm, 0-1). Nothing is random.

// [x, y, r, colour] around the centre, at zoom 1.
const BOKEH = [
  [-430, -520, 70, '255, 184, 107'], [-250, -640, 44, '62, 216, 228'], [360, -560, 82, '255, 111, 168'],
  [470, -300, 50, '255, 184, 107'], [-470, -170, 56, '120, 140, 255'], [420, 40, 64, '62, 216, 228'],
  [-380, 160, 40, '255, 220, 160'], [300, 300, 46, '255, 111, 168'], [-140, -760, 36, '255, 220, 160'],
  [130, -720, 58, '120, 140, 255'], [-520, 420, 74, '255, 184, 107'], [520, 520, 60, '120, 140, 255'],
];

function disc(c, x, y, r, rgb, alpha) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb}, ${0.5 * alpha})`);
  g.addColorStop(0.78, `rgba(${rgb}, ${0.38 * alpha})`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

export function backdrop(c, { zoom = 1, low = 0, back = 0, warm = 0, cx = 540, cy = 760 } = {}) {
  const g = c.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, '#121726');
  g.addColorStop(0.6, '#1B2236');
  g.addColorStop(1, '#0D1019');
  c.fillStyle = g;
  c.fillRect(0, 0, 1080, 1920);
  const room = Math.max(0, 1 - back);
  for (const [x, y, r, rgb] of BOKEH) disc(c, cx + x * zoom, cy + y * zoom, r * zoom, rgb, room);
  if (low > 0) ceiling(c, low);
  if (back > 0) windowBehind(c, back);
  if (warm > 0) {
    const w = c.createRadialGradient(540, 820, 0, 540, 820, 1100);
    w.addColorStop(0, `rgba(255, 214, 160, ${0.22 * warm})`);
    w.addColorStop(1, 'rgba(255, 214, 160, 0)');
    c.fillStyle = w;
    c.fillRect(0, 0, 1080, 1920);
  }
}

// Seen from below: the ceiling's corner lines run up to a vanishing point, a round lamp glows at the top.
function ceiling(c, a) {
  c.save();
  c.globalAlpha = a;
  c.fillStyle = 'rgba(70, 80, 108, 0.55)';
  c.beginPath();
  c.moveTo(-200, 0);
  c.lineTo(1280, 0);
  c.lineTo(860, 420);
  c.lineTo(220, 420);
  c.closePath();
  c.fill();
  c.strokeStyle = 'rgba(160, 175, 210, 0.35)';
  c.lineWidth = 4;
  for (const [x0, x1] of [[-200, 220], [1280, 860]]) {
    c.beginPath();
    c.moveTo(x0, 0);
    c.lineTo(x1, 420);
    c.lineTo(x1, 1920);
    c.stroke();
  }
  const lamp = c.createRadialGradient(540, 170, 0, 540, 170, 330);
  lamp.addColorStop(0, 'rgba(255, 246, 220, 0.95)');
  lamp.addColorStop(0.18, 'rgba(255, 236, 190, 0.75)');
  lamp.addColorStop(1, 'rgba(255, 236, 190, 0)');
  c.fillStyle = lamp;
  c.fillRect(0, 0, 1080, 700);
  c.restore();
}

// A bright window right behind his head: four panes and a glow that spills round him.
function windowBehind(c, a) {
  c.save();
  c.globalAlpha = a;
  const bloom = c.createRadialGradient(540, 760, 100, 540, 760, 900);
  bloom.addColorStop(0, 'rgba(236, 246, 255, 0.95)');
  bloom.addColorStop(1, 'rgba(236, 246, 255, 0)');
  c.fillStyle = bloom;
  c.fillRect(0, 0, 1080, 1920);
  c.fillStyle = '#F4FAFF';
  c.beginPath();
  c.roundRect(170, 230, 740, 1020, 18);
  c.fill();
  c.strokeStyle = 'rgba(170, 190, 215, 0.9)';
  c.lineWidth = 16;
  c.beginPath();
  c.moveTo(540, 230);
  c.lineTo(540, 1250);
  c.moveTo(170, 700);
  c.lineTo(910, 700);
  c.stroke();
  c.restore();
}
