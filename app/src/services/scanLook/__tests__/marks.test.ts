import { FACE_TRIANGLES, MID_MARKS, SIDE_MARKS, type FacePoints, type MarkId, type Point } from '@/constants/faceMarks';
import { GUIDE_FACES } from '@/constants/guideFaces';

import { eyeSpan, mapMarks, uprightFace } from '../marks';
import { distance, turned } from '../points';

const IDS: MarkId[] = [...MID_MARKS, ...SIDE_MARKS.flatMap((m): MarkId[] => [`${m}L`, `${m}R`])];

/** The same face with the head tilted by `angle` (radians). */
function tilted(face: FacePoints, angle: number): FacePoints {
  const ratio = face.height / face.width;
  const turn = ([x, y]: Point): Point => {
    const [a, b] = turned([x - 0.5, (y - 0.5) * ratio], angle);
    return [a + 0.5, b / ratio + 0.5];
  };
  return Object.fromEntries(Object.entries(face).map(([k, v]) => [k, Array.isArray(v) ? v.map(turn) : v])) as unknown as FacePoints;
}

describe.each(['man', 'woman'] as const)('uprightFace: the %s', (guide) => {
  const { marks, ratio, turn } = uprightFace(GUIDE_FACES[guide]);

  it('has every mark, each a real place', () => {
    expect(Object.keys(marks).sort()).toEqual([...IDS].sort());
    for (const id of IDS) expect(marks[id].every(Number.isFinite)).toBe(true);
    expect(ratio).toBeCloseTo(974 / 720);
    expect(Math.abs(turn)).toBeLessThan(0.02);
  });

  it('goes down the middle from the hair to the chin', () => {
    const down = MID_MARKS.map((m) => marks[m][1]);
    // The brows' middle and the nose's bridge are about as high as each other.
    expect([...down].sort((a, b) => a - b)).toEqual(down);
  });

  it('has the left marks left of the middle and the right ones right of it', () => {
    for (const m of SIDE_MARKS) {
      expect(marks[`${m}L`][0]).toBeLessThan(marks.noseTip[0]);
      expect(marks[`${m}R`][0]).toBeGreaterThan(marks.noseTip[0]);
    }
  });

  it('is the same face when the head was tilted, stood upright again', () => {
    for (const angle of [-0.35, 0.2]) {
      const other = uprightFace(tilted(GUIDE_FACES[guide], angle));
      expect(other.turn).toBeCloseTo(turn - angle, 5);
      const eyes = (m: typeof marks) => (m.eyeTopL[1] + m.eyeLowL[1]) / 2 - (m.eyeTopR[1] + m.eyeLowR[1]) / 2;
      expect(eyes(other.marks)).toBeCloseTo(eyes(marks), 5);
      for (const id of IDS) expect(distance(other.marks[id], other.marks.noseTip)).toBeCloseTo(distance(marks[id], marks.noseTip), 5);
    }
  });
});

describe('marks', () => {
  const { marks } = uprightFace(GUIDE_FACES.man);

  it('mapMarks moves every one', () => {
    const moved = mapMarks(marks, ([x, y]) => [x * 10 + 1, y * 10 - 1]);
    expect(Object.keys(moved)).toHaveLength(IDS.length);
    expect(moved.chin).toEqual([marks.chin[0] * 10 + 1, marks.chin[1] * 10 - 1]);
    expect(eyeSpan(moved)).toBeCloseTo(eyeSpan(marks) * 10);
  });

  it('the lines only join marks there are, each triangle with three of them', () => {
    const names: readonly string[] = [...MID_MARKS, ...SIDE_MARKS];
    for (const triangle of FACE_TRIANGLES) {
      expect(new Set(triangle).size).toBe(3);
      for (const name of triangle) expect(names).toContain(name);
    }
  });
});
