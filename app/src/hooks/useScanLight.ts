import { useEffect, useRef } from 'react';
import { Easing, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { MOTION } from '@/constants/motion';

/**
 * The scan's light in front of the camera: once down the face for each step, as far as the step is measured (`progress`,
 * 0–1). It rests while the face can't be measured and is off between the steps; with Reduce Motion it never shows.
 */
export function useScanLight(progress: number, on: boolean) {
  const still = useReducedMotion();
  const at = useSharedValue(0);
  const bright = useSharedValue(0);
  const last = useRef(0);

  useEffect(() => {
    if (!still) bright.value = withTiming(on ? 1 : 0, { duration: MOTION.scanLightMs });
  }, [still, on, bright]);

  useEffect(() => {
    if (still || !on) return;
    // A new step starts at the top at once; within a step the light glides from one reading to the next.
    at.value = progress < last.current ? progress : withTiming(progress, { duration: MOTION.scanStepMs, easing: Easing.linear });
    last.current = progress;
  }, [still, on, progress, at]);

  return { at, bright };
}
