// The X-ray of the explainer guy's mouth (his straight profile, 01-straight.png from 014's art, 720 x 1280; reel 016,
// after 015's own copy): a window over his mouth that shows the roof of the mouth, the teeth and his tongue, which
// goes from low (resting on the floor, its tip behind the bottom teeth) to up (flat under the roof, its tip just
// behind the top teeth). Its underside stays put. Points are the picture's pixels; draw under a camera (explain.js).

import { CYAN, RED_LINE, camera, clamp, easeOut } from '/page/explain.js';

export const XRAY = { at: [494, 566], r: 104 };
const ROOF = [[548, 553], [530, 542], [506, 534], [476, 531], [446, 535], [419, 543], [396, 555]];
const TOP_TEETH = [[546, 545], [556, 546], [557, 563], [548, 564]];
const LOW_TEETH = [[544, 569], [554, 569], [552, 586], [543, 585]];
const TONGUE_LOW = [[540, 581], [528, 575], [506, 572], [478, 571], [450, 574], [423, 580], [398, 588]];
const TONGUE_UP = [[545, 556], [531, 548], [507, 540], [477, 537], [447, 541], [420, 548], [397, 559]];
const UNDER = [[390, 630], [430, 612], [465, 608], [498, 605], [523, 597], [539, 588]];
export const NOSTRIL = [570, 505];
export const N_SPOT = TONGUE_UP[0]; // where the tip goes: just behind the top teeth, where you'd say "n"

const mix = (a, b, k) => a + (b - a) * k;

// A smooth closed or open path through points (midpoint curves).
function curve(c, pts, close = false) {
  c.moveTo(...pts[0]);
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i], [nx, ny] = pts[i + 1];
    c.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
  }
  c.lineTo(...pts.at(-1));
  if (close) c.closePath();
}

// The tongue's top edge: tip from 0 (low) to 1 (up); body likewise; the points in between follow both.
export const tongueTop = (tip, body) => TONGUE_LOW.map(([x, y], i) => {
  const k = mix(tip, body, Math.min(1, i / 2));
  return [mix(x, TONGUE_UP[i][0], k), mix(y, TONGUE_UP[i][1], k)];
});

// The X-ray window (alpha 0 to 1) under the camera cam. back: the back part of the tongue glows (0 to 1); glow: the
// ring glows brighter (0 to 1, for a beat).
export function xray(c, cam, { alpha = 1, tip, body, back = 0, glow = 0 }) {
  if (alpha <= 0) return;
  camera(c, cam, () => {
    const px = 1 / cam.k, [cx, cy] = XRAY.at, r = XRAY.r * (0.85 + 0.15 * easeOut(alpha));
    c.save();
    c.globalAlpha = alpha;
    c.beginPath();
    c.arc(cx, cy, r, 0, Math.PI * 2);
    c.save();
    c.clip();
    c.fillStyle = 'rgba(6, 18, 38, 0.72)';
    c.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    c.strokeStyle = 'rgba(62, 216, 228, 0.10)'; // a faint grid
    c.lineWidth = 2 * px;
    for (let g = -r; g <= r; g += 16) {
      c.beginPath(); c.moveTo(cx + g, cy - r); c.lineTo(cx + g, cy + r); c.stroke();
      c.beginPath(); c.moveTo(cx - r, cy + g); c.lineTo(cx + r, cy + g); c.stroke();
    }
    for (const tooth of [TOP_TEETH, LOW_TEETH]) {
      c.fillStyle = 'rgba(240, 246, 255, 0.92)';
      c.beginPath();
      c.roundRect(Math.min(...tooth.map((p) => p[0])), Math.min(...tooth.map((p) => p[1])), 10, 17, 4);
      c.fill();
    }
    const top = tongueTop(tip, body), up = Math.min(tip, body);
    c.beginPath();
    curve(c, [...top, ...UNDER], true);
    c.fillStyle = `rgba(255, ${Math.round(mix(120, 150, up))}, ${Math.round(mix(130, 160, up))}, 0.88)`;
    c.fill();
    c.strokeStyle = up > 0.5 ? CYAN : RED_LINE;
    c.lineWidth = 6 * px;
    c.beginPath();
    curve(c, top);
    c.stroke();
    if (back > 0) {
      c.strokeStyle = `rgba(255, 210, 51, ${clamp(back)})`;
      c.lineWidth = 12 * px;
      c.beginPath();
      curve(c, top.slice(3));
      c.stroke();
    }
    c.strokeStyle = 'rgba(255, 255, 255, 0.85)'; // the roof of the mouth
    c.lineWidth = 5 * px;
    c.setLineDash([14 * px, 10 * px]);
    c.beginPath();
    curve(c, ROOF);
    c.stroke();
    c.setLineDash([]);
    c.restore();
    c.strokeStyle = CYAN; // the ring
    c.lineWidth = 6 * px;
    c.shadowColor = CYAN;
    c.shadowBlur = 24 + 30 * glow;
    c.beginPath();
    c.arc(cx, cy, r, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  });
}

// A wide window of his lower face with the X-ray on his mouth (a quiz answer): w x h pixels centred on screen
// (540, y), the picture at k screen pixels per picture pixel, through the canvas filter `filter`. Returns the camera.
export function xrayCard(c, pic, { tip, body }, { y, w = 920, h = 290, k = 1.3, filter = 'none' }) {
  const half = w / 2 / k, cam = { fx: clamp(XRAY.at[0], half, 720 - half), fy: XRAY.at[1] - 6, sx: 540, sy: y, k };
  c.save();
  c.beginPath();
  c.roundRect(540 - w / 2, y - h / 2, w, h, 40);
  c.clip();
  camera(c, cam, () => {
    c.filter = filter;
    c.drawImage(pic, 0, 0);
  });
  xray(c, cam, { tip, body });
  c.restore();
  return cam;
}
