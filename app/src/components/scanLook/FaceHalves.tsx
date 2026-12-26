import { StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useTheme } from '@/hooks/useTheme';
import type { FaceMarks } from '@/services/scanLook/marks';
import type { Size } from '@/services/scanLook/place';

/** Balance on a face: a line of the scan's light down its middle, left and right the same. */
export function FaceHalves({ marks, size }: { marks: FaceMarks; size: Size }) {
  const { colors } = useTheme();
  const { width, height } = size;
  // Through the nose, from edge to edge of the tile.
  const [a, b] = [marks.bridge, marks.noseBase];
  const slope = b[1] === a[1] ? 0 : (b[0] - a[0]) / (b[1] - a[1]);
  const x = (y: number) => (a[0] + (y - a[1]) * slope).toFixed(1);
  const d = `M${x(0)} 0L${x(height)} ${height}`;
  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none">
      <Path d={d} stroke={colors.scanBeam} strokeOpacity={0.2} strokeWidth={12} />
      <Path d={d} stroke={colors.scanBeam} strokeWidth={2} />
    </Svg>
  );
}
