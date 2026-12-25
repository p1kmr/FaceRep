// Cole cut out of his blue background (art made by reels/cutout.py), standing in a scene drawn in code. His face is only
// ever moved, turned and scaled as one piece. Below and beside the picture his black T-shirt goes on, so he can be smaller than the frame.

import { camera } from '/page/explain.js';
import { faceBoxes } from '/page/kit/spots.js';
import { ink, path, pen } from '/page/cole/ink.js';

export const EYES = [250, 545, 615, 612], BROWS = [215, 500, 650, 552];
export const CALM = { eyes: EYES, brows: BROWS, mouth: [325, 780, 540, 880] }, GRIN = { eyes: EYES, brows: BROWS, mouth: [295, 755, 580, 880] };

/** The camera that puts his eyes at (x, eyes) on the scene, k scene px per picture px. His chin is then at eyes + 410 * k. */
export const stand = ({ x = 540, eyes = 735, k = 1.05 } = {}) => ({ fx: 433, fy: 578, sx: x, sy: eyes, k });

const TEE = 'M40,1097 L0,1115 C-62,1143 -130,1174 -178,1234 C-210,1286 -218,1400 -226,2100 L1090,2100 C1082,1400 1074,1286 1042,1232 C994,1170 926,1137 864,1109 L824,1091 Z';
/** Him in the scene: the shirt that goes on past the picture, then the picture. rot: he tips around his collar. */
export function cole(c, pic, cam, { rot = 0 } = {}) {
  camera(c, cam, () => {
    if (rot) { c.translate(433, 1240); c.rotate(rot); c.translate(-433, -1240); }
    ink(c, TEE, { fill: '#1F1D1D', line: 6, color: '#080505' });
    pen(c, 'M-116,1420 C-108,1500 -104,1640 -104,1900', 5, '#080505');
    pen(c, 'M980,1420 C972,1500 968,1640 968,1900', 5, '#080505');
    c.drawImage(pic, 0, 0);
  });
}

/** The sky of his own pictures. */
export function blueSky(c) {
  const g = c.createLinearGradient(0, 0, 0, 1920);
  [[0, '#98CDFD'], [0.35, '#A8D7FC'], [0.55, '#B9DFFC'], [0.8, '#AAD8FC']].forEach(([at, color]) => g.addColorStop(at, color));
  c.fillStyle = g;
  c.fillRect(-200, -200, 1480, 2320);
}
/** The scene's own camera: closer (z) on the point (x, y), which then sits at (sx, sy) on screen. */
export const lens = (z = 1, x = 540, y = 960, sx = x, sy = y) => ({ fx: x, fy: y, sx, sy, k: z });
/** Where his face is on screen in a scene seen through a lens (for REEL.check). */
export const facesIn = (scene, cam, spots) => faceBoxes({ ...cam, sx: scene.sx + (cam.sx - scene.fx) * scene.k, sy: scene.sy + (cam.sy - scene.fy) * scene.k, k: cam.k * scene.k }, spots);
export { camera, path };
