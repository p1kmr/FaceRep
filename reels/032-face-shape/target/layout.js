// The approved still layouts of reel 032, one per target picture (target/*.jpg). Every position, size, colour and
// camera here was drawn and looked at. reel.js copies these and adds the motion in build.md. Not a reel itself.

import { CYAN, RED_LINE, YELLOW, chip, clamp, fontsReady, guide, toScreen } from '/page/explain.js';
import { hudTag } from '/page/scanfx/hud.js';
import { lens } from '/page/scanfx/lens.js';
import { muscle } from '/page/scanfx/muscle.js';
import { xrayPicture } from '/page/scanfx/xray.js';
import { numberCard } from '/page/signs/marks.js';
import { jawTrace } from '/page/jaw/marks.js';
import { FRONT_JAW } from '/page/jaw/face.js';
import { GRADE, INK, WHITE } from '/page/kit/base.js';
import { picture, view, vignette } from '/page/kit/camera.js';
import { slamWords } from '/page/kit/titles.js';
import { CHEEK_LIFT, lifted, movedBy } from '/page/kit/bumped.js';
import { ZYGO, mirror } from '/page/kit/spots.js';
import { endCard } from '/page/kit/endcard.js';
import { posture } from '/page/profile/posture.js';
await fontsReady();
export const front = (z) => view(864, 1536, 433, 700, z), side = (z = 1.3) => view(720, 1280, 440, 600, z);
// 033's forward head on 02-straight.
export const FORWARD = { head: [24, 6], neck: [540, 770], chin: { at: [482, 668], r: 86, push: [7.9, 36] },
  shade: [[556, 650], [542, 654], [524, 651], [502, 645], [482, 642], [466, 644]], crease: [[542, 654], [524, 651], [502, 645], [482, 642], [466, 644]],
  light: [[538, 660], [522, 659], [500, 654], [481, 653]] };
// The four loose outlines round his face (picture px): closed shapes, dashed. They only lie on top; he never changes.
const oval = (rx, ry, n = 2) => Array.from({ length: 49 }, (_, i) => {
  const a = (i / 48) * Math.PI * 2, co = Math.cos(a), si = Math.sin(a);
  return [433 + rx * Math.sign(co) * Math.abs(co) ** (2 / n), 730 + ry * Math.sign(si) * Math.abs(si) ** (2 / n)];
});
export const SHAPES = [['SQUARE', oval(285, 335, 5), RED_LINE], ['ROUND', oval(330, 330, 2), CYAN], ['DIAMOND', oval(345, 400, 1.15), '#C79BFF'], ['OVAL', oval(270, 385, 2.1), '#8CE99A']];
export function outline(c, pts, color, alpha = 1, width = 9) {
  c.save();
  c.globalAlpha = alpha;
  c.strokeStyle = c.shadowColor = color;
  c.shadowBlur = 18;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.setLineDash([30, 20]);
  c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
  c.stroke();
  c.restore();
}
// The cheek muscle on 02-fish (028's points).
export const BUCC = [[[350, 842], [310, 838], [270, 834], [235, 834]], [26, 34, 36, 30]], BUCC_LENS = [290, 835];
let guy;
const profile = (c, img, t, a, cam) => {
  guy ??= posture(img['02-straight'], FORWARD);
  c.save();
  c.translate(540, 960);
  c.scale(cam.k, cam.k);
  c.translate(-cam.fx, -cam.fy);
  c.filter = GRADE;
  guy.draw(c, a);
  c.restore();
  vignette(c);
  const E = toScreen(guy.at([305, 485], a), cam), S = toScreen([305, 755], cam);
  guide(c, 9, [E, S], { at: 0, color: a > 0.5 ? RED_LINE : CYAN, width: 9 });
};
export const shots = {
  '1-hook-cover': (c, img, t) => {
    const cam = front(1.0);
    picture(c, img['01-front'], cam);
    vignette(c);
    SHAPES.forEach(([, pts, color], i) => outline(c, pts.map((p) => toScreen(p, cam)), color, i === 0 ? 1 : 0.32, i === 0 ? 11 : 6));
    slamWords(c, "YOU CAN'T TRAIN", t, -1, { y: 300, size: 112, box: RED_LINE, color: WHITE });
    slamWords(c, 'YOUR FACE SHAPE', t, -1, { y: 446, size: 112 });
  },
  '1b-hook-bone': (c, img, t) => {
    const cam = front(1.0);
    picture(c, img['01-front'], cam);
    vignette(c);
    jawTrace(c, cam, FRONT_JAW, { color: WHITE, width: 11 });
    slamWords(c, "YOU CAN'T TRAIN", t, -1, { y: 300, size: 112, box: RED_LINE, color: WHITE });
    slamWords(c, 'YOUR FACE SHAPE', t, -1, { y: 446, size: 112 });
    chip(c, 9, [[0, 'BONE STAYS PUT']], { x: 540, y: 1420, size: 40 });
  },
  '2a-these-three': (c, img, t) => { // three pictures under each other, one per word: smile, fish face, profile
    const cells = [[lifted(img['01-front'], 1), 864, 433, 745], [img['02-fish'], 864, 433, 745], [img['02-straight'], 720, 365, 520]];
    cells.forEach(([pic, w, x, y], i) => {
      const y0 = 400 + i * 360, k = (1080 / w) * 0.86;
      c.save();
      c.beginPath();
      c.roundRect(60, y0, 900, 340, 34);
      c.clip();
      c.filter = GRADE;
      c.drawImage(pic, 510 - x * k, y0 + 170 - y * k, w * k, w * k * (16 / 9));
      c.restore();
      slamWords(c, String(3 - i), t, -1, { x: 150, y: y0 + 170, size: 130, box: i === 2 ? YELLOW : WHITE });
    });
    slamWords(c, 'TRAIN THESE THREE', t, -1, { y: 270, size: 108 });
  },
  '2b-right-away': (c, img, t) => numberCard(c, 9, 0, '1', 'SHOWS RIGHT AWAY', { dark: true }),
  '3a-number': (c, img, t) => numberCard(c, 9, 0, '3', 'SMILE MUSCLES'),
  '3b-smile': (c, img, t) => {
    const cam = front(1.17), k = 1, pic = lifted(img['01-front'], k), P = (p) => toScreen(p, cam), m = (p) => movedBy(CHEEK_LIFT, p, k);
    picture(c, pic, cam);
    [ZYGO[0], mirror(ZYGO[0])].forEach((line, i) => lens(c, P(m(i ? [604, 712] : [262, 712])), 74 * cam.k, 1, t + i, {
      show: (cc) => xrayPicture(cc, pic, cam), inside: (cc) => muscle(cc, line.map((p) => P(m(p))), ZYGO[1].map((w) => w * cam.k), k) }));
    vignette(c);
    slamWords(c, 'CHEEKS TO EYES', t, -1, { y: 300, size: 112 });
    chip(c, 9, [[0, 'CHEEK LIFT · ZYGOMATICUS']], { x: 500, y: 1420, size: 38 });
  },
  '4a-number': (c, img, t) => numberCard(c, 9, 0, '2', 'CHEEKS'),
  '4b-fish': (c, img, t) => {
    const cam = front(1.17), pic = img['02-fish'], P = (p) => toScreen(p, cam);
    picture(c, pic, cam);
    [BUCC[0], mirror(BUCC[0])].forEach((line, i) => lens(c, P(i ? mirror([BUCC_LENS])[0] : BUCC_LENS), 66 * cam.k, 1, t + i, {
      show: (cc) => xrayPicture(cc, pic, cam), inside: (cc) => muscle(cc, line.map(P), BUCC[1].map((w) => w * cam.k), 1) }));
    vignette(c);
    slamWords(c, 'LIKE A FISH', t, -1, { y: 300, size: 124 });
    chip(c, 9, [[0, 'FISH FACE · BUCCINATOR']], { x: 500, y: 1420, size: 38 });
  },
  '5a-number': (c, img, t) => numberCard(c, 9, 0, '1', 'YOUR POSTURE', { dark: true }),
  '5b-forward': (c, img, t) => {
    profile(c, img, t, 1, side());
    hudTag(c, [330, 1335], 'HEAD FORWARD', RED_LINE, 32);
    slamWords(c, 'JAW HIDES', t, -1, { y: 300, size: 118, box: RED_LINE, color: WHITE });
  },
  '5c-back': (c, img, t) => {
    profile(c, img, t, 0, side());
    hudTag(c, [330, 1335], 'EARS OVER SHOULDERS', CYAN, 32);
    slamWords(c, 'THERE IT IS', t, -1, { y: 300, size: 118 });
    chip(c, 9, [[0, 'CHIN TUCK · DEEP NECK FLEXORS']], { x: 500, y: 1440, size: 34 });
  },
  '6-same': (c, img, t) => {
    profile(c, img, t, 0, side(1.38));
    slamWords(c, 'SAME BONES', t, -1, { y: 290, size: 118, box: WHITE });
    slamWords(c, 'SAME FACE', t, -1, { y: 442, size: 118 });
  },
  '7-card': (c, img, t) => {
    endCard(c, 9, img.icon, img['02-straight'], { cardAt: 0, wordsAt: 0 });
    slamWords(c, 'WHICH ONE FIRST?', t, -1, { y: 300, size: 104 });
  },
};
export const need = { screens: [], art: ['01-front', '02-fish', '02-straight'] };
