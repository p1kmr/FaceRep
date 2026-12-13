// Points on the two pictures of the guy in 019-jawline (both 864 x 1536, Figma's image tool from his look in words),
// in picture pixels, read off 2x grids of the pictures.
//   01-front: straight on.   02-turn: a three-quarter view, his face turned to the right of the picture.

// 01-front: the drawn edge of his jaw, from below his right ear (left of the picture) round the chin to below his left
// ear.
export const FRONT_JAW = [
  [183, 740], [187, 800], [190, 822], [200, 840], [217, 860], [232, 880], [251, 900], [270, 920], [290, 940], [312, 960],
  [332, 980], [357, 1000], [390, 1013], [432, 1016], [476, 1013], [512, 1000], [537, 980], [552, 960], [570, 940],
  [587, 920], [612, 900], [632, 880], [650, 860], [662, 840], [671, 820], [676, 780], [682, 740],
];
export const FRONT_MID = 432; // the middle of his face
export const FRONT_NECK = [186, 682]; // the neck's sides under the jaw
// Where light from above lands on his face: [x, y, r].
export const FRONT_LIT = [[432, 430, 240], [300, 650, 110], [566, 650, 110], [432, 610, 70]];

// 02-turn: the edge of his jaw from below his ear, down its back edge, round the corner and along to the chin.
export const TURN_JAW = [
  [200, 742], [203, 772], [211, 803], [222, 822], [236, 840], [256, 856], [280, 872], [320, 897], [360, 925],
  [400, 945], [440, 965], [480, 975], [520, 979], [550, 977], [580, 965], [592, 945], [599, 920], [602, 900],
];
export const TURN_CORNER = 4; // the index of the jaw's corner in TURN_JAW
// The front and side of his neck, under the jaw down to the collar: where the platysma lies.
export const TURN_NECK = [
  [222, 822], [236, 840], [256, 856], [280, 872], [320, 897], [360, 925], [400, 945], [440, 965], [480, 975],
  [520, 979], [530, 986], [510, 1040], [494, 1086], [490, 1190], [460, 1228], [420, 1242], [360, 1232], [290, 1200],
  [220, 1165], [160, 1122], [176, 1000], [200, 900],
];
// Its fibers run from the jaw (from the corner to the chin) down to the collar (from the side to the front).
export const TURN_FIBER_TOP = [[236, 840], [280, 872], [360, 925], [440, 965], [520, 979]];
export const TURN_COLLAR = [[165, 1125], [220, 1165], [290, 1200], [360, 1232], [420, 1242], [470, 1222]];
