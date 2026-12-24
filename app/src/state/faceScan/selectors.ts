import { SCAN } from '@/constants/faceScan';
import { FREE_LIMITS } from '@/constants/limits';
import { lockScore, scoreScan, smallestMove, type MoveScore, type ScanPart, type ScanScore } from '@/services/faceScan/score';
import type { FaceScan } from '@/services/faceScan/scansRepo';
import { diffInDays, type ISODate } from '@/utils/dates';

import type { FaceScanState } from './types';

export type ScoredScan = FaceScan & {
  /** The scan's numbers; of a locked one only the lowest move's score. */
  score: ScanScore;
  /** The move with the lowest score: "Start here". Null when too few moves were read. */
  lowest: MoveScore | null;
  /** A free scan without Premium: `score` has its lowest score only, `hidden` names the others. */
  locked: boolean;
  hidden: ScanPart[];
};

/** Every saved scan with the numbers this user may see, newest first (memoize in the hook). */
export const selectScoredScans = (s: FaceScanState, isPremium: boolean): ScoredScan[] =>
  s.scans.map((scan) => {
    const score = scoreScan(scan.moves);
    const lowest = smallestMove(score);
    if (isPremium || scan.open || !lowest) return { ...scan, score, lowest, locked: false, hidden: [] };
    const free = lockScore(score, lowest);
    return { ...scan, ...free, lowest: free.score.moves[0], locked: true };
  });

/** Free scans left; Infinity with Premium. */
export function selectFreeScansLeft(s: FaceScanState, isPremium: boolean): number {
  return isPremium ? Infinity : Math.max(0, FREE_LIMITS.scans - s.used);
}

/** Time for a scan: none yet, or the last one was SCAN.dueDays or more ago. */
export function selectScanDue(s: FaceScanState, today: ISODate): boolean {
  return !s.scans.length || diffInDays(today, s.scans[0].day) >= SCAN.dueDays;
}

/** Scans with a progress photo, newest first. */
export const selectPhotoScans = (s: FaceScanState): FaceScan[] => s.scans.filter((scan) => scan.photo);
