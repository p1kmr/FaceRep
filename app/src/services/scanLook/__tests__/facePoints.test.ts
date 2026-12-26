import { GUIDE_FACES } from '@/constants/guideFaces';

import { readFacePoints } from '../facePoints';

const good = GUIDE_FACES.man;
/** The guide's points with one part changed. */
const having = (change: Record<string, unknown>) => ({ ...good, ...change });

describe('readFacePoints', () => {
  it('takes a whole face as it is, for both guides', () => {
    expect(readFacePoints(GUIDE_FACES.man)).toEqual(GUIDE_FACES.man);
    expect(readFacePoints(GUIDE_FACES.woman)).toEqual(GUIDE_FACES.woman);
  });

  it('keeps only the parts it knows', () => {
    expect(readFacePoints(having({ confidence: 0.9, innerLips: [[0.5, 0.5]] }))).toEqual(good);
  });

  it('gives nothing without a face', () => {
    for (const raw of [null, undefined, 'face', 3, [], {}]) expect(readFacePoints(raw)).toBeNull();
  });

  it('gives nothing when the size or a part is missing or not as Vision gives it', () => {
    expect(readFacePoints(having({ width: 0 }))).toBeNull();
    expect(readFacePoints(having({ height: Number.NaN }))).toBeNull();
    expect(readFacePoints(having({ nose: undefined }))).toBeNull();
    expect(readFacePoints(having({ contour: good.contour.slice(1) }))).toBeNull();
    expect(readFacePoints(having({ leftEye: good.leftEye.map(([x]) => [x]) }))).toBeNull();
    expect(readFacePoints(having({ leftEye: good.leftEye.map(([x]) => [x, null]) }))).toBeNull();
  });

  it('allows a part a little over the edge of the picture, not far outside', () => {
    const moved = (by: number) => having({ contour: good.contour.map(([x, y], i) => (i === 8 ? [x, 1 + by] : [x, y])) });
    expect(readFacePoints(moved(0.1))).not.toBeNull();
    expect(readFacePoints(moved(0.4))).toBeNull();
  });

  it('gives nothing for a face upside down, mirrored, or too small to be the user', () => {
    const all = (map: (x: number, y: number) => number[]) =>
      Object.fromEntries(Object.entries(good).map(([k, v]) => [k, Array.isArray(v) ? v.map(([x, y]) => map(x, y)) : v]));
    expect(readFacePoints(all((x, y) => [x, 1 - y]))).toBeNull();
    expect(readFacePoints(all((x, y) => [1 - x, y]))).toBeNull();
    expect(readFacePoints(all((x, y) => [0.5 + (x - 0.5) * 0.15, 0.5 + (y - 0.5) * 0.15]))).toBeNull();
  });
});
