import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { signed } from '@/components/scan/ScoreRings';
import { AppText } from '@/components/ui/AppText';
import { useCountUp } from '@/hooks/useCountUp';
import { useReveal } from '@/hooks/useReveal';
import type { ScanFace } from '@/hooks/useScanFace';
import type { MoveScore } from '@/services/faceScan/score';
import { heroHeight, isCompact } from '@/services/scanLook/hero';
import { makeStyles } from '@/theme/makeStyles';

import { FaceStage } from './FaceStage';
import { ScoreBar } from './ScoreBar';
import { WhenPill } from './WhenPill';

interface TotalsHeroProps {
  face: ScanFace | null;
  movement: number | null;
  balance: number | null;
  /** Change since the scan before (null for the first scan, or when a number is missing). */
  movementChange: number | null;
  balanceChange: number | null;
  /** The scan before's date, e.g. "Oct 12". */
  since: string | null;
  moves: MoveScore[];
  lowest: MoveScore | null;
  when: string;
  fresh?: boolean;
  /** Its height; without one, a share of the screen (heroHeight). */
  height?: number;
}

/** The height of the two numbers with their bars and names. */
const FOOT = 140;

function Total({ label, value, change, since, fresh }: { label: string; value: number | null; change: number | null; since: string | null; fresh: boolean }) {
  const { t } = useTranslation('scan');
  const styles = useStyles();
  const shown = useCountUp(value ?? 0, { play: fresh, start: true });
  const changeText = change === null || !since ? null : change === 0 ? t('result.same', { date: since }) : t('result.since', { change: signed(change), date: since });
  return (
    <View style={styles.total} accessible accessibilityLabel={[label, value === null ? '–' : `${value} / 100`, changeText].filter(Boolean).join('. ')}>
      <AppText variant="brand" maxFontSizeMultiplier={1.1} style={styles.number}>
        {value === null ? '–' : shown}
      </AppText>
      <ScoreBar score={value === null ? 0 : shown} />
      <AppText variant="footnote" maxFontSizeMultiplier={1.25} style={styles.label}>
        {label}
      </AppText>
      {changeText ? (
        <AppText variant="caption" maxFontSizeMultiplier={1.25} numberOfLines={1} style={styles.change}>
          {changeText}
        </AppText>
      ) : null}
    </View>
  );
}

/** A whole result (Premium, and scans from before 1.0.2): the face with every move's score on it, Movement and Balance under it. */
export function TotalsHero({ face, movement, balance, movementChange, balanceChange, since, moves, lowest, when, fresh = false, height: asked }: TotalsHeroProps) {
  const { t } = useTranslation('scan');
  const styles = useStyles();
  const screen = useWindowDimensions().height;
  const height = asked ?? heroHeight(screen) + 20;
  const [width, setWidth] = useState(0);
  const { pass, done } = useReveal(fresh, !!face && width > 0);
  const room = height - FOOT;
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ height }}>
      {width > 0 ? (
        <FaceStage
          face={face}
          size={{ width, height }}
          share={(room * 0.9) / height}
          centerY={(room * 0.53) / height}
          pins={moves.map((m) => ({ part: m.id, score: m.score, start: m.id === lowest?.id }))}
          fade={FOOT * 1.3}
          pass={pass}
          done={done}
        >
          <WhenPill text={when} stacked={isCompact(height)} />
          {done ? (
            <Animated.View entering={fresh ? FadeInDown.duration(350) : undefined} style={styles.totals}>
              <Total label={t('result.movement')} value={movement} change={movementChange} since={since} fresh={fresh} />
              <Total label={t('result.balance')} value={balance} change={balanceChange} since={since} fresh={fresh} />
            </Animated.View>
          ) : null}
        </FaceStage>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  totals: { position: 'absolute', left: tokens.space.lg, right: tokens.space.lg, bottom: tokens.space.lg, flexDirection: 'row', gap: tokens.space.xl },
  total: { flex: 1, gap: tokens.space.xs },
  number: { fontSize: 56, lineHeight: 60, color: colors.onImage },
  label: { color: colors.onImage, fontWeight: tokens.font.weight.semibold },
  change: { color: colors.onImage, opacity: 0.8 },
}));
