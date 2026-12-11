import type { FaceArea } from './faceMap';

/**
 * The AI rating (docs/face-rating.md): what it rates, and how its one photo is taken. The Worker makes the rating
 * (worker/src/lib/rating.js) and decides who gets one (ratingAccess.js).
 */
export const RATING_PARTS = ['jawline', 'cheekbones', 'eyes', 'skin', 'symmetry'] as const;
export type RatingPartId = (typeof RATING_PARTS)[number];

/** The Exercises tab's area for each part; skin and symmetry have none (a face care tip and the face scan instead). */
export const PART_AREA: Record<RatingPartId, FaceArea | null> = {
  jawline: 'jaw',
  cheekbones: 'cheeks',
  eyes: 'eyes',
  skin: null,
  symmetry: null,
};

export const RATING = {
  /** The Worker's scores: 3.0 to 10.0 with one decimal. */
  minScore: 3,
  maxScore: 10,
  /** The photo is taken once the face has been ready this long: found, looking at the screen, close enough. */
  holdMs: 1200,
  /** Degrees between where the face points and the camera. */
  maxTurnDeg: 15,
  /** Metres from the camera. */
  minDistance: 0.2,
  maxDistance: 0.6,
  /** The Simulator has no camera: its stand-in picture is taken after this long. */
  simulatorReadyMs: 1500,
  /** No usable face for this long: the screen says why and offers to try again. */
  timeoutMs: 30_000,
  /** The Worker gives the model 25 s; the app waits a little longer. */
  requestTimeoutMs: 35_000,
  /** "Your focus": the parts with the lowest scores, at most this many. */
  focusParts: 2,
  /** In a face scan, the photo is taken this far into the relaxed face's hold (the progress photo comes at SCAN.photoAt). */
  scanHoldAt: 0.2,
} as const;

/** The photo's file name in the app's photo folder (deleted right after sending). */
export const ratingPhotoName = (id: string) => `rating-${id}`;
