import type { Point } from '@/constants/faceMarks';
import { GUIDE_FACES } from '@/constants/guideFaces';

import { uprightFace, type UprightFace } from '../marks';
import { scanOval } from '../oval';
import { tileBox } from '../parts';
import { keepInside, onScreen, placeBox, placeFace, placeInOval, type Placement, type Size } from '../place';
import { distance, turned } from '../points';

const drawing = uprightFace(GUIDE_FACES.man);
/** The same face in a picture of the whole camera screen (9:19.5), as big as the scan asks for and a little left of its middle. */
const inScreen = (turn = 0): UprightFace => {
  const to = ([x, y]: Point): Point => turned([x * 1.1 - 0.04, y * 1.1 - 0.1], turn);
  return { ratio: 2.17, turn, marks: Object.fromEntries(Object.entries(drawing.marks).map(([id, p]) => [id, to(p)])) as unknown as UprightFace['marks'] };
};

/** Whether the turned picture covers every corner of the stage (a hair's tolerance). */
function covers(face: UprightFace, place: Placement, stage: Size): boolean {
  const corners: Point[] = [[0, 0], [stage.width, 0], [0, stage.height], [stage.width, stage.height]];
  return corners.every((c) => {
    const [x, y] = turned([c[0] - place.x, c[1] - place.y], -face.turn);
    return Math.abs(x) <= place.width / 2 + 0.01 && Math.abs(y) <= (place.width * face.ratio) / 2 + 0.01;
  });
}

const HERO: Size = { width: 408, height: 440 };
const CARD: Size = { width: 408, height: 340 };

describe('placeFace', () => {
  it('puts a drawing exactly where it is asked: as high, in the middle, no fading sides', () => {
    const place = placeFace(drawing, HERO, { share: 0.7, centerY: 0.4, photo: false });
    const [top, chin] = [onScreen(place)(drawing.marks.top), onScreen(place)(drawing.marks.chin)];
    expect(distance(top, chin)).toBeCloseTo(HERO.height * 0.7);
    expect((top[1] + chin[1]) / 2).toBeCloseTo(HERO.height * 0.4, 0);
    expect((top[0] + chin[0]) / 2).toBeCloseTo(HERO.width / 2);
    expect(place.soft).toBeUndefined();
  });

  it('shows the whole face of a photo on a wide card, its sides fading out', () => {
    const face = inScreen();
    const place = placeFace(face, CARD, { share: 0.62, centerY: 0.37, photo: true });
    expect(place.width).toBeLessThan(CARD.width);
    expect(place.soft).toBe(true);
    const [top, chin] = [onScreen(place)(face.marks.top), onScreen(place)(face.marks.chin)];
    expect(top[1]).toBeGreaterThan(0);
    expect(chin[1]).toBeCloseTo(CARD.height * (0.37 + 0.31));
    // Neither side of the photo is cut off, and it reaches from the top to the bottom.
    expect(place.x - place.width / 2).toBeGreaterThanOrEqual(-0.01);
    expect(place.x + place.width / 2).toBeLessThanOrEqual(CARD.width + 0.01);
    expect(place.y - (place.width * face.ratio) / 2).toBeLessThanOrEqual(0.01);
    expect(place.y + (place.width * face.ratio) / 2).toBeGreaterThanOrEqual(CARD.height - 0.01);
  });

  it('a photo as wide as the stage has no fading sides', () => {
    const place = placeFace(inScreen(), HERO, { share: 0.95, centerY: 0.45, photo: true });
    expect(place.width).toBeGreaterThanOrEqual(HERO.width);
    expect(place.soft).toBe(false);
  });

  it('keeps the chin where it is asked, so the words under it stay free', () => {
    for (const share of [0.5, 0.62, 0.7]) {
      const face = inScreen();
      const place = placeFace(face, CARD, { share, centerY: 0.37, photo: true });
      expect(onScreen(place)(face.marks.chin)[1]).toBeCloseTo(CARD.height * (0.37 + share / 2));
    }
  });
});

describe('placeBox', () => {
  it('fills the tile with the part, in the middle', () => {
    const box = tileBox('eyes', drawing.marks);
    const place = placeBox(drawing, box, { width: 200, height: 132 }, { margin: 1, photo: false });
    expect(Math.max((box.width * place.width) / 200, (box.height * place.width) / 132)).toBeCloseTo(1);
    const [x, y] = onScreen(place)([box.x + box.width / 2, box.y + box.height / 2]);
    expect(x).toBeCloseTo(100);
    expect(y).toBeCloseTo(66);
  });

  it('a photo leaves no empty corner, also when the head was tilted', () => {
    for (const turn of [0, 0.15, -0.3]) {
      const face = inScreen(turn);
      for (const part of ['movement', 'eyes', 'jawline', 'cheekbones', 'skin', 'mouthOpen'] as const) {
        const stage = { width: 200, height: 132 };
        const place = placeBox(face, tileBox(part, face.marks), stage, { margin: part === 'movement' ? 0.62 : 1.05, photo: true });
        expect(covers(face, place, stage)).toBe(true);
        expect(place.soft).toBe(false);
      }
    }
  });
});

describe('keepInside', () => {
  it('holds a place at least the margin from every edge', () => {
    expect(keepInside([200, 100], HERO, 24)).toEqual([200, 100]);
    expect(keepInside([-5, -80], HERO, 24)).toEqual([24, 24]);
    expect(keepInside([500, 700], HERO, 24)).toEqual([384, 416]);
  });
});

describe('placeInOval', () => {
  it.each([
    ['a big iPhone', { width: 440, height: 956 }],
    ['a small iPhone', { width: 375, height: 667 }],
  ])('on %s the face fills the oval: the hair at its top, the chin above its foot', (_, screen) => {
    const oval = scanOval(screen);
    const place = placeInOval(drawing.marks, oval);
    const [top, chin] = [onScreen(place)(drawing.marks.top), onScreen(place)(drawing.marks.chin)];
    expect(top[1]).toBeGreaterThan(oval.y - oval.radiusY);
    expect(chin[1]).toBeLessThan(oval.y + oval.radiusY);
    expect(distance(top, chin)).toBeGreaterThan(oval.radiusY * 1.4);
    expect((top[0] + chin[0]) / 2).toBeCloseTo(oval.x);
  });
});
