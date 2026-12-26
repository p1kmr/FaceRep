import { useEffect, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';

import { MOTION } from '@/constants/motion';

/** A number counting up to `value` once `start` is true (with `play`; else, and with Reduce Motion, it's there at once). */
export function useCountUp(value: number, { play, start }: { play: boolean; start: boolean }): number {
  const still = useReducedMotion() || !play;
  const [share, setShare] = useState(0);
  useEffect(() => {
    if (still || !start) return;
    let frame = 0;
    const from = Date.now();
    const tick = () => {
      const t = Math.min(1, (Date.now() - from) / MOTION.countUpMs);
      setShare(1 - Math.pow(1 - t, 3));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [still, start]);
  return still ? value : Math.round(value * share);
}
