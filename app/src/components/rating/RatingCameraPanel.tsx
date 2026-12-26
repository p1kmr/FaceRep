import { useTranslation } from 'react-i18next';
import { ActivityIndicator, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useTheme } from '@/hooks/useTheme';
import type { CaptureIssue } from '@/services/faceRating/capture';
import { makeStyles } from '@/theme/makeStyles';

interface RatingCameraPanelProps {
  issue: CaptureIssue | null;
  /** The photo is on its way to the AI. */
  sending: boolean;
}

/** Under the oval while the AI rating's photo is taken: what to fix, "Hold still", then "Rating your photo". */
export function RatingCameraPanel({ issue, sending }: RatingCameraPanelProps) {
  const { t } = useTranslation('rating');
  const styles = useStyles();
  const { colors } = useTheme();
  const text = sending ? t('camera.sending') : issue ? t(`camera.${issue}`) : t('camera.hold');
  return (
    <View style={styles.panel} accessibilityLiveRegion="polite">
      {sending ? <ActivityIndicator color={colors.onImage} /> : null}
      <AppText variant="headline" center style={styles.text}>
        {text}
      </AppText>
      <AppText variant="footnote" center style={styles.note}>
        {t('camera.note')}
      </AppText>
    </View>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  panel: {
    marginHorizontal: tokens.space.lg,
    padding: tokens.space.lg,
    gap: tokens.space.sm,
    borderRadius: tokens.radius.lg,
    backgroundColor: colors.overlay,
    alignItems: 'center',
  },
  text: { color: colors.onImage },
  note: { color: colors.onImage, opacity: 0.8 },
}));
