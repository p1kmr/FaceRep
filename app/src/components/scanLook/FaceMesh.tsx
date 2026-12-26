import { memo, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useTheme } from '@/hooks/useTheme';
import type { FaceMarks } from '@/services/scanLook/marks';
import { meshPaths } from '@/services/scanLook/mesh';
import type { Size } from '@/services/scanLook/place';
import { splitAlpha } from '@/utils/color';

interface FaceMeshProps {
  /** On the screen (place.ts onScreen). */
  marks: FaceMarks;
  size: Size;
  /** The scan's light instead of white. */
  lit?: boolean;
}

/** How much lighter each group of triangles is. */
const FACETS = [0.02, 0.045, 0.075];

/** The fine lines, dots and facets over a face. */
export const FaceMesh = memo(function FaceMesh({ marks, size, lit = false }: FaceMeshProps) {
  const { colors } = useTheme();
  const paths = useMemo(() => meshPaths(marks, 1.4), [marks]);
  const line = splitAlpha(lit ? colors.scanBeam : colors.scanLine);
  const dot = splitAlpha(lit ? colors.scanBeam : colors.scanDot);
  return (
    <Svg width={size.width} height={size.height} style={StyleSheet.absoluteFill} pointerEvents="none">
      {paths.facets.map((d, i) => (
        <Path key={i} d={d} fill={colors.onImage} fillOpacity={FACETS[i]} />
      ))}
      <Path d={paths.lines} stroke={line.color} strokeOpacity={line.opacity} strokeWidth={0.8} strokeLinecap="round" fill="none" />
      <Path d={paths.dots} fill={dot.color} fillOpacity={dot.opacity} />
    </Svg>
  );
});
