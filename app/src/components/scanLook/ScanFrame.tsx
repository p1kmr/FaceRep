import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { MOTION } from '@/constants/motion';
import { useTheme } from '@/hooks/useTheme';
import type { Box } from '@/services/scanLook/parts';

/** A corner's box, its rounding and room for its glow. */
const SIZE = 34;
const RADIUS = 14;
const PAD = 7;
const CORNERS = [
  { id: 'topLeft', turn: '0deg', right: false, bottom: false },
  { id: 'topRight', turn: '90deg', right: true, bottom: false },
  { id: 'bottomRight', turn: '180deg', right: true, bottom: true },
  { id: 'bottomLeft', turn: '270deg', right: false, bottom: true },
];

function Corner({ frame, turn, right, bottom }: { frame: SharedValue<Box>; turn: string; right: boolean; bottom: boolean }) {
  const { colors } = useTheme();
  const place = useAnimatedStyle(() => {
    const { x, y, width, height } = frame.value;
    return { transform: [{ translateX: right ? x + width - SIZE : x }, { translateY: bottom ? y + height - SIZE : y }, { rotate: turn }] };
  });
  const d = `M0 ${SIZE - PAD}V${RADIUS}A${RADIUS} ${RADIUS} 0 0 1 ${RADIUS} 0H${SIZE - PAD}`;
  return (
    <Animated.View style={[styles.corner, place]}>
      <Svg width={SIZE + PAD * 2} height={SIZE + PAD * 2} viewBox={`${-PAD} ${-PAD} ${SIZE + PAD * 2} ${SIZE + PAD * 2}`} style={styles.svg}>
        <Path d={d} stroke={colors.scanBeam} strokeOpacity={0.18} strokeWidth={12} strokeLinecap="round" fill="none" />
        <Path d={d} stroke={colors.scanBeam} strokeWidth={3.5} strokeLinecap="round" fill="none" />
      </Svg>
    </Animated.View>
  );
}

/** Brackets in front of the camera that glide to the part of the face the scan reads next. */
export function ScanFrame({ box }: { box: Box }) {
  const reduceMotion = useReducedMotion();
  const frame = useSharedValue<Box>(box);
  const { x, y, width, height } = box;
  useEffect(() => {
    const to = { x, y, width, height };
    frame.value = reduceMotion ? to : withTiming(to, { duration: MOTION.scanFrameMs, easing: Easing.inOut(Easing.cubic) });
  }, [x, y, width, height, reduceMotion, frame]);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {CORNERS.map(({ id, ...corner }) => (
        <Corner key={id} frame={frame} {...corner} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  corner: { position: 'absolute', left: 0, top: 0, width: SIZE, height: SIZE },
  svg: { position: 'absolute', left: -PAD, top: -PAD },
});
