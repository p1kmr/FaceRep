// The kit's basics (reels 025-029): the app's name, the colours, the darker grade, and small easing helpers.

import { clamp, easeBack, easeOut } from '/page/explain.js';

export const APP_NAME = 'FaceRep: Looksmax Face Workout';
export const INK = '#0B0D10', WHITE = '#FFFFFF';
export const RED_RGB = [255, 90, 79], YELLOW_RGB = [255, 210, 51], GREY_RGB = [150, 160, 172];
export const GRADE = 'contrast(1.14) saturate(1.1) brightness(0.86)'; // scanfx's darker look, as in 021-024
export const eo = (x) => easeOut(clamp(x)), eb = (x) => easeBack(clamp(x));
export const mix = (a, b, k) => a + (b - a) * k;
export const smooth = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const round2 = (x) => Math.round(x * 100) / 100;
