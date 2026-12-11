import type { FaceRating } from '@/services/faceRating/types';

export const FACE_RATINGS_HYDRATE = 'faceRating/hydrate';
export const RATING_ADDED = 'faceRating/added';
export const RATING_DELETED = 'faceRating/deleted';
export const FREE_RATING_USED_UP = 'faceRating/freeUsedUp';
export const FACE_RATINGS_RESET = 'faceRating/reset';

export type FaceRatingAction =
  | { type: typeof FACE_RATINGS_HYDRATE; payload: { ratings: FaceRating[]; used: number } }
  | { type: typeof RATING_ADDED; payload: FaceRating }
  | { type: typeof RATING_DELETED; payload: string }
  | { type: typeof FREE_RATING_USED_UP; payload: number }
  | { type: typeof FACE_RATINGS_RESET };

export const hydrateFaceRatings = (ratings: FaceRating[], used: number): FaceRatingAction => ({
  type: FACE_RATINGS_HYDRATE,
  payload: { ratings, used },
});
/** A new rating: saved and counted as used. */
export const ratingAdded = (rating: FaceRating): FaceRatingAction => ({ type: RATING_ADDED, payload: rating });
export const ratingDeleted = (id: string): FaceRatingAction => ({ type: RATING_DELETED, payload: id });
/** The Worker says the free rating is used (e.g. after Delete all data or on a new iPhone): `free` = FREE_LIMITS.ratings. */
export const freeRatingUsedUp = (free: number): FaceRatingAction => ({ type: FREE_RATING_USED_UP, payload: free });
/** "Delete all data": no ratings on this iPhone (the Worker still counts the free one per app ID). */
export const resetFaceRatings = (): FaceRatingAction => ({ type: FACE_RATINGS_RESET });
