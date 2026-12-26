import { FACE_TRIANGLES } from '@/constants/faceMarks';
import { GUIDE_FACES } from '@/constants/guideFaces';

import { heroHeight, heroRoom, isCompact } from '../hero';
import { mapMarks, uprightFace } from '../marks';
import { meshPaths } from '../mesh';
import { ballGrid, ovalPath, perimeter, scanOval } from '../oval';
import { tileRows } from '../rows';

const count = (d: string, letter: string) => d.split(letter).length - 1;

describe('meshPaths: the lines over a face', () => {
  const marks = mapMarks(uprightFace(GUIDE_FACES.man).marks, ([x, y]) => [200 + x * 400, 220 + y * 400]);
  const { lines, dots, facets } = meshPaths(marks, 1.4);

  it('draws every line once', () => {
    const drawn = lines.split('M').filter(Boolean);
    const ends = drawn.map((l) => l.split('L').map((p) => p.trim()).sort().join('|'));
    expect(new Set(ends).size).toBe(ends.length);
    expect(ends.length).toBeGreaterThan(FACE_TRIANGLES.length);
  });

  it('puts a dot on every mark and shades some of the triangles', () => {
    expect(count(dots, 'M')).toBe(Object.keys(marks).length);
    expect(facets).toHaveLength(3);
    const shaded = facets.reduce((sum, d) => sum + count(d, 'Z'), 0);
    expect(shaded).toBeGreaterThan(FACE_TRIANGLES.length);
    expect(shaded).toBeLessThan(FACE_TRIANGLES.length * 2);
  });

  it('has only real numbers', () => {
    for (const d of [lines, dots, ...facets]) expect(d).not.toMatch(/NaN|undefined|Infinity/);
  });
});

describe('the oval in front of the camera', () => {
  it('is on the screen, above the panel, on small and big iPhones', () => {
    for (const screen of [{ width: 375, height: 667 }, { width: 390, height: 844 }, { width: 440, height: 956 }]) {
      const oval = scanOval(screen);
      expect(oval.x).toBe(screen.width / 2);
      expect(oval.y - oval.radiusY).toBeGreaterThan(40);
      expect(oval.y + oval.radiusY).toBeLessThan(screen.height * 0.7);
      expect(oval.radiusY).toBeGreaterThan(oval.radiusX);
    }
  });

  it('starts at the top, so its edge fills from there, and has the right length', () => {
    expect(ovalPath(100, 200, 50, 80)).toMatch(/^M 100 120 A 50 80 /);
    expect(perimeter(10, 10)).toBeCloseTo(2 * Math.PI * 10);
    // Measured along the ellipse in small steps.
    const at = (i: number) => [100 * Math.cos((i * Math.PI) / 1000), 132 * Math.sin((i * Math.PI) / 1000)];
    const walked = Array.from({ length: 2000 }, (_, i) => Math.hypot(at(i + 1)[0] - at(i)[0], at(i + 1)[1] - at(i)[1])).reduce((a, b) => a + b);
    expect(perimeter(100, 132)).toBeCloseTo(walked, 1);
  });

  it('its lines stay in the circle they are drawn in', () => {
    const r = 140;
    const d = ballGrid(r);
    expect(d).not.toMatch(/NaN/);
    // The lines across: from edge to edge, bent (a curve's middle lies halfway between its ends and its handle).
    const across = d.split('M').filter((l) => l.includes('Q')).map((l) => (l.match(/-?\d+(\.\d+)?/g) ?? []).map(Number));
    expect(across).toHaveLength(13);
    for (const [x0, y0, , handle, x1, y1] of across) {
      expect(Math.hypot(x0 - r, y0 - r)).toBeCloseTo(r, 0);
      expect(Math.hypot(x1 - r, y1 - r)).toBeCloseTo(r, 0);
      const middle = (y0 + 2 * handle + y1) / 4;
      expect(middle).toBeGreaterThanOrEqual(0);
      expect(middle).toBeLessThanOrEqual(2 * r);
    }
  });
});

describe('tileRows', () => {
  it('two in a row, three in the last one of an odd number', () => {
    const rows = (n: number) => tileRows(Array.from({ length: n }, (_, i) => i)).map((r) => r.length);
    expect([1, 2, 3, 4, 5, 6, 7].map(rows)).toEqual([[1], [2], [3], [2, 2], [2, 3], [2, 2, 2], [2, 2, 3]]);
    expect(rows(0)).toEqual([]);
  });
  it('keeps their order', () => {
    expect(tileRows(['a', 'b', 'c', 'd', 'e']).flat()).toEqual(['a', 'b', 'c', 'd', 'e']);
  });
});

describe('the hero of a result', () => {
  it('leaves room for the unlock button on every iPhone', () => {
    // From the top of the screen: the title (110), the hero, a gap, the button (54); under them the footer (120).
    for (const screen of [667, 812, 844, 852, 932, 956]) expect(110 + heroHeight(screen) + 16 + 54).toBeLessThan(screen - 120);
  });
  it('is never too small or too big', () => {
    expect(heroHeight(480)).toBe(270);
    expect(heroHeight(1366)).toBe(440);
  });
  it('keeps the whole face over the words', () => {
    for (const height of [270, 307, 340, 440]) {
      const { share, centerY, fade } = heroRoom(height);
      expect((centerY - share / 2) * height).toBeGreaterThan(0);
      expect((centerY + share / 2) * height).toBeLessThan(height - 100);
      expect(fade).toBeLessThan(height * 0.6);
    }
    expect([307, 340, 440].map(isCompact)).toEqual([true, true, false]);
  });
});
