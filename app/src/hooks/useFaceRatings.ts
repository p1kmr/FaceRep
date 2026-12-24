import { useContext } from 'react';

import { faceScanMode } from '@/services/faceTracking';
import { FaceRatingActionsContext, FaceRatingStateContext } from '@/state/faceRating/FaceRatingProvider';
import { selectCanRate, selectRatedToday, selectRatingOf } from '@/state/faceRating/selectors';

import { usePremium } from './usePremium';
import { useToday } from './useToday';

export function useFaceRatingState() {
  const state = useContext(FaceRatingStateContext);
  if (!state) throw new Error('useFaceRatingState must be used inside <FaceRatingProvider>');
  return state;
}

export function useFaceRatingActions() {
  const actions = useContext(FaceRatingActionsContext);
  if (!actions) throw new Error('useFaceRatingActions must be used inside <FaceRatingProvider>');
  return actions;
}

/** This iPhone can take the AI rating's photo: the same camera as the face scan, or the Simulator's stand-in. */
export const ratingAvailable = faceScanMode !== null;

/**
 * The AI ratings (docs/face-rating.md), each made in a face scan, and whether a new one can start: `available`
 * (`ratingAvailable`), `ratedToday`, `canRate` (Premium, and none today), `ratingOf(scanId)` (a scan's rating, saved under the scan's id).
 */
export function useFaceRatings() {
  const state = useFaceRatingState();
  const { isPremium } = usePremium();
  const today = useToday();
  const available = ratingAvailable;
  return {
    hydrated: state.hydrated,
    ratings: state.ratings,
    latest: state.ratings[0] ?? null,
    isPremium,
    available,
    ratedToday: selectRatedToday(state, today),
    canRate: selectCanRate(state, isPremium, today, available),
    ratingOf: (scanId: string) => selectRatingOf(state, scanId),
  };
}
