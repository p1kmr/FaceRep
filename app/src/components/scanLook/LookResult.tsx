import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { ScanRatingSection } from '@/components/rating/ScanRatingSection';
import type { ScanResultProps } from '@/components/scan/ClassicResult';
import { FirstScanNote, HowItsMeasured, PhotoRow } from '@/components/scan/ResultParts';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ListRow } from '@/components/ui/ListRow';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { SCAN_MOVE_IDS, SCAN_MOVES } from '@/constants/faceScan';
import { useScanFace } from '@/hooks/useScanFace';
import { change, type ScanPart } from '@/services/faceScan/score';
import { makeStyles } from '@/theme/makeStyles';

import { ResultHero } from './ResultHero';
import type { TileScore } from './ScoreTile';
import { ScoreTiles } from './ScoreTiles';
import { TotalsHero } from './TotalsHero';

/**
 * A scan's result on the user's own face (docs/face-scan.md "The look"): their photo when the scan saved one, else the
 * guide's drawing. A free scan: the lowest score, the unlock button, and the other scores' tiles locked. Otherwise every
 * score on the face, Movement and Balance, and a tile for each move.
 */
export function LookResult({ scan, compared, first, when, since, fresh, ratingError, onUnlock, onPractice }: ScanResultProps) {
  const { t } = useTranslation(['scan', 'common']);
  const styles = useStyles();
  const { score, lowest, locked, hidden, photo } = scan;
  const face = useScanFace(photo);
  const nameOf = (part: ScanPart) => (part === 'movement' || part === 'balance' ? t(`scan:result.${part}`) : t(`scan:moves.${part}`));
  const rating = <ScanRatingSection scanId={scan.id} fresh={fresh} error={ratingError} face={face} />;

  if (locked && lowest) {
    const tiles = hidden.map((part): TileScore => ({ part, name: nameOf(part), score: 'locked', a11y: `${nameOf(part)}: ${t('common:premium')}` }));
    return (
      <>
        <ResultHero face={face} lowest={lowest} hidden={hidden} when={when} fresh={fresh} />
        <View style={styles.unlock}>
          <Button title={t('scan:locked.unlock')} icon="lock.fill" fullWidth onPress={onUnlock} />
          <AppText variant="footnote" muted center>
            {t('scan:locked.body')}
          </AppText>
        </View>
        <SectionHeader title={t('scan:locked.title')} />
        <ScoreTiles tiles={tiles} face={face} />
        {rating}
        {photo ? <PhotoRow photo={photo} /> : null}
        <HowItsMeasured />
      </>
    );
  }

  const tiles = SCAN_MOVE_IDS.map((id): TileScore => {
    const move = score.moves.find((m) => m.id === id);
    const start = lowest?.id === id;
    const sides = move && move.left !== null && move.right !== null ? t('scan:result.sides', { left: move.left, right: move.right }) : null;
    const note = move ? sides : t('scan:result.notRead');
    const a11y = [start ? t('scan:result.start') : null, move ? `${nameOf(id)}: ${move.score} / 100` : nameOf(id), note].filter(Boolean).join('. ');
    return { part: id, name: nameOf(id), score: move ? move.score : null, note, start, a11y };
  });
  return (
    <>
      <TotalsHero
        face={face}
        movement={score.movement}
        balance={score.balance}
        movementChange={change(score.movement, compared?.score.movement)}
        balanceChange={change(score.balance, compared?.score.balance)}
        since={since}
        moves={score.moves}
        lowest={lowest}
        when={when}
        fresh={fresh}
      />
      {first ? <FirstScanNote /> : null}
      {rating}
      <SectionHeader title={t('scan:result.moves')} />
      <ScoreTiles tiles={tiles} face={face} />
      {lowest ? (
        <Card>
          <ListRow
            title={t('scan:result.practice')}
            subtitle={`${t('scan:result.start')}: ${nameOf(lowest.id)}`}
            onPress={() => onPractice(SCAN_MOVES[lowest.id].area)}
            chevron
          />
        </Card>
      ) : null}
      {photo ? <PhotoRow photo={photo} /> : null}
      <HowItsMeasured />
    </>
  );
}

const useStyles = makeStyles(({ tokens }) => ({
  unlock: { gap: tokens.space.sm },
}));
