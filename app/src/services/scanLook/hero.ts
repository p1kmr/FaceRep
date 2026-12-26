/** The hero's height: this share of the screen, within these. On every iPhone the unlock button shows whole under it. */
const HEIGHT = { share: 0.46, min: 270, max: 440 };
/** Below this height the hero's score is smaller. */
const COMPACT = 370;
/** Room kept under the chin for the score: the lock on the chin and the frame around it stay clear of the words. */
const CLEAR = 104;

export const heroHeight = (screen: number) => Math.round(Math.min(HEIGHT.max, Math.max(HEIGHT.min, screen * HEIGHT.share)));

export const isCompact = (height: number) => height < COMPACT;

/** Where the face stands in a hero with a score at its foot (shares of the hero's height), and how high the dark fade is. */
export function heroRoom(height: number): { fade: number; share: number; centerY: number } {
  const room = height - CLEAR;
  return { fade: isCompact(height) ? 140 : 186, share: (room * 0.9) / height, centerY: (room * 0.53) / height };
}
