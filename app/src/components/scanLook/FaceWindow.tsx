import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { MOTION } from '@/constants/motion';
import type { ScanFace } from '@/hooks/useScanFace';
import type { Box } from '@/services/scanLook/parts';
import type { Placement } from '@/services/scanLook/place';
import { makeStyles } from '@/theme/makeStyles';

import { Brackets } from './Brackets';
import { FacePicture } from './FacePicture';

interface FaceWindowProps {
  face: ScanFace;
  place: Placement;
  /** On the stage. */
  box: Box;
  /** Closes on the part (from a little bigger) when it turns true. */
  open: boolean;
  /** Shows the picture in it (sharp, on a blurred face). */
  sharp: boolean;
}

const RADIUS = 18;

/** One part of the face in glowing brackets, sharp while the rest is blurred. */
export function FaceWindow({ face, place, box, open, sharp }: FaceWindowProps) {
  const styles = useStyles();
  const reduceMotion = useReducedMotion();
  const shown = useSharedValue(open ? 1 : 0);
  useEffect(() => {
    const to = open ? 1 : 0;
    shown.value = reduceMotion ? to : withTiming(to, { duration: MOTION.scanFrameMs, easing: Easing.out(Easing.back(1.4)) });
  }, [open, reduceMotion, shown]);
  const animated = useAnimatedStyle(() => ({ opacity: Math.min(1, shown.value * 1.6), transform: [{ scale: 1.22 - 0.22 * shown.value }] }));
  const size = { width: box.width, height: box.height };
  return (
    <Animated.View style={[styles.window, size, { left: box.x, top: box.y }, animated]} pointerEvents="none">
      {sharp ? (
        <View style={[styles.picture, size]}>
          <FacePicture face={face} place={{ width: place.width, x: place.x - box.x, y: place.y - box.y }} />
        </View>
      ) : null}
      <Brackets width={box.width} height={box.height} radius={RADIUS} />
    </Animated.View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  window: { position: 'absolute' },
  picture: { borderRadius: RADIUS, overflow: 'hidden', backgroundColor: colors.locked },
}));
