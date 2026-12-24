import type { FaceRating } from '@/services/faceRating/types';
import type { ISODate } from '@/utils/dates';

import type { FaceRatingState } from './types';

/** A rating was already made today (Premium gets one a day). */
export const selectRatedToday = (s: FaceRatingState, today: ISODate): boolean => s.ratings.some((r) => r.day === today);

/**
 * Whether a new rating can start: with Premium, once a day (the Worker decides). `available`: this iPhone can take the
 * photo (face tracking, or the Simulator's stand-in).
 */
export function selectCanRate(s: FaceRatingState, isPremium: boolean, today: ISODate, available: boolean): boolean {
  return available && isPremium && !selectRatedToday(s, today);
}

/** A face scan's AI rating: it's saved under the scan's id (docs/face-rating.md). */
export const selectRatingOf = (s: FaceRatingState, scanId: string): FaceRating | null => s.ratings.find((r) => r.id === scanId) ?? null;
