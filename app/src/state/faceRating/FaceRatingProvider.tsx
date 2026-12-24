import { createContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';

import { deleteRatingRow, insertRating, listRatings } from '@/services/faceRating/ratingsRepo';
import type { FaceRating, RatingReply } from '@/services/faceRating/types';
import { todayISO } from '@/utils/dates';

import { hydrateFaceRatings, ratingAdded, ratingDeleted, resetFaceRatings } from './actions';
import { faceRatingReducer, initialFaceRatingState } from './reducer';
import type { FaceRatingState } from './types';

export interface FaceRatingActions {
  /** Saves a new rating (SQLite first, then state) and returns it. */
  save: (rating: { id: string } & RatingReply) => Promise<FaceRating>;
  remove: (rating: FaceRating) => Promise<void>;
  /** "Delete all data" (after the database is wiped): the state of a new install. */
  reset: () => void;
}

export const FaceRatingStateContext = createContext<FaceRatingState | null>(null);
export const FaceRatingActionsContext = createContext<FaceRatingActions | null>(null);

/** AI ratings (docs/face-rating.md): read once from SQLite, then every change is written and dispatched. */
export function FaceRatingProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(faceRatingReducer, initialFaceRatingState);

  useEffect(() => {
    // Storage unavailable: start empty, never block the app.
    listRatings()
      .catch(() => [])
      .then((ratings) => dispatch(hydrateFaceRatings(ratings)));
  }, []);

  const actions = useMemo<FaceRatingActions>(
    () => ({
      save: async (reply) => {
        const now = new Date();
        const rating: FaceRating = { ...reply, takenAt: now.toISOString(), day: todayISO(now) };
        // Shown for now even if the write fails (it just won't survive a restart).
        await insertRating(rating).catch(() => {});
        dispatch(ratingAdded(rating));
        return rating;
      },
      remove: async (rating) => {
        await deleteRatingRow(rating.id).catch(() => {});
        dispatch(ratingDeleted(rating.id));
      },
      reset: () => dispatch(resetFaceRatings()),
    }),
    [],
  );

  return (
    <FaceRatingStateContext.Provider value={state}>
      <FaceRatingActionsContext.Provider value={actions}>{children}</FaceRatingActionsContext.Provider>
    </FaceRatingStateContext.Provider>
  );
}
