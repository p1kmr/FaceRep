import { fitLineHeight } from '../fitLine';

/** iOS's text sizes (React Native's multipliers), up to AppText's maxFontSizeMultiplier. */
const TEXT_SIZES = [0.823, 0.882, 0.941, 1, 1.118, 1.235, 1.353, 1.6];
/** Pixels per point: iPhones have 2 or 3. */
const SCREENS = [2, 3];
const LINES = Array.from({ length: 49 }, (_, i) => i + 12);

/**
 * The least room between a text's line and its box, anywhere on a 3000 pt long page. The box is measured rounded up to
 * pixels and then laid out as bottom minus top, both kept as 32-bit numbers (Yoga's PixelGrid.cpp).
 */
function leastRoom(lineHeight: number, textSize: number, pixels: number) {
  const text = Math.fround(Math.fround(lineHeight) * textSize);
  const box = Math.ceil(text * pixels) / pixels;
  let least = Infinity;
  for (let row = 0; row < 3000 * pixels; row += 7) {
    const top = row / pixels;
    least = Math.min(least, Math.fround(Math.fround(top + box) - Math.fround(top)) - text);
  }
  return least;
}

describe('fitLineHeight', () => {
  it('leaves room for the line at every iOS text size, on every iPhone screen, anywhere on a page', () => {
    const tooHigh = LINES.flatMap((line) =>
      TEXT_SIZES.flatMap((size) => SCREENS.filter((pixels) => leastRoom(fitLineHeight(line), size, pixels) < 0.0005).map((pixels) => ({ line, size, pixels }))),
    );
    expect(tooHigh).toEqual([]);
  });

  it('is needed: the button label line (22) as it is comes out higher than its box somewhere', () => {
    expect(leastRoom(22, 1, 3)).toBeLessThan(0);
  });

  it('keeps the box as high as designed at the normal text size', () => {
    for (const line of LINES) for (const pixels of SCREENS) expect(Math.ceil(fitLineHeight(line) * pixels) / pixels).toBe(line);
  });
});
