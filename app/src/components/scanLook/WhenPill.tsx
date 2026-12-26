import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { makeStyles } from '@/theme/makeStyles';

/**
 * When a scan or rating was made ("Sat, Dec 26 · 1:45 PM"), in the corner of its hero. Stacked (on a small hero) the time
 * goes under the date, so the label stays beside the face.
 */
export function WhenPill({ text, stacked = false }: { text: string; stacked?: boolean }) {
  const styles = useStyles();
  return (
    <View style={[styles.pill, stacked && styles.stacked]}>
      <AppText variant="caption" maxFontSizeMultiplier={1.2} style={styles.text}>
        {stacked ? text.replace(' · ', '\n') : text}
      </AppText>
    </View>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  pill: {
    position: 'absolute',
    top: tokens.space.md,
    left: tokens.space.md,
    paddingHorizontal: tokens.space.sm + 2,
    paddingVertical: 3,
    borderRadius: tokens.radius.pill,
    backgroundColor: colors.scanPin,
  },
  stacked: { borderRadius: tokens.radius.md },
  text: { color: colors.onImage },
}));
