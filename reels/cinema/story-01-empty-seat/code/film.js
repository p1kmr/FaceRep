import { rain } from './shots/bus-rain.js';
import { room, sits } from './shots/bus-sun.js';
import { reps } from './shots/mirror.js';
import { friends, menu, picture } from './shots/turned-away.js';
import { after, floor, towel } from './shots/night.js';
import { barber, buzz, cream, falls, push, runs, sofa, wash } from './shots/work.js';
import { words } from './words.js';
import { CUT, SECONDS } from './times.js';
export const SHOTS = { rain, friends, picture, menu, floor, towel, buzz, barber, wash, cream, reps, falls, sofa, push, runs, after, room, sits };
const names = Object.keys(CUT);
export const shotAt = (t) => names.findLast((n) => t >= CUT[n] - 1e-6);
export const endOf = (n) => CUT[names[names.indexOf(n) + 1]] ?? SECONDS;
export function draw(S, t, name = shotAt(t)) { SHOTS[name]?.(S, t - CUT[name]); return S; }
export const over = words;
