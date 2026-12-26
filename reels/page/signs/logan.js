// Where things are on Logan's front pictures (reels/031-three-signs-us/art, 864 x 1536), in picture pixels, read off a
// 50 px grid of each picture. Logan is the new US account's guy (owner's pick, 15 Dec 2026): a flat 2D cartoon made by
// Antigravity (agy) from words once (new-account/options/j-logan.png = c01-front); every other pose is an edit of it
// (reels/pose.sh). His face sits about 60 px lower in the picture than the old guy's (page/signs/face.js).
//   c01-front: calm.   c02-serious: brows lowered and pulled in.

// c01-front: the face mesh for the face scan, dots on the forehead, brows, eyes, nose, mouth, cheeks and jaw.
export const MESH = [
  [360, 530], [432, 515], [505, 530],
  [237, 612], [265, 590], [300, 582], [345, 588], [385, 605],
  [480, 605], [520, 588], [565, 582], [600, 590], [627, 612],
  [265, 657], [322, 640], [372, 664], [322, 668],
  [490, 662], [540, 637], [597, 657], [540, 670],
  [432, 690], [432, 745], [432, 800], [390, 797], [475, 797],
  [340, 875], [432, 862], [525, 875], [432, 915],
  [285, 745], [580, 745], [290, 830], [575, 830],
  [212, 700], [222, 780], [232, 850], [257, 915], [320, 985], [432, 1030], [544, 985], [607, 915], [632, 850],
  [642, 780], [652, 700],
];

// c02-serious: each brow's top edge from its tail to its inner end, and its bottom edge the same way, read off c02 with
// a 20 px grid (15 Dec).
export const SERIOUS_BROWS = [
  { top: [[237, 614], [262, 594], [300, 585], [345, 590], [387, 600]], bottom: [[245, 615], [290, 605], [340, 605], [387, 617]] },
  { top: [[625, 612], [605, 594], [565, 585], [520, 588], [472, 602]], bottom: [[620, 615], [575, 605], [525, 606], [472, 617]] },
];
