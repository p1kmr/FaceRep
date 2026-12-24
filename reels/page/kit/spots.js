// Where his face is: the face boxes that reels/check.mjs compares with the words, and the face points and muscle
// lines on 01-front and the fish picture.

import { toScreen } from '/page/explain.js';

// Face boxes on screen: spots { eyes: [x0, y0, x1, y1], ... } in picture px, through the camera.
export function faceBoxes(cam, spots, suffix = '') {
  const out = {};
  for (const [k, [x0, y0, x1, y1]] of Object.entries(spots)) out[k + suffix] = [...toScreen([x0, y0], cam), ...toScreen([x1, y1], cam)];
  return out;
}
// His profile (02-straight): the eye, the brow and the lips (picture px, read off a 25 px grid).
export const PROFILE_SPOTS = { eye: [478, 412, 540, 448], brow: [462, 388, 545, 412], mouth: [528, 543, 580, 590] };
// His front picture (01-front, 864 x 1536): both eyes, both brows and the mouth.
export const FRONT_SPOTS = { eyes: [250, 535, 615, 605], brows: [205, 480, 670, 548], mouth: [330, 790, 540, 885] };
// The zygomaticus (cheekbone down to the mouth corner, his right side on 01-front; mirror() for the other) and its widths.
export const mirror = (pts) => pts.map(([x, y]) => [866 - x, y]);
export const ZYGO = [[[228, 660], [262, 712], [298, 770]], [24, 30, 24]];
// The masseter, the chewing muscle at the back of the cheek (036's), the same way.
export const MASSETER = [[[226, 700], [214, 790], [206, 885]], [58, 74, 62]];
// 023's face points on 01-front (the scan's dots), and on the fish picture (023's 02-fish, 768 x 1376).
export const FRONT_LM = [[290, 565], [350, 568], [515, 568], [580, 565], [300, 515], [565, 515], [435, 470], [435, 640],
  [435, 705], [392, 742], [480, 742], [335, 832], [530, 832], [435, 805], [435, 866], [435, 1015], [195, 830], [300, 950],
  [565, 950], [670, 830], [215, 670], [655, 670], [370, 925], [500, 925], [290, 700], [576, 700], [250, 760], [616, 760]];
export const FISH_LM = [[318, 570], [550, 570], [300, 520], [565, 520], [432, 470], [432, 640], [432, 720], [372, 820], [492, 820],
  [432, 790], [432, 865], [432, 985], [210, 760], [655, 760], [300, 790], [566, 790], [245, 900], [620, 900]];
