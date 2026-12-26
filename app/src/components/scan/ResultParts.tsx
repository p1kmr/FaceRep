import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useTranslation } from 'react-i18next';
import { Pressable } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { useTheme } from '@/hooks/useTheme';
import { scanPhotoUri } from '@/services/faceTracking';
import { makeStyles } from '@/theme/makeStyles';

import { ScanPhoto } from './ScanPhoto';

/** The parts of a scan's result that both looks share: the first scan's note, the way to the photos, how it's measured. */

export function FirstScanNote() {
  const { t } = useTranslation('scan');
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Card style={styles.note}>
      <SymbolView name="flag.fill" size={18} tintColor={colors.primary} />
      <AppText variant="footnote" style={styles.flex}>
        {t('result.first')}
      </AppText>
    </Card>
  );
}

/** The scan's progress photo; a tap opens them all. */
export function PhotoRow({ photo }: { photo: string }) {
  const { t } = useTranslation('scan');
  const styles = useStyles();
  const { colors } = useTheme();
  if (!scanPhotoUri(photo)) return null;
  return (
    <Pressable onPress={() => router.push('/scan-photos')} accessibilityRole="button" style={({ pressed }) => pressed && styles.pressed}>
      <Card style={styles.photoRow}>
        <ScanPhoto name={photo} style={styles.thumb} />
        <AppText style={styles.flex}>{t('result.photo')}</AppText>
        <SymbolView name="chevron.right" size={14} weight="semibold" tintColor={colors.textMuted} />
      </Card>
    </Pressable>
  );
}

export function HowItsMeasured() {
  const { t } = useTranslation('scan');
  const styles = useStyles();
  return (
    <Card style={styles.how}>
      <AppText variant="headline">{t('result.how')}</AppText>
      <AppText variant="footnote" muted>
        {t('result.howBody')}
      </AppText>
    </Card>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  note: { flexDirection: 'row', alignItems: 'center', gap: tokens.space.md, padding: tokens.space.lg },
  flex: { flex: 1 },
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: tokens.space.md, padding: tokens.space.md },
  thumb: { width: 56, height: 72, borderRadius: tokens.radius.sm, backgroundColor: colors.surfaceAlt },
  pressed: { opacity: 0.8 },
  how: { padding: tokens.space.lg, gap: tokens.space.sm },
}));
