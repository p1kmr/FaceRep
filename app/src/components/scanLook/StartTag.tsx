import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Gradient } from '@/components/ui/Gradient';
import { useTheme } from '@/hooks/useTheme';
import { makeStyles } from '@/theme/makeStyles';

/** "Start here", the lowest score's tag, on a dark picture; or another short label. */
export function StartTag({ label }: { label?: string }) {
  const { t } = useTranslation('scan');
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <View style={styles.tag}>
      <Gradient colors={[colors.primaryEnd, colors.primary]} direction="horizontal" />
      <AppText variant="caption" maxFontSizeMultiplier={1.3} style={styles.text}>
        {label ?? t('result.start')}
      </AppText>
    </View>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  tag: { alignSelf: 'flex-start', paddingHorizontal: tokens.space.sm + 2, paddingVertical: 3, borderRadius: tokens.radius.pill, overflow: 'hidden' },
  text: { color: colors.onPrimary, fontWeight: tokens.font.weight.bold },
}));
