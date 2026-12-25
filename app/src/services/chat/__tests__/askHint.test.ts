import { SCAN_MOVES } from '@/constants/faceScan';
import { SUPPORTED_LANGUAGES } from '@/constants/i18n';

import { askHintOptions } from '../askHint';

const AREAS = [...new Set(Object.values(SCAN_MOVES).map((m) => m.area))];
const textOf = (lang: string, key: string): unknown => {
  const [file, path] = key.split(':');
  const texts = jest.requireActual(`@/i18n/locales/${lang}/${file}.json`);
  return path.split('.').reduce((o: Record<string, unknown>, k) => o?.[k] as Record<string, unknown>, texts);
};

describe('askHintOptions', () => {
  it('is general without a face scan', () => {
    expect(askHintOptions(null).map((o) => o.id)).toEqual(['technique', 'remind', 'ask']);
  });

  it("starts with the area of the scan's lowest score, and fills in exactly what the option says", () => {
    expect(askHintOptions('eyes').map((o) => o.id)).toEqual(['plan', 'train', 'ask']);
    for (const area of AREAS) {
      const [plan, train, ask] = askHintOptions(area);
      expect(plan.question).toBe(plan.label);
      expect(train.question).toBe(train.label);
      expect(ask.question).toBeNull();
    }
  });

  it('has a text for every area in every language, and none of them holds a number (scores stay on the iPhone)', () => {
    for (const lang of SUPPORTED_LANGUAGES) {
      for (const area of AREAS) {
        for (const { label } of askHintOptions(area)) {
          const text = textOf(lang, label);
          expect(typeof text).toBe('string');
          expect(text).not.toMatch(/\d|\{\{/);
        }
      }
    }
  });
});
