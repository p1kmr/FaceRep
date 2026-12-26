import { FACE_RATINGS_HYDRATE, FACE_RATINGS_RESET, RATING_ADDED, RATING_DELETED, type FaceRatingAction } from './actions';
import type { FaceRatingState } from './types';

export const initialFaceRatingState: FaceRatingState = { hydrated: false, ratings: [] };

const newestFirst = (a: { takenAt: string }, b: { takenAt: string }) => (a.takenAt < b.takenAt ? 1 : -1);

export function faceRatingReducer(state: FaceRatingState, action: FaceRatingAction): FaceRatingState {
  switch (action.type) {
    case FACE_RATINGS_HYDRATE:
      return { hydrated: true, ratings: [...action.payload.ratings].sort(newestFirst) };
    case RATING_ADDED:
      if (state.ratings.some((r) => r.id === action.payload.id)) return state;
      return { ...state, ratings: [action.payload, ...state.ratings].sort(newestFirst) };
    case RATING_DELETED:
      return { ...state, ratings: state.ratings.filter((r) => r.id !== action.payload) };
    case FACE_RATINGS_RESET:
      return { hydrated: state.hydrated, ratings: [] };
    default:
      return state;
  }
}
