import { router } from 'expo-router';
import { useEffect } from 'react';

/** Time for the tabs to replace the onboarding before the scan slides over them (iOS drops a sheet shown mid-change). */
const DELAY_MS = 500;

/** "Start scan" was chosen in the onboarding. Not saved: after a restart, Today's card offers the scan. */
let wanted = false;

/**
 * Call right before finishing the onboarding: the scan's screen exists only once the root layout has swapped to the tabs,
 * so Today opens it (useFirstScan) instead of the onboarding.
 */
export function openScanAfterOnboarding() {
  wanted = true;
}

/** On Today: opens the face scan once when the onboarding asked for it. */
export function useFirstScan() {
  useEffect(() => {
    if (!wanted) return;
    const timer = setTimeout(() => {
      wanted = false;
      router.push('/scan');
    }, DELAY_MS);
    return () => clearTimeout(timer);
  }, []);
}
