/** Japanese and Korean letters (and their full-width signs). */
const EAST_ASIAN = /[\u1100-\u11ff\u3000-\u9fff\uac00-\ud7af\uff00-\uffef]/;

/**
 * Whether a headline can be set in Anton (AppText variant="brand"). It has Latin letters only: iOS takes Japanese and
 * Korean ones from the system font at its usual weight, thin beside Anton's heavy numbers. Use a heavy title for those.
 */
export const inBrandFont = (text: string): boolean => !EAST_ASIAN.test(text);
