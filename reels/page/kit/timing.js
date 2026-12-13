// The voice timing for a reel: when each clip and each word starts, and how long the reel runs.

import { round2 } from '/page/kit/base.js';

// The clips one after another from `start`, `gap` apart (plus after[id] more after a clip), each clip's words from
// WORDS (reels/words.mjs). seconds: the last word, then `hold` before the loop (P: 1 to 1.5 s, so the end never
// looks cut off).
export function timing(WORDS, { start = 0.15, gap = 0.18, after = {}, hold = 1.3 } = {}) {
  const V = {};
  Object.keys(WORDS).reduce((at, id) => { V[id] = at; return at + WORDS[id].at(-1)[2] + gap + (after[id] ?? 0); }, start);
  const W = (id, i) => V[id] + WORDS[id][i][1]; // when word i of clip id starts
  const END = (id) => V[id] + WORDS[id].at(-1)[2];
  const last = Object.keys(WORDS).at(-1);
  return { V, W, END, seconds: round2(END(last) + hold) };
}
