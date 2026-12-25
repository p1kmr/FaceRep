// The whole Cole: generated pictures of him with his arms and hands (864 x 1536, his blue background cut away by reels/cutout.py --body).
// Used from 058 on in place of the loose hands of hand.js. He is only ever moved, turned and scaled as one piece.

import { popIn, storeCard } from '/page/explain.js';
import { APP_NAME, INK, WHITE } from '/page/kit/base.js';
import { slamWords } from '/page/kit/titles.js';
import { camera } from '/page/cole/cut.js';

/** Where his eyes, brows and mouth are in each picture (picture px), for REEL.check and for placing him by his eyes. */
export const FACES = {
  yawn: { eyes: [369, 699, 498, 713], brows: [360, 669, 503, 691], mouth: [394, 775, 470, 835] },
  point: { eyes: [353, 435, 527, 466], brows: [330, 412, 540, 439], mouth: [385, 551, 493, 589] },
  shrug: { eyes: [362, 547, 500, 567], brows: [351, 526, 510, 544], mouth: [391, 637, 470, 664] },
  arms: { eyes: [351, 428, 513, 455], brows: [337, 405, 524, 429], mouth: [387, 536, 475, 567] },
  phone: { eyes: [347, 500, 520, 523], brows: [331, 466, 536, 493], mouth: [385, 607, 479, 637] },
  caught: { eyes: [357, 488, 500, 510], brows: [352, 466, 511, 490], mouth: [397, 580, 470, 600] },
  chin: { eyes: [344, 520, 510, 547], brows: [331, 497, 527, 520], mouth: [375, 629, 483, 668] },
  pillow: { eyes: [355, 418, 513, 441], brows: [337, 391, 527, 414], mouth: [387, 524, 475, 554] },
  stand: { eyes: [387, 246, 479, 262], brows: [378, 232, 486, 246], mouth: [405, 306, 455, 324] },
  viking: { eyes: [399, 235, 478, 251], brows: [392, 218, 486, 235], mouth: [416, 307, 456, 324] },
  side: { eyes: [323, 365, 461, 407], brows: [345, 333, 455, 380], mouth: [370, 445, 415, 475] },
  back: { eyes: [358, 405, 506, 421], brows: [344, 375, 517, 394], mouth: [391, 493, 473, 520] },
};
/** The camera that puts the middle of his eyes at (x, eyes) on the scene, k scene px per picture px. */
export function whole(name, { x = 540, eyes = 760, k = 1.3 } = {}) {
  const [x0, y0, x1, y1] = FACES[name].eyes;
  return { fx: (x0 + x1) / 2, fy: (y0 + y1) / 2, sx: x, sy: eyes, k };
}
/** Him, whole. rot: he tips around the point pivot (picture px), his feet or the bottom of the picture. */
export function body(c, pic, cam, { rot = 0, pivot = [432, 1536], kx = 1, ky = 1 } = {}) {
  camera(c, cam, () => {
    if (rot || kx !== 1 || ky !== 1) { c.translate(...pivot); c.rotate(rot); c.scale(kx, ky); c.translate(-pivot[0], -pivot[1]); }
    c.drawImage(pic, 0, 0);
  });
}
/** The App Store card of kit/endcard.js, with whatever `behind` draws between the studio blue and the card. */
export function endBody(c, t, icon, behind, { cardAt, wordsAt, words = 'ON THE APP STORE' }) {
  const g = c.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, 'rgb(211, 223, 241)');
  g.addColorStop(1, 'rgb(180, 198, 227)');
  c.fillStyle = g;
  c.fillRect(0, 0, 1080, 1920);
  behind();
  const low = c.createLinearGradient(0, 1050, 0, 1560); // the shirt fades into the blue, so the card and the caption stand free
  low.addColorStop(0, 'rgba(184, 201, 229, 0)');
  low.addColorStop(1, 'rgba(184, 201, 229, 1)');
  c.fillStyle = low;
  c.fillRect(0, 1050, 1080, 870);
  c.save();
  c.translate(500, 1330);
  c.scale(0.92, 0.92);
  c.translate(-540, -1330);
  storeCard(c, icon, { y: 1330, pop: popIn(t, cardAt, 0.4), name: APP_NAME });
  c.restore();
  slamWords(c, words, t, wordsAt, { y: 1130, size: 96, box: INK, color: WHITE });
}
