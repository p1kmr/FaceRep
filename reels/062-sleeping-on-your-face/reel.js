// "You're sleeping on your face" (script.md): the pillow is a wrestler, and every night it pins Cole for the count of three. In the morning the TV
// remote is printed on his cheek. At the end it is bedtime again: he tips over like a board, onto the pillow, and the reel starts again.
// Cole, the 2D cartoon guy: two generated pictures of him asleep, used whole (19, 20), one with the pillow in his arms (21), 049's front and fish
// pictures and 058's standing one (page/cole/body.js). His face is always the picture, unchanged; the print is a light drawing on his cheek.
// Everything else is drawn in code: /page/sleep/ (this reel's), /page/cole/, and a bedroom, a board and a bubble from other reels.
// Render: node reels/render.mjs reels/062-sleeping-on-your-face
// Voice: voice.json (Gemini Puck). WORDS are the real times (reels/words.mjs --write); everything on screen moves with them.

import { flash } from '/page/draw.js';
import { CYAN, YELLOW, caption, captions, chip, clamp, endAtCuts, fontsReady } from '/page/explain.js';
import { INK, WHITE, eb, eo, mix, round2 } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { slamWords } from '/page/kit/titles.js';
import { faceBoxes } from '/page/kit/spots.js';
import { looped } from '/page/kit/loop.js';
import { CALM, blueSky, cole, stand } from '/page/cole/cut.js';
import { FACES, body, endBody, whole } from '/page/cole/body.js';
import { at, ink, letters, paint, pen } from '/page/cole/ink.js';
import { right, wrong } from '/page/cole/marks.js';
import { board, noise, says } from '/page/pan/friends.js';
import { bedroom } from '/page/tape/rooms.js';
import { champ, lucha, pinned, referee } from '/page/sleep/wrestler.js';
import { cheek, crease, hillY, inBed, record, remote, remotePrint, smallBed, yearPage } from '/page/sleep/night.js';
import { comicSound } from '/page/comic/mix.js';

await fontsReady();

// ---- Timing -----------------------------------------------------------------------------------------------------------
const WORDS = {
  'n-1': [["You're",0.04,0.33],["sleeping",0.33,0.69],["on",0.69,0.82],["your",0.82,1],["face.",1,1.26],["Every",1.71,2.05],["night.",2.05,2.25]],
  'n-2': [["\"It's",0.06,0.27],["just",0.27,0.51],["a",0.51,0.65],["pillow",0.65,1.07],["line.",1.07,1.42],["It",1.42,1.6],["goes",1.6,1.84],["away.\"",1.84,2.19],["For",2.5,2.74],["now.",2.74,2.97]],
  'n-3': [["Squish",0.06,0.37],["it",0.37,0.54],["the",0.54,0.74],["same",0.74,1.08],["way",1.08,1.28],["for",1.28,1.49],["years,",1.49,1.76],["and",1.76,1.96],["some",1.96,2.3],["lines",2.3,2.68],["can",2.68,2.88],["stay.",2.88,3.12]],
  'n-4': [["Most",0.06,0.23],["people",0.23,0.53],["sleep",0.53,0.73],["on",0.73,0.85],["their",0.85,1.05],["side.",1.05,1.3]],
  'n-5': [["So",0.06,0.23],["try",0.23,0.55],["your",0.55,0.78],["back.",0.78,1.01],["You'll",1.46,1.67],["still",1.67,1.88],["roll",1.88,2.07],["around",2.07,2.39],["20",2.39,2.59],["times",2.59,2.88],["a",2.88,2.99],["night.",2.99,3.2],["That's",3.34,3.54],["normal.",3.54,3.84]],
  'n-6': [["Eight",0.06,0.3],["hours",0.3,0.54],["of",0.54,0.68],["squish.",0.68,0.95],["Give",0.95,1.25],["your",1.25,1.46],["face",1.46,2],["a",2,2.12],["few",2.12,2.3],["minutes",2.3,2.77],["of",2.77,2.92],["work.",2.92,3.13]],
  'n-7': [["That's",0.06,0.28],["FaceRep.",0.28,0.73],["Back,",1.15,1.39],["side",1.58,1.86],["or",1.86,2],["stomach?",2,2.36]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-1': 0.3, 'n-2': 0.35, 'n-3': 0.3, 'n-4': 0.45, 'n-5': 0.3, 'n-6': 0.3 }, hold: 2.2 });
const LOOP = 0.3;

// ---- Shots ------------------------------------------------------------------------------------------------------------
const COUNT = [0.14, 0.56, 0.98], EVERY = W('n-1', 5);
const CLAIM = W('n-2', 1), GOES = W('n-2', 5), NOW = W('n-2', 8);
const SAME = W('n-3', 3), YEARS = W('n-3', 6), SOME = W('n-3', 8), STAY = W('n-3', 11);
const MOST = V['n-4'], ONSIDE = W('n-4', 3), BACK = W('n-5', 3), ROLL = W('n-5', 4), N20 = W('n-5', 8), OK = W('n-5', 12);
const WORK = W('n-6', 4), MINUTES = W('n-6', 9), ENDS = [W('n-7', 2), W('n-7', 3), W('n-7', 5)];
const RING = END('n-7') + 0.35, TIP = END('n-7') + 0.95, LAND = TIP + 0.5;
const SHOTS = [[0, hook], [V['n-2'], morning], [V['n-3'], years], [V['n-4'], beds], [V['n-5'], back], [ROLL - 0.05, rolling], [OK - 0.05, normal], [V['n-6'], squish], [WORK - 0.05, work], [V['n-7'], end]];
const FLASHED = [morning, years, beds, back, squish, work, end];
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;
const hit = (t, list, d = 0.09) => list.reduce((v, x) => Math.max(v, t >= x ? Math.exp(-(t - x) / d) : 0), 0);
/** The mask on the pillow in his bed: on the free corner beside his head (picture px). */
const SIDE_MASK = [628, 262], BACK_MASK = [668, 292];
const mask = (g, t, [x, y], o = {}, k = 0.92, rot = 0.06) => at(g, x, y, { k, rot }, () => lucha(g, t, o));

// 1. The cover: the pillow has him pinned. One, two, three. The record says the rest.
const NIGHT = (t) => ({ fx: 424, fy: 380, sx: 540, sy: 884, k: mix(1.36, 1.44, eo(t / 2.4)) });
function hook(c, img, t) {
  const h = hit(t, COUNT), n = COUNT.filter((x) => t >= x).length, cam = NIGHT(t), up = clamp((t - EVERY + 0.06) / 0.24);
  inBed(c, img['19-side'], { ...cam, sy: cam.sy + 7 * h }, { over: (g) => { mask(g, t, SIDE_MASK, { mood: 'sly', look: [-0.8, 0.8] }, 0.92 + 0.05 * h); pinned(g, t, h); } });
  const down = t < EVERY ? Math.max(hit(t, COUNT, 0.16), ...COUNT.map((x) => (t < x && t > x - 0.12 ? 1 - (x - t) / 0.12 : 0))) : 0;
  if (up < 1) { referee(c, t, 712, 1488 + 900 * eo(up), { k: 1, down }); if (n && up <= 0) noise(c, `${n}!`, 268, 1384, 210, (t - COUNT[n - 1]) / 0.1, { rot: -0.08, color: YELLOW }); }
  record(c, t, 500, 1318, up, Math.round(365 * eo((t - EVERY + 0.02) / 0.42)));
  slamWords(c, "YOU'RE SLEEPING", t, -1, { y: 344, size: 124, box: WHITE });
  slamWords(c, 'ON YOUR FACE', t, -1, { y: 498, size: 132, box: YELLOW });
}
// 2. Morning: the TV remote is printed on his cheek. It goes away. For now: the pillow has plans for tonight.
const HUG = whole('pillow', { eyes: 776, k: 1.17 });
function morning(c, img, t) {
  const p = eb((t - V['n-2'] - 0.05) / 0.25), fade = 1 - clamp((t - GOES - 0.1) / 0.75), wink = t > NOW + 0.1 && t < NOW + 0.32;
  bedroom(c, 1, t, 884, 800);
  body(c, img['21-pillow-cut'], HUG);
  remotePrint(c, HUG, fade);
  at(c, HUG.sx + (336 - HUG.fx) * HUG.k, HUG.sy + (938 - HUG.fy) * HUG.k, { k: 1.18, rot: -0.08 }, () => lucha(c, t, { mood: 'sly', look: [0.5, -0.9], blink: wink }));
  if (p > 0) remote(c, 188, 850, { k: 1.18 * p, rot: -0.14 + 0.07 * Math.sin(t * 5) });
  says(c, 'SEE YOU TONIGHT', 712, 1166, (t - NOW - 0.05) / 0.18, { w: 396, h: 112, size: 64, to: [506, 1284] });
  if (t < GOES) wrong(c, '"IT\'S JUST A PILLOW LINE"', t, CLAIM - 0.05, CLAIM + 0.37, { y: 316, size: 90 });
  else right(c, t, ['IT GOES AWAY', GOES], ['FOR NOW', NOW], { y: 316, color: YELLOW, sizes: [122, 140] });
}

// 3. The same way, for years. Then some lines move in, with their luggage.
const CLOSE = { fx: 424, fy: 390, sx: 540, sy: 918, k: 1.68 };
function years(c, img, t) {
  const from = V['n-3'], beat = 0.5 + 0.5 * Math.sin((t - from) * 13), q = t < SOME ? beat : 0, up = eo((t - SOME + 0.1) / 0.28);
  inBed(c, img['19-side'], CLOSE, { flip: true, over: (g) => mask(g, t, [SIDE_MASK[0], SIDE_MASK[1] + 5 * q], { mood: 'sly', look: [-0.8, 0.8] }, 0.9 + 0.05 * q) });
  if (up < 1) yearPage(c, t, 262, 1322 + 520 * up, clamp((t - from) / 0.2), (t - SAME) / 0.15);
  if (up > 0) {
    c.save(); c.translate(0, 560 * (1 - up));
    cheek(c, 778);
    [488, 316, 144].forEach((x1, i) => { const a = SOME + 0.02 + i * 0.1, u = clamp((t - a) / 0.86), x = mix(x1 - 640, x1, 1 - (1 - u) ** 1.6), done = u >= 1; crease(c, t, x, hillY(x) + 6, done ? 0 : u * 6.02, { k: 1.18, i, wave: done && i === 0 ? 1 : 0, bag: ['#4FB3E8', '#E5322D', '#3FB55D'][i] }); });
    c.restore();
  }
  right(c, t, ['SAME WAY, FOR YEARS', SAME], ['SOME LINES CAN STAY', SOME + 0.02], { y: 316, color: YELLOW, sizes: [104, 104] });
}
// 4. Most people sleep on their side: six beds of nine.
const HOW = ['side', 'side', 'back', 'side', 'stomach', 'side', 'side', 'back', 'side'];
function beds(c, img, t) {
  c.fillStyle = '#2B3260'; c.fillRect(0, 0, 1080, 1920);
  for (let i = 0; i < 12; i++) { c.fillStyle = 'rgba(255, 255, 255, 0.045)'; c.fillRect(0, i * 170, 1080, 84); }
  HOW.forEach((how, i) => smallBed(c, t, 266 + (i % 3) * 274, 806 + Math.floor(i / 3) * 264, how, (t - MOST - 0.03 - i * 0.045) / 0.2, i));
  chip(c, t, [[MOST + 0.12, '65 PERCENT. SURGERY JOURNAL, 2016']], { x: 540, y: 608, size: 27 });
  right(c, t, ['MOST PEOPLE', MOST], ['SLEEP ON THEIR SIDE', ONSIDE], { y: 316, sizes: [122, 108] });
}

// 5. So he tries his back. The pillow does not like it.
const FLAT = { fx: 432, fy: 400, sx: 540, sy: 872, k: 1.44 };
function back(c, img, t) {
  const s = t - BACK;
  inBed(c, img['20-back'], FLAT, { over: (g) => mask(g, t, [BACK_MASK[0] + (s > 0 ? 4 * Math.sin(t * 40) * Math.exp(-s / 0.2) : 0), BACK_MASK[1]], { mood: t < BACK ? 'sly' : 'angry', look: [-0.9, 0.3] }) });
  slamWords(c, 'TRY YOUR BACK', t, W('n-5', 1), { y: 376, size: 142, box: CYAN });
}
// And he still rolls. 20 times a night.
const TURN = 0.27, POSES = [['20-back', false], ['19-side', false], ['20-back', false], ['19-side', true]];
const poseAt = (t) => Math.max(0, Math.floor((t - ROLL - 0.22) / TURN) + 1);
function rolling(c, img, t) {
  const n = poseAt(t), [pic, flip] = POSES[n % 4], s = n ? t - ROLL - 0.22 - (n - 1) * TURN : 1, tip = 0.05 * (n % 4 < 2 ? -1 : 1) * Math.exp(-s / 0.06), rolls = t < ROLL + 0.22 ? 0 : Math.min(20, 1 + Math.floor(19 * clamp((t - ROLL - 0.22) / (N20 + 0.12 - ROLL - 0.22)) ** 1.3));
  const cam = pic === '20-back' ? FLAT : { ...CLOSE, sy: 890, k: 1.44 };
  c.save(); c.translate(540, 900); c.rotate(tip); c.scale(1 + Math.abs(tip), 1 + Math.abs(tip)); c.translate(-540, -900);
  inBed(c, img[pic], cam, { flip, over: (g) => mask(g, t, pic === '20-back' ? BACK_MASK : SIDE_MASK, { mood: 'dazed' }) });
  c.restore();
  if (rolls) noise(c, String(rolls), 268, 1340, rolls >= 20 ? 330 : 250, rolls >= 20 ? (t - N20 - 0.12) / 0.12 + 0.6 : 1, { rot: -0.06, color: YELLOW });
  chip(c, t, [[ROLL + 0.2, 'ABOUT 20. SAME JOURNAL']], { x: 668, y: 1436, size: 27 });
  right(c, t, ['YOU STILL ROLL', ROLL], ['20 TIMES A NIGHT', N20], { y: 316, sizes: [122, 116] });
}
function normal(c, img, t) {
  inBed(c, img['19-side'], { ...CLOSE, sy: 890, k: 1.44 }, { over: (g) => mask(g, t, SIDE_MASK, { mood: 'sly', look: [-0.8, 0.8], blink: t > OK + 0.3 && t < OK + 0.5 }) });
  slamWords(c, "THAT'S NORMAL", t, OK, { y: 376, size: 142, box: CYAN });
}

// 6. Eight hours of squish: the champion. Then a few minutes of work, and he cheers.
function squish(c, img, t) {
  const s = t - V['n-6'], b = Math.abs(Math.sin(s * 9));
  bedroom(c, 0, t, -600, 900);
  ink(c, 'M-60,1440 H1140 V2000 H-60 Z', { fill: '#4C7FC4', line: 9, inside: () => { for (let i = 0; i < 7; i++) paint(c, `M${i * 190 - 60},1400 H${i * 190 + 20} L${i * 190 - 20},2000 H${i * 190 - 110} Z`, 'rgba(255, 255, 255, 0.16)'); } });
  champ(c, t, 540, 1452 - 26 * b, { k: 2.28 * (0.6 + 0.4 * eb(s / 0.2)), squash: 0.05 * (1 - b), look: [0, 0.2], arms: 'flex', halo: 14 });
  right(c, t, ['EIGHT HOURS', V['n-6']], ['OF SQUISH', W('n-6', 3)], { y: 316, color: YELLOW, sizes: [128, 128] });
}
const DESK = stand({ eyes: 684 }), REPS = [0, 1, 2, 3].map((i) => WORK + 0.5 + i * 0.5), repOf = (t) => REPS.filter((x) => t >= x).length;
function work(c, img, t) {
  const n = repOf(t), last = REPS[n - 1] ?? WORK;
  blueSky(c);
  cole(c, img[n % 2 ? '05-fish-cut' : '01-front-cut'], DESK);
  champ(c, t, 224, 1488 - 10 * Math.abs(Math.sin(t * 8)) + 520 * (1 - eb((t - WORK) / 0.25)), { k: 0.86, arms: 'up', sign: ['GO,', 'FACE!'], look: [0.6, -0.7], halo: 12 });
  board(c, t, 762, 1346, 'FACE', n, last, { p: (t - WORK + 0.05) / 0.2 });
  right(c, t, ['A FEW MINUTES', MINUTES - 0.35], ['OF WORK', W('n-6', 11)], { y: 316, sizes: [118, 128] });
}

// 7. The App Store card. Back, side or stomach? The clock says bedtime: he tips over like a board, and it all starts again.
const TIPPED = (t) => clamp((t - TIP) / (LAND - TIP)) ** 2;
const LASTCAM = whole('stand', { eyes: 388, k: 0.58 });
function end(c, img, t) {
  const u = TIPPED(t), i = ENDS.filter((x) => t >= x).length, down = t >= LAND, sq = down ? 0.5 - 0.12 * Math.exp(-(t - LAND) / 0.1) * Math.cos((t - LAND) * 30) : 0;
  endBody(c, t, img.icon, () => {
    slamWords(c, 'BACK, SIDE OR STOMACH?', t, ENDS[0] - 0.03, { y: 226, size: 92, box: YELLOW });
    const p = eb((t - V['n-7'] - 0.1) / 0.22), ring = t >= RING && t < TIP ? 1 : 0;
    if (p > 0) champ(c, t, 196, 1064 + 500 * (1 - p), { k: 0.94, arms: down ? 'hips' : t >= TIP - 0.05 ? 'up' : ['hips', 'flex', 'hips', 'flex'][i], mood: down ? 'dazed' : t >= TIP - 0.05 ? 'scared' : 'sly', look: t >= TIP - 0.05 ? [0.9, -0.8] : [0.7, 0], squash: sq, rot: 0 });
    if (t >= RING - 0.2) referee(c, t, 884, 1062 + 420 * (1 - eb((t - RING + 0.2) / 0.2)), { k: 0.92, ring, down: ring ? 0.35 : 0 });
    c.save();
    c.translate(352 * u, -72 * u);
    body(c, img['18-stand-cut'], LASTCAM, { rot: -1.276 * u + (down ? 0.03 * Math.exp(-(t - LAND) / 0.1) * Math.sin((t - LAND) * 30) : 0), pivot: [432, 1536] });
    c.restore();
  }, { cardAt: V['n-7'] + 0.04, wordsAt: V['n-7'] + 0.14 });
  if (t >= RING) noise(c, 'BEDTIME!', 868, 642 - 20 * (t - RING), 84, (t - RING) / 0.1, { rot: 0.07, out: (1.3 - (t - RING)) / 0.15 });
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ["You're *sleeping*", 'on *your face.*', '*Every night.*'],
  'n-2': ["\"It's *just*", 'a *pillow line.*', 'It *goes away."*', '*For now.*'],
  'n-3': ['*Squish it*', 'the *same way*', '*for years,*', 'and *some lines*', '*can stay.*'],
  'n-4': ['*Most people*', 'sleep on', '*their side.*'],
  'n-5': ['So try', '*your back.*', "You'll *still roll*", 'around *20 times*', 'a night.', "That's *normal.*"],
  'n-6': ['*Eight hours*', 'of *squish.*', 'Give your face', 'a *few minutes*', '*of work.*'],
  'n-7': ["That's *FaceRep.*", '*Back,* side', 'or *stomach?*'],
}, WORDS, V, 0.7), SHOTS.map(([at]) => at));
const CAPTION = { y: 1545, size: 86 };

function frame(c, t, img) {
  const i = shotAt(t), [at0, shot] = SHOTS[i];
  c.fillStyle = INK;
  c.fillRect(0, 0, 1080, 1920);
  c.imageSmoothingQuality = 'high';
  shot(c, img, t);
  if (FLASHED.includes(shot)) flash(c, t - at0);
  caption(c, CAPS, t, CAPTION);
}

// ---- For reels/check.mjs: the shot and where his eyes, brows and mouth are on screen --------------------------------
const flipped = (boxes) => Object.fromEntries(Object.entries(boxes).map(([k, [x0, y0, x1, y1]]) => [k, [1080 - x1, y0, 1080 - x0, y1]]));
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i], [pic, flip] = POSES[poseAt(t) % 4], side = { ...CLOSE, sy: 890, k: 1.44 };
  const face = shot === hook ? faceBoxes(NIGHT(t), FACES.side) : shot === morning ? faceBoxes(HUG, FACES.pillow) : shot === years ? flipped(faceBoxes(CLOSE, FACES.side)) : shot === back ? faceBoxes(FLAT, FACES.back)
    : shot === rolling ? (pic === '20-back' ? faceBoxes(FLAT, FACES.back) : flip ? flipped(faceBoxes(side, FACES.side)) : faceBoxes(side, FACES.side)) : shot === normal ? faceBoxes(side, FACES.side)
      : shot === work ? faceBoxes(DESK, CALM) : shot === end && t < TIP ? faceBoxes(LASTCAM, FACES.stand) : null;
  return { shot: shot.name, start, end: shotEnd(i), ...(face && { face }) };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['01-front-cut', '05-fish-cut', '18-stand-cut', '19-side', '20-back', '21-pillow-cut'],
  stills: [0, COUNT[0] + 0.1, COUNT[2] + 0.12, EVERY + 0.12, EVERY + 0.5, CLAIM + 0.2, CLAIM + 0.7, GOES + 0.4, NOW + 0.4, SAME + 0.2, YEARS + 0.2, SOME + 0.3, SOME + 0.7, STAY + 0.25, MOST + 0.3, ONSIDE + 0.4, W('n-5', 1) + 0.15, BACK + 0.3,
    ROLL + 0.1, ROLL + 0.3, ROLL + 0.6, N20 + 0.05, N20 + 0.5, OK + 0.4, V['n-6'] + 0.3, W('n-6', 3) + 0.12, REPS[0] + 0.15, REPS[2] + 0.1, V['n-7'] + 0.5, ENDS[1] + 0.2, RING + 0.2, TIP + 0.3, LAND - 0.05, LAND + 0.1, REEL_SECONDS - 0.4].map(round2),
  cues: { // for page/sound.js: the beat, the hits, the whooshes. It stops for the claim in the morning and when the clock rings.
    hits: [0, EVERY, GOES, NOW, SAME, SOME, MOST, ONSIDE, W('n-5', 1), BACK, ROLL, N20, OK, V['n-6'], W('n-6', 3), WORK, MINUTES - 0.35, W('n-6', 11), V['n-7'], ENDS[0]],
    cuts: [V['n-2'], V['n-3'], V['n-4'], V['n-5'], V['n-6'], WORK - 0.05, V['n-7']],
    dings: [],
    ticks: [],
    scratches: [V['n-2'] - 0.02],
    quiet: [[V['n-2'], GOES], [RING - 0.02, LAND]],
    end: LAND,
  },
  comic: { // for page/comic/mix.js: [effect, when, options]
    list: [
      ...COUNT.flatMap((x, i) => [['thud', x, { soft: true }], ['referee', x + 0.02, { up: i }]]), ['bell', 1.4], ['clang', EVERY + 0.38],
      ['rings', V['n-2'] + 0.04, { len: 0.2 }], ['buzzer', CLAIM + 0.37], ['glide', GOES + 0.12, { len: 0.6, up: false }], ['squeak', NOW + 0.08],
      ['stretch', V['n-3'] + 0.1], ['stretch', V['n-3'] + 0.58], ['stretch', V['n-3'] + 1.06], ['tiptoe', SOME + 0.04, { n: 6, gap: 0.14 }], ['pop', STAY + 0.02],
      ...[0, 2, 4, 6, 8].map((i) => ['pop', MOST + 0.05 + i * 0.045]), ['snore', ONSIDE + 0.1, { len: 0.9 }],
      ['ting', W('n-5', 1)], ['mumble', BACK + 0.06, { len: 0.5 }], ...[0, 1, 2, 3, 4, 5].map((i) => ['swish', ROLL + 0.2 + i * TURN, { len: 0.18 }]), ['clang', N20 + 0.12], ['squeak', OK + 0.32],
      ['flex', V['n-6'] + 0.1, { up: 0 }], ['flex', V['n-6'] + 0.5, { up: 2 }],
      ...REPS.map((x, i) => ['ring', x, { up: i }]), ['squeal', MINUTES, { mood: 'hi' }],
      ['flex', ENDS[1], { up: 1 }], ['rings', RING, { len: 0.5 }], ['slide', TIP + 0.05, { len: 0.42 }], ['thud', LAND], ['deflate', LAND + 0.05, { len: 0.45 }],
    ],
  },
  makeSound: comicSound,
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
