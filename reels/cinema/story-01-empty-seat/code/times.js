// Every cut and every word, in seconds.
export const FPS = 30, SECONDS = 30;
/** The drums start here and beat this fast. */
export const DRUMS = 14.0, BEAT = 7.6 / 14;
const on = (n) => DRUMS + n * BEAT;
export const CUT = { rain: 0, friends: 3.6, picture: 5.1, menu: 6.6, floor: 8.4, towel: 11.8, buzz: on(0), barber: on(2), wash: on(4), cream: on(5), reps: on(6), falls: on(8), sofa: on(10), push: on(12), runs: on(13), after: on(14), room: 23.0, sits: 25.0 };
