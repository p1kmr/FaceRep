// The approved still layouts of reel 033, one function per target picture (target/*.jpg). Every position, size, colour
// and camera here was drawn and looked at. reel.js takes these and adds the motion in build.md: titles slam in at
// their word instead of "s, -1" (always there), z, level, amount and k change over time instead of being fixed.
// Not a reel: render.mjs doesn't run this file.

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, clamp, fontsReady, guide, toScreen } from '/page/explain.js';
import { hudTag, readout } from '/page/scanfx/hud.js';
import { lens } from '/page/scanfx/lens.js';
import { muscle } from '/page/scanfx/muscle.js';
import { barTimes, landmarks } from '/page/scanfx/mesh.js';
import { sweep } from '/page/scanfx/sweep.js';
import { xrayPicture } from '/page/scanfx/xray.js';
import { GRADE, INK, WHITE, eo, mix } from '/page/kit/base.js';
import { picture, view, vignette } from '/page/kit/camera.js';
import { slamWords } from '/page/kit/titles.js';
import { CHEEK_LIFT, lifted, movedBy } from '/page/kit/bumped.js';
import { FRONT_LM, ZYGO, mirror } from '/page/kit/spots.js';
import { endCard } from '/page/kit/endcard.js';
import { posture } from '/page/profile/posture.js';
await fontsReady();
const front = (z) => view(864, 1536, 433, 700, z), side = () => view(720, 1280, 440, 600, 1.3);
const FORWARD = { head: [24, 6], neck: [540, 770], chin: { at: [482, 668], r: 86, push: [7.9, 36] },
  shade: [[556, 650], [542, 654], [524, 651], [502, 645], [482, 642], [466, 644]], crease: [[542, 654], [524, 651], [502, 645], [482, 642], [466, 644]],
  light: [[538, 660], [522, 659], [500, 654], [481, 653]] };
// Water in a round lens: level 0 to 1, a moving surface, a paler wave behind it, bubbles rising. shadowBlur = 0 matters:
// lens() sets a red glow for muscles.
export function water(c, [cx, cy], r, level, t) {
  const top = cy + r - 2 * r * level;
  const wave = (x, p) => top + Math.sin(x * 0.045 + t * 3.2 + p) * 6 + Math.sin(x * 0.021 - t * 2.1 + p) * 4;
  c.save();
  c.shadowBlur = 0;
  for (const [p, color] of [[1.7, 'rgba(120, 200, 255, 0.45)'], [0, 'rgba(40, 140, 235, 0.82)']]) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(cx - r, cy + r);
    for (let x = cx - r; x <= cx + r; x += 6) c.lineTo(x, wave(x, p) - (p ? 8 : 0));
    c.lineTo(cx + r, cy + r);
    c.closePath();
    c.fill();
  }
  c.strokeStyle = 'rgba(225, 245, 255, 0.95)';
  c.lineWidth = 4;
  c.beginPath();
  for (let x = cx - r; x <= cx + r; x += 6) (x === cx - r ? c.moveTo(x, wave(x, 0)) : c.lineTo(x, wave(x, 0)));
  c.stroke();
  for (let i = 0; i < 7; i++) {
    const u = (t * 0.35 + i * 0.37) % 1, x = cx + r * 0.62 * Math.sin(i * 2.4), y = cy + r - u * (cy + r - top - 12);
    c.fillStyle = `rgba(235, 250, 255, ${0.75 * Math.sin(Math.PI * u)})`;
    c.beginPath();
    c.arc(x, y, 4 + (i % 3) * 2.5, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}
let guy;
// In target order: 1-hook-cover, 2-body, 3-but, 4a-water-full, 4b-water-low, 5a-posture-forward, 5b-posture-back,
// 6-muscle, 7-card. s is the time in seconds.
export const shots = [
  (c, img, s) => { const cam = front(1.1), y = 860, pts = FRONT_LM.map((p) => toScreen(p, cam)); picture(c, img['01-front'], cam); sweep(c, y, (cc) => xrayPicture(cc, img['01-front'], cam)); landmarks(c, pts, 0, barTimes(pts, { at: 0, dur: 3, y0: 860, y1: 1500 }));
    vignette(c);
    slamWords(c, "YOU CAN'T BURN", s, -1, { y: 340, size: 104, box: WHITE });
    slamWords(c, 'FACE FAT', s, -1, { y: 500, size: 136 }); },
  (c, img, s) => { const cam = front(1.0), pts = FRONT_LM.map((p) => toScreen(p, cam)); picture(c, img['01-front'], cam); sweep(c, 2000, (cc) => xrayPicture(cc, img['01-front'], cam), 0); landmarks(c, pts, 1, pts.map(() => 0), 0.6);
    vignette(c);
    slamWords(c, 'WHOLE BODY', s, -1, { y: 300, size: 124 });
    slamWords(c, 'NOT ONE SPOT', s, -1, { y: 460, size: 100, box: RED_LINE, color: WHITE }); },
  (c, img, s) => { const cam = { ...front(1.0), k: 1.35 }; picture(c, img['01-front'], cam, `${GRADE} grayscale(0.8) contrast(1.3) brightness(0.86)`);
    vignette(c);
    slamWords(c, 'BUT...', s, -1, { y: 320, size: 160 });
    slamWords(c, 'NOT ALL OF IT IS FAT', s, -1, { y: 488, size: 80, box: WHITE }); },
  (c, img, s, lv = 0.55) => { const cam = front(1.17), pic = img['01-front']; picture(c, pic, cam); [[262, 762], [604, 762]].forEach((p, i) => { const q = toScreen(p, cam), r = 80 * cam.k; lens(c, q, r, 1, s + i, { show: (cc) => xrayPicture(cc, pic, cam), inside: (cc) => water(cc, q, r, lv, s + i), label: i ? null : 'WATER', beam: false }); });
    vignette(c); readout(c, [70, 1410], lv > 0.5 ? 'CHEEKS ▸ WATER' : 'WATER ▸ GOING DOWN', s, -9, { size: 40 }); if (lv > 0.5) { slamWords(c, 'SALT', s, -1, { y: 300, size: 124 });
    slamWords(c, '+ BAD SLEEP', s, -1, { y: 460, size: 100, box: WHITE }); } else slamWords(c, "THAT'S WATER", s, -1, { y: 330, size: 124 }); },
  (c, img, s) => shots[3](c, img, s, 0.2),
  (c, img, s, a = 1) => { const cam = side(); guy ??= posture(img['02-straight'], FORWARD); c.save(); c.translate(540, 960); c.scale(cam.k, cam.k); c.translate(-cam.fx, -cam.fy); c.filter = GRADE; guy.draw(c, a); c.restore();
    vignette(c); const E = toScreen(guy.at([305, 485], a), cam), S = toScreen([305, 755], cam); guide(c, 9, [E, S], { at: 0, color: a ? RED_LINE : CYAN, width: 9 }); hudTag(c, [330, 1335], a ? 'HEAD FORWARD' : 'EARS OVER SHOULDERS', a ? RED_LINE : CYAN, 32); if (!a) slamWords(c, 'LOOK AGAIN', s, -1, { y: 452, size: 92, box: WHITE });
    slamWords(c, 'POSTURE', s, -1, { y: 300, size: 118 }); },
  (c, img, s) => shots[5](c, img, s, 0),
  (c, img, s) => { const cam = front(1.17), k = 1, pic = lifted(img['01-front'], k), P = (p) => toScreen(p, cam), m = (p) => movedBy(CHEEK_LIFT, p, k); picture(c, pic, cam); [ZYGO[0], mirror(ZYGO[0])].forEach((line, i) => lens(c, P(m(i ? [604, 712] : [262, 712])), 74 * cam.k, 1, s + i, { show: (cc) => xrayPicture(cc, pic, cam), inside: (cc) => muscle(cc, line.map((p) => P(m(p))), ZYGO[1].map((w) => w * cam.k), k) }));
    vignette(c); hudTag(c, [262, 1140], 'SMILE MUSCLE', CYAN, 26);
    slamWords(c, 'THIS YOU CAN TRAIN', s, -1, { y: 300, size: 104 });
    slamWords(c, 'CHEEK LIFT', s, -1, { y: 446, size: 88, box: WHITE }); },
  (c, img, s) => { endCard(c, 9, img.icon, img['02-straight'], { cardAt: 0, wordsAt: 0 });
    slamWords(c, 'SALT, SLEEP OR POSTURE?', s, -1, { y: 300, size: 76 }); },
];
