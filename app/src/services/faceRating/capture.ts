import { RATING } from '@/constants/faceRating';
import type { ScanRunView } from '@/services/faceScan/engine';
import type { NativeFaceEvent } from '@/services/faceTracking';

/** Why the photo can't be taken yet: no face, not looking at the screen, too far or too close. */
export type CaptureIssue = 'find' | 'turn' | 'closer' | 'farther';

/** What stops the photo in one camera sample, or null when the face is ready (pure: tested). */
export function captureIssue(face: Pick<NativeFaceEvent, 'tracked' | 'turn' | 'distance'>): CaptureIssue | null {
  if (!face.tracked) return 'find';
  if (typeof face.turn === 'number' && face.turn > RATING.maxTurnDeg) return 'turn';
  if (typeof face.distance === 'number') {
    if (face.distance > RATING.maxDistance) return 'closer';
    if (face.distance < RATING.minDistance) return 'farther';
  }
  return null;
}

/** How far the hold before the photo is, 0–1, from when the face became ready (null: not ready). */
export function holdProgress(readySince: number | null, now: number): number {
  if (readySince === null) return 0;
  return Math.max(0, Math.min(1, (now - readySince) / RATING.holdMs));
}

/**
 * In a face scan with the AI rating on: the rating's photo is taken in the relaxed face (step 0: still, lips together,
 * eyes on the screen), RATING.scanHoldAt into its hold or while the scan waits for the choice after it, once the face
 * also passes the rating's own checks (pure: tested).
 */
export function scanRatingMoment(
  view: Pick<ScanRunView, 'stage' | 'step' | 'progress' | 'issue'>,
  face: Pick<NativeFaceEvent, 'tracked' | 'turn' | 'distance'>,
): boolean {
  const relaxed = view.step === 0 && ((view.stage === 'hold' && view.progress >= RATING.scanHoldAt) || view.stage === 'choice');
  return relaxed && !view.issue && captureIssue(face) === null;
}
