import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

const KEEP_AWAKE_TAG = 'face-scan';

/**
 * While the face scan runs the screen stays on, and leaving the app stops it (`onLeave`: back to the intro, nothing
 * saved). Only 'background' counts: 'inactive' also comes with system alerts and Control Center, and then the camera
 * just pauses (the scan waits for the face).
 */
export function useScanSession(scanning: boolean, onLeave: () => void) {
  const leave = useRef(onLeave);
  useEffect(() => {
    leave.current = onLeave;
  });

  useEffect(() => {
    if (!scanning) return;
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background') leave.current();
    });
    activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => {});
    return () => {
      sub.remove();
      deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => {});
    };
  }, [scanning]);
}
