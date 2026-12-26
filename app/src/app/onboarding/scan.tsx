import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useTranslation } from 'react-i18next';
import { useWindowDimensions, View } from 'react-native';

import { OnboardingStep } from '@/components/onboarding/OnboardingStep';
import { FaceShow } from '@/components/scanLook/FaceShow';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { SCAN_LOOK } from '@/constants/faceScan';
import { openScanAfterOnboarding } from '@/hooks/useFirstScan';
import { usePremium } from '@/hooks/usePremium';
import { useSettingsDispatch } from '@/hooks/useSettings';
import { useTheme } from '@/hooks/useTheme';
import { completeOnboarding } from '@/state/settings/actions';
import { makeStyles } from '@/theme/makeStyles';
import { todayISO } from '@/utils/dates';

const POINTS: { key: 'private' | 'note'; icon: SymbolViewProps['name'] }[] = [
  { key: 'private', icon: 'lock.fill' },
  { key: 'note', icon: 'hand.raised.fill' },
];

/**
 * Last step where the face scan works (docs/face-scan.md): offers the first scan, and says before it that the free one
 * shows one score. Both buttons finish the onboarding; Start scan then opens the scan over Today (useFirstScan), which
 * has its own intro and asks for the camera. Skipping loses nothing: Today and Progress offer the scan again.
 */
export default function ScanStepScreen() {
  const { t } = useTranslation(['onboarding', 'scan']);
  const { colors } = useTheme();
  const styles = useStyles();
  const { isPremium } = usePremium();
  const screen = useWindowDimensions().height;
  const dispatch = useSettingsDispatch();
  const finish = () => dispatch(completeOnboarding(todayISO()));
  const start = () => {
    openScanAfterOnboarding();
    finish();
  };
  return (
    <OnboardingStep
      step="scan"
      title={t('onboarding:scan.title')}
      subtitle={t('onboarding:scan.body')}
      primary={{ title: t('scan:intro.start'), onPress: start }}
      secondary={{ title: t('onboarding:scan.skip'), onPress: finish }}
    >
      {SCAN_LOOK === 'light' ? <FaceShow height={Math.round(Math.min(300, Math.max(180, screen * 0.3)))} focus="movement" light="play" /> : null}
      <Card>
        {isPremium ? null : (
          <View style={[styles.point, styles.divider]}>
            <SymbolView name="flag.fill" size={20} tintColor={colors.primary} />
            <AppText style={styles.text}>{t('scan:free')}</AppText>
          </View>
        )}
        {POINTS.map((p, i) => (
          <View key={p.key} style={[styles.point, i < POINTS.length - 1 && styles.divider]}>
            <SymbolView name={p.icon} size={20} tintColor={colors.primary} />
            <AppText style={styles.text}>{t(`scan:intro.${p.key}`)}</AppText>
          </View>
        ))}
      </Card>
    </OnboardingStep>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  point: { flexDirection: 'row', alignItems: 'center', gap: tokens.space.md, padding: tokens.space.lg },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  text: { flex: 1 },
}));
