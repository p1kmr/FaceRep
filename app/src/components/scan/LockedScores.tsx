import { SymbolView } from 'expo-symbols';
import { useTranslation } from 'react-i18next';
import { useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useTheme } from '@/hooks/useTheme';
import type { MoveScore, ScanPart } from '@/services/faceScan/score';
import { makeStyles } from '@/theme/makeStyles';

interface LockedScoresProps {
  /** The one score a free scan shows. */
  lowest: MoveScore;
  /** The scores there are to unlock: names only, their numbers never get here (services/faceScan/score.ts lockScore). */
  hidden: ScanPart[];
  onUnlock: () => void;
}

/** Below this height (iPhone SE, the iPhone window on an iPad) the ring sits beside its text instead of above it. */
const SHORT_SCREEN = 700;

/**
 * A free scan's result: its lowest score as the place to start, then the button to the paywall (above the list, so it shows
 * without scrolling, on a short screen too) and the names of the other scores with a lock.
 */
export function LockedScores({ lowest, hidden, onUnlock }: LockedScoresProps) {
  const { t } = useTranslation(['scan', 'common']);
  const styles = useStyles();
  const { colors } = useTheme();
  const short = useWindowDimensions().height < SHORT_SCREEN;
  const nameOf = (part: ScanPart) => (part === 'movement' || part === 'balance' ? t(`scan:result.${part}`) : t(`scan:moves.${part}`));
  const name = nameOf(lowest.id);
  const ring = (
    <View accessible accessibilityLabel={`${t('scan:result.start')}. ${name}: ${lowest.score} / 100`}>
      <ProgressRing progress={lowest.score / 100} size={short ? 96 : 124} stroke={short ? 8 : 10} gradient>
        <AppText variant="brand" style={[styles.number, short && styles.numberShort]}>
          {lowest.score}
        </AppText>
      </ProgressRing>
    </View>
  );
  const badge = <Badge label={t('scan:result.start')} tone="primary" />;
  const words = (
    <>
      {/* The ring's label says the name for VoiceOver. */}
      <AppText variant="headline" center={!short} accessible={false}>
        {name}
      </AppText>
      <AppText variant="footnote" muted center={!short}>
        {t('scan:locked.start')}
      </AppText>
    </>
  );
  return (
    <>
      {short ? (
        <Card style={styles.startShort}>
          {ring}
          <View style={styles.beside}>
            {badge}
            {words}
          </View>
        </Card>
      ) : (
        <Card style={styles.start}>
          {badge}
          {ring}
          {words}
        </Card>
      )}

      <SectionHeader title={t('scan:locked.title')} />
      <Card>
        <View style={styles.unlock}>
          <AppText variant="footnote" muted center>
            {t('scan:locked.body')}
          </AppText>
          <Button title={t('scan:locked.unlock')} icon="lock.fill" fullWidth onPress={onUnlock} />
        </View>
        {hidden.map((part) => (
          <View key={part} style={styles.row} accessible accessibilityLabel={`${nameOf(part)}: ${t('common:premium')}`}>
            <AppText style={styles.name}>{nameOf(part)}</AppText>
            <SymbolView name="lock.fill" size={15} tintColor={colors.textMuted} />
          </View>
        ))}
      </Card>
    </>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  // Tight on purpose: on every iPhone the unlock button shows whole, above the footer.
  start: { alignItems: 'center', gap: tokens.space.sm, padding: tokens.space.lg },
  startShort: { flexDirection: 'row', alignItems: 'center', gap: tokens.space.lg, padding: tokens.space.lg },
  beside: { flex: 1, gap: tokens.space.xs },
  number: { fontSize: 44, lineHeight: 52 },
  numberShort: { fontSize: 34, lineHeight: 40 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.space.md,
    paddingHorizontal: tokens.space.lg,
    paddingVertical: tokens.space.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  name: { flex: 1 },
  unlock: { paddingHorizontal: tokens.space.lg, paddingVertical: tokens.space.md, gap: tokens.space.sm },
}));
