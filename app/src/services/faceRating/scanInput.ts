import { scoreScan, type RawScan } from '@/services/faceScan/score';

import type { RatingScan } from './types';

/**
 * What a full face scan adds to its AI rating's request (docs/face-rating.md): the numbers shown on the scan's result
 * (Movement, Balance, and per move its score, each side and its balance), so the AI can comment on them. Only after
 * the rating's consent, which names them. Never the raw readings.
 */
export function ratingScanOf(raw: RawScan): RatingScan {
  const score = scoreScan(raw);
  return {
    movement: score.movement,
    balance: score.balance,
    moves: score.moves.map((m) => ({ id: m.id, score: m.score, left: m.left, right: m.right, balance: m.balance })),
  };
}
