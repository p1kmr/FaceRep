import { focusParts, formatScore, parseRatingReply } from '../parse';

const part = (score: number, note = 'Note') => ({ score, note });
const parts = { jawline: part(6.4), cheekbones: part(7.1), eyes: part(5.9), skin: part(8), symmetry: part(5.9) };

describe('AI rating: parsing the Worker answer', () => {
  it('keeps the overall score and summary; without Premium there are no parts', () => {
    expect(parseRatingReply({ overall: 6.84, summary: '  Calm, even face.  ', tip: '' })).toEqual({
      overall: 6.8,
      summary: 'Calm, even face.',
      parts: null,
      tip: '',
      scanNote: '',
    });
  });

  it("keeps the AI's note on the face scan's numbers", () => {
    expect(parseRatingReply({ overall: 7, summary: 's', tip: '', scan: '  Your smile moved less on the right.  ' })?.scanNote).toBe(
      'Your smile moved less on the right.',
    );
    expect(parseRatingReply({ overall: 7, summary: 's', tip: '', scan: 3 })?.scanNote).toBe('');
  });

  it('keeps every part only when all five are valid', () => {
    expect(parseRatingReply({ overall: 7, summary: 's', parts, tip: 'Sleep well.' })?.parts).toEqual(parts);
    expect(parseRatingReply({ overall: 7, summary: 's', parts: { ...parts, skin: part(11) } })?.parts).toBeNull();
    expect(parseRatingReply({ overall: 7, summary: 's', parts: { jawline: part(6) } })?.parts).toBeNull();
  });

  it('rejects scores outside 3 to 10 and anything that is not an answer', () => {
    expect(parseRatingReply({ overall: 2.9, summary: 's' })).toBeNull();
    expect(parseRatingReply({ overall: 10.1, summary: 's' })).toBeNull();
    expect(parseRatingReply({ overall: '7', summary: 's' })).toBeNull();
    expect(parseRatingReply({ overall: Number.NaN })).toBeNull();
    expect(parseRatingReply(null)).toBeNull();
    expect(parseRatingReply('7.0')).toBeNull();
  });

  it('shortens long texts', () => {
    const reply = parseRatingReply({ overall: 7, summary: 'x'.repeat(500), tip: 'y'.repeat(500) });
    expect(reply?.summary).toHaveLength(240);
    expect(reply?.tip).toHaveLength(200);
    expect(parseRatingReply({ overall: 7, summary: 's', tip: '', scan: 'z'.repeat(500) })?.scanNote).toHaveLength(240);
  });
});

describe('AI rating: focus and numbers', () => {
  it('picks the lowest parts, ties in the parts order', () => {
    expect(focusParts(parts)).toEqual(['eyes', 'symmetry']);
    expect(focusParts(parts, 3)).toEqual(['eyes', 'symmetry', 'jawline']);
    expect(focusParts(null)).toEqual([]);
  });

  it('always shows one decimal, in the app language', () => {
    expect(formatScore(7)).toBe('7.0');
    expect(formatScore(6.85, 'en')).toBe('6.9');
    expect(formatScore(7, 'de')).toBe('7,0');
    expect(formatScore(10, 'fr')).toBe('10,0');
  });
});
