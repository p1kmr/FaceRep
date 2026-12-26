import type { FaceRating } from '@/services/faceRating/types';

export interface FaceRatingState {
  hydrated: boolean;
  /** Saved AI ratings, newest first. */
  ratings: FaceRating[];
}
