import { useTranslation } from 'react-i18next';

import { ScanRatingSection } from '@/components/rating/ScanRatingSection';
import { AppText } from '@/components/ui/AppText';
import { SectionHeader } from '@/components/ui/SectionHeader';
import type { FaceArea } from '@/constants/faceMap';
import { change } from '@/services/faceScan/score';
import type { ScoredScan } from '@/state/faceScan/selectors';

import { LockedScores } from './LockedScores';
import { MoveList } from './MoveList';
import { FirstScanNote, HowItsMeasured, PhotoRow } from './ResultParts';
import { ScoreRings } from './ScoreRings';

export interface ScanResultProps {
  scan: ScoredScan;
  /** The scan before, when its numbers show (the change since then). */
  compared: ScoredScan | null;
  /** No scan before this one. */
  first: boolean;
  /** When it was made ("Sat, Dec 26 · 14:02"), and the day of `compared`. */
  when: string;
  since: string | null;
  /** Right after the scan. */
  fresh: boolean;
  /** Why its AI rating didn't come. */
  ratingError?: string;
  onUnlock: () => void;
  onPractice: (area: FaceArea) => void;
}

/** A scan's result as rings and a list (SCAN_LOOK 'classic', constants/faceScan.ts). */
export function ClassicResult({ scan, compared, first, when, since, fresh, ratingError, onUnlock, onPractice }: ScanResultProps) {
  const { t } = useTranslation('scan');
  const { score, lowest, locked, hidden, photo } = scan;
  return (
    <>
      <AppText muted>{when}</AppText>
      {locked && lowest ? (
        <LockedScores lowest={lowest} hidden={hidden} onUnlock={onUnlock} />
      ) : (
        <ScoreRings
          movement={score.movement}
          balance={score.balance}
          movementChange={change(score.movement, compared?.score.movement)}
          balanceChange={change(score.balance, compared?.score.balance)}
          since={since}
        />
      )}
      {first && !locked ? <FirstScanNote /> : null}
      {photo ? <PhotoRow photo={photo} /> : null}
      <ScanRatingSection scanId={scan.id} fresh={fresh} error={ratingError} />
      {locked ? null : (
        <>
          <SectionHeader title={t('result.moves')} />
          <MoveList moves={score.moves} lowest={lowest?.id ?? null} onPractice={onPractice} />
        </>
      )}
      <HowItsMeasured />
    </>
  );
}
