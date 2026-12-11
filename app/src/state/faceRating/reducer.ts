import { FACE_RATINGS_HYDRATE, FACE_RATINGS_RESET, FREE_RATING_USED_UP, RATING_ADDED, RATING_DELETED, type FaceRatingAction } from './actions';
import type { FaceRatingState } from './types';

export const initialFaceRatingState: FaceRatingState = { hydrated: false, ratings: [], used: 0 };

const newestFirst = (a: { takenAt: string }, b: { takenAt: string }) => (a.takenAt < b.takenAt ? 1 : -1);
const count = (v: unknown) => (Number.isInteger(v) && (v as number) > 0 ? (v as number) : 0);

export function faceRatingReducer(state: FaceRatingState, action: FaceRatingAction): FaceRatingState {
  switch (action.type) {
    case FACE_RATINGS_HYDRATE: {
      const ratings = [...action.payload.ratings].sort(newestFirst);
      // Never fewer used than saved (an older save, or the count failed to save).
      return { hydrated: true, ratings, used: Math.max(count(action.payload.used), ratings.length) };
    }
    case RATING_ADDED:
      if (state.ratings.some((r) => r.id === action.payload.id)) return state;
      return { ...state, ratings: [action.payload, ...state.ratings].sort(newestFirst), used: state.used + 1 };
    case RATING_DELETED:
      return { ...state, ratings: state.ratings.filter((r) => r.id !== action.payload) };
    case FREE_RATING_USED_UP:
      return { ...state, used: Math.max(state.used, count(action.payload)) };
    case FACE_RATINGS_RESET:
      return { hydrated: state.hydrated, ratings: [], used: 0 };
    default:
      return state;
  }
}
