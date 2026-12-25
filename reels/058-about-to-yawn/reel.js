// "You're about to yawn" (script.md): Cole holds it in with all his strength while a dog, a statue, the moon and his own phone yawn. You think you're
// bored (red cross): you caught it. Two out of three did, just from a video, and this is one. At the end he gives in, and so does the caption.
// Cole, the 2D cartoon guy: 049's pictures without the blue behind him, and four new ones of all of him (10 to 13: page/cole/body.js).
// Everything else is drawn in code: /page/yawn/ (this reel's), /page/cole/ (the pen, him in a scene, the crosses).
// Render: node reels/render.mjs reels/058-about-to-yawn
// Voice: voice.json (Gemini Puck). WORDS are the real times (reels/words.mjs --write); everything on screen moves with them.

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, chip, clamp, endAtCuts, fontsReady } from '/page/explain.js';
import { INK, WHITE, eb, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { slamWords } from '/page/kit/titles.js';
import { faceBoxes } from '/page/kit/spots.js';
import { looped } from '/page/kit/loop.js';
import { CALM, blueSky, camera, cole, facesIn, lens, stand } from '/page/cole/cut.js';
import { FACES, body, endBody, whole } from '/page/cole/body.js';
import { right, wrong } from '/page/cole/marks.js';
import { breath, dog, moon, phone, puff, statue, yawnAt, yawns } from '/page/yawn/gang.js';
import { alarm, endCaption, park, player, snail } from '/page/yawn/night.js';
import { board } from '/page/pan/friends.js';
import { bench } from '/page/tape/rooms.js';
import { comicSound } from '/page/comic/mix.js';

await fontsReady();

// ---- Timing -----------------------------------------------------------------------------------------------------------
const WORDS = {
  'n-1': [["You're",0,0.27],["about",0.27,0.53],["to",0.53,0.65],["yawn.",0.65,0.82],["Try",1.35,1.49],["to",1.49,1.6],["stop",1.6,1.77],["it.",1.77,1.88]],
  'n-2': [["You",0.06,0.21],["think",0.21,0.4],["you're",0.4,0.66],["bored.",0.66,0.93],["You're",1.38,1.57],["not.",1.57,1.67],["You",2.12,2.25],["caught",2.25,2.45],["it.",2.45,2.56]],
  'n-3': [["In",0.06,0.23],["one",0.23,0.53],["study,",0.53,0.89],["two",0.89,1.09],["out",1.09,1.29],["of",1.29,1.46],["three",1.46,1.73],["people",1.73,2.13],["yawned",2.13,2.53],["just",2.53,2.76],["from",2.76,2.99],["watching",2.99,3.46],["yawns",3.46,3.73],["on",3.73,3.89],["video.",3.89,4.26]],
  'n-4': [["This",0.06,0.25],["is",0.25,0.39],["a",0.39,0.5],["video.",0.5,0.8]],
  'n-5': [["And",0.06,0.19],["nobody",0.19,0.51],["knows",0.51,0.68],["for",0.68,0.81],["sure",0.81,1.02],["why",1.02,1.15],["we",1.15,1.26],["do",1.26,1.36],["it.",1.36,1.47]],
  'n-6': [["Your",0.06,0.26],["jaw",0.26,0.43],["moved.",0.43,0.74],["Now",1.21,1.35],["give",1.35,1.58],["it",1.58,1.7],["real",1.7,1.86],["reps.",1.86,2.02]],
  'n-7': [["That's",0.06,0.32],["FaceRep.",0.32,0.83],["Did",1.28,1.38],["you",1.38,1.49],["make",1.49,1.66],["it",1.66,1.74],["to",1.74,1.83],["the",1.83,1.93],["end?",1.93,2.03]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-1': 0.2, 'n-2': 0.95, 'n-3': 0.1, 'n-4': 0.5, 'n-5': 0.4, 'n-6': 0.35 }, hold: 2 });
const LOOP = 0.3;

// ---- Shots ------------------------------------------------------------------------------------------------------------
const TRY = W('n-1', 4), STOP = W('n-1', 6), XED = W('n-2', 3) + 0.44, CAUGHT = W('n-2', 6), TWO = W('n-3', 3), DID = W('n-3', 8);
const NOW = W('n-6', 3), REAL = W('n-6', 6), ASK = W('n-7', 2), GIVES = END('n-7') + 0.22;
const SHOTS = [[0, hook], [TRY - 0.05, hold], [V['n-2'], bored], [CAUGHT - 0.04, chain], [V['n-3'], study], [V['n-4'], video], [V['n-5'], nobody], [V['n-6'], jaw], [NOW - 0.05, reps], [V['n-7'], end]];
const FLASHED = [hold, bored, chain, study, video, nobody, jaw, reps, end];
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;

// 1. The cover: the dog is in the middle of it, and Cole's mouth is shut tight.
const DOG = [806, 1312], STATUE = [140, 996], MOON = [936, 640], PHONE = [398, 1336];
const HELD = stand({ eyes: 796, k: 0.86 });
const DOG1 = [-0.22], MOON1 = [0.55], STAT1 = [TRY + 0.02], PHONE1 = [TRY + 0.42], DOG2 = [TRY + 0.75];
function gang(c, t, { him, shake = 0, o = {}, look = [-0.6, -0.6], behind = null }) {
  park(c, t);
  moon(c, t, ...MOON, { open: o.moon ?? 0 });
  breath(c, MOON[0], MOON[1], 138, o.moon ?? 0);
  behind?.();
  cole(c, him, { ...HELD, sx: HELD.sx + shake * 5 * Math.sin(t * 71), sy: HELD.sy + shake * 3 * Math.sin(t * 57) });
  statue(c, t, ...STATUE, { k: 0.98, open: o.statue ?? 0 });
  phone(c, t, ...PHONE, { k: 0.86, open: o.phone ?? 0, rot: 0.03 * Math.sin(t * 5) });
  dog(c, t, ...DOG, { k: 0.98, open: o.dog ?? 0, look });
}
const hookCam = (t) => lens(mix(1, 1.05, eo(t / TRY)), 540, 1100);
function hook(c, img, t) {
  camera(c, hookCam(t), () => gang(c, t, { him: img['04-strain-cut'], shake: 0.7, o: { dog: yawns(t, DOG1, 0.95), moon: yawns(t, MOON1, 0.8) } }));
  slamWords(c, "YOU'RE ABOUT", t, -1, { y: 344, size: 122, box: YELLOW });
  slamWords(c, 'TO YAWN', t, t < W('n-1', 2) ? -1 : W('n-1', 2), { y: 498, size: 138, box: RED_LINE, color: WHITE });
}
// 2. Try to stop it: closer, his cheeks full, and three more go.
const holdCam = (t) => lens(mix(1.03, 1.1, clamp((t - TRY) / (V['n-2'] - TRY))), 500, 1060);
function hold(c, img, t) {
  camera(c, holdCam(t), () => gang(c, t, { him: img[t < STOP + 0.16 ? '06-puff-cut' : '04-strain-cut'], shake: 1 + (t - TRY), o: { statue: yawns(t, STAT1, 0.75), phone: yawns(t, PHONE1, 0.75), dog: yawns(t, DOG2, 0.8), moon: 0 } }));
  slamWords(c, 'TRY TO', t, TRY, { y: 300, size: 112, box: WHITE });
  slamWords(c, 'STOP IT', t, STOP, { y: 446, size: 134, box: YELLOW });
}

// 3. Bored? A snail has the stage. The red cross lands in the pause, half a second later.
const BORE = { ...whole('arms', { eyes: 812, k: 1.42 }) };
function bored(c, img, t) {
  blueSky(c);
  body(c, img['13-arms-cut'], BORE);
  snail(c, t, mix(-60, 330, (t - V['n-2']) / (CAUGHT - V['n-2'])), 1474, 1.15);
  wrong(c, 'BORED?', t, W('n-2', 3) - 0.02, XED, { y: 330, size: 152 });
}

// 4. You caught it: one yawn goes round. Dog, phone, statue, behind his head to the moon, him.
const STEP = 0.27, HOPS = [0, 1, 2, 3].map((i) => CAUGHT + 0.1 + i * STEP), LANDS = CAUGHT + 0.1 + 4 * STEP;
const MOUTHS = [[DOG[0], DOG[1] + 60], [PHONE[0], PHONE[1] + 30], [STATUE[0], STATUE[1] + 90], [MOON[0], MOON[1] + 40]];
const along = ([a, b, d], s) => [0, 1].map((i) => (1 - s) ** 2 * a[i] + 2 * s * (1 - s) * b[i] + s * s * d[i]);
const chainCam = (t) => lens(mix(1, 1.07, clamp((t - CAUGHT) / 1.5)), 540, 1000);
function chain(c, img, t) {
  const o = { dog: yawnAt(t, HOPS[0], 0.8), phone: yawnAt(t, HOPS[1], 0.8), statue: yawnAt(t, HOPS[2], 0.8), moon: yawnAt(t, HOPS[3], 0.8) };
  const i = Math.min(3, Math.floor((t - HOPS[0]) / STEP)), s = clamp((t - HOPS[0]) / STEP - i), flies = t > HOPS[0] && t < LANDS;
  camera(c, chainCam(t), () => {
    gang(c, t, { him: img[t < LANDS ? '02-stiff-cut' : '06-puff-cut'], shake: t < LANDS ? 0 : 1.4, o,
      behind: () => flies && i === 2 && puff(c, t, ...along([MOUTHS[2], [540, 560], MOUTHS[3]], s), 1, { k: 0.95 }) });
    if (flies && i < 2) puff(c, t, ...along([MOUTHS[i], [mix(MOUTHS[i][0], MOUTHS[i + 1][0], 0.5), 1440], MOUTHS[i + 1]], s), 1, { k: 0.95 });
    if (flies && i === 3) puff(c, t, ...along([MOUTHS[3], [930, 1240], [560, 1236]], s), 1, { k: mix(0.95, 0.55, s) }); // round his jaw, never over it
  });
  right(c, t, ['YOU', CAUGHT], ['CAUGHT IT', W('n-2', 7)], { y: 316, color: YELLOW, sizes: [104, 140] });
}

// 5. Two out of three, just from a video of a yawn. The one in the middle is sure he's fine.
const SEATS = [[196, 'l'], [884, 'r'], [540, 'm']], UP = { l: DID - 0.12, r: DID + 0.2 };
function study(c, img, t) {
  blueSky(c);
  const s = t - V['n-3'], go = eb(s / 0.3), y = 742 + 500 * (1 - go);
  screen(c, t, 540, y);
  for (const [sx, id] of SEATS) {
    const up = UP[id], o = up ? eb((t - up) / 0.22) : 0, dy = 620 * (1 - eo((s - 0.12) / 0.35));
    if (o > 0) body(c, img['10-yawn-cut'], whole('yawn', { x: sx, eyes: mix(1254, 1224, o) + dy, k: 0.6 }), { ky: mix(0.93, 1, o) });
    else cole(c, img[id === 'm' && t > UP.r + 0.55 ? '04-strain-cut' : '02-stiff-cut'], stand({ x: sx + (id === 'm' && t > UP.r + 0.55 ? 3 * Math.sin(t * 70) : 0), eyes: 1236 + dy, k: 0.24 }));
  }
  bench(c, -60, 1140, 1436 + 620 * (1 - eo((s + 0.02) / 0.3)));
  right(c, t, ['2 OUT OF 3', TWO], ['YAWNED', DID], { y: 300, sizes: [138, 128] });
  chip(c, t, [[TWO + 0.35, '222 OF 328 PEOPLE. DUKE STUDY, 2014']], { x: 540, y: 1474, size: 27 });
}
function screen(c, t, x, y) { // the screen with the video: the dog, over and over
  c.save(); c.translate(x, y); c.scale(0.92, 0.92);
  const q = (m, r) => { const p = new Path2D(); p.roundRect(-300 - m, -190 - m, 600 + 2 * m, 380 + 2 * m, r); return p; };
  c.fillStyle = '#24140D'; c.fill(q(26, 40)); c.fillStyle = '#23262D'; c.fill(q(19, 34)); c.save(); c.clip(q(0, 18));
  c.translate(-540, -960); park(c, t); c.translate(540, 960);
  dog(c, t, 0, 24, { k: 0.95, open: yawns(t, [0, 1, 2, 3, 4].map((i) => V['n-3'] + 0.35 + i * 1.02), 0.92) });
  c.restore(); c.restore();
}

// 6. And this is a video: he points at you, and the player shows where you are.
const POINT = (t) => whole('point', { eyes: 716, k: mix(1.14, 1.2, eo((t - V['n-4']) / 0.5)) });
function video(c, img, t) {
  blueSky(c);
  body(c, img['11-point-cut'], POINT(t));
  right(c, t, ['THIS IS', V['n-4']], ['A VIDEO', W('n-4', 2)], { y: 316, color: YELLOW, sizes: [116, 146] });
  player(c, t, REEL_SECONDS, (t - V['n-4'] - 0.1) / 0.25);
}

// 7. Nobody knows why, the phone and the professor neither.
const SHRUG = (t) => whole('shrug', { eyes: 800 - 16 * eb((t - V['n-5']) / 0.25), k: 1.32 });
function nobody(c, img, t) {
  blueSky(c);
  body(c, img['12-shrug-cut'], SHRUG(t));
  const rise = 420 * (1 - eb((t - V['n-5'] - 0.05) / 0.3));
  dog(c, t, 800, 1336 + rise, { k: 0.94, specs: true, rot: 0.16 * smooth(t, W('n-5', 5), W('n-5', 5) + 0.2), tongue: false, look: [0, -0.6] });
  phone(c, t, 330, 1322 + rise, { k: 1.08, say: ['WHY DO', 'WE YAWN?', 'NO IDEA'], typed: (t - V['n-5'] - 0.2) / 0.9 });
  right(c, t, ['NOBODY KNOWS', W('n-5', 1)], ['WHY', W('n-5', 5)], { y: 316, sizes: [118, 140] });
}

// 8. Your jaw moved: caught.
const jawCam = stand({ eyes: 700, k: 1.1 });
function jaw(c, img, t) {
  const on = t >= W('n-6', 2), s = Math.exp(-Math.max(0, t - W('n-6', 2)) / 0.25) * on;
  blueSky(c);
  cole(c, img['04-strain-cut'], { ...jawCam, sx: jawCam.sx + (3 + 9 * s) * Math.sin(t * 72) });
  alarm(c, t, 520, 1418, (t - W('n-6', 1)) / 0.25);
  right(c, t, ['YOUR JAW', V['n-6']], ['MOVED', W('n-6', 2)], { y: 300, color: YELLOW, sizes: [118, 138] });
}
// 9. So give it something to do.
const BEATS = [0, 1, 2, 3].map((i) => NOW + 0.12 + i * 0.27), repOf = (t) => BEATS.filter((x) => t >= x).length;
const repCam = stand({ eyes: 690 });
function reps(c, img, t) {
  const n = repOf(t), up = n % 2 === 1;
  blueSky(c);
  cole(c, img[up ? '05-fish-cut' : '01-front-cut'], repCam);
  dog(c, t, 196, 1360, { k: 0.86, open: up ? 0.12 : 0, look: [0.9, -0.8] });
  board(c, t, 800, 1360, 'REAL REPS', n, BEATS[n - 1] ?? 0, { k: 1, p: (t - NOW + 0.05) / 0.25 });
  right(c, t, ['GIVE IT', NOW - 0.05], ['REAL REPS', REAL], { y: 316, sizes: [118, 136] });
}

// 10. The App Store card. He has made it so far; after the last word he gives in, and the caption with him.
const gives = (t) => clamp((t - GIVES) / 0.28), wide = (t) => { const s = t - GIVES; return s <= 0 ? 0 : Math.min(1, eb(s / 0.35)); };
const endCam = (t) => (t < GIVES ? stand({ eyes: 720, k: 0.6 }) : whole('yawn', { eyes: mix(742, 716, eb(gives(t))), k: 1.2 }));
function end(c, img, t) {
  endBody(c, t, img.icon, () => {
    if (t >= GIVES) { breath(c, 540, 800, 300, 0); body(c, img['10-yawn-cut'], { ...endCam(t), sx: 540 }, { ky: mix(0.94, 1, eb(gives(t))) }); }
    else { const near = smooth(t, ASK, GIVES), cam = { ...endCam(t), sx: 540 + (1 + 6 * near) * Math.sin(t * 72) }; cole(c, img[t < ASK - 0.05 ? '05-soft-smile-cut' : '04-strain-cut'], cam); }
  }, { cardAt: V['n-7'] + 0.08, wordsAt: V['n-7'] + 0.2 });
  if (t >= ASK) { slamWords(c, 'DID YOU MAKE IT', t, ASK, { y: 236, size: 92 }); slamWords(c, 'TO THE END?', t, W('n-7', 6), { y: 362, size: 96, box: WHITE }); }
  if (t >= W('n-7', 6)) endCaption(c, (t - W('n-7', 6)) / 0.09, wide(t));
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ["You're about", 'to *yawn.*', 'Try to', '*stop it.*'],
  'n-2': ['You think', "you're *bored.*", "You're *not.*", 'You *caught it.*'],
  'n-3': ['In *one study,*', '*two* out of *three*', 'people yawned', 'just from', 'watching yawns', 'on *video.*'],
  'n-4': ['*This*', 'is a *video.*'],
  'n-5': ['And *nobody*', 'knows for sure', '*why* we do it.'],
  'n-6': ['Your jaw *moved.*', 'Now give it', '*real reps.*'],
  'n-7': ["That's *FaceRep.*", 'Did you', '*make it*', 'to the end?'],
}, WORDS, V, 0.7), SHOTS.map(([at]) => at)).filter((x) => x.from < W('n-7', 6) - 0.01); // the last one is drawn by endCaption
const CAPTION = { y: 1545, size: 86 };

function frame(c, t, img) {
  const i = shotAt(t), [at, shot] = SHOTS[i];
  c.fillStyle = INK;
  c.fillRect(0, 0, 1080, 1920);
  c.imageSmoothingQuality = 'high';
  shot(c, img, t);
  if (FLASHED.includes(shot)) flash(c, t - at);
  if (t < W('n-7', 6)) caption(c, CAPS, t, CAPTION);
}

// ---- For reels/check.mjs: the shot and where his eyes, brows and mouth are on screen --------------------------------
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i];
  const face = shot === hook ? facesIn(hookCam(t), HELD, CALM) : shot === hold ? facesIn(holdCam(t), HELD, CALM) : shot === chain ? facesIn(chainCam(t), HELD, CALM)
    : shot === bored ? faceBoxes(BORE, FACES.arms) : shot === video ? faceBoxes(POINT(t), FACES.point) : shot === nobody ? faceBoxes(SHRUG(t), FACES.shrug)
    : shot === study ? faceBoxes(stand({ eyes: 1236, k: 0.24 }), CALM) : shot === jaw ? faceBoxes(jawCam, CALM) : shot === reps ? faceBoxes(repCam, CALM)
    : t < GIVES ? faceBoxes(endCam(t), CALM) : faceBoxes(endCam(t), FACES.yawn);
  return { shot: shot.name, start, end: shotEnd(i), face };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['01-front-cut', '02-stiff-cut', '04-strain-cut', '05-fish-cut', '05-soft-smile-cut', '06-puff-cut', '10-yawn-cut', '11-point-cut', '12-shrug-cut', '13-arms-cut'],
  stills: [0, W('n-1', 3) + 0.2, TRY + 0.25, STOP + 0.4, W('n-2', 3) + 0.2, XED + 0.25, HOPS[0] + 0.14, HOPS[1] + 0.14, HOPS[2] + 0.14, HOPS[3] + 0.18, LANDS + 0.15, TWO + 0.5, DID + 0.5, END('n-3') - 0.05, W('n-4', 3) + 0.3,
    W('n-5', 3), W('n-5', 7) + 0.3, W('n-6', 2) + 0.2, REAL, REAL + 0.4, W('n-7', 1) + 0.4, W('n-7', 6) + 0.1, GIVES + 0.12, GIVES + 0.6, REEL_SECONDS - 0.4].map(round2),
  cues: { // for page/sound.js: the beat, the hits, the whooshes. It stops while the yawn goes round, and when he gives in.
    hits: [0, W('n-1', 2), STOP, XED, TWO, DID, W('n-4', 2), W('n-5', 1), W('n-6', 2), REAL, V['n-7'], ASK],
    cuts: [TRY - 0.05, V['n-2'], V['n-3'], V['n-4'], V['n-5'], V['n-6'], NOW - 0.05, V['n-7']],
    dings: [DID],
    ticks: [],
    scratches: [CAUGHT - 0.04, GIVES - 0.12],
    quiet: [[CAUGHT - 0.04, V['n-3']], [GIVES - 0.12, REEL_SECONDS]],
    end: REEL_SECONDS - 0.1,
  },
  comic: { // for page/comic/mix.js: [effect, when, options]
    list: [
      ['yawn', 0.02, { len: 0.7, pitch: 1.7, pan: 0.4, level: 0.5 }], ['yawn', MOON1[0], { len: 0.75, pitch: 0.8, pan: 0.5, level: 0.5 }],
      ['yawn', STAT1[0], { len: 0.7, pitch: 0.6, pan: -0.5, level: 0.6 }], ['yawn', PHONE1[0], { len: 0.7, pitch: 2.3, pan: -0.2, level: 0.5 }], ['stretch', TRY + 0.05], ['mmph', STOP + 0.2, { n: 3, gap: 0.12 }],
      ['ticking', V['n-2'] + 0.1, { len: 0.8 }], ['buzzer', XED],
      ['yawn', HOPS[0], { len: 0.6, pitch: 1.7, pan: 0.4 }], ['yawn', HOPS[1], { len: 0.6, pitch: 2.3, pan: -0.2 }], ['yawn', HOPS[2], { len: 0.65, pitch: 0.62, pan: -0.5 }], ['yawn', HOPS[3], { len: 0.7, pitch: 0.85, pan: 0.5 }],
      ...HOPS.map((x) => ['swish', x]), ['boing', LANDS], ['mmph', LANDS + 0.12, { n: 2, gap: 0.13, up: true }],
      ['yawn', UP.l, { len: 0.8, pitch: 1.05, pan: -0.5, level: 0.7 }], ['yawn', UP.r, { len: 0.8, pitch: 0.95, pan: 0.5, level: 0.7 }],
      ['pop', W('n-4', 2)], ['uhuh', W('n-5', 6)],
      ['ring', W('n-6', 1), { up: 5 }], ['squeak', W('n-6', 2)],
      ...BEATS.map((x, i) => ['ring', x, { up: i }]),
      ['stretch', ASK + 0.2], ['yawn', GIVES, { len: 1.5, pitch: 1 }], ['yawn', GIVES + 0.3, { len: 1.2, pitch: 1.9, level: 0.5 }],
    ],
  },
  makeSound: comicSound,
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
