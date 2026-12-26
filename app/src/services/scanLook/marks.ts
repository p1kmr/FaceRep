import type { FacePoints, MarkId, MidMark, Point, SideMark } from '@/constants/faceMarks';

import { between, distance, middle, plus, turned } from './points';

export type FaceMarks = Readonly<Record<MarkId, Point>>;

/** A face ready to draw on: its picture turned so the face stands upright, and where its points then are. */
export interface UprightFace {
  /** The picture's height when its width is 1. */
  ratio: number;
  /** Radians to turn the picture by (the tilt of the head, taken back). */
  turn: number;
  /** The face's points on the turned picture: from the picture's middle, in picture widths. */
  marks: FaceMarks;
}

/** The hairline over the brows, in heights of the nose (brow to nose base): Vision finds no forehead. */
const FOREHEAD = 0.8;
/** The forehead's outline between the ears and the top: how far round (degrees) and how square it is. */
const TEMPLE = 32;
const HAIRLINE = 62;
const SQUARE = 2 / 2.3;

/** The scan look's points (constants/faceMarks.ts) from the parts of a face, with the face stood upright. */
export function uprightFace(points: FacePoints): UprightFace {
  const ratio = points.height / points.width;
  const eye = (part: readonly Point[]) => middle(...part.map(([x, y]): Point => [x, y * ratio]));
  const [left, right] = [eye(points.leftEye), eye(points.rightEye)];
  const turn = -Math.atan2(right[1] - left[1], right[0] - left[0]);
  /** A point of the picture, from its middle with the picture turned. */
  const at = ([x, y]: Point): Point => turned([x - 0.5, (y - 0.5) * ratio], turn);
  return { ratio, turn, marks: marksOf(points, at) };
}

function marksOf(f: FacePoints, at: (p: Point) => Point): FaceMarks {
  const part = (points: readonly Point[], ...index: number[]) => middle(...index.map((i) => at(points[i])));
  const brows = middle(at(f.leftBrow[2]), at(f.rightBrow[2]));
  const noseBase = at(f.nose[4]);
  const chin = at(f.contour[8]);
  const lipBottom = at(f.outerLips[10]);
  // The face is upright, so the forehead is straight above the brows.
  const top = plus(brows, [0, -distance(brows, noseBase) * FOREHEAD]);
  const mid: Record<MidMark, Point> = {
    top,
    forehead: middle(brows, top),
    glabella: middle(at(f.leftBrow[3]), at(f.rightBrow[3])),
    bridge: at(f.noseCrest[0]),
    noseMid: part(f.noseCrest, 1, 2),
    noseTip: at(f.noseCrest[3]),
    noseBase,
    lipTop: at(f.outerLips[3]),
    lipBottom,
    crease: between(lipBottom, chin, 0.45),
    chin,
  };

  const ears = middle(at(f.contour[0]), at(f.contour[16]));
  const half = distance(at(f.contour[0]), at(f.contour[16])) / 2;
  const height = ears[1] - top[1];
  const sideOf = (isLeft: boolean): Record<SideMark, Point> => {
    const brow = isLeft ? f.leftBrow : f.rightBrow;
    const eye = isLeft ? f.leftEye : f.rightEye;
    /** 0 at the ear, 8 at the chin. */
    const edge = (i: number) => at(f.contour[isLeft ? 16 - i : i]);
    const nose = (l: number, r: number) => at(f.nose[isLeft ? l : r]);
    const lips = (l: number, r: number) => at(f.outerLips[isLeft ? l : r]);
    const outline = (degrees: number): Point => {
      const angle = (degrees * Math.PI) / 180;
      const across = (isLeft ? -half : half) * Math.pow(Math.cos(angle), SQUARE);
      return plus(ears, [across, -height * Math.pow(Math.sin(angle), SQUARE)]);
    };
    const hairline = outline(HAIRLINE);
    const browTop = at(brow[1]);
    const eyeLow = part(eye, 4, 5);
    const wing = nose(2, 6);
    const mouth = lips(13, 7);
    return {
      temple: outline(TEMPLE),
      hairline,
      overBrow: between(browTop, hairline, 0.48),
      browOut: at(brow[0]),
      browTop,
      browIn: at(brow[2]),
      eyeOut: at(eye[0]),
      eyeTop: part(eye, 1, 2),
      eyeIn: at(eye[3]),
      eyeLow,
      noseSide: nose(1, 7),
      wing,
      mouth,
      lipUp: lips(1, 5),
      lipLow: middle(lips(11, 9), lips(12, 8)),
      cheekbone: between(eyeLow, edge(2), 0.42),
      cheek: between(wing, edge(3), 0.5),
      jowl: between(mouth, edge(5), 0.52),
      edge0: edge(0),
      edge1: edge(1),
      edge2: edge(2),
      edge3: edge(3),
      edge4: edge(4),
      edge5: edge(5),
      edge6: edge(6),
      edge7: edge(7),
    };
  };

  const marks = { ...mid } as Record<MarkId, Point>;
  for (const side of ['L', 'R'] as const) {
    for (const [name, point] of Object.entries(sideOf(side === 'L')) as [SideMark, Point][]) marks[`${name}${side}`] = point;
  }
  return marks;
}

/** Every point scaled and moved, e.g. from the picture to the screen (place.ts). */
export function mapMarks(marks: FaceMarks, map: (p: Point) => Point): FaceMarks {
  return Object.fromEntries(Object.entries(marks).map(([id, p]) => [id, map(p)])) as unknown as FaceMarks;
}

/** The face's width between the outer corners of the eyes: the measure for margins around its parts. */
export const eyeSpan = (marks: FaceMarks): number => distance(marks.eyeOutL, marks.eyeOutR);
