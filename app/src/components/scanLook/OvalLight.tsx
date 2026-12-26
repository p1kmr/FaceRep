import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { useTheme } from '@/hooks/useTheme';
import { ballGrid, type Oval } from '@/services/scanLook/oval';

import { BEAM_TRAIL, ScanBeam } from './ScanBeam';
import { ScanRays } from './ScanRays';

interface OvalLightProps {
  oval: Oval;
  /** Where the front camera is, in points from the top: the rays start there. */
  camera: number;
  /** 0–1: how far down the light is. */
  at: SharedValue<number>;
  /** 0–1: how bright it is (0: only the faint lines). */
  bright: SharedValue<number>;
}

/** The lit lines are drawn once for each of these shares of the trail, on top of each other: the nearer the light, the brighter. */
const TRAIL = [1, 0.66, 0.33];

/** The oval's lines in the light, in the last `height` points above it. */
function LitGrid({ grid, size, height, at }: { grid: string; size: number; height: number; at: SharedValue<number> }) {
  const { colors } = useTheme();
  // The box moves with the light; its lines stay where they are on the oval.
  const held = useAnimatedStyle(() => ({ transform: [{ translateY: height - at.value * size }] }));
  return (
    <View style={[styles.lit, { top: BEAM_TRAIL - height, height, width: size }]}>
      <Animated.View style={held}>
        <Svg width={size} height={size}>
          <Path d={grid} stroke={colors.scanBeam} strokeOpacity={0.45} strokeWidth={1.3} fill="none" />
        </Svg>
      </Animated.View>
    </View>
  );
}

/**
 * The scan's light in front of the camera: faint bent lines in the oval, and while a step is measured a bright line that
 * moves down the face with the lines glowing above it and rays from the iPhone's camera. It shows the time of the step,
 * not what is read (ARKit reads the whole face all the time). Moved on the GPU only (transforms and opacity).
 */
export function OvalLight({ oval, camera, at, bright }: OvalLightProps) {
  const { colors } = useTheme();
  const { x, y, radiusX: r, radiusY } = oval;
  const grid = useMemo(() => ballGrid(r), [r]);
  const reach = y + radiusY - camera;
  const size = 2 * r;

  const rays = useAnimatedStyle(() => {
    // The height of the light on the oval, −1 to 1, and how wide the oval is there.
    const v = at.value * 2 - 1;
    return {
      opacity: bright.value,
      transform: [{ scaleX: Math.max(0.04, Math.sqrt(Math.max(0, 1 - v * v))) }, { scaleY: Math.max(0.01, (y + v * radiusY - camera) / reach) }],
    };
  });
  const light = useAnimatedStyle(() => ({ opacity: bright.value, transform: [{ translateY: at.value * size - BEAM_TRAIL }] }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Animated.View style={[styles.rays, { left: x - r, top: camera }, rays]}>
        <ScanRays width={size} height={reach} />
      </Animated.View>
      {/* A circle stretched to the oval, so it clips what's in it. */}
      <View style={[styles.clip, { left: x - r, top: y - r, width: size, height: size, borderRadius: r, transform: [{ scaleY: radiusY / r }] }]}>
        <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
          <Path d={grid} stroke={colors.onImage} strokeOpacity={0.13} strokeWidth={0.8} fill="none" />
        </Svg>
        <Animated.View style={[styles.light, { width: size }, light]}>
          {TRAIL.map((share) => (
            <LitGrid key={share} grid={grid} size={size} height={BEAM_TRAIL * share} at={at} />
          ))}
          <ScanBeam width={size} />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rays: { position: 'absolute', transformOrigin: '50% 0%' },
  clip: { position: 'absolute', overflow: 'hidden' },
  light: { position: 'absolute', left: 0, top: 0, height: BEAM_TRAIL },
  lit: { position: 'absolute', left: 0, overflow: 'hidden' },
});
