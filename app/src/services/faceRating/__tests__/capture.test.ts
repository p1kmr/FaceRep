import { RATING } from '@/constants/faceRating';

import { captureIssue, holdProgress, scanRatingMoment } from '../capture';

describe('AI rating: when the photo can be taken', () => {
  it('needs a found face, looking at the screen, at the right distance', () => {
    expect(captureIssue({ tracked: false })).toBe('find');
    expect(captureIssue({ tracked: true, turn: RATING.maxTurnDeg + 1, distance: 0.4 })).toBe('turn');
    expect(captureIssue({ tracked: true, turn: 3, distance: RATING.maxDistance + 0.1 })).toBe('closer');
    expect(captureIssue({ tracked: true, turn: 3, distance: RATING.minDistance - 0.05 })).toBe('farther');
    expect(captureIssue({ tracked: true, turn: 3, distance: 0.35 })).toBeNull();
    // Older readings without angle or distance: a found face is enough.
    expect(captureIssue({ tracked: true })).toBeNull();
  });

  it('holds for RATING.holdMs before the photo', () => {
    expect(holdProgress(null, 5000)).toBe(0);
    expect(holdProgress(1000, 1000)).toBe(0);
    expect(holdProgress(1000, 1000 + RATING.holdMs / 2)).toBeCloseTo(0.5);
    expect(holdProgress(1000, 1000 + RATING.holdMs * 3)).toBe(1);
  });

  it('in a face scan, takes it in the relaxed face once the face also passes these checks', () => {
    const ok = { tracked: true, turn: 3, distance: 0.35 };
    const hold = { stage: 'hold' as const, step: 0, progress: RATING.scanHoldAt, issue: null };
    expect(scanRatingMoment(hold, ok)).toBe(true);
    expect(scanRatingMoment({ ...hold, progress: RATING.scanHoldAt / 2 }, ok)).toBe(false);
    expect(scanRatingMoment({ ...hold, step: 1 }, ok)).toBe(false);
    expect(scanRatingMoment({ ...hold, stage: 'prepare' }, ok)).toBe(false);
    expect(scanRatingMoment({ ...hold, issue: 'turned' }, ok)).toBe(false);
    // Still waiting for the choice after the relaxed face: the photo can still be taken.
    expect(scanRatingMoment({ ...hold, stage: 'choice', progress: 1 }, ok)).toBe(true);
    expect(scanRatingMoment({ ...hold, stage: 'choice', progress: 1, issue: 'noFace' }, ok)).toBe(false);
    // The scan allows a little more turn and distance than the rating's photo.
    expect(scanRatingMoment(hold, { ...ok, turn: RATING.maxTurnDeg + 2 })).toBe(false);
    expect(scanRatingMoment(hold, { ...ok, distance: RATING.maxDistance + 0.05 })).toBe(false);
  });
});
