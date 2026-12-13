// Where things are on the cartoon guy's front pictures (reels/020-three-signs/art, 864 x 1536, Figma's image tool from
// his look in words), in picture pixels, read off a 50 px grid of each picture.
//   c01-front: calm.   c02-serious: brows lowered and pulled in.
// The two pictures don't line up exactly, so the reel cuts between them and never cross-fades.

// c01-front: the face mesh for the face scan, dots on the forehead, brows, eyes, nose, mouth, cheeks and jaw.
export const MESH = [
  [330, 470], [432, 462], [535, 470],
  [228, 545], [265, 513], [300, 507], [340, 515], [385, 527],
  [478, 527], [515, 515], [565, 507], [600, 505], [638, 540],
  [248, 590], [322, 560], [400, 590], [322, 606],
  [466, 590], [545, 560], [618, 590], [545, 606],
  [432, 620], [432, 680], [432, 730], [395, 742], [470, 742],
  [342, 820], [432, 806], [523, 820], [432, 850],
  [270, 680], [600, 680], [300, 765], [565, 765],
  [215, 700], [218, 780], [224, 845], [272, 905], [350, 970], [432, 985], [514, 970], [594, 905], [640, 845],
  [646, 780], [650, 700],
];

// c02-serious: each brow's top edge from its tail to its inner end, and its bottom edge the same way.
export const SERIOUS_BROWS = [
  { top: [[208, 545], [256, 527], [306, 535], [356, 552], [396, 570]], bottom: [[221, 549], [281, 550], [331, 562], [376, 577], [401, 590]] },
  { top: [[653, 545], [631, 527], [581, 530], [531, 542], [481, 560], [464, 575]], bottom: [[646, 548], [606, 552], [556, 562], [506, 575], [466, 590]] },
];
