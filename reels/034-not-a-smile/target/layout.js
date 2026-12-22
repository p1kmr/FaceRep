// The approved still layouts of reel 034, one per target picture (target/*.jpg). Every position, size, colour and
// camera here was drawn and looked at. reel.js copies these and adds the motion in build.md. Not a reel itself.

import { CYAN, RED_LINE, YELLOW, chip, clamp, fontsReady, toScreen } from '/page/explain.js';
import { hudTag } from '/page/scanfx/hud.js';
import { lens } from '/page/scanfx/lens.js';
import { muscle } from '/page/scanfx/muscle.js';
import { xrayPicture } from '/page/scanfx/xray.js';
import { INK, WHITE } from '/page/kit/base.js';
import { picture, view, vignette } from '/page/kit/camera.js';
import { slamWords } from '/page/kit/titles.js';
import { bumped, cheekLiftOver, movedBy } from '/page/kit/bumped.js';
import { dial } from '/page/kit/dial.js';
import { ZYGO, mirror } from '/page/kit/spots.js';
import { endCard } from '/page/kit/endcard.js';
await fontsReady();
export const front = (z) => view(864, 1536, 433, 700, z), eyes = (z = 1.55) => view(864, 1536, 433, 620, z);
// A smile with the mouth only: the corners go up and out, the cheeks and eyes stay still. bumped() keeps a cache per
// bump list, so make the list once and always give it img['01-front'].
export const MOUTH_ONLY = [[331, 842, 60, 44, 34, 34], [535, 842, 60, 44, -34, 34], [433, 850, 66, 30, 0, -6]];
export const mouthSmile = (img, k) => bumped(img['01-front'], MOUTH_ONLY, k);
// The real one, built on top of the finished mouth smile: the cheeks push up under the eyes and the lower lids rise. At
// k 0 it is mouthSmile(img, 1) itself, so his face glides from one to the other.
export const CHEEKS = [[300, 705, 105, 80, 0, 34], [566, 705, 105, 80, 0, 34], [310, 608, 66, 24, 0, 13], [556, 608, 66, 24, 0, 13]];
export const realSmile = (img, k) => bumped(mouthSmile(img, 1), CHEEKS, k, { over: cheekLiftOver });
export function stroke(c, pts, color, width, dash = []) {
  c.save();
  c.strokeStyle = c.shadowColor = color;
  c.shadowBlur = 16;
  c.lineWidth = width;
  c.lineCap = c.lineJoin = 'round';
  c.setLineDash(dash);
  c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
  c.stroke();
  c.restore();
}
// Corner brackets round a part of his face: [x0, y0, x1, y1] in picture px, through the camera.
export function brackets(c, cam, [x0, y0, x1, y1], color, len = 46) {
  const [ax, ay] = toScreen([x0, y0], cam), [bx, by] = toScreen([x1, y1], cam);
  for (const [x, y, dx, dy] of [[ax, ay, 1, 1], [bx, ay, -1, 1], [ax, by, 1, -1], [bx, by, -1, -1]]) stroke(c, [[x + dx * len, y], [x, y], [x, y + dy * len]], color, 9);
}
export const EYES_BOX = [212, 532, 654, 628], MOUTH_BOX = [282, 772, 584, 900];
// An arrow pointing up at screen (x, y), h px tall.
export function up(c, x, y, h, color = CYAN) {
  stroke(c, [[x, y + h], [x, y]], color, 12);
  stroke(c, [[x - 28, y + 30], [x, y], [x + 28, y + 30]], color, 12);
}
// The ring muscle round each eye (orbicularis oculi), glowing: k 0 to 1.
export function eyeRings(c, cam, k) {
  for (const x of [308, 558]) for (const [rx, ry, a] of [[92, 56, 0.9], [112, 74, 0.55], [132, 92, 0.3]]) {
    const [cx, cy] = toScreen([x, 574], cam);
    c.save();
    c.globalAlpha = a * k;
    c.strokeStyle = c.shadowColor = RED_LINE;
    c.shadowBlur = 20;
    c.lineWidth = 7;
    c.beginPath();
    c.ellipse(cx, cy, rx * cam.k, ry * cam.k, 0, 0.12 * Math.PI, 0.88 * Math.PI);
    c.stroke();
    c.restore();
  }
}
export const shots = {
  '1-hook-cover': (c, img, t) => {
    const cam = front(1.12);
    picture(c, mouthSmile(img, 1), cam);
    vignette(c);
    brackets(c, cam, MOUTH_BOX, RED_LINE);
    slamWords(c, "THAT'S NOT", t, -1, { y: 300, size: 124, box: WHITE });
    slamWords(c, 'A SMILE', t, -1, { y: 462, size: 136 });
  },
  '2a-mouth-yes': (c, img, t) => {
    const cam = front(1.2);
    picture(c, mouthSmile(img, 1), cam);
    vignette(c);
    brackets(c, cam, MOUTH_BOX, CYAN);
    slamWords(c, 'MOUTH: YES', t, -1, { y: 300, size: 118, box: CYAN });
  },
  '2b-eyes-no': (c, img, t) => {
    const cam = front(1.2);
    picture(c, mouthSmile(img, 1), cam);
    vignette(c);
    brackets(c, cam, EYES_BOX, RED_LINE);
    slamWords(c, 'MOUTH: YES', t, -1, { y: 300, size: 118, box: CYAN });
    slamWords(c, 'EYES: NO', t, -1, { y: 454, size: 118, box: RED_LINE, color: WHITE });
  },
  '3a-try-it': (c, img, t) => {
    const cam = front(1.05);
    picture(c, img['01-front'], cam);
    vignette(c);
    slamWords(c, 'YOUR TURN', t, -1, { y: 300, size: 136 });
    chip(c, 9, [[0, 'LIPS CLOSED']], { x: 540, y: 1420, size: 44 });
  },
  '3b-smile-wide': (c, img, t) => {
    const cam = front(1.12);
    picture(c, mouthSmile(img, 1), cam);
    vignette(c);
    for (const [x, m] of [[262, -1], [604, 1]]) {
      const [sx, sy] = toScreen([x, 800], cam);
      stroke(c, [[sx, sy], [sx + m * 80, sy - 46]], CYAN, 12);
      stroke(c, [[sx + m * 44, sy - 60], [sx + m * 80, sy - 46], [sx + m * 68, sy - 8]], CYAN, 12);
    }
    slamWords(c, 'SMILE WIDE', t, -1, { y: 300, size: 124 });
    chip(c, 9, [[0, 'LIPS CLOSED']], { x: 540, y: 1420, size: 44 });
  },
  '4-cheeks-up': (c, img, t) => {
    const cam = front(1.17), k = 1, pic = realSmile(img, k), P = (p) => toScreen(p, cam), m = (p) => movedBy(CHEEKS, p, k);
    picture(c, pic, cam);
    [ZYGO[0], mirror(ZYGO[0])].forEach((line, i) => lens(c, P(m(i ? [604, 712] : [262, 712])), 74 * cam.k, 1, t + i, {
      show: (cc) => xrayPicture(cc, pic, cam), inside: (cc) => muscle(cc, line.map((p) => P(m(p))), ZYGO[1].map((w) => w * cam.k), k) }));
    vignette(c);
    hudTag(c, [262, 1140], 'SMILE MUSCLE', CYAN, 26);
    slamWords(c, 'CHEEKS UP', t, -1, { y: 300, size: 124 });
    slamWords(c, 'TOWARD YOUR EYES', t, -1, { y: 450, size: 88, box: WHITE });
  },
  '5-eyes-joined': (c, img, t) => {
    const cam = eyes(), pic = realSmile(img, 1);
    picture(c, pic, cam);
    eyeRings(c, cam, 1);
    vignette(c);
    slamWords(c, 'YOUR EYES JOINED IN', t, -1, { y: 300, size: 98 });
    hudTag(c, [262, 1225], 'EYE MUSCLE: ON', RED_LINE, 32);
  },
  '6a-hold-five': (c, img, t) => {
    const cam = front(1.08);
    picture(c, realSmile(img, 1), cam);
    vignette(c);
    slamWords(c, 'HOLD 5 SEC', t, -1, { y: 300, size: 124 });
    dial(c, t, { x: 540, y: 1370, r: 116, big: '3', small: 'HOLD', fill: 0.6 });
  },
  '6b-twelve-reps': (c, img, t) => {
    const cam = front(1.08);
    picture(c, realSmile(img, 1), cam);
    vignette(c);
    slamWords(c, 'HOLD 5 SEC', t, -1, { y: 300, size: 124 });
    slamWords(c, '12 REPS', t, -1, { y: 458, size: 118, box: WHITE });
    dial(c, t, { x: 540, y: 1370, r: 116, big: '12', small: 'REPS', fill: 1 });
  },
  '7-card': (c, img, t) => {
    endCard(c, 9, img.icon, img['02-straight'], { cardAt: 0, wordsAt: 0 });
    slamWords(c, 'DID YOUR EYES MOVE?', t, -1, { y: 300, size: 90 });
  },
};
export const need = { screens: [], art: ['01-front', '02-straight'] };
