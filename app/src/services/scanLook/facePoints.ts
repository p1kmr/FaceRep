import type { FacePoints, Point } from '@/constants/faceMarks';

/** How many points each part has (Vision's 76-point set). */
const COUNTS = { contour: 17, leftBrow: 6, rightBrow: 6, leftEye: 6, rightEye: 6, nose: 8, noseCrest: 6, outerLips: 14 } as const;
const PARTS = Object.keys(COUNTS) as (keyof typeof COUNTS)[];

/** A part may reach a little over the picture's edge, not far. */
const MARGIN = 0.25;
/** The eyes are at least this far apart (share of the picture's width): smaller is a face far behind the user. */
const MIN_EYES = 0.08;

const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const onPicture = (v: unknown): v is number => finite(v) && v >= -MARGIN && v <= 1 + MARGIN;

/** What the iPhone found, checked; null when it isn't one whole, sensible face (the drawing then stands in). */
export function readFacePoints(raw: unknown): FacePoints | null {
  if (!raw || typeof raw !== 'object') return null;
  const value = raw as Record<string, unknown>;
  const { width, height } = value;
  if (!finite(width) || !finite(height) || width <= 0 || height <= 0) return null;
  const parts = {} as Record<keyof typeof COUNTS, Point[]>;
  for (const part of PARTS) {
    const points = value[part];
    if (!Array.isArray(points) || points.length !== COUNTS[part]) return null;
    if (!points.every((p) => Array.isArray(p) && p.length === 2 && p.every(onPicture))) return null;
    parts[part] = points as Point[];
  }
  // The right way up, with both eyes to see.
  const eyes = parts.rightEye[0][0] - parts.leftEye[0][0];
  const eyeLine = Math.max(parts.leftEye[0][1], parts.rightEye[0][1]);
  if (eyes < MIN_EYES || parts.contour[8][1] <= eyeLine || parts.outerLips[3][1] <= eyeLine) return null;
  return { width, height, ...parts };
}
