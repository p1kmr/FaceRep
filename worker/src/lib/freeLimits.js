import { FREE_PER_MONTH } from './access.js';
import { FREE_RATINGS } from './ratingAccess.js';

/**
 * The free AI uses of the app that is asking. From 1.0.2 there are none: the Coach and the AI rating are Premium
 * (FREE_PER_MONTH, FREE_RATINGS). Versions up to 1.0.1 were released with a small free allowance and say so in their own
 * texts, so they keep it, whenever this Worker is deployed. They send no version; from 1.0.2 the app sends its version
 * in this header (app/src/services/ai/apiHeaders.ts). A header, because the strict input check refuses unknown fields.
 *
 * When almost nobody uses 1.0.1 anymore (App Store Connect → Analytics → App Versions), remove this file, its use in
 * index.js and the "1.0.1 and earlier" sentences in pages.js: then everyone gets the numbers above.
 */
export const VERSION_HEADER = 'X-FaceRep-Version';
export const LEGACY_FREE = { answersPerMonth: 3, ratings: 1 };

/** `version`: the header's value, null without one. */
export const freeLimitsFor = (version) =>
  version ? { answersPerMonth: FREE_PER_MONTH, ratings: FREE_RATINGS } : LEGACY_FREE;
