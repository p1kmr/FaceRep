import { SCAN, SCAN_MOVE_IDS, SCAN_MOVES } from '@/constants/faceScan';
import type { BlendShape } from '@/constants/moves';

import { shapesOfMove, type ScanRunState } from './engine';
import { percentile, type RawScan } from './score';

const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;
const round3 = (v: number) => Math.round(v * 1000) / 1000;

/**
 * The scan's readings once it's done: for each move read, how far each side (and the middle) rose above the relaxed
 * face, 0–1. Null when fewer than SCAN.minMoves moves could be read (the scan isn't saved).
 */
export function scanReadings(s: ScanRunState): RawScan | null {
  if (s.stage !== 'done') return null;
  const rest = s.readings[0];
  const base = (shape: BlendShape) => (rest[shape]?.length ? percentile(rest[shape], 0.5) : 0);
  const out: RawScan = {};
  SCAN_MOVE_IDS.forEach((id, i) => {
    const step = i + 1;
    const values = s.readings[step];
    const count = values[shapesOfMove(id)[0]]?.length ?? 0;
    if (s.missed.includes(step) || count < SCAN.minSamples) return;
    // Per sample, the side's shapes averaged; the hold's value is a high percentile of those, minus the relaxed face.
    const rise = (shapes?: readonly BlendShape[]) => {
      if (!shapes?.length) return undefined;
      const perSample = Array.from({ length: count }, (_, k) => mean(shapes.map((sh) => values[sh]?.[k] ?? 0)));
      return round3(Math.max(0, percentile(perSample, SCAN.peak) - mean(shapes.map(base))));
    };
    const m = SCAN_MOVES[id];
    const reading = { l: rise(m.left), r: rise(m.right), c: rise(m.center) };
    out[id] = Object.fromEntries(Object.entries(reading).filter(([, v]) => v !== undefined));
  });
  return Object.keys(out).length >= SCAN.minMoves ? out : null;
}
