import { ratingScanOf } from '../scanInput';

describe('ratingScanOf', () => {
  it("sends the scan's shown numbers, never the raw readings", () => {
    const scan = ratingScanOf({
      browRaise: { l: 0.4, r: 0.4, c: 0.4 },
      eyeSquint: { l: 0.35, r: 0.35 },
      smile: { l: 0.9, r: 0.45 },
      lipPucker: { c: 0.45 },
    });
    expect(scan.movement).toBe(56);
    expect(scan.balance).toBe(83);
    expect(scan.moves.map((m) => m.id)).toEqual(['browRaise', 'eyeSquint', 'smile', 'lipPucker']);
    expect(scan.moves[2]).toEqual({ id: 'smile', score: 75, left: 100, right: 50, balance: 50 });
    expect(scan.moves[3]).toEqual({ id: 'lipPucker', score: 50, left: null, right: null, balance: null });
  });
});
