import { inBrandFont } from '../brandText';

describe('inBrandFont', () => {
  it('Latin letters, accents, numbers and signs are in Anton', () => {
    for (const text of ['Lip pucker', 'Lippen spitzen', 'Élever les sourcils', 'Inflar bochechas', '10', '7.4 / 10', 'Out of 10 · €']) expect(inBrandFont(text)).toBe(true);
  });

  it('Japanese and Korean letters are not, also mixed with others', () => {
    for (const text of ['唇すぼめ', 'フェイス', '10点満点', '입술 오므리기', 'ＡＩ']) expect(inBrandFont(text)).toBe(false);
  });
});
