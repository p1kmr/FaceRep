/** Animation presets (react-native-reanimated). */
export const MOTION = {
  /** Relaxed ↔ exercise frame crossfade in the player. */
  crossfadeMs: 450,
  /** Timer ring sweep per second. */
  ringTickMs: 950,
  /** Cards and list items fading in. */
  enterMs: 260,
  pressScale: 0.97,
  /** The scan's light passing once down a face (a new result, the scan's first page). */
  scanPassMs: 1700,
  /** The scan's light in front of the camera: switching on and off, and gliding from one reading to the next. */
  scanLightMs: 220,
  scanStepMs: 130,
  /** The brackets gliding to another part of the face, and closing on it. */
  scanFrameMs: 420,
  /** A new score counting up. */
  countUpMs: 700,
} as const;
