import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SCAN } from '@/constants/faceScan';
import type { useFaceScans } from '@/hooks/useFaceScans';
import { useTheme } from '@/hooks/useTheme';
import { change } from '@/services/faceScan/score';
import type { ScoredScan } from '@/state/faceScan/selectors';
import { makeStyles } from '@/theme/makeStyles';
import { formatDayMonth } from '@/utils/format';

import { ScanChart } from './ScanChart';
import { signed } from './ScoreRings';

function Score({ label, value, delta, tint }: { label: string; value: number | null; delta: number | null; tint: string }) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <View style={styles.score} accessible accessibilityLabel={`${label}: ${value ?? '–'}${delta ? `, ${signed(delta)}` : ''}`}>
      <View style={styles.scoreTop}>
        <AppText variant="brand" style={[styles.scoreValue, { color: tint }]}>
          {value ?? '–'}
        </AppText>
        {delta ? (
          <AppText variant="footnote" style={{ color: delta > 0 ? colors.success : colors.textMuted }}>
            {signed(delta)}
          </AppText>
        ) : null}
      </View>
      <AppText variant="caption" muted>
        {label}
      </AppText>
    </View>
  );
}

export interface LatestScanCardProps {
  scans: ReturnType<typeof useFaceScans>;
  latest: ScoredScan;
  /** A new scan, or the paywall when no free one is left. */
  onScan: () => void;
  onUnlock: () => void;
}

/**
 * Progress → Face scan with at least one scan: the latest Movement and Balance with their change and the chart. A free
 * scan shows its lowest score instead, and one button for the others (docs/face-scan.md "Free and Premium").
 */
export function LatestScanCard({ scans, latest, onScan, onUnlock }: LatestScanCardProps) {
  const { t, i18n } = useTranslation('scan');
  const styles = useStyles();
  const { colors } = useTheme();
  const { previous } = scans;
  const last = (
    <AppText variant="footnote" muted center>
      {t('card.last', { date: formatDayMonth(latest.day, i18n.language) })}
    </AppText>
  );

  if (latest.locked && latest.lowest) {
    return (
      <Card style={styles.card}>
        <Badge label={t('result.start')} tone="primary" />
        <Score label={t(`moves.${latest.lowest.id}`)} value={latest.lowest.score} delta={null} tint={colors.primary} />
        <Button title={t('locked.unlock')} icon="lock.fill" fullWidth onPress={onUnlock} />
        {last}
      </Card>
    );
  }

  // Only the scans whose numbers show: a free scan from before Premium ended has none to draw.
  const points = scans.scans
    .filter((s) => !s.locked)
    .slice(0, SCAN.chartScans)
    .reverse()
    .map((s) => ({ day: s.day, movement: s.score.movement, balance: s.score.balance }));
  return (
    <Card style={styles.card}>
      <View style={styles.scores}>
        <Score
          label={t('result.movement')}
          value={latest.score.movement}
          delta={change(latest.score.movement, previous?.score.movement)}
          tint={colors.primary}
        />
        <Score label={t('result.balance')} value={latest.score.balance} delta={change(latest.score.balance, previous?.score.balance)} tint={colors.info} />
      </View>
      <ScanChart points={points} />
      {scans.available ? (
        <Button title={scans.canScan ? t('card.new') : t('card.unlock')} icon={scans.canScan ? 'faceid' : 'lock.fill'} fullWidth onPress={onScan} />
      ) : null}
      {last}
    </Card>
  );
}

const useStyles = makeStyles(({ tokens }) => ({
  card: { padding: tokens.space.lg, gap: tokens.space.md },
  scores: { flexDirection: 'row', gap: tokens.space.lg },
  score: { flex: 1, gap: 2 },
  scoreTop: { flexDirection: 'row', alignItems: 'baseline', gap: tokens.space.sm },
  scoreValue: { fontSize: 36, lineHeight: 42 },
}));
