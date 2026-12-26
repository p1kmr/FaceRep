import { RATING_PARTS } from '@/constants/faceRating';
import { SCAN_MOVE_IDS, SCAN_STEPS } from '@/constants/faceScan';
import type { MarkId, Point } from '@/constants/faceMarks';
import { GUIDE_FACES } from '@/constants/guideFaces';

import { mapMarks, uprightFace } from '../marks';
import { besideWindow, cameraBox, isWhole, partBox, partInView, partPin, tileBox, type Box } from '../parts';
import { distance } from '../points';

/** A guide's face `tall` points high from the hairline to the chin. */
function faceOf(guide: keyof typeof GUIDE_FACES, tall: number) {
  const { marks } = uprightFace(GUIDE_FACES[guide]);
  const k = tall / distance(marks.top, marks.chin);
  return mapMarks(marks, ([x, y]) => [x * k, y * k]);
}

const inside = ([x, y]: Point, b: Box) => x >= b.x && x <= b.x + b.width && y >= b.y && y <= b.y + b.height;
/** How far a place is from a box (0: in it). */
const away = ([x, y]: Point, b: Box) => Math.hypot(Math.max(b.x - x, 0, x - b.x - b.width), Math.max(b.y - y, 0, y - b.y - b.height));

/** The face on a small iPhone's result and on a big one's, with the room a lock needs there (FaceStage). */
const SIZES = [
  { tall: 183, lock: 24, room: 15 },
  { tall: 303, lock: 28, room: 17 },
];

describe.each(['man', 'woman'] as const)('the parts of the %s', (guide) => {
  const m = faceOf(guide, 300);

  it('each window holds what its move is about', () => {
    const holds: [Parameters<typeof partBox>[0], MarkId[]][] = [
      ['browRaise', ['forehead', 'browTopL', 'browTopR', 'browInL', 'browInR']],
      ['eyeSquint', ['eyeOutL', 'eyeInL', 'eyeLowL', 'eyeOutR', 'eyeInR', 'eyeLowR']],
      ['smile', ['mouthL', 'mouthR', 'lipTop', 'lipBottom']],
      ['lipPucker', ['mouthL', 'mouthR', 'lipTop', 'lipBottom']],
      ['mouthOpen', ['mouthL', 'mouthR', 'lipTop', 'chin']],
      ['cheekPuff', ['cheekR', 'cheekboneR']],
      ['movement', ['top', 'chin', 'edge0L', 'edge0R', 'cheekL', 'cheekR']],
      ['balance', ['top', 'chin', 'edge0L', 'edge0R']],
    ];
    for (const [part, marks] of holds) for (const id of marks) expect(inside(m[id], partBox(part, m))).toBe(true);
  });

  it('in front of the camera the brackets hold both cheeks, and else the same window', () => {
    const both = cameraBox('cheekPuff', m);
    for (const id of ['cheekL', 'cheekR', 'cheekboneL', 'cheekboneR'] as const) expect(inside(m[id], both)).toBe(true);
    for (const id of ['eyeLowL', 'eyeLowR', 'chin'] as const) expect(inside(m[id], both)).toBe(false);
    for (const id of SCAN_MOVE_IDS) if (id !== 'cheekPuff') expect(cameraBox(id, m)).toEqual(partBox(id, m));
  });

  it('no window is about another part', () => {
    expect(inside(m.eyeTopL, partBox('browRaise', m))).toBe(false);
    expect(inside(m.noseTip, partBox('eyeSquint', m))).toBe(false);
    expect(inside(m.noseTip, partBox('smile', m))).toBe(false);
    expect(inside(m.lipTop, partBox('cheekPuff', m))).toBe(false);
  });

  it.each(SIZES)('on a face $tall points high every lock is whole and none covers another', ({ tall, lock, room }) => {
    const face = faceOf(guide, tall);
    for (const lowest of SCAN_MOVE_IDS) {
      const window = partBox(lowest, face);
      const locks = SCAN_MOVE_IDS.filter((id) => id !== lowest).flatMap((id) => {
        const at = besideWindow(partPin(id, face), window, room);
        return at ? [at] : [];
      });
      // Only the lips can lie in another part's window.
      expect(locks.length).toBeGreaterThanOrEqual(lowest === 'smile' || lowest === 'mouthOpen' ? 4 : 5);
      locks.forEach((a, i) => {
        expect(away(a, window)).toBeGreaterThanOrEqual(lock / 2);
        for (const b of locks.slice(i + 1)) expect(distance(a, b)).toBeGreaterThanOrEqual(lock);
      });
    }
  });

  it('the tiles of the AI rating show their part', () => {
    const shows: [Parameters<typeof tileBox>[0], MarkId[]][] = [
      ['jawline', ['chin', 'edge5L', 'edge5R']],
      ['cheekbones', ['cheekboneL', 'cheekboneR']],
      ['eyes', ['eyeOutL', 'eyeOutR']],
      ['skin', ['cheekL']],
      ['symmetry', ['top', 'chin']],
    ];
    for (const [part, marks] of shows) for (const id of marks) expect(inside(m[id], tileBox(part, m))).toBe(true);
    for (const id of SCAN_MOVE_IDS) expect(tileBox(id, m)).toEqual(partBox(id, m));
  });

  it('every box has a size', () => {
    for (const part of [...SCAN_MOVE_IDS, 'movement', 'balance', ...RATING_PARTS] as const) {
      const { width, height } = tileBox(part, m);
      expect(width).toBeGreaterThan(20);
      expect(height).toBeGreaterThan(20);
    }
  });
});

describe('besideWindow', () => {
  const window = { x: 10, y: 10, width: 100, height: 50 };
  it('leaves a lock that is clear of the window where it is', () => {
    expect(besideWindow([60, 100], window, 17)).toEqual([60, 100]);
  });
  it('moves one that is partly under it straight away from it', () => {
    expect(besideWindow([60, 65], window, 17)).toEqual([60, 77]);
    expect(besideWindow([4, 30], window, 16)).toEqual([-6, 30]);
    const [x, y] = besideWindow([113, 64], window, 10) ?? [0, 0];
    expect([x, y]).toEqual([116, 68]);
  });
  it('leaves out one whose place is in it', () => {
    expect(besideWindow([60, 30], window, 17)).toBeNull();
    expect(besideWindow([60, 60], window, 17)).toBeNull();
  });
});

it('isWhole: the tiles about the whole face', () => {
  expect((['movement', 'balance', 'symmetry', 'smile', 'jawline'] as const).map(isWhole)).toEqual([true, true, true, false, false]);
});

describe('partInView: what the brackets in front of the camera are around', () => {
  it('nothing without a face, the whole face before the first move and at the end', () => {
    expect(partInView({ stage: 'find', step: 0 })).toBeNull();
    for (const stage of ['countdown', 'choice', 'done'] as const) expect(partInView({ stage, step: 0 })).toBe('movement');
    expect(partInView({ stage: 'hold', step: 0 })).toBe('movement');
  });
  it('the part of each move, and between two moves the next one', () => {
    SCAN_STEPS.forEach((id, step) => {
      if (id !== 'rest') for (const stage of ['prepare', 'hold'] as const) expect(partInView({ stage, step })).toBe(id);
    });
    expect(partInView({ stage: 'release', step: 1 })).toBe(SCAN_STEPS[2]);
    expect(partInView({ stage: 'release', step: SCAN_STEPS.length - 1 })).toBe(SCAN_STEPS[SCAN_STEPS.length - 1]);
  });
});
