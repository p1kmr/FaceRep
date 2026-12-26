import { memo } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import type { FaceGuideProps } from '@/components/scan/FaceGuide';
import { useTheme } from '@/hooks/useTheme';
import { ovalPath, perimeter, type Oval } from '@/services/scanLook/oval';
import type { Size } from '@/services/scanLook/place';

/** The screen dimmed outside the oval, where the face goes. */
export const OvalShade = memo(function OvalShade({ size, oval }: { size: Size; oval: Oval }) {
  const { colors } = useTheme();
  const { width, height } = size;
  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
      <Path d={`M 0 0 H ${width} V ${height} H 0 Z ${ovalPath(oval.x, oval.y, oval.radiusX, oval.radiusY)}`} fill={colors.overlay} fillRule="evenodd" />
    </Svg>
  );
});

/** The oval's edge: dashed without a face, amber while it can't be measured, and filling with light as a step is measured. */
export function OvalRing({ size, oval, progress, tone }: { size: Size; oval: Oval } & Pick<FaceGuideProps, 'progress' | 'tone'>) {
  const { colors } = useTheme();
  const { x, y, radiusX, radiusY } = oval;
  const d = ovalPath(x, y, radiusX, radiusY);
  const length = perimeter(radiusX, radiusY);
  const filled = { strokeLinecap: 'round' as const, strokeDasharray: `${length * Math.min(1, progress)} ${length}`, fill: 'none' };
  return (
    <Svg width={size.width} height={size.height} style={StyleSheet.absoluteFill}>
      {/* Remounted when the tone changes: react-native-svg keeps a dash pattern after the prop is removed. */}
      <Path
        key={tone === 'none' ? 'dashed' : 'solid'}
        d={d}
        fill="none"
        stroke={tone === 'warn' ? colors.warning : colors.onImage}
        strokeOpacity={tone === 'warn' ? 0.95 : 0.5}
        strokeWidth={tone === 'warn' ? 3 : 2}
        {...(tone === 'none' ? { strokeDasharray: '10 12' } : null)}
      />
      {progress > 0 ? (
        <>
          <Path d={d} stroke={colors.scanBeam} strokeOpacity={0.22} strokeWidth={16} {...filled} />
          <Path d={d} stroke={colors.scanBeam} strokeWidth={6} {...filled} />
        </>
      ) : null}
    </Svg>
  );
}
