import { View } from 'react-native';

import { Gradient } from '@/components/ui/Gradient';
import { useTheme } from '@/hooks/useTheme';
import { makeStyles } from '@/theme/makeStyles';

/** A score (0–100) as a bar in the brand's light, on a dark picture. */
export function ScoreBar({ score, height = 6 }: { score: number; height?: number }) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <View style={[styles.track, { height }]}>
      <View style={[styles.fill, { width: `${score}%` }]}>
        <Gradient colors={[colors.primaryEnd, colors.scanBeam]} direction="horizontal" />
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  track: { borderRadius: tokens.radius.pill, overflow: 'hidden', backgroundColor: colors.onImageSoft },
  fill: { height: '100%', borderRadius: tokens.radius.pill, overflow: 'hidden' },
}));
