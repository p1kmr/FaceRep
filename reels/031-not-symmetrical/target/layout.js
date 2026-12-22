// The approved still layouts of reel 031, one per target picture (target/*.jpg). Every position, size, colour and
// camera here was drawn and looked at. reel.js copies these and adds the motion in build.md. Not a reel itself.

import { CYAN, YELLOW, chip, clamp, fontsReady, toScreen } from '/page/explain.js';
import { GRADE, INK, WHITE } from '/page/kit/base.js';
import { picture, view, vignette } from '/page/kit/camera.js';
import { slamWords } from '/page/kit/titles.js';
import { bumped } from '/page/kit/bumped.js';
import { dial } from '/page/kit/dial.js';
import { endCard } from '/page/kit/endcard.js';
await fontsReady();
// His own pixels move, one side at a time: bumps are [cx, cy, rx, ry, ux, uy] on 01-front (kit/bumped.js). bumped() keeps
// a cache per bump list, so make each list once, up here, and always give it the same picture (img['01-front']).
const flip = (b) => b.map(([x, y, rx, ry, ux, uy]) => [866 - x, y, rx, ry, -ux, uy]);
export const BROW_L = [[308, 500, 118, 44, 0, 30], [215, 505, 50, 36, 0, 8]], BROW_R = flip(BROW_L); // screen left = LEFT
export const SMIRK_L = [[300, 715, 105, 90, 0, 34], [331, 842, 62, 52, 30, 44], [310, 606, 58, 22, 0, 9]], SMIRK_R = flip(SMIRK_L);
export const BOTH_R = [...BROW_R, ...SMIRK_R]; // the cover: his right side higher
// The crease beside the mouth, on one side only (m: 1 screen left, -1 screen right). Pass it as bumped's `over`.
export const crease = (m) => (v, k) => {
  v.strokeStyle = `rgba(95, 55, 45, ${0.26 * k})`;
  v.lineWidth = 5;
  v.beginPath();
  [[392, 735], [382, 760], [366, 790], [348, 815], [328, 830]].forEach(([x, y], j) => (j ? v.lineTo(433 + m * (x - 433), y) : v.moveTo(433 + m * (x - 433), y)));
  v.stroke();
};
export const front = (z) => view(864, 1536, 433, 700, z), brows = (z = 1.5) => view(864, 1536, 433, 640, z), mouth = (z = 1.45) => view(864, 1536, 433, 760, z);
// A short level line with a glow (picture px), and a dashed one down the middle of his face.
export function level(c, cam, [x0, x1], y, color, width = 8, dash = []) {
  const [a, b] = [[x0, y], [x1, y]].map((p) => toScreen(p, cam));
  stroke(c, [a, b], color, width, dash);
}
export function stroke(c, pts, color, width, dash = []) {
  c.save();
  c.strokeStyle = c.shadowColor = color;
  c.shadowBlur = 16;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.setLineDash(dash);
  c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
  c.stroke();
  c.restore();
}
// An arrow pointing up at screen (x, y), h px tall.
export function up(c, x, y, h, color = CYAN) {
  stroke(c, [[x, y + h], [x, y]], color, 12);
  stroke(c, [[x - 28, y + 30], [x, y], [x + 28, y + 30]], color, 12);
}
// One row lifted out of the app's scan result (screens/scan-result.jpg, 1080 x 2346): sy its top there, y on screen.
export function row(c, s, sy, y, k = 1) {
  const x = 70, w = 880, h = 256 * (w / 996);
  c.save();
  c.globalAlpha = clamp(k * 2);
  c.translate(x + w / 2, y + h / 2);
  c.scale(0.9 + 0.1 * k, 0.9 + 0.1 * k);
  c.shadowColor = 'rgba(0, 0, 0, 0.5)';
  c.shadowBlur = 40;
  c.fillStyle = '#FFFFFF';
  c.beginPath();
  c.roundRect(-w / 2, -h / 2, w, h, 36);
  c.fill();
  c.shadowBlur = 0;
  c.clip();
  c.drawImage(s, 42, sy, 996, 256, -w / 2, -h / 2, w, h);
  c.restore();
}
export const shots = {
  '1-hook-cover': (c, img, t) => {
    const cam = front(1.12), pic = bumped(img['01-front'], BOTH_R, 1, { over: crease(-1) });
    picture(c, pic, cam);
    vignette(c);
    stroke(c, [[433, 440], [433, 1010]].map((p) => toScreen(p, cam)), CYAN, 6, [22, 16]);
    level(c, cam, [205, 410], 488, CYAN); level(c, cam, [456, 661], 456, YELLOW);
    level(c, cam, [215, 312], 846, CYAN); level(c, cam, [578, 675], 800, YELLOW);
    slamWords(c, "YOUR FACE ISN'T", t, -1, { y: 300, size: 104 });
    slamWords(c, 'SYMMETRICAL', t, -1, { y: 452, size: 118, box: WHITE });
    slamWords(c, "NOBODY'S IS", t, -1, { y: 1410, size: 92, box: CYAN });
  },
  '2-left-brow': (c, img, t) => {
    const cam = brows(), pic = bumped(img['01-front'], BROW_L, 1);
    picture(c, pic, cam);
    vignette(c);
    const [x, y] = toScreen([308, 440], cam);
    up(c, x, y - 90, 90);
    level(c, cam, [205, 410], 461, CYAN);
    dial(c, t, { x: 885, y: 560, r: 96, big: 'YOU', small: 'NOW', fill: 0.6 });
    slamWords(c, 'LEFT BROW ONLY', t, -1, { y: 300, size: 118 });
  },
  '3-right-brow': (c, img, t) => {
    const cam = brows(), pic = bumped(img['01-front'], BROW_R, 1);
    picture(c, pic, cam);
    vignette(c);
    const [x, y] = toScreen([558, 440], cam);
    up(c, x, y - 90, 90, YELLOW);
    level(c, cam, [456, 661], 461, YELLOW);
    dial(c, t, { x: 195, y: 560, r: 96, big: 'YOU', small: 'NOW', fill: 0.6, color: YELLOW });
    slamWords(c, 'RIGHT BROW ONLY', t, -1, { y: 300, size: 118, box: WHITE });
    chip(c, 9, [[0, 'BOTH MOVE? ALSO NORMAL']], { x: 500, y: 1440, size: 36 });
  },
  '4a-smirk-left': (c, img, t) => {
    const cam = mouth(), pic = bumped(img['01-front'], SMIRK_L, 1, { over: crease(1) });
    picture(c, pic, cam);
    vignette(c);
    const [x, y] = toScreen([258, 812], cam);
    up(c, x, y - 130, 90);
    slamWords(c, 'SMIRK LEFT', t, -1, { y: 300, size: 124 });
  },
  '4b-smirk-right': (c, img, t) => {
    const cam = mouth(), pic = bumped(img['01-front'], SMIRK_R, 1, { over: crease(-1) });
    picture(c, pic, cam);
    vignette(c);
    const [x, y] = toScreen([608, 812], cam);
    up(c, x, y - 130, 90, YELLOW);
    slamWords(c, 'SMIRK RIGHT', t, -1, { y: 300, size: 124, box: WHITE });
  },
  '5-normal': (c, img, t) => {
    const cam = front(1.0);
    picture(c, img['01-front'], cam);
    vignette(c);
    slamWords(c, 'LEFT?', t, -1, { x: 270, y: 300, size: 110, box: CYAN });
    slamWords(c, 'RIGHT?', t, -1, { x: 790, y: 300, size: 110 });
    slamWords(c, "THAT'S NORMAL", t, -1, { y: 1290, size: 118, box: WHITE, rot: 4 });
    chip(c, 9, [[0, 'SUDDEN DROOP ON ONE SIDE? GET HELP FAST']], { x: 540, y: 1450, size: 30 });
  },
  '6-scan': (c, img, t) => {
    picture(c, img['01-front'], front(1.08), `${GRADE} blur(14px)`);
    vignette(c, 0.7);
    slamWords(c, 'HOW EVENLY', t, -1, { y: 310, size: 118 });
    slamWords(c, 'BOTH SIDES MOVE', t, -1, { y: 462, size: 96, box: WHITE });
    row(c, img['scan-result'], 1024, 660);
    row(c, img['scan-result'], 1549, 930);
    chip(c, 9, [[0, 'MOVEMENT, NOT FACE SHAPE']], { x: 510, y: 1240, size: 36 });
    chip(c, 9, [[0, 'NOT A MEDICAL TEST']], { x: 510, y: 1330, size: 36 });
  },
  '7-card': (c, img, t) => {
    endCard(c, 9, img.icon, img['02-straight'], { cardAt: 0, wordsAt: 0 });
    slamWords(c, 'LEFT OR RIGHT?', t, -1, { y: 300, size: 110 });
  },
};
export const need = { screens: ['scan-result'], art: ['01-front', '02-straight'] };
