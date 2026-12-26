import type { Point } from '@/constants/faceMarks';
import type { RatingPartId } from '@/constants/faceRating';
import { SCAN_STEPS } from '@/constants/faceScan';
import type { ScanRunView } from '@/services/faceScan/engine';
import type { ScanPart } from '@/services/faceScan/score';

import { eyeSpan, type FaceMarks } from './marks';
import { between, distance, middle } from './points';

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

const boxOf = (left: number, top: number, right: number, bottom: number): Box => ({ x: left, y: top, width: right - left, height: bottom - top });

/**
 * The part of the face a score is about: the sharp window on a blurred face and the close-ups on the tiles. Movement and
 * Balance are about the whole face. In the marks' own measure; the face is upright.
 */
export function partBox(part: ScanPart, m: FaceMarks): Box {
  const u = eyeSpan(m);
  const mouth = { left: m.mouthL[0], right: m.mouthR[0] };
  switch (part) {
    case 'browRaise':
      return boxOf(m.templeL[0] + u * 0.02, (m.top[1] + m.forehead[1]) / 2, m.templeR[0] - u * 0.02, m.eyeTopL[1] - u * 0.04);
    case 'eyeSquint':
      return boxOf(m.browOutL[0] - u * 0.06, Math.min(m.browTopL[1], m.browTopR[1]) + u * 0.02, m.browOutR[0] + u * 0.06, Math.max(m.eyeLowL[1], m.eyeLowR[1]) + u * 0.18);
    case 'smile':
      return boxOf(m.edge4L[0] + u * 0.06, m.noseBase[1] - u * 0.02, m.edge4R[0] - u * 0.06, m.lipBottom[1] + u * 0.16);
    case 'lipPucker':
      return boxOf(mouth.left - u * 0.15, m.lipTop[1] - u * 0.15, mouth.right + u * 0.15, m.lipBottom[1] + u * 0.15);
    case 'mouthOpen':
      return boxOf(mouth.left - u * 0.2, m.lipTop[1] - u * 0.14, mouth.right + u * 0.2, m.chin[1] + u * 0.02);
    case 'cheekPuff':
      return boxOf(m.wingR[0] + u * 0.04, m.eyeLowR[1] + u * 0.13, m.edge2R[0] + u * 0.02, m.mouthR[1] + u * 0.2);
    default:
      return boxOf(m.edge0L[0] - u * 0.06, m.top[1] - u * 0.08, m.edge0R[0] + u * 0.06, m.chin[1] + u * 0.1);
  }
}

/** The brackets in front of the camera: around what moves. Both cheeks fill with air, so there they hold both. */
export function cameraBox(part: ScanPart, m: FaceMarks): Box {
  const box = partBox(part, m);
  if (part !== 'cheekPuff') return box;
  const left = m.edge2L[0] - eyeSpan(m) * 0.02;
  return { ...box, x: left, width: box.x + box.width - left };
}

/** What a tile can show: a score of the scan, or a part of the AI rating. */
export type TilePart = ScanPart | RatingPartId;

/** Tiles about the whole face. */
export const isWhole = (part: TilePart) => part === 'movement' || part === 'balance' || part === 'symmetry';

/** The close-up on a part's tile. */
export function tileBox(part: TilePart, m: FaceMarks): Box {
  const u = eyeSpan(m);
  switch (part) {
    case 'jawline':
      // The jaw in the upper part: the tile's words lie at its foot.
      return boxOf(m.edge3L[0], m.lipTop[1] - u * 0.1, m.edge3R[0], m.chin[1] + u * 0.55);
    case 'cheekbones':
      return boxOf(m.edge1L[0], m.eyeLowL[1] - u * 0.12, m.edge1R[0], m.lipTop[1]);
    case 'eyes':
      return partBox('eyeSquint', m);
    case 'skin':
      return boxOf(m.edge2L[0] - u * 0.02, m.eyeLowL[1] + u * 0.06, m.wingL[0] - u * 0.02, m.mouthL[1] + u * 0.12);
    case 'symmetry':
      return partBox('balance', m);
    default:
      return partBox(part, m);
  }
}

/** From the middle of the cheek up to the cheekbone: over the window around the mouth, under the one around the eyes. */
const CHEEK = 0.62;

/** Where a move's lock or number sits on the face: one place each, so that none covers another. */
export function partPin(part: ScanPart, m: FaceMarks): Point {
  switch (part) {
    case 'browRaise':
      return m.forehead;
    case 'eyeSquint':
      return between(m.eyeOutR, m.edge0R, 0.3);
    case 'smile':
      return between(m.cheekL, m.cheekboneL, CHEEK);
    case 'lipPucker':
      return middle(m.lipTop, m.lipBottom);
    case 'mouthOpen':
      return between(m.crease, m.chin, 0.55);
    case 'cheekPuff':
      return between(m.cheekR, m.cheekboneR, CHEEK);
    default:
      return m.glabella;
  }
}

/**
 * A lock on a face with a sharp window (partBox): at least `room` from the window, so it's never half under it. Null when
 * its place is in the window: that part shows there.
 */
export function besideWindow([x, y]: Point, window: Box, room: number): Point | null {
  const edge: Point = [
    Math.min(window.x + window.width, Math.max(window.x, x)),
    Math.min(window.y + window.height, Math.max(window.y, y)),
  ];
  const away = distance(edge, [x, y]);
  if (away === 0) return null;
  return away >= room ? [x, y] : between(edge, [x, y], room / away);
}

/** What the brackets in front of the camera are around: the part that moves, or moves next, else the whole face (null: no face yet). */
export function partInView({ stage, step }: Pick<ScanRunView, 'stage' | 'step'>): ScanPart | null {
  if (stage === 'find') return null;
  if (stage === 'countdown' || stage === 'choice' || stage === 'done') return 'movement';
  const id = SCAN_STEPS[stage === 'release' ? Math.min(step + 1, SCAN_STEPS.length - 1) : step];
  return id === 'rest' ? 'movement' : id;
}
