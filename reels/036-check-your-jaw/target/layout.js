// The approved still layouts of reel 036, one per target picture (target/*.jpg). Every position, size, colour and
// camera here was drawn and looked at. reel.js copies these and adds the motion in build.md. Not a reel itself.

import { CYAN, RED_LINE, YELLOW, chip, clamp, fontsReady, toScreen } from '/page/explain.js';
import { hudTag } from '/page/scanfx/hud.js';
import { lens } from '/page/scanfx/lens.js';
import { muscle } from '/page/scanfx/muscle.js';
import { CYAN_RGB, xrayPicture } from '/page/scanfx/xray.js';
import { INK, RED_RGB, WHITE } from '/page/kit/base.js';
import { picture, view, vignette } from '/page/kit/camera.js';
import { slamWords } from '/page/kit/titles.js';
import { bumped } from '/page/kit/bumped.js';
import { mirror } from '/page/kit/spots.js';
import { endCard } from '/page/kit/endcard.js';
await fontsReady();
export const front = (z) => view(864, 1536, 433, 700, z), low = (z = 1.3) => view(864, 1536, 433, 735, z);
// The chewing muscle at the back of each cheek (021's points on 01-front) and its lens.
export const MASSETER = [[[226, 700], [214, 790], [206, 885]], [58, 74, 62]], SPOT = [215, 792], PRESS = [252, 790]; // PRESS: where the fingertips go round, on the cheek
// His jaw hangs a little (lips still closed) and his shoulders drop. bumped() keeps a cache per bump list: make it once,
// always with img['01-front'].
export const RELAX = [[433, 985, 190, 95, 0, -13], [433, 880, 130, 50, 0, -5], [120, 1330, 190, 120, 0, -26], [746, 1330, 190, 120, 0, -26]];
// The two lenses: k is how hard the muscle works (1 clenched, 0 loose), ring RED_RGB while clenched, CYAN_RGB once loose.
export function jawLenses(c, pic, cam, t, k, ring, open = 1) {
  const P = (p) => toScreen(p, cam);
  [MASSETER[0], mirror(MASSETER[0])].forEach((line, i) => lens(c, P(i ? mirror([SPOT])[0] : SPOT), 92 * cam.k, open, t + i, {
    show: (cc) => xrayPicture(cc, pic, cam), inside: (cc) => muscle(cc, line.map(P), MASSETER[1].map((w) => w * cam.k), k), ring }));
}
// Three fingertips going round on each jaw muscle, as soft pads with a trail: turn is how many circles so far.
export function fingers(c, cam, turn, on = 1) {
  for (const m of [0, 1]) {
    const [cx, cy] = toScreen(m ? mirror([PRESS])[0] : PRESS, cam), R = 24 * cam.k, dir = m ? -1 : 1;
    c.save();
    c.globalAlpha = on;
    c.strokeStyle = c.shadowColor = CYAN;
    c.shadowBlur = 16;
    c.lineWidth = 8;
    c.lineCap = 'round';
    c.setLineDash([16, 18]);
    c.beginPath();
    c.arc(cx, cy, R + 30 * cam.k, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);
    const a = dir * turn * Math.PI * 2 - Math.PI / 2, ox = cx + R * Math.cos(a), oy = cy + R * Math.sin(a);
    for (const [dx, dy] of [[0, -32], [0, 0], [0, 32]]) { // index, middle and ring fingertip
      const x = ox + dx * cam.k, y = oy + dy * cam.k, r = 17 * cam.k;
      const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
      g.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
      g.addColorStop(1, 'rgba(160, 235, 242, 0.92)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  }
}
// One line of the checklist: a dark pill with a cyan tick; k 0 to 1 pops it in.
export function tick(c, str, y, k) {
  if (k <= 0) return;
  c.save();
  c.translate(540, y);
  c.scale(0.85 + 0.15 * k, 0.85 + 0.15 * k);
  c.globalAlpha = clamp(k * 1.5);
  c.fillStyle = 'rgba(6, 16, 28, 0.86)';
  c.beginPath();
  c.roundRect(-330, -52, 660, 104, 30);
  c.fill();
  c.strokeStyle = c.shadowColor = CYAN;
  c.shadowBlur = 14;
  c.lineWidth = 13;
  c.lineCap = c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(-284, 2); c.lineTo(-262, 26); c.lineTo(-222, -24);
  c.stroke();
  c.shadowBlur = 0;
  c.fillStyle = WHITE;
  c.font = '64px Anton';
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText(str, -180, 4);
  c.restore();
}
// Slow breath rings from his mouth: k 0 to 1 over the breath.
export function breath(c, cam, k) {
  const [x, y] = toScreen([433, 850], cam);
  for (let i = 0; i < 3; i++) {
    const u = clamp(k * 1.4 - i * 0.2);
    if (u <= 0 || u >= 1) continue;
    c.save();
    c.globalAlpha = 0.85 * (1 - u);
    c.strokeStyle = c.shadowColor = CYAN;
    c.shadowBlur = 20;
    c.lineWidth = 9;
    c.beginPath();
    c.ellipse(x, y + 330 * u, 90 + 300 * u, 30 + 95 * u, 0, 0.08 * Math.PI, 0.92 * Math.PI);
    c.stroke();
    c.restore();
  }
}
const caution = (c) => chip(c, 9, [[0, 'JAW PAIN OR CLICKING? SKIP THIS ONE']], { x: 510, y: 1455, size: 30 });
export const shots = {
  '1-hook-cover': (c, img, t) => {
    const cam = front(1.12);
    picture(c, img['01-front'], cam);
    jawLenses(c, img['01-front'], cam, t, 1, RED_RGB);
    vignette(c);
    slamWords(c, "YOU'RE NOT RELAXED", t, -1, { y: 300, size: 100 });
    slamWords(c, 'CHECK YOUR JAW', t, -1, { y: 446, size: 112, box: WHITE });
  },
  '2-clenching': (c, img, t) => {
    const cam = low(1.35);
    picture(c, img['01-front'], cam);
    jawLenses(c, img['01-front'], cam, t, 1, RED_RGB);
    vignette(c);
    slamWords(c, 'CLENCHING?', t, -1, { y: 290, size: 148, box: RED_LINE, color: WHITE });
    slamWords(c, 'RIGHT NOW?', t, -1, { y: 452, size: 100 });
    hudTag(c, [330, 1400], 'CHEWING MUSCLE: ON', RED_LINE, 34);
  },
  '3-let-go': (c, img, t) => {
    const cam = view(864, 1536, 433, 805, 1.05), pic = bumped(img['01-front'], RELAX, 1);
    picture(c, pic, cam);
    jawLenses(c, pic, cam, t, 0, CYAN_RGB);
    vignette(c);
    slamWords(c, 'LET IT GO', t, -1, { y: 300, size: 136, box: CYAN });
    tick(c, 'TEETH APART', 1236, 1);
    tick(c, 'LIPS CLOSED', 1348, 1);
    tick(c, 'SHOULDERS DOWN', 1460, 1);
  },
  '4a-slow-circles': (c, img, t) => {
    const cam = low(1.3), pic = bumped(img['01-front'], RELAX, 1);
    picture(c, pic, cam);
    fingers(c, cam, 0.15);
    vignette(c);
    slamWords(c, 'SLOW CIRCLES', t, -1, { y: 300, size: 132 });
    caution(c);
  },
  '4b-light-pressure': (c, img, t) => {
    const cam = low(1.3), pic = bumped(img['01-front'], RELAX, 1);
    picture(c, pic, cam);
    fingers(c, cam, 0.6);
    vignette(c);
    slamWords(c, 'SLOW CIRCLES', t, -1, { y: 300, size: 132 });
    slamWords(c, 'LIGHT PRESSURE', t, -1, { y: 456, size: 100, box: WHITE });
    caution(c);
  },
  '5-breathe-out': (c, img, t) => {
    const cam = front(1.0), pic = bumped(img['01-front'], RELAX, 1);
    picture(c, pic, cam);
    breath(c, cam, 0.55);
    vignette(c);
    slamWords(c, 'BREATHE OUT', t, -1, { y: 300, size: 132, box: CYAN });
  },
  '6-card': (c, img, t) => {
    endCard(c, 9, img.icon, img['02-straight'], { cardAt: 0, wordsAt: 0 });
    slamWords(c, 'WERE YOU CLENCHING?', t, -1, { y: 300, size: 88 });
  },
};
export const need = { screens: [], art: ['01-front', '02-straight'] };
