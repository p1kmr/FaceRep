import { FREE_LIMITS } from '@/constants/limits';
import type { FaceRating } from '@/services/faceRating/types';

import { freeRatingUsedUp, hydrateFaceRatings, ratingAdded, ratingDeleted, resetFaceRatings } from '../actions';
import { faceRatingReducer, initialFaceRatingState } from '../reducer';
import { selectCanRate, selectFreeRatingsLeft, selectRatedToday, selectRatingOf } from '../selectors';

const rating = (id: string, day: string, overall = 7): FaceRating => ({
  id,
  day,
  takenAt: `${day}T10:00:00.000Z`,
  overall,
  summary: 'Even and calm.',
  parts: null,
  tip: '',
  scanNote: '',
});

describe('AI ratings state', () => {
  it('loads newest first and never counts fewer used than the ratings kept', () => {
    const s = faceRatingReducer(initialFaceRatingState, hydrateFaceRatings([rating('a', '2026-12-01'), rating('b', '2026-12-08')], 0));
    expect(s.hydrated).toBe(true);
    expect(s.ratings.map((r) => r.id)).toEqual(['b', 'a']);
    expect(s.used).toBe(2);
    expect(faceRatingReducer(initialFaceRatingState, hydrateFaceRatings([], 3)).used).toBe(3);
    expect(faceRatingReducer(initialFaceRatingState, hydrateFaceRatings([], -1)).used).toBe(0);
  });

  it('counts a new rating once; deleting it does not give it back', () => {
    const loaded = faceRatingReducer(initialFaceRatingState, hydrateFaceRatings([], 0));
    const added = faceRatingReducer(loaded, ratingAdded(rating('a', '2026-12-10')));
    expect(added.used).toBe(1);
    expect(faceRatingReducer(added, ratingAdded(rating('a', '2026-12-10')))).toBe(added);
    const deleted = faceRatingReducer(added, ratingDeleted('a'));
    expect(deleted.ratings).toEqual([]);
    expect(deleted.used).toBe(1);
  });

  it('takes the Worker\'s word that the free rating is used, and resets on Delete all data', () => {
    const loaded = faceRatingReducer(initialFaceRatingState, hydrateFaceRatings([], 0));
    const used = faceRatingReducer(loaded, freeRatingUsedUp(FREE_LIMITS.ratings));
    expect(selectFreeRatingsLeft(used, false)).toBe(0);
    const reset = faceRatingReducer(used, resetFaceRatings());
    expect(reset).toEqual({ hydrated: true, ratings: [], used: 0 });
  });

  it('allows the free rating once, and Premium one a day', () => {
    const today = '2026-12-10';
    const none = faceRatingReducer(initialFaceRatingState, hydrateFaceRatings([], 0));
    expect(selectCanRate(none, false, today, true)).toBe(FREE_LIMITS.ratings > 0);
    expect(selectCanRate(none, false, today, false)).toBe(false);

    const yesterday = faceRatingReducer(none, ratingAdded(rating('a', '2026-12-09')));
    expect(selectFreeRatingsLeft(yesterday, false)).toBe(Math.max(0, FREE_LIMITS.ratings - 1));
    expect(selectFreeRatingsLeft(yesterday, true)).toBe(Infinity);
    expect(selectCanRate(yesterday, true, today, true)).toBe(true);

    const rated = faceRatingReducer(yesterday, ratingAdded(rating('b', today)));
    expect(selectRatedToday(rated, today)).toBe(true);
    expect(selectCanRate(rated, true, today, true)).toBe(false);
  });

  it('finds a face scan\'s rating by the scan\'s id', () => {
    const s = faceRatingReducer(initialFaceRatingState, hydrateFaceRatings([rating('scan-1', '2026-12-09')], 0));
    expect(selectRatingOf(s, 'scan-1')?.overall).toBe(7);
    expect(selectRatingOf(s, 'scan-2')).toBeNull();
  });
});
