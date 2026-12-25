import { useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

/**
 * A white clock and battery in both themes, for a screen with a dark photo or the camera behind them. Only while the
 * screen is in front: it stays mounted under the next one, which may be light.
 */
export function LightStatusBar() {
  return useIsFocused() ? <StatusBar style="light" /> : null;
}
