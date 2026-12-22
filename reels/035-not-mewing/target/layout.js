// The approved still layouts of reel 035, one per target picture (target/*.jpg). Every position, size, colour and
// camera here was drawn and looked at. reel.js copies these and adds the motion in build.md. Not a reel itself.

import { CYAN, RED_LINE, YELLOW, chip, clamp, fontsReady, toScreen } from '/page/explain.js';
import { hudTag } from '/page/scanfx/hud.js';
import { INK, RED_RGB, WHITE } from '/page/kit/base.js';
import { CYAN_RGB } from '/page/scanfx/xray.js';
import { picture, view, vignette } from '/page/kit/camera.js';
import { slamWords } from '/page/kit/titles.js';
import { dial } from '/page/kit/dial.js';
import { MOUTH, mouthLens } from '/page/kit/mouth.js';
import { N_SPOT, NOSTRIL } from '/page/xray.js';
import { endCard } from '/page/kit/endcard.js';
await fontsReady();
// His profile; near(z) keeps the mouth lens in the lower middle of the frame, clear of the titles.
export const side = (z = 1.3) => view(720, 1280, 440, 560, z), near = (z = 1.9) => view(720, 1280, 470, 540, z);
// The spot behind the top teeth where the tip goes: a ring that beats. k 0 to 1 grows it.
export function spot(c, cam, t, k) {
  const [x, y] = toScreen(N_SPOT, cam), b = 0.5 + 0.5 * Math.sin(t * 9);
  c.save();
  c.globalAlpha = k;
  c.strokeStyle = c.shadowColor = YELLOW;
  c.shadowBlur = 24;
  c.lineWidth = 8;
  c.beginPath();
  c.arc(x, y, (13 + 5 * b) * cam.k, 0, Math.PI * 2);
  c.stroke();
  c.restore();
}
// Air through his nose: short cyan dashes that flow from in front of him into the nostril. on: 0 to 1.
export function air(c, cam, t, on) {
  const [nx, ny] = toScreen(NOSTRIL, cam);
  c.save();
  c.lineCap = 'round';
  c.strokeStyle = c.shadowColor = CYAN;
  c.shadowBlur = 14;
  c.lineWidth = 13;
  for (let i = 0; i < 12; i++) {
    const u = (t * 0.9 + i / 12) % 1, lane = (i % 3) - 1, far = 1 - u;
    const at = (f) => [nx + 14 + 250 * f, ny + 26 + lane * 62 * f + 40 * f * f];
    c.globalAlpha = on * Math.min(1, 1.6 * Math.sin(Math.PI * u));
    c.beginPath();
    c.moveTo(...at(far));
    c.lineTo(...at(Math.max(0, far - 0.17)));
    c.stroke();
  }
  c.restore();
}
// The pressure bar: LIGHT on the left (cyan), HARD on the right (red); at 0 to 1 is the needle.
export function pressure(c, at, y = 1410) {
  const x0 = 190, x1 = 890, h = 46;
  c.save();
  c.fillStyle = 'rgba(6, 16, 28, 0.86)';
  c.beginPath();
  c.roundRect(x0 - 40, y - 100, x1 - x0 + 80, 172, 30);
  c.fill();
  const g = c.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, CYAN); g.addColorStop(0.45, CYAN); g.addColorStop(0.62, YELLOW); g.addColorStop(1, RED_LINE);
  c.fillStyle = g;
  c.beginPath();
  c.roundRect(x0, y, x1 - x0, h, h / 2);
  c.fill();
  c.font = 'bold 34px Menlo, "SF Mono", monospace';
  c.textBaseline = 'middle';
  c.fillStyle = CYAN; c.textAlign = 'left'; c.fillText('LIGHT', x0, y - 48);
  c.fillStyle = RED_LINE; c.textAlign = 'right'; c.fillText('HARD', x1, y - 48);
  const x = x0 + (x1 - x0) * at;
  c.fillStyle = WHITE;
  c.shadowColor = 'rgba(0, 0, 0, 0.6)';
  c.shadowBlur = 12;
  c.beginPath();
  c.roundRect(x - 9, y - 18, 18, h + 36, 9);
  c.fill();
  c.restore();
}
export const shots = {
  '1-hook-cover': (c, img, t) => {
    const cam = side(1.35), pic = img['02-straight'];
    picture(c, pic, cam);
    mouthLens(c, pic, cam, t, 1, { tip: 0, body: 0 }, RED_RGB);
    vignette(c);
    slamWords(c, "YOU'RE NOT", t, -1, { y: 290, size: 112, box: WHITE });
    slamWords(c, 'MEWING', t, -1, { y: 452, size: 148 });
  },
  '1b-just-closing': (c, img, t) => {
    const cam = side(1.5), pic = img['02-straight'];
    picture(c, pic, cam);
    mouthLens(c, pic, cam, t, 1, { tip: 0, body: 0 }, RED_RGB);
    vignette(c);
    hudTag(c, [330, 1330], 'TONGUE DOWN', RED_LINE, 36);
    slamWords(c, 'JUST CLOSING', t, -1, { y: 290, size: 118, box: RED_LINE, color: WHITE });
    slamWords(c, 'YOUR MOUTH', t, -1, { y: 440, size: 110, box: WHITE });
  },
  '2a-say-n': (c, img, t) => {
    const cam = near(), pic = img['02-straight'];
    picture(c, pic, cam);
    mouthLens(c, pic, cam, t, 1, { tip: 1, body: 0, front: 1 });
    vignette(c);
    slamWords(c, 'SAY "N"', t, -1, { y: 300, size: 156 });
  },
  '2b-freeze': (c, img, t) => {
    const cam = near(1.93), pic = img['02-straight'];
    picture(c, pic, cam);
    mouthLens(c, pic, cam, t, 1, { tip: 1, body: 0, front: 1 });
    spot(c, cam, t, 1);
    vignette(c);
    slamWords(c, 'FREEZE', t, -1, { y: 290, size: 148, box: CYAN });
    slamWords(c, 'TIP GOES HERE', t, -1, { y: 450, size: 88, box: WHITE });
  },
  '3-now-the-back': (c, img, t) => {
    const cam = near(), pic = img['02-straight'];
    picture(c, pic, cam);
    mouthLens(c, pic, cam, t, 1, { tip: 1, body: 1, back: 1 });
    vignette(c);
    slamWords(c, 'NOW THE BACK', t, -1, { y: 290, size: 118 });
    slamWords(c, 'FLAT ON THE ROOF', t, -1, { y: 440, size: 92, box: WHITE });
  },
  '4-light': (c, img, t) => {
    const cam = near(1.75), pic = img['02-straight'];
    picture(c, pic, cam);
    mouthLens(c, pic, cam, t, 1, { tip: 1, body: 1, front: 0.5, back: 0.5 });
    vignette(c);
    pressure(c, 0.24);
    slamWords(c, 'LIGHT AND EVEN', t, -1, { y: 290, size: 112, box: CYAN });
    slamWords(c, 'NOT A HARD PRESS', t, -1, { y: 440, size: 92, box: WHITE });
  },
  '5-breathe-hold': (c, img, t) => {
    const cam = side(1.3), pic = img['02-straight'];
    picture(c, pic, cam);
    mouthLens(c, pic, cam, t, 1, { tip: 1, body: 1 });
    air(c, cam, t, 1);
    vignette(c);
    dial(c, t, { x: 250, y: 1330, r: 120, big: '20', small: 'SEC', fill: 1 });
    slamWords(c, 'BREATHE THROUGH', t, -1, { y: 290, size: 104 });
    slamWords(c, 'YOUR NOSE', t, -1, { y: 434, size: 104, box: WHITE });
  },
  '6-card': (c, img, t) => {
    endCard(c, 9, img.icon, img['02-straight'], { cardAt: 0, wordsAt: 0 });
    slamWords(c, 'PASS OR FAIL?', t, -1, { y: 300, size: 118 });
  },
};
export const need = { screens: [], art: ['02-straight'] };
