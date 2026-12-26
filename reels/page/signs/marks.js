// What 020-three-signs draws on top of its cartoon pictures: the number cards, the face-scan mesh, the brow outlines,
// and a mirror on the wall (the photo cards are in page/signs/photo.js). Picture points come from
// page/signs/face.js and reach the screen through the shot's camera (toScreen). Nothing here draws a person.

import { INK, ORANGE, RED, clamp, easeOut, shake, slam, words as bigWords } from '/page/draw.js';
import { CYAN, YELLOW, toScreen } from '/page/explain.js';
import { MESH } from '/page/signs/face.js';

const TAU = Math.PI * 2;

// A number card over the whole screen: the brand red (dark: ink with a red glow, for number 1), slow rays, the digit
// slammed in with a shake at `at`, the sign's words on top.
export function numberCard(c, t, at, n, title, { dark = false } = {}) {
  const s = t - at;
  if (dark) {
    c.fillStyle = INK;
    c.fillRect(0, 0, 1080, 1920);
    const g = c.createRadialGradient(540, 960, 0, 540, 960, 900);
    g.addColorStop(0, 'rgba(229, 50, 45, 0.5)');
    g.addColorStop(1, 'rgba(229, 50, 45, 0)');
    c.fillStyle = g;
  } else {
    const g = c.createLinearGradient(0, 0, 1080, 1920);
    g.addColorStop(0, RED);
    g.addColorStop(1, ORANGE);
    c.fillStyle = g;
  }
  c.fillRect(0, 0, 1080, 1920);
  c.save();
  c.translate(540, 960);
  c.rotate(s * 0.3);
  c.fillStyle = dark ? 'rgba(229, 50, 45, 0.12)' : 'rgba(255, 255, 255, 0.1)';
  for (let i = 0; i < 12; i++) {
    c.rotate(TAU / 12);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(1500, -120);
    c.lineTo(1500, 120);
    c.closePath();
    c.fill();
  }
  c.restore();
  const k = 1 + 0.4 * (1 - easeOut(clamp(s / 0.16))), j = shake(t, at + 0.1);
  c.save();
  c.translate(540 + j * Math.sin(s * 90), 990 + j * Math.cos(s * 70));
  c.scale(k, k);
  c.font = '760px Anton';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.shadowColor = dark ? 'rgba(229, 50, 45, 0.9)' : 'rgba(0, 0, 0, 0.25)';
  c.shadowBlur = dark ? 90 : 40;
  c.shadowOffsetY = dark ? 0 : 16;
  c.fillStyle = dark ? RED : INK;
  c.fillText(n, 0, 0);
  c.restore();
  bigWords(c, title, { y: 380, size: 92, color: INK, box: dark ? YELLOW : '#FFFFFF', pop: slam(t, at + 0.06) });
}

// The face scan's mesh on c01-front: thin lines to each dot's 3 nearest dots, shown down to the scan line (screen y).
// `mesh` is the guy's dots (page/signs/face.js by default, page/signs/logan.js for 031).
const EDGES = new Map();
function edgesOf(mesh) {
  if (EDGES.has(mesh)) return EDGES.get(mesh);
  const out = new Set();
  mesh.forEach((p, i) => {
    mesh.map((q, j) => [Math.hypot(p[0] - q[0], p[1] - q[1]), j]).filter(([, j]) => j !== i)
      .sort((a, b) => a[0] - b[0]).slice(0, 3).forEach(([, j]) => out.add(i < j ? `${i}-${j}` : `${j}-${i}`));
  });
  const edges = [...out].map((key) => key.split('-').map(Number));
  EDGES.set(mesh, edges);
  return edges;
}
export function faceMesh(c, cam, y, alpha = 1, mesh = MESH) {
  if (alpha <= 0) return;
  const pts = mesh.map((p) => toScreen(p, cam)), lines = edgesOf(mesh);
  c.save();
  c.globalAlpha = alpha;
  c.shadowColor = CYAN;
  c.shadowBlur = 12;
  c.strokeStyle = 'rgba(62, 216, 228, 0.6)';
  c.lineWidth = 2.5;
  c.beginPath();
  for (const [a, b] of lines) {
    if (pts[a][1] > y || pts[b][1] > y) continue;
    c.moveTo(...pts[a]);
    c.lineTo(...pts[b]);
  }
  c.stroke();
  c.fillStyle = '#E9FDFF';
  for (const [x, py] of pts) {
    if (py > y) continue;
    c.beginPath();
    c.arc(x, py, 6, 0, TAU);
    c.fill();
  }
  c.restore();
}

// Dashed outlines round both brows (page/signs/face.js SERIOUS_BROWS), drawn on (0-1).
export function browOutline(c, cam, brows, amount, color = YELLOW) {
  if (amount <= 0) return;
  c.save();
  c.strokeStyle = color;
  c.shadowColor = color;
  c.shadowBlur = 16;
  c.lineWidth = 6;
  c.lineJoin = 'round';
  c.setLineDash([20, 12]);
  for (const b of brows) {
    const ring = [...b.top.map(([x, y]) => [x, y - 9]), ...b.bottom.slice().reverse().map(([x, y]) => [x, y + 9])];
    const pts = [...ring, ring[0]].map((p) => toScreen(p, cam));
    c.beginPath();
    pts.slice(0, Math.max(2, Math.ceil(pts.length * clamp(amount)))).forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
    c.stroke();
  }
  c.restore();
}

// A mirror on the wall (0-1): the wall hides everything outside it; a silver frame and a glass sheen.
export function mirrorFrame(c, k) {
  if (k <= 0) return;
  const x = 80, y = 190, w = 920, h = 1080, r = 46;
  c.save();
  c.globalAlpha = clamp(k);
  const wall = c.createLinearGradient(0, 0, 0, 1920);
  wall.addColorStop(0, '#323C4F');
  wall.addColorStop(1, '#1A202C');
  c.fillStyle = wall;
  c.beginPath();
  c.rect(0, 0, 1080, 1920);
  c.roundRect(x, y, w, h, r);
  c.fill('evenodd');
  c.save();
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.clip();
  const sheen = c.createLinearGradient(x, y, x + w, y + h);
  sheen.addColorStop(0.24, 'rgba(255, 255, 255, 0)');
  sheen.addColorStop(0.31, 'rgba(255, 255, 255, 0.2)');
  sheen.addColorStop(0.38, 'rgba(255, 255, 255, 0)');
  c.fillStyle = sheen;
  c.fillRect(x, y, w, h);
  c.restore();
  const g = c.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#F4F7FB');
  g.addColorStop(0.5, '#9AA6B8');
  g.addColorStop(1, '#E6ECF4');
  c.strokeStyle = g;
  c.lineWidth = 22;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.stroke();
  c.restore();
}
