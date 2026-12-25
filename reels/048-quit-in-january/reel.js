// "You'll quit in January" (script.md): the wrong idea first, each with a red cross, then the fact. He'll miss one day and bury his gym
// shoes on January 9; then a hand comes out of the grave and goes on ticking the calendar. 21 days crossed out, 66 instead; a plan far
// too heavy, then a tiny one, at the same time every day. FaceRep only in the last line.
// Cole, the 2D cartoon guy: 042's and 047's own pictures; the ones that end in -cut are the same pictures without the blue behind him.
// Everything else is drawn in code: /page/cole/ (the pen, him in a scene, the hand, the shoe, the crow, the crosses) and /page/quit/ (this reel's).
// Render: node reels/render.mjs reels/048-quit-in-january
// Voice: voice.json (Gemini Puck), not recorded yet. WORDS are a guess at his speed, a little slower so the captions can be read; after
// reels/voice.mjs, reels/words.mjs --write puts the real times here and everything moves with them.

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, chip, clamp, endAtCuts, fontsReady } from '/page/explain.js';
import { INK, WHITE, eb, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { picture, view } from '/page/kit/camera.js';
import { slamWords } from '/page/kit/titles.js';
import { faceBoxes } from '/page/kit/spots.js';
import { endCard } from '/page/kit/endcard.js';
import { looped } from '/page/kit/loop.js';
import { CALM, GRIN, blueSky, camera, cole, facesIn, lens, stand } from '/page/cole/cut.js';
import { cross, right, wrong } from '/page/cole/marks.js';
import { PEN_TIP, POINT_TIP, grip, hand } from '/page/cole/hand.js';
import { shoe } from '/page/cole/shoe.js';
import { crow } from '/page/cole/crow.js';
import { blast, dust, flowers, hills, lawn, mound, pour, shovel, stone } from '/page/quit/grave.js';
import { boxes, calendar, dayAt } from '/page/quit/calendar.js';
import { barbell, snooze, sparks, streak, week } from '/page/quit/tiny.js';
import { comicSound } from '/page/comic/mix.js';

await fontsReady();

// ---- Timing -----------------------------------------------------------------------------------------------------------
const WORDS = {
  'n-1': [["You'll",0.04,0.32],["quit",0.32,0.62],["in",0.62,0.8],["January.",0.8,1.42],["Not",1.86,2.08],["because",2.08,2.56],["you're",2.56,2.86],["lazy.",2.86,3.3]],
  'n-2': [["You'll",0.04,0.3],["miss",0.3,0.58],["one",0.58,0.84],["day",0.84,1.22],["and",1.3,1.5],["think",1.5,1.8],["it's",1.8,2],["over.",2,2.46]],
  'n-3': [["It",0.04,0.24],["isn't.",0.24,0.66]],
  'n-4': [["In",0.04,0.2],["one",0.2,0.46],["study,",0.46,0.9],["missing",1.02,1.42],["a",1.42,1.54],["day",1.54,1.82],["barely",1.82,2.26],["mattered.",2.26,2.82]],
  'n-5': [["But",0.04,0.24],["a",0.24,0.36],["habit",0.36,0.74],["took",0.74,1.02],["about",1.02,1.4],["66",1.4,2.04],["days,",2.04,2.36],["not",2.5,2.74],["21.",2.74,3.24]],
  'n-6': [["So",0.04,0.22],["make",0.22,0.52],["it",0.52,0.68],["tiny.",0.68,1.16],["Same",1.6,1.92],["time,",1.92,2.26],["every",2.4,2.78],["day.",2.78,3.1]],
  'n-7': [["FaceRep",0.04,0.56],["keeps",0.56,0.86],["your",0.86,1.06],["streak.",1.06,1.5],["What",1.92,2.12],["did",2.12,2.3],["you",2.3,2.48],["quit",2.48,2.76],["last",2.76,3.02],["year?",3.02,3.34]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-2': 0.55, 'n-3': 0.75, 'n-5': 0.15, 'n-6': 0.2 }, hold: 1.4 });
const LOOP = 0.3;

// ---- Shots ------------------------------------------------------------------------------------------------------------
const NOT = W('n-1', 4), LAZY = W('n-1', 7);
const MISS = W('n-2', 1), DAY = W('n-2', 3), THINK = W('n-2', 4), OVER = W('n-2', 7), HAND = V['n-3'], ISNT = W('n-3', 1);
const SHOTS = [[0, hook], [NOT - 0.05, lazy], [V['n-2'], miss], [THINK - 0.03, bury], [HAND, rise], [V['n-4'], study], [V["n-5"], days], [V['n-6'], tiny], [W('n-6', 4) - 0.05, same], [V['n-7'], end]];
const FLASHED = [lazy, miss, bury, rise, study, days, same, end];
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;
const jolt = (t, at, px, d = 0.35) => (t < at || t > at + d ? 0 : Math.sin((t - at) * 95) * px * (1 - (t - at) / d));

// 1. The cover and hook: he has dug the grave already.
const GRAVE = { x: 730, y: 1462 };
const hookCam = (t) => lens(mix(1, 1.05, eo(t / NOT)), 540, 1150);
const HOOKED = stand({ eyes: 735 });
function yard(c, t, { gloom = 0, him, cam, tip = 0, spade = true, heap = 0, inHole = null, bird = {} }) {
  hills(c, t, { gloom });
  cole(c, him, cam, { rot: tip });
  if (spade) shovel(c, 1000, 1500, { rot: 0.1 });
  stone(c, 268, 1500, { rot: -0.03, k: 0.97 });
  crow(c, 214, 1172, { k: 0.92, ...bird });
  lawn(c, 1470, gloom);
  mound.back(c, GRAVE.x, GRAVE.y);
  inHole?.();
  mound.front(c, GRAVE.x, GRAVE.y, heap);
  flowers(c, 118, 1532, { k: 0.86 });
}
const pair = (c, dy, wob = 0) => {
  shoe(c, GRAVE.x - 176, GRAVE.y - 26 + dy, { k: 0.86, rot: -wob, color: '#C92A26', dark: '#8E1A18' });
  shoe(c, GRAVE.x - 122, GRAVE.y - 8 + dy, { k: 0.9, rot: wob });
};
const sunk = (c, dy) => { // never below the earth in front of them
  c.save();
  c.beginPath();
  c.rect(0, 0, 1080, GRAVE.y + 44);
  c.clip();
  pair(c, dy);
  c.restore();
};
// The crow on the stone looks round, says its two words, and bows its head at the funeral.
const CAW = W('n-1', 3) + 0.42;
function cawing(t) {
  const s = t - CAW, on = [0, 0.26].some((d) => s > d && s < d + 0.2) ? 1 : 0;
  return { open: on, rot: -0.1 * on, flip: t > 0.36 && t < 0.86, blink: t > 1.12 && t < 1.22 };
}
function hook(c, img, t) {
  camera(c, hookCam(t), () => yard(c, t, { him: img['01-front-cut'], cam: HOOKED, inHole: () => pair(c, 0, 0.02 * Math.sin(t * 7)), bird: cawing(t) }));
  slamWords(c, "YOU'LL QUIT", t, -1, { y: 346, size: 138, box: YELLOW });
  slamWords(c, 'IN JANUARY', t, t < W('n-1', 2) ? -1 : W('n-1', 2), { // there from the start; it slams again on its word
     y: 506, size: 132, box: RED_LINE, color: WHITE });
}

// 2. Lazy? Asleep, with a bubble at his nose. The red cross bursts it.
const POP = LAZY + 0.14, NOSE = [470, 742];
const lazyCam = (t) => view(864, 1536, 432, 720, mix(1.02, 1.09, clamp((t - NOT) / (POP - NOT))));
function lazy(c, img, t) {
  const cam = lazyCam(t), awake = t >= POP, s = t - NOT;
  picture(c, img[awake ? '01-front' : '03-closed'], cam, 'none');
  const [nx, ny] = [540 + (NOSE[0] - cam.fx) * cam.k, 960 + (NOSE[1] - cam.fy) * cam.k];
  if (!awake) snooze(c, t, nx, ny, 58 + 44 * eo(s / 0.5) + 16 * Math.sin(s * 6), [[884, 672, 96], [950, 540, 130], [985, 400, 165]]);
  else sparks(c, t, POP, nx + 78, ny + 62, { r: 120, color: '#CDEBFB', dur: 0.2 });
  wrong(c, 'LAZY?', t, NOT - 0.05, POP, { y: 350, size: 152 });
}

// 3. One missed day on the calendar: eight ticks in a rush, then a red cross on the ninth.
const PAGE = [540, 1300], PAGE_K = 0.9, quickTicks = (from, step) => Object.fromEntries(Array.from({ length: 8 }, (_, i) => [i + 1, from + i * step]));
const EIGHT = quickTicks(V['n-2'] - 0.05, 0.075), CROSSED = DAY - 0.02;
const deskCam = stand({ eyes: 684 });
function miss(c, img, t) {
  blueSky(c);
  cole(c, img['01-front-cut'], deskCam);
  calendar(c, t, PAGE[0] + jolt(t, CROSSED, 12), PAGE[1], { rot: -0.02, k: PAGE_K + 0.04 * (1 - eo((t - CROSSED) / 0.2)) * (t >= CROSSED), ticks: EIGHT, missed: { day: 9, at: CROSSED } });
  slamWords(c, "YOU'LL MISS", t, V['n-2'], { y: 316, size: 116, box: WHITE });
  slamWords(c, 'ONE DAY', t, W('n-2', 2), { y: 462, size: 122, box: RED_LINE, color: WHITE });
}

// 4. And he thinks it's over: three shovelfuls, and the shoes are gone. The sky goes dark with his mood.
const SCOOPS = [0, 0.48, 0.96].map((d) => THINK + 0.12 + d).filter((x) => x < HAND - 0.4), LANDED = SCOOPS.map((x) => x + 0.34);
const gloomAt = (t) => smooth(t, THINK, HAND - 0.3);
const buryCam = (t) => lens(mix(1.03, 1.12, eo((t - THINK) / (HAND - THINK))), 560, 1200);
function bury(c, img, t) {
  const done = LANDED.filter((x) => t >= x).length, last = LANDED[done - 1] ?? -9, k = (done - 1 + eo((t - last) / 0.2)) / SCOOPS.length, heap = clamp(done ? k : 0);
  camera(c, buryCam(t), () => {
    yard(c, t, { gloom: gloomAt(t), him: img['03-closed-cut'], cam: HOOKED, tip: 0.018 * Math.sin((t - THINK) * 2.2), spade: false, heap, bird: { nod: smooth(t, THINK + 0.1, THINK + 0.5), blink: t > THINK + 0.4 }, inHole: () => sunk(c, 130 * heap + jolt(t, last, 5, 0.2)) });
    SCOOPS.forEach((x) => {
      const s = (t - x + 0.16) / 0.5;
      pour(c, t, x, GRAVE.x + 70, 1110, GRAVE.y - 40);
      if (s > 0 && s < 1) shovel(c, mix(1210, 850, Math.sin(Math.PI * s) ** 0.7), mix(1120, 1090, s), { k: 0.8, rot: mix(1.75, 0.95, smooth(s, 0.2, 0.55)), load: 1 - smooth(s, 0.3, 0.42) }); // from the right, never past his face
      dust(c, t, x + 0.32, GRAVE.x, GRAVE.y - 20, { r: 230, dur: 0.4 });
    });
  });
  slamWords(c, "IT'S OVER", t, OVER, { y: 380, size: 152, box: RED_LINE, color: WHITE });
}

// 5. It isn't. The hand, and one shoe lands on his head.
const riseCam = (t) => { const z = mix(1.12, 1.04, eo((t - HAND) / 0.5)); return { ...lens(z, 560, 1100), sx: 560 + jolt(t, HAND, 26, 0.5), sy: 1100 + jolt(t + 0.02, HAND, 18, 0.5) }; };
const RISEN = stand({ x: 452, eyes: 800 }), LANDS = HAND + 0.62;
function rise(c, img, t) {
  const s = t - HAND, up = eb(s / 0.3), hx = GRAVE.x + 150;
  camera(c, riseCam(t), () => {
    hills(c, t, { gloom: 1, bolt: s < 0.12 || (s > 0.2 && s < 0.3) ? 1 : 0 });
    if (s < 0.9) crow(c, mix(176, -190, clamp(s / 0.8)), 1180 - 900 * clamp(s / 0.8) ** 1.3, { k: 0.95, flip: true, rot: 0.35, flap: s * 6, open: 1 }); // off it goes, behind him
    cole(c, img['02-stiff-cut'], RISEN, { rot: -0.03 * Math.exp(-s * 5) * Math.cos(s * 20) });
    const f = clamp((t - HAND - 0.02) / (LANDS - HAND - 0.02)), sq = Math.exp(-Math.max(0, t - LANDS) * 9) * Math.sin(Math.max(0, t - LANDS) * 40) * 0.12 * (t > LANDS);
    if (f < 1) { // up beside him, over the top of the frame, and down on his hair: never across his face
      const high = Math.max(0, f - 0.5) * 2;
      shoe(c, mix(hx + 20, 330, smooth(f, 0.4, 0.9)), f < 0.5 ? mix(1300, -330, eo(f * 2)) : mix(-330, 326, high * high), { k: 0.86, rot: mix(5.9, -0.1, f) });
    }
    else shoe(c, 330, 326, { k: 0.86, rot: -0.1 + sq });
    shovel(c, 1016, 1500, { rot: 0.16 + 0.05 * Math.sin(s * 18) * Math.exp(-s * 3) });
    stone(c, 250, 1510, { rot: -0.03 - 0.09 * eo(s / 0.3), k: 0.94 });
    lawn(c, 1470, 1);
    mound.back(c, hx - 60, GRAVE.y);
    c.save();
    c.beginPath();
    c.rect(-200, -200, 1600, GRAVE.y + 230);
    c.clip();
    hand(c, 'claw', hx, mix(1900, 1300, up), { k: 1.02, rot: 0.07 + 0.05 * Math.sin(s * 9), dirt: true, wiggle: 0.6 * Math.sin(s * 13) });
    c.restore();
    mound.front(c, hx - 60, GRAVE.y, 0.42);
    dust(c, t, HAND, hx, GRAVE.y - 20, { r: 420, dur: 0.7 });
    blast(c, t, HAND, hx, GRAVE.y - 10);
  });
  slamWords(c, "IT ISN'T", t, ISNT, { y: 480, size: 150, box: CYAN });
}

// 6. The study: the hand from the grave goes on with the calendar, and the missed day is just one box.
const FROM = V['n-4'] + 0.18, GAP = 0.2, MORE = Array.from({ length: 12 }, (_, i) => [i + 10, FROM + i * GAP]);
const STUDIED = { ...quickTicks(-1, 0), ...Object.fromEntries(MORE) };
const penAt = (t) => { // where the marker's tip is: it draws each tick, then moves on to the next day
  const i = Math.min(MORE.length - 1, Math.max(0, Math.floor((t - FROM) / GAP + 1e-6))), s = clamp((t - MORE[i][1]) / GAP), [x, y] = dayAt(MORE[i][0]), next = MORE[i + 1] && dayAt(MORE[i + 1][0]);
  const go = clamp(s / 0.45), a = go < 0.4 ? [mix(-24, -4, go / 0.4), mix(4, 24, go / 0.4)] : [mix(-4, 36, (go - 0.4) / 0.6), mix(24, -22, (go - 0.4) / 0.6)], k = next ? smooth(s, 0.5, 1) : 0;
  return [x + mix(a[0], next ? next[0] - x - 24 : 0, k), y + mix(a[1], next ? next[1] - y + 4 : 0, k) - 16 * Math.sin(Math.PI * k)];
};
function study(c, img, t) {
  blueSky(c);
  cole(c, img[t < W('n-4', 6) ? '01-front-cut' : '05-soft-smile-cut'], deskCam);
  calendar(c, t, ...PAGE, { k: PAGE_K, rot: -0.02, ticks: STUDIED, missed: { day: 9, at: -1 } });
  const [px, py] = penAt(t), inn = 700 * (1 - eo((t - V['n-4'] + 0.12) / 0.26)), away = 900 * smooth(t, MORE.at(-1)[1] + 0.22, MORE.at(-1)[1] + 0.5), k = 0.92;
  hand(c, 'pen', PAGE[0] + (px + 0.02 * py) * PAGE_K - PEN_TIP[0] * k, PAGE[1] + (py - 0.02 * px) * PAGE_K - PEN_TIP[1] * k + inn + away, { k });
  slamWords(c, 'ONE MISSED DAY', t, W('n-4', 3), { y: 316, size: 116, box: WHITE });
  slamWords(c, 'BARELY MATTERED', t, W('n-4', 6), { y: 462, size: 112, box: CYAN });
  chip(c, t, [[V['n-4'] + 0.15, 'UCL STUDY, 2009']], { x: 540, y: 212, size: 32 });
}

// 7. The wrong number, crossed out; then the boxes run on to 66.
const RUN = W('n-5', 4), SIXTY = W('n-5', 5), XED = W('n-5', 2);
const count = (t) => (t < RUN ? 21 * eo((t - V['n-5'] + 0.05) / 0.4) : mix(21, 66, clamp((t - RUN) / (SIXTY + 0.3 - RUN))));
function daysTo(c, img, t) {
  const n = count(t), fixed = t >= SIXTY + 0.3;
  blueSky(c);
  sparks(c, t, SIXTY + 0.3, 540, 760, { r: 480, n: 22, dur: 0.55 }); // behind him
  cole(c, img[t < RUN ? '01-front-cut' : '05-soft-smile-cut'], deskCam);
  boxes(c, 540, 1330, n, { wrong: t < RUN ? 1 : 0, pulse: fixed ? Math.exp(-(t - SIXTY - 0.3) / 0.12) : 0 });
  if (t < RUN) return wrong(c, '21 DAYS', t, V['n-5'], XED, { y: 330, size: 150 });
  right(c, t, ['ABOUT', RUN], [`${Math.round(n)} DAYS`, RUN], { y: 316, sizes: [104, 150] });
}
function days(c, img, t) { daysTo(c, img, t); chip(c, t, [[SIXTY + 0.2, 'ON AVERAGE. UCL STUDY, 2009']], { x: 540, y: 1206, size: 30 }); }

// 8. So make it tiny: the huge barbell drops into his arms, then shrinks to a snack on one fingertip.
const TINY = W('n-6', 3), SHRUNK = TINY + 0.34;
function tiny(c, img, t) {
  const fall = clamp((t - V['n-6'] + 0.1) / 0.22), k = mix(1, 0.2, eo((t - TINY + 0.04) / 0.36)), small = t >= TINY - 0.04, tip = [905, 985];
  blueSky(c);
  cole(c, img[small ? '05-soft-smile-cut' : '04-strain-cut'], { ...deskCam, sx: deskCam.sx + (small ? 0 : 5 * Math.sin(t * 74)), sy: deskCam.sy + jolt(t, V['n-6'] + 0.12, 16, 0.3) });
  const hy = tip[1] - POINT_TIP[1] * 0.86 + 34 + 800 * (1 - eo((t - TINY + 0.1) / 0.3)), p = smooth(t, TINY - 0.04, SHRUNK), bob = t > SHRUNK ? 8 * Math.sin((t - SHRUNK) * 9) : 0;
  if (small) hand(c, 'point', tip[0] - POINT_TIP[0] * 0.86, hy, { k: 0.86 });
  const by = mix(mix(1180, 1340, fall * fall), tip[1] + 14, p) + (small ? 0 : 5 * Math.sin(t * 61));
  if (!small) for (const m of [-1, 1]) grip.arm(c, 540 + m * 196, by + 4, { rot: m * -0.1 });
  barbell(c, mix(540, tip[0], p), by + 60 * Math.sin(Math.PI * p), { k, bend: mix(46, 10, p) + jolt(t, V['n-6'] + 0.12, 26, 0.5), rot: small ? (1 - p) * 2 * Math.PI + bob * 0.012 : 0 });
  if (!small) for (const m of [-1, 1]) grip.fist(c, 540 + m * 196, by + 2);
  sparks(c, t, SHRUNK, tip[0], tip[1], { r: 120 });
  slamWords(c, 'SO MAKE IT', t, V['n-6'], { y: 316, size: 116, box: WHITE });
  const squeeze = mix(1, 0.52, eo((t - TINY - 0.02) / 0.4));
  slamWords(c, 'TINY', t, TINY - 0.04, { y: mix(452, 470, squeeze), size: 170 * squeeze, box: YELLOW });
}

// 9. The same time, every day: seven clocks, one tiny rep at each.
const SAME = W('n-6', 4), RINGS = Array.from({ length: 7 }, (_, i) => SAME + 0.05 + i * ((END('n-6') + 0.05 - SAME) / 7));
const rung = (t) => RINGS.filter((x) => t >= x).length;
const sameCam = (t) => view(864, 1536, 432, 730, 1.03 + 0.02 * eo((t - SAME) / 1.6));
function same(c, img, t) {
  picture(c, img[Math.ceil(rung(t) / 2) % 2 ? '05-fish' : '03-soft-smile'], sameCam(t), 'none');
  week(c, t, 540, 1352, RINGS);
  right(c, t, ['SAME TIME', SAME - 0.05], ['EVERY DAY', W('n-6', 6)], { y: 330, color: YELLOW, sizes: [124, 130] });
}

// 10. The App Store card (021's), with Cole: the first time the app is seen. The streak counts up; the hand approves.
const ASK = W('n-7', 4), KEEPS = W('n-7', 1);
function end(c, img, t) {
  endCard(c, t, img.icon, img['04-smile'], { cardAt: V['n-7'] + 0.08, wordsAt: V['n-7'] + 0.2 });
  const n = Math.round(mix(1, 66, eo((t - KEEPS) / 1))), beat = Math.exp(-(((t - KEEPS) % 0.5 + 0.5) % 0.5) / 0.1);
  streak(c, t, 880, 560, n, { pop: clamp((t - KEEPS + 0.05) / 0.25), beat, k: 0.95 });
  const up = eb((t - ASK - 0.1) / 0.3);
  c.save();
  c.beginPath();
  c.rect(0, 0, 1080, 1243); // it comes up from behind the store card, on the left: the right side is under the Reels buttons
  c.clip();
  if (up > 0) hand(c, 'thumb', 127, mix(1560, 1262, up), { k: 0.72, rot: 0.05 * Math.sin((t - ASK) * 8) });
  c.restore();
  if (t < ASK) slamWords(c, 'KEEPS YOUR STREAK', t, KEEPS, { y: 290, size: 100, box: CYAN });
  else { slamWords(c, 'WHAT DID YOU QUIT', t, ASK, { y: 236, size: 92 }); slamWords(c, 'LAST YEAR?', t, W('n-7', 8), { y: 362, size: 96, box: WHITE }); }
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ["You'll *quit*", 'in *January.*', 'Not because', "you're *lazy.*"],
  'n-2': ["You'll miss", '*one day*', 'and think', "it's *over.*"],
  'n-3': ["It *isn't.*"],
  'n-4': ['In *one study,*', 'missing a day', '*barely mattered.*'],
  'n-5': ['But a *habit*', 'took *about*', '*66 days,*', 'not *21.*'],
  'n-6': ['So make it', '*tiny.*', '*Same time,*', 'every *day.*'],
  'n-7': ['*FaceRep* keeps', 'your *streak.*', 'What did you', '*quit* last year?'],
}, WORDS, V, 0.7), SHOTS.map(([at]) => at));
const CAPTION = { y: 1545, size: 86 };

function frame(c, t, img) {
  const i = shotAt(t), [at, shot] = SHOTS[i];
  c.fillStyle = INK;
  c.fillRect(0, 0, 1080, 1920);
  c.imageSmoothingQuality = 'high';
  shot(c, img, t);
  if (FLASHED.includes(shot)) flash(c, t - at);
  caption(c, CAPS, t, CAPTION);
}

// ---- For reels/check.mjs: the shot and where his eyes, brows and mouth are on screen --------------------------------
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i];
  const face = shot === hook ? facesIn(hookCam(t), HOOKED, CALM) : shot === bury ? facesIn(buryCam(t), HOOKED, CALM) : shot === rise ? facesIn(riseCam(t), RISEN, GRIN)
    : shot === lazy ? faceBoxes(lazyCam(t), CALM) : shot === same ? faceBoxes(sameCam(t), CALM)
    : shot === end ? faceBoxes({ fx: 0, fy: 0, sx: 205, sy: 230, k: 670 / 864 }, GRIN) : faceBoxes(deskCam, CALM); // endCard's picture
  return { shot: shot.name, start, end: shotEnd(i), face };
}

const LAST = END('n-7') + 0.6;
export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['01-front', '03-closed', '03-soft-smile', '04-smile', '05-fish', '01-front-cut', '02-stiff-cut', '03-closed-cut', '04-strain-cut', '05-soft-smile-cut'],
  stills: [0, W('n-1', 3) + 0.3, NOT + 0.5, POP + 0.25, W('n-2', 2), CROSSED + 0.3, THINK + 0.3, OVER + 0.35, HAND - 0.15, HAND + 0.1, HAND + 0.4, HAND + 1.1, W('n-4', 2), W('n-4', 7) + 0.3, XED + 0.3, SIXTY, SIXTY + 0.7,
    V['n-6'] + 0.35, TINY + 0.15, SHRUNK + 0.35, SAME + 0.4, W('n-6', 7) + 0.2, W('n-7', 3), W('n-7', 9)].map(round2),
  cues: { // for page/sound.js: the beat, the hits, the whooshes. It stops for the funeral and comes back with the hand.
    hits: [0, W('n-1', 2), POP, CROSSED, HAND, W('n-4', 6), XED, SIXTY + 0.3, V['n-6'] + 0.12, TINY, W('n-6', 6), V['n-7'], ASK],
    cuts: SHOTS.filter(([, s]) => FLASHED.includes(s) && s !== bury && s !== rise).map(([at]) => at),
    dings: [SIXTY + 0.3, SHRUNK, W('n-7', 3)],
    ticks: [],
    scratches: [THINK - 0.03],
    quiet: [[THINK - 0.03, HAND]],
    end: LAST,
  },
  comic: { // for page/comic/mix.js: [effect, when, options]
    list: [
      ['caw', CAW], ['snore', NOT, { len: POP - NOT }], ['pop', POP], ['buzzer', POP + 0.02],
      ...Object.values(EIGHT).map((x, i) => ['marker', Math.max(0.01, x), { up: i }]), ['buzzer', CROSSED, { low: true }],
      ['funeral', THINK + 0.02, { len: HAND - THINK - 0.1 }], ...LANDED.map((x) => ['dirt', x]), ['bell', OVER],
      ['thunder', HAND], ['burst', HAND], ['wings', HAND + 0.12], ['boing', LANDS], ['squeak', LANDS + 0.16],
      ...MORE.filter(([, x]) => x < V['n-5'] - 0.05).map(([, x], i) => ['marker', x, { up: i }]),
      ['buzzer', XED], ['roll', RUN, { len: SIXTY + 0.3 - RUN }],
      ['clang', V['n-6'] + 0.12], ['slide', TINY - 0.04, { len: 0.36 }], ['pop', SHRUNK],
      ...RINGS.map((x, i) => ['ring', x, { up: i }]),
      ['roll', KEEPS, { len: 0.7, soft: true }], ['flame', KEEPS], ['boing', ASK + 0.12],
    ],
  },
  makeSound: comicSound,
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
