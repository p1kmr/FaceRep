import { SymbolView } from 'expo-symbols';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import type { Point } from '@/constants/faceMarks';
import { useTheme } from '@/hooks/useTheme';
import { makeStyles } from '@/theme/makeStyles';

interface ScanPinProps {
  /** Its middle, on the stage. */
  at: Point;
  /** The score; null: locked, a lock. */
  score: number | null;
  /** The lowest score: in the scan's light. */
  start?: boolean;
  /** On a small face: smaller, so they leave the face to see. */
  small?: boolean;
}

const SIZES = {
  lock: { usual: { width: 28, height: 28 }, small: { width: 24, height: 24 } },
  number: { usual: { width: 44, height: 30 }, small: { width: 34, height: 24 } },
};

/** A score, or a lock, on its part of the face. */
export function ScanPin({ at, score, start = false, small = false }: ScanPinProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const size = SIZES[score === null ? 'lock' : 'number'][small ? 'small' : 'usual'];
  return (
    <View style={[styles.pin, size, start && styles.start, { left: at[0] - size.width / 2, top: at[1] - size.height / 2 }]}>
      {score === null ? (
        <SymbolView name="lock.fill" size={small ? 11 : 13} tintColor={colors.onImage} />
      ) : (
        <AppText variant="brand" maxFontSizeMultiplier={1} style={[styles.number, small && styles.numberSmall]}>
          {score}
        </AppText>
      )}
    </View>
  );
}

const useStyles = makeStyles(({ colors, tokens }) => ({
  pin: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: tokens.radius.pill,
    borderWidth: 1,
    borderColor: colors.scanLine,
    backgroundColor: colors.scanPin,
  },
  start: { backgroundColor: colors.scanBeam, borderColor: colors.scanBeam },
  number: { fontSize: 17, lineHeight: 24, letterSpacing: 0.2, color: colors.onImage },
  numberSmall: { fontSize: 14, lineHeight: 20 },
}));
