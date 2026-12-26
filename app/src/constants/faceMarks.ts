/** A point on a picture or the screen. */
export type Point = readonly [x: number, y: number];

/**
 * The parts of a face in a picture, as Apple's Vision names them: points as shares (0–1) of the picture's width and
 * height, from its top left. "left" is the picture's left. Found on the iPhone in the scan's own photo
 * (services/faceTracking.ts findFacePoints) only to draw the scan's look on it: never saved, sent, measured or compared.
 */
export interface FacePoints {
  /** The picture's size in pixels. */
  width: number;
  height: number;
  /** Along the edge of the face: from the ear on the right, over the chin (8), to the ear on the left. */
  contour: readonly Point[];
  /** From the outer end over the top to the inner end, then back underneath. */
  leftBrow: readonly Point[];
  rightBrow: readonly Point[];
  /** From the outer corner over the top to the inner corner (3), then back underneath. */
  leftEye: readonly Point[];
  rightEye: readonly Point[];
  /** Around the nose: bridge (0), left side (1), left wing (2), under it (4), right wing (6), right side (7). */
  nose: readonly Point[];
  /** Down the middle of the nose: bridge (0) to tip (3). */
  noseCrest: readonly Point[];
  /** Around the mouth: cupid's bow (3), right corner (7), under the lower lip (10), left corner (13). */
  outerLips: readonly Point[];
}

/**
 * The points of a face the scan's look is drawn with (docs/face-scan.md "The look") and the fine lines between them.
 * services/scanLook/marks.ts works out where each one is, from the parts Apple's Vision finds in the scan's photo, or
 * from the drawing's own (constants/guideFaces.ts).
 */

/** Down the middle, from the top of the forehead to the chin. */
export const MID_MARKS = ['top', 'forehead', 'glabella', 'bridge', 'noseMid', 'noseTip', 'noseBase', 'lipTop', 'lipBottom', 'crease', 'chin'] as const;
export type MidMark = (typeof MID_MARKS)[number];

/** Once on each side; edge0 (at the ear) to edge7 (beside the chin) go down the edge of the face. */
export const SIDE_MARKS = [
  'temple', 'hairline', 'overBrow', 'browOut', 'browTop', 'browIn', 'eyeOut', 'eyeTop', 'eyeIn', 'eyeLow', 'noseSide', 'wing',
  'mouth', 'lipUp', 'lipLow', 'cheekbone', 'cheek', 'jowl', 'edge0', 'edge1', 'edge2', 'edge3', 'edge4', 'edge5', 'edge6', 'edge7',
] as const;
export type SideMark = (typeof SIDE_MARKS)[number];

/** L and R are the picture's left and right. */
export type MarkId = MidMark | `${SideMark}${'L' | 'R'}`;

/**
 * The lines as triangles, for one side of the face; the other side is the same mirrored. The eyes and the mouth stay
 * open. (Made once as the Delaunay triangles of the man's drawing, so they are well shaped on any face.)
 */
export const FACE_TRIANGLES: readonly (readonly [MidMark | SideMark, MidMark | SideMark, MidMark | SideMark])[] = [
  ['top', 'forehead', 'hairline'], ['temple', 'browOut', 'browTop'], ['forehead', 'glabella', 'browIn'], ['temple', 'hairline', 'overBrow'],
  ['temple', 'browTop', 'overBrow'], ['forehead', 'hairline', 'overBrow'], ['browTop', 'browIn', 'overBrow'], ['forehead', 'browIn', 'overBrow'],
  ['browOut', 'browTop', 'eyeOut'], ['browTop', 'browIn', 'eyeTop'], ['browTop', 'eyeOut', 'eyeTop'], ['glabella', 'bridge', 'eyeIn'],
  ['glabella', 'browIn', 'eyeIn'], ['bridge', 'noseMid', 'eyeIn'], ['browIn', 'eyeTop', 'eyeIn'], ['noseTip', 'noseBase', 'wing'],
  ['noseMid', 'noseTip', 'noseSide'], ['noseTip', 'wing', 'noseSide'], ['noseMid', 'eyeIn', 'noseSide'], ['eyeIn', 'eyeLow', 'noseSide'],
  ['noseBase', 'lipTop', 'lipUp'], ['noseBase', 'wing', 'lipUp'], ['wing', 'mouth', 'lipUp'], ['lipBottom', 'crease', 'lipLow'],
  ['temple', 'browOut', 'edge0'], ['browOut', 'eyeOut', 'edge0'], ['crease', 'lipLow', 'edge6'], ['crease', 'chin', 'edge7'],
  ['crease', 'edge6', 'edge7'], ['eyeOut', 'edge0', 'cheekbone'], ['edge0', 'edge1', 'cheekbone'], ['eyeOut', 'eyeLow', 'cheekbone'],
  ['edge1', 'edge2', 'cheekbone'], ['eyeLow', 'noseSide', 'cheekbone'], ['wing', 'mouth', 'cheek'], ['edge3', 'edge4', 'cheek'],
  ['wing', 'noseSide', 'cheek'], ['noseSide', 'cheekbone', 'cheek'], ['edge2', 'edge3', 'cheek'], ['edge2', 'cheekbone', 'cheek'],
  ['edge4', 'edge5', 'jowl'], ['mouth', 'lipLow', 'jowl'], ['lipLow', 'edge6', 'jowl'], ['edge5', 'edge6', 'jowl'],
  ['edge4', 'cheek', 'jowl'], ['mouth', 'cheek', 'jowl'],
];
