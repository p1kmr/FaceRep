import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { useTheme } from '@/hooks/useTheme';

const RAYS = 13;

/**
 * Rays from the iPhone's front camera (the middle of the top edge) fanning out to a line as wide as the box: the scan's
 * light on its way to the face. The parent stretches it to where the light is.
 */
export function ScanRays({ width, height }: { width: number; height: number }) {
  const { colors } = useTheme();
  const tip = width / 2;
  const rays = Array.from({ length: RAYS }, (_, i) => `M${tip} 0L${((i / (RAYS - 1)) * width).toFixed(1)} ${height}`).join('');
  return (
    <View pointerEvents="none">
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="fan" x1={0} y1={0} x2={0} y2={height} gradientUnits="userSpaceOnUse">
            <Stop offset={0} stopColor={colors.scanBeam} stopOpacity={0.5} />
            <Stop offset={0.35} stopColor={colors.scanBeam} stopOpacity={0.2} />
            <Stop offset={1} stopColor={colors.scanBeam} stopOpacity={0.09} />
          </LinearGradient>
          <LinearGradient id="rays" x1={0} y1={0} x2={0} y2={height} gradientUnits="userSpaceOnUse">
            <Stop offset={0} stopColor={colors.scanBeam} stopOpacity={0.1} />
            <Stop offset={1} stopColor={colors.scanBeam} stopOpacity={0.6} />
          </LinearGradient>
        </Defs>
        <Path d={`M${tip} 0L${width} ${height}H0Z`} fill="url(#fan)" />
        <Path d={rays} stroke="url(#rays)" strokeWidth={0.8} fill="none" />
      </Svg>
    </View>
  );
}
