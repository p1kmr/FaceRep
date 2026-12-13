// Where things are on the explainer guy's front picture (reels/017-hunter-eyes/art/01-front.png, 864 x 1536: the
// guy from 014-016, seen from the front, made with Figma's image tool from his look in words). Picture pixels.
// Used by page/hunter/warp.js (what moves) and page/hunter/marks.js (what is drawn on top).

export const SIZE = { w: 864, h: 1536 };

// Iris centres (the picture's left eye first), the iris radius, and the lid lines over and under the iris.
export const EYES = [[308, 570], [557, 570]];
export const IRIS_R = 22;
export const LIDS = { upper: 552, lower: 590 };

// Each brow's top and bottom edge, from the inner head out to the tail.
export const BROWS = [
  { top: [[405, 508], [370, 495], [320, 488], [262, 492], [210, 502]], bottom: [[405, 545], [370, 532], [320, 520], [262, 518], [210, 520]] },
  { top: [[462, 505], [495, 495], [545, 486], [605, 488], [665, 500]], bottom: [[462, 542], [495, 530], [545, 520], [605, 516], [665, 518]] },
];
export const GLABELLA = [433, 528]; // between the brows

// The bands the warp moves (rows of pixels): the brows (with the forehead above and the upper lids below) and, per
// eye, the upper and lower lids. The lid bands meet at row 566 (inside the iris), so the eye closes without a seam.
export const BROW_BAND = { x0: 150, x1: 714, y0: 380, peak: 500, y1: 551, feather: 44, lift: 24 };
export const LOWER_BAND = { half: 88, y0: 566, y1: 642, feather: 34 };
export const UPPER_BAND = { half: 88, y0: 528, y1: 566, feather: 34 };
// Eyes wide (027, warp.js step 3): each upper lid line shows the rows just under it, up to `lift` px, and each lower
// lid line the rows just above it, up to `drop` px. Both start below the brows, so the brows stay still. Their width
// and feather are UPPER_BAND's.
export const OPEN_UPPER_BAND = { y0: 534, y1: 584, lift: 8 };
export const OPEN_LOWER_BAND = { y0: 572, y1: 616, drop: 3 };

// Forehead creases when the brows go up: three arcs, [x0, x1, y] with the middle 6 px higher.
export const CREASES = [[338, 560, 424], [326, 575, 441], [342, 560, 458]];

// Stray hairs: [x, y, angle (radians from straight up), length]. The first STRAYS_MIDDLE grow between the brows; the
// rest sit just off the brows' top and bottom edges.
export const STRAYS_MIDDLE = 10;
export const STRAYS = [
  [414, 536, 0.35, 13], [420, 528, 0.2, 14], [426, 540, 0.05, 12], [431, 525, -0.05, 15], [437, 538, 0.1, 12],
  [443, 527, -0.2, 14], [449, 537, -0.3, 13], [424, 515, 0.15, 11], [440, 514, -0.1, 11], [433, 546, 0, 9],
  [285, 527, 2.8, 8], [345, 534, 3.0, 8], [300, 485, 0.4, 8], [352, 489, -0.3, 7],
  [585, 525, -2.8, 8], [522, 532, -3.0, 8], [568, 483, -0.4, 8], [516, 488, 0.3, 7],
];

// A thin, high, over-plucked arch over each brow (drawn only as a "don't" outline).
export const THIN_ARCH = [
  [[400, 530], [350, 492], [300, 470], [250, 478], [212, 500]],
  [[467, 527], [517, 489], [567, 467], [617, 475], [655, 497]],
];
