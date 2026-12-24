import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { makeStyles } from '@/theme/makeStyles';

interface ScanResultFooterProps {
  isPremium: boolean;
  /** Opens the Coach with the question filled in; null when no move can be named. */
  onPlan: (() => void) | null;
  /** Only right after the scan. */
  onDone: (() => void) | null;
}

/**
 * Under a scan's result: the way to the Coach, with "Plan exercises for my <area>" filled in, and Done right after the
 * scan. Without Premium it says that the Coach is Premium, and the unlock button above stays the main one.
 */
export function ScanResultFooter({ isPremium, onPlan, onDone }: ScanResultFooterProps) {
  const { t } = useTranslation(['scan', 'coach']);
  const styles = useStyles();
  if (!onPlan && !onDone) return null;
  return (
    <View style={styles.footer}>
      {onPlan ? (
        <Button
          title={t('scan:plan.button')}
          icon="sparkles"
          variant={isPremium ? 'primary' : 'secondary'}
          fullWidth
          onPress={onPlan}
        />
      ) : null}
      {onPlan && !isPremium ? (
        <AppText variant="caption" muted center>
          {t('coach:premium')}
        </AppText>
      ) : null}
      {onDone ? <Button title={t('scan:result.done')} variant={onPlan ? 'ghost' : 'primary'} fullWidth onPress={onDone} /> : null}
    </View>
  );
}

const useStyles = makeStyles(({ tokens }) => ({
  footer: { paddingHorizontal: tokens.space.lg, paddingTop: tokens.space.sm, paddingBottom: tokens.space.md, gap: tokens.space.sm },
}));
