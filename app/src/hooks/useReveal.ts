import { useEffect, useState } from 'react';
import { Easing, runOnJS, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { MOTION } from '@/constants/motion';

/**
 * The scan's light passing down a face once: `pass` goes 0 → 1 as soon as `ready` (the picture is there), `done` turns
 * true at the end. Without `play` (an older scan), and with Reduce Motion, everything shows at once.
 */
export function useReveal(play: boolean, ready: boolean) {
  const still = useReducedMotion() || !play;
  const pass = useSharedValue(still ? 1 : 0);
  const [done, setDone] = useState(still);

  useEffect(() => {
    if (!ready || still) return;
    pass.value = withDelay(
      250,
      withTiming(1, { duration: MOTION.scanPassMs, easing: Easing.inOut(Easing.quad) }, (finished) => {
        if (finished) runOnJS(setDone)(true);
      }),
    );
  }, [ready, still, pass]);

  return { pass, done };
}
