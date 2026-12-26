import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { Gradient } from '@/components/ui/Gradient';
import { useTheme } from '@/hooks/useTheme';
import { makeStyles } from '@/theme/makeStyles';

/** How far the light reaches above its line, in points. */
export const BEAM_TRAIL = 84;
const LINE = 3;

interface ScanBeamProps {
  width: number;
  /** The glow fades to the sides too (on a card, where its edges would show). */
  soft?: boolean;
}

/**
 * The scan's light: a bright line across `width` with its glow trailing above it. The parent moves it; its line lies at
 * the bottom edge of the box.
 */
export function ScanBeam({ width, soft = false }: ScanBeamProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const id = `glow${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <View style={{ width, height: BEAM_TRAIL }} pointerEvents="none">
      {soft ? (
        <Svg width={width} height={BEAM_TRAIL}>
          <Defs>
            <RadialGradient id={id} cx={width / 2} cy={BEAM_TRAIL} rx={width / 2} ry={BEAM_TRAIL} fx={width / 2} fy={BEAM_TRAIL} gradientUnits="userSpaceOnUse">
              <Stop offset={0} stopColor={colors.scanBeam} stopOpacity={0.6} />
              <Stop offset={1} stopColor={colors.scanBeam} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect width={width} height={BEAM_TRAIL} fill={`url(#${id})`} />
        </Svg>
      ) : (
        <View style={StyleSheet.absoluteFill}>
          <Gradient colors={[colors.scanBeamFade, colors.scanBeamSoft]} direction="vertical" />
        </View>
      )}
      <View style={[styles.line, soft && styles.lineSoft]}>
        <Gradient colors={[colors.scanBeamFade, colors.scanBeam, colors.onImage, colors.scanBeam, colors.scanBeamFade]} direction="horizontal" />
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  line: { position: 'absolute', left: 0, right: 0, bottom: -LINE / 2, height: LINE, borderRadius: LINE, boxShadow: `0px 0px 18px ${colors.scanBeam}` },
  // Its shadow ends before the box does.
  lineSoft: { left: 18, right: 18 },
}));
