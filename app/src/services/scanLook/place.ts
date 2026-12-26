import type { Point } from '@/constants/faceMarks';

import type { FaceMarks, UprightFace } from './marks';
import type { Oval } from './oval';
import type { Box } from './parts';
import { distance, middle, plus, turned } from './points';

export interface Size {
  width: number;
  height: number;
}

/** How a face's picture lies on the screen: its width and where its middle is (it's turned by UprightFace.turn). */
export interface Placement {
  width: number;
  x: number;
  y: number;
  /** A photo narrower than the stage: its sides fade into the dark (FacePicture). */
  soft?: boolean;
}

/** From the marks' measure (picture widths from the picture's middle) to the screen. */
export const onScreen = (place: Placement) => (p: Point): Point => [place.x + p[0] * place.width, place.y + p[1] * place.width];

const clamp = (value: number, room: number) => Math.min(room, Math.max(-room, value));

/** At most this much bigger than asked, to leave no empty corner beside a turned or off-centre photo. */
const MAX_ZOOM = 1.6;

/**
 * What the picture has to fill: the drawings nothing (they have no background), a photo the whole stage, or only its
 * height, with its sides fading into the dark.
 */
type Fill = 'nothing' | 'stage' | 'height';

/**
 * Puts the point `from` of the picture at `to` on the stage with the picture `width` wide. A photo is made bigger and
 * moved so far that it fills what it has to.
 */
function fit({ ratio, turn }: UprightFace, stage: Size, from: Point, to: Point, width: number, fill: Fill): Placement {
  if (fill === 'nothing') return { width, x: to[0] - from[0] * width, y: to[1] - from[1] * width };
  const [cos, sin] = [Math.cos(turn), Math.abs(Math.sin(turn))];
  // The stage's size along the turned picture's own sides: what the picture has to cover.
  const need = { width: stage.width * cos + stage.height * sin, height: stage.width * sin + stage.height * cos };
  const w = Math.max(width, Math.min(Math.max(fill === 'stage' ? need.width : 0, need.height / ratio), width * MAX_ZOOM));
  // How far the picture may then be moved along its sides before an edge shows (a narrower one: before a side is cut off).
  const room: Point = [Math.abs(w - need.width) / 2, Math.max(0, (w * ratio - need.height) / 2)];
  const centre: Point = [stage.width / 2, stage.height / 2];
  const off = turned([to[0] - from[0] * w - centre[0], to[1] - from[1] * w - centre[1]], -turn);
  const [x, y] = plus(centre, turned([clamp(off[0], room[0]), clamp(off[1], room[1])], turn));
  return { width: w, x, y, soft: w < need.width };
}

/**
 * The whole face on a stage: `share` of its height from the hairline to the chin, its middle at `centerY` (a share). It's
 * held at the chin: a photo that has to be bigger to fill the stage grows over the hair, not over the words below.
 */
export function placeFace(face: UprightFace, stage: Size, { share, centerY, photo }: { share: number; centerY: number; photo: boolean }): Placement {
  const { top, chin } = face.marks;
  const width = (stage.height * share) / distance(top, chin);
  return fit(face, stage, [middle(top, chin)[0], chin[1]], [stage.width / 2, stage.height * (centerY + share / 2)], width, photo ? 'height' : 'nothing');
}

/** A place on the stage at least `margin` from its edges: a lock or a score stays whole, also on a part that is cut off. */
export const keepInside = ([x, y]: Point, stage: Size, margin: number): Point => [
  Math.min(stage.width - margin, Math.max(margin, x)),
  Math.min(stage.height - margin, Math.max(margin, y)),
];

/** A close-up: `box` (in the marks' measure) fills the stage as far as it can, `margin` (1.2 = a fifth more) around it. */
export function placeBox(face: UprightFace, box: Box, stage: Size, { margin, photo }: { margin: number; photo: boolean }): Placement {
  const width = Math.min(stage.width / box.width, stage.height / box.height) / margin;
  return fit(face, stage, [box.x + box.width / 2, box.y + box.height / 2], [stage.width / 2, stage.height / 2], width, photo ? 'stage' : 'nothing');
}

/** Where a face is in the oval in front of the camera: the hair at its top, the chin near its bottom (shares of its height). */
const IN_OVAL = { hairline: 0.17, chin: 0.94 };

/** Puts a face where the scan asks for it: filling the oval in front of the camera (for the brackets there). */
export function placeInOval(marks: FaceMarks, oval: Oval): Placement {
  const { top, chin } = marks;
  const height = oval.radiusY * 2;
  const width = (height * (IN_OVAL.chin - IN_OVAL.hairline)) / distance(top, chin);
  const centre = middle(top, chin);
  const y = oval.y - oval.radiusY + (height * (IN_OVAL.chin + IN_OVAL.hairline)) / 2;
  return { width, x: oval.x - centre[0] * width, y: y - centre[1] * width };
}
