import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import type { LatestScanCardProps } from '@/components/scan/LatestScanCard';
import { ScanChart } from '@/components/scan/ScanChart';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SCAN } from '@/constants/faceScan';
import { useScanFace } from '@/hooks/useScanFace';
import { change } from '@/services/faceScan/score';
import { makeStyles } from '@/theme/makeStyles';
import { formatDayMonth } from '@/utils/format';

import { ResultHero } from './ResultHero';
import { TotalsHero } from './TotalsHero';

const HEIGHT = 340;

/** Progress → Face scan: the latest scan on its face (a tap opens it), the chart, and the way to the next one. */
export function LatestScanLook({ scans, latest, onScan, onUnlock }: LatestScanCardProps) {
  const { t, i18n } = useTranslation('scan');
  const styles = useStyles();
  const face = useScanFace(latest.photo);
  const { score, lowest, hidden } = latest;
  const { previous } = scans;
  const date = (day: string) => formatDayMonth(day, i18n.language);
  const locked = latest.locked && lowest;
  // Only the scans whose numbers show: a free scan from before Premium ended has none to draw.
  const points = scans.scans
    .filter((s) => !s.locked)
    .slice(0, SCAN.chartScans)
    .reverse()
    .map((s) => ({ day: s.day, movement: s.score.movement, balance: s.score.balance }));

  return (
    <View style={styles.root}>
      <Pressable
        onPress={() => router.push({ pathname: '/scan-result', params: { id: latest.id } })}
        accessibilityRole="button"
        style={({ pressed }) => pressed && styles.pressed}
      >
        {locked ? (
          <ResultHero face={face} lowest={lowest} hidden={hidden} when={date(latest.day)} height={HEIGHT} />
        ) : (
          <TotalsHero
            face={face}
            movement={score.movement}
            balance={score.balance}
            movementChange={change(score.movement, previous?.score.movement)}
            balanceChange={change(score.balance, previous?.score.balance)}
            since={previous ? date(previous.day) : null}
            moves={score.moves}
            lowest={lowest}
            when={date(latest.day)}
            height={HEIGHT}
          />
        )}
      </Pressable>
      {locked ? (
        <Button title={t('locked.unlock')} icon="lock.fill" fullWidth onPress={onUnlock} />
      ) : (
        <>
          <Card style={styles.chart}>
            <ScanChart points={points} />
          </Card>
          {scans.available ? (
            <Button title={scans.canScan ? t('card.new') : t('card.unlock')} icon={scans.canScan ? 'faceid' : 'lock.fill'} fullWidth onPress={onScan} />
          ) : null}
        </>
      )}
    </View>
  );
}

const useStyles = makeStyles(({ tokens }) => ({
  root: { gap: tokens.space.md },
  chart: { padding: tokens.space.lg },
  pressed: { opacity: 0.9 },
}));
