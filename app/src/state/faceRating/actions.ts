import type { FaceRating } from '@/services/faceRating/types';

export const FACE_RATINGS_HYDRATE = 'faceRating/hydrate';
export const RATING_ADDED = 'faceRating/added';
export const RATING_DELETED = 'faceRating/deleted';
export const FACE_RATINGS_RESET = 'faceRating/reset';

export type FaceRatingAction =
  | { type: typeof FACE_RATINGS_HYDRATE; payload: { ratings: FaceRating[] } }
  | { type: typeof RATING_ADDED; payload: FaceRating }
  | { type: typeof RATING_DELETED; payload: string }
  | { type: typeof FACE_RATINGS_RESET };

export const hydrateFaceRatings = (ratings: FaceRating[]): FaceRatingAction => ({ type: FACE_RATINGS_HYDRATE, payload: { ratings } });
export const ratingAdded = (rating: FaceRating): FaceRatingAction => ({ type: RATING_ADDED, payload: rating });
export const ratingDeleted = (id: string): FaceRatingAction => ({ type: RATING_DELETED, payload: id });
/** "Delete all data": no ratings on this iPhone. */
export const resetFaceRatings = (): FaceRatingAction => ({ type: FACE_RATINGS_RESET });
