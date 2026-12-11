import { FREE_LIMITS } from '@/constants/limits';
import type { FaceRating } from '@/services/faceRating/types';
import type { ISODate } from '@/utils/dates';

import type { FaceRatingState } from './types';

/** Free AI ratings left on this iPhone; Infinity with Premium (the Worker still decides). */
export function selectFreeRatingsLeft(s: FaceRatingState, isPremium: boolean): number {
  return isPremium ? Infinity : Math.max(0, FREE_LIMITS.ratings - s.used);
}

/** A rating was already made today (Premium gets one a day). */
export const selectRatedToday = (s: FaceRatingState, today: ISODate): boolean => s.ratings.some((r) => r.day === today);

/**
 * Whether a new rating can start: without Premium while the free one is left, with Premium once a day. `available`:
 * this iPhone can take the photo (face tracking, or the Simulator's stand-in).
 */
export function selectCanRate(s: FaceRatingState, isPremium: boolean, today: ISODate, available: boolean): boolean {
  if (!available) return false;
  return isPremium ? !selectRatedToday(s, today) : selectFreeRatingsLeft(s, false) > 0;
}

/** A face scan's AI rating: it's saved under the scan's id (docs/face-rating.md). */
export const selectRatingOf = (s: FaceRatingState, scanId: string): FaceRating | null => s.ratings.find((r) => r.id === scanId) ?? null;
