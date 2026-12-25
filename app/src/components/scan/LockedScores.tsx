import { SymbolView } from 'expo-symbols';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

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

/**
 * A free scan's result: its lowest score as the place to start, then the button to the paywall (above the list, so it shows
 * without scrolling) and the names of the other scores with a lock.
 */
export function LockedScores({ lowest, hidden, onUnlock }: LockedScoresProps) {
  const { t } = useTranslation(['scan', 'common']);
  const styles = useStyles();
  const { colors } = useTheme();
  const nameOf = (part: ScanPart) => (part === 'movement' || part === 'balance' ? t(`scan:result.${part}`) : t(`scan:moves.${part}`));
  const name = nameOf(lowest.id);
  return (
    <>
      <Card style={styles.start}>
        <Badge label={t('scan:result.start')} tone="primary" />
        <View style={styles.ring} accessible accessibilityLabel={`${t('scan:result.start')}. ${name}: ${lowest.score} / 100`}>
          <ProgressRing progress={lowest.score / 100} size={124} stroke={10} gradient>
            <AppText variant="brand" style={styles.number}>
              {lowest.score}
            </AppText>
          </ProgressRing>
          <AppText variant="headline" center>
            {name}
          </AppText>
        </View>
        <AppText variant="footnote" muted center>
          {t('scan:locked.start')}
        </AppText>
      </Card>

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
  // Tight on purpose: on the smallest iPhone with Face ID the unlock button still shows whole, above the footer.
  start: { alignItems: 'center', gap: tokens.space.sm, padding: tokens.space.lg },
  ring: { alignItems: 'center', gap: tokens.space.sm },
  number: { fontSize: 44, lineHeight: 52 },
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
