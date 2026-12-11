import { createContext, useEffect, useMemo, useReducer, type Dispatch, type ReactNode } from 'react';

import { STORAGE_KEYS } from '@/constants/storageKeys';
import { deleteRatingRow, insertRating, listRatings } from '@/services/faceRating/ratingsRepo';
import type { FaceRating, RatingReply } from '@/services/faceRating/types';
import { load, save } from '@/services/storage/kv';
import { todayISO } from '@/utils/dates';

import { hydrateFaceRatings, ratingAdded, ratingDeleted, resetFaceRatings, type FaceRatingAction } from './actions';
import { faceRatingReducer, initialFaceRatingState } from './reducer';
import type { FaceRatingState } from './types';

const VERSION = 1;

export interface FaceRatingActions {
  /** Saves a new rating (SQLite first, then state) and returns it. */
  save: (rating: { id: string } & RatingReply) => Promise<FaceRating>;
  remove: (rating: FaceRating) => Promise<void>;
  /** "Delete all data" (after the database is wiped): the state of a new install. */
  reset: () => void;
}

export const FaceRatingStateContext = createContext<FaceRatingState | null>(null);
export const FaceRatingDispatchContext = createContext<Dispatch<FaceRatingAction> | null>(null);
export const FaceRatingActionsContext = createContext<FaceRatingActions | null>(null);

/** AI ratings (docs/face-rating.md): read once from SQLite, then every change is written and dispatched. */
export function FaceRatingProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(faceRatingReducer, initialFaceRatingState);

  useEffect(() => {
    // Storage unavailable: start empty, never block the app.
    Promise.all([listRatings().catch(() => []), load<{ used: number }>(STORAGE_KEYS.faceRatings, VERSION)]).then(([ratings, saved]) =>
      dispatch(hydrateFaceRatings(ratings, saved?.used ?? 0)),
    );
  }, []);

  useEffect(() => {
    if (state.hydrated) save(STORAGE_KEYS.faceRatings, VERSION, { used: state.used }).catch(() => {});
  }, [state.hydrated, state.used]);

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
      <FaceRatingDispatchContext.Provider value={dispatch}>
        <FaceRatingActionsContext.Provider value={actions}>{children}</FaceRatingActionsContext.Provider>
      </FaceRatingDispatchContext.Provider>
    </FaceRatingStateContext.Provider>
  );
}
