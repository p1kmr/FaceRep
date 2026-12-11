import type { FaceRating } from '@/services/faceRating/types';

export interface FaceRatingState {
  hydrated: boolean;
  /** Saved AI ratings, newest first. */
  ratings: FaceRating[];
  /** Ratings made on this iPhone (for the free one): deleting a rating doesn't give one back. The Worker decides. */
  used: number;
}
