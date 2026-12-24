import type { FaceRating } from '@/services/faceRating/types';

import { hydrateFaceRatings, ratingAdded, ratingDeleted, resetFaceRatings } from '../actions';
import { faceRatingReducer, initialFaceRatingState } from '../reducer';
import { selectCanRate, selectRatedToday, selectRatingOf } from '../selectors';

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
const loaded = (ratings: FaceRating[] = []) => faceRatingReducer(initialFaceRatingState, hydrateFaceRatings(ratings));

describe('AI ratings state', () => {
  it('loads newest first', () => {
    const s = loaded([rating('a', '2026-12-01'), rating('b', '2026-12-08')]);
    expect(s.hydrated).toBe(true);
    expect(s.ratings.map((r) => r.id)).toEqual(['b', 'a']);
  });

  it('adds a rating once and deletes it; Delete all data empties the list', () => {
    const added = faceRatingReducer(loaded(), ratingAdded(rating('a', '2026-12-10')));
    expect(added.ratings).toHaveLength(1);
    expect(faceRatingReducer(added, ratingAdded(rating('a', '2026-12-10')))).toBe(added);
    expect(faceRatingReducer(added, ratingDeleted('a')).ratings).toEqual([]);
    expect(faceRatingReducer(added, resetFaceRatings())).toEqual({ hydrated: true, ratings: [] });
  });

  it('is Premium: never without it, and once a day with it', () => {
    const today = '2026-12-10';
    expect(selectCanRate(loaded(), false, today, true)).toBe(false);
    expect(selectCanRate(loaded(), true, today, true)).toBe(true);
    expect(selectCanRate(loaded(), true, today, false)).toBe(false);

    const yesterday = loaded([rating('a', '2026-12-09')]);
    expect(selectCanRate(yesterday, true, today, true)).toBe(true);
    const rated = faceRatingReducer(yesterday, ratingAdded(rating('b', today)));
    expect(selectRatedToday(rated, today)).toBe(true);
    expect(selectCanRate(rated, true, today, true)).toBe(false);
  });

  it('finds a face scan\'s rating by the scan\'s id, with or without Premium', () => {
    const s = loaded([rating('scan-1', '2026-12-09')]);
    expect(selectRatingOf(s, 'scan-1')?.overall).toBe(7);
    expect(selectRatingOf(s, 'scan-2')).toBeNull();
  });
});
