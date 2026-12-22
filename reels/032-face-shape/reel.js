// "You can't train your face shape" (script.md), about 22.9 s with the voice: exercises don't change bone, but you can
// train these three, counted down: 3 smile muscles (cheek lift), 2 cheeks (fish face), 1 posture, the only one you see
// right away. Same bones, same face. FaceRep only in the last line.
// The explainer guy: 01-front, 02-fish and 02-straight in art/. His face shape never changes: the four loose outlines lie on
// top of him; the lift, the X-ray lenses and the posture glide are code on his own pictures. The look, every position, size,
// colour and camera is target/layout.js (the approved stills in target/); this file adds the motion in build.md.
// Render on the Mac: node reels/render.mjs reels/032-face-shape --stills
// Check here: node reels/check.mjs reels/032-face-shape
// Voice: voice.json (Gemini Puck), already made into voice/. WORDS below are measured by reels/words.mjs on that take.

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, chip, clamp, endAtCuts, fontsReady, guide, toScreen } from '/page/explain.js';
import { hudTag } from '/page/scanfx/hud.js';
import { lens } from '/page/scanfx/lens.js';
import { muscle } from '/page/scanfx/muscle.js';
import { xrayPicture } from '/page/scanfx/xray.js';
import { numberCard } from '/page/signs/marks.js';
import { jawTrace } from '/page/jaw/marks.js';
import { FRONT_JAW } from '/page/jaw/face.js';
import { GRADE, INK, WHITE, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { picture, view, vignette } from '/page/kit/camera.js';
import { slamWords } from '/page/kit/titles.js';
import { CHEEK_LIFT, movedBy } from '/page/kit/bumped.js';
import { SMILE, posed } from '/page/kit/posed.js';
import { FRONT_SPOTS, PROFILE_SPOTS, ZYGO, faceBoxes, mirror } from '/page/kit/spots.js';
import { endCard } from '/page/kit/endcard.js';
import { looped } from '/page/kit/loop.js';
import { posture } from '/page/profile/posture.js';

await fontsReady();

// ---- Timing (measured from the voice by reels/words.mjs) --------------------------------------------------------------
const WORDS = {
  'n-1': [["You", 0.03, 0.11], ["can't", 0.11, 0.46], ["train", 0.46, 0.84], ["your", 0.84, 0.96], ["face", 0.96, 1.22], ["shape.", 1.22, 1.51], ["Exercises", 1.85, 2.35], ["don't", 2.35, 2.56], ["change", 2.56, 2.87], ["bone.", 2.87, 3.12]],
  'n-2': [["But", 0.03, 0.45], ["you", 0.45, 0.61], ["can", 0.61, 0.98], ["train", 0.98, 1.27], ["these", 1.27, 1.46], ["three.", 1.46, 1.71], ["Number", 1.99, 2.17], ["one", 2.17, 2.41], ["shows", 2.41, 2.65], ["right", 2.65, 2.87], ["away.", 2.87, 3.06]],
  'n-3': [["Three:", 0.03, 0.27], ["smile", 0.27, 0.56], ["muscles.", 0.56, 0.98], ["Lips", 1.21, 1.4], ["closed,", 1.4, 1.85], ["smile", 1.85, 2.16], ["wide,", 2.16, 2.6], ["cheeks", 2.6, 2.87], ["up", 2.97, 3.17], ["toward", 3.17, 3.41], ["your", 3.41, 3.55], ["eyes.", 3.55, 3.79]],
  'n-4': [["Two:", 0.06, 0.37], ["cheeks.", 0.37, 0.78], ["Suck", 0.99, 1.2], ["them", 1.2, 1.32], ["in", 1.32, 1.49], ["and", 1.49, 1.66], ["pucker", 1.66, 1.9], ["like", 1.9, 2.02], ["a", 2.02, 2.06], ["fish.", 2.06, 2.37]],
  'n-5': [["One:", 0.06, 0.43], ["your", 0.43, 0.52], ["posture.", 0.52, 0.95], ["Head", 1.24, 1.4], ["forward,", 1.4, 1.87], ["your", 1.87, 1.96], ["jaw", 1.96, 2.18], ["hides.", 2.18, 2.74], ["Ears", 3.05, 3.23], ["over", 3.23, 3.38], ["shoulders,", 3.38, 3.93], ["there", 4.13, 4.27], ["it", 4.27, 4.43], ["is.", 4.43, 4.51]],
  'n-6': [["Same", 0.04, 0.26], ["bones.", 0.26, 0.59], ["Same", 0.81, 1.02], ["face.", 1.02, 1.32]],
  'n-7': [["All", 0.08, 0.27], ["three", 0.27, 0.46], ["are", 0.46, 0.54], ["in", 0.54, 0.63], ["FaceRep.", 0.63, 1.12], ["Which", 1.44, 1.6], ["one", 1.6, 1.7], ["first?", 1.7, 1.96]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-5': 0.2 }, hold: 1.3 });
const LOOP = 0.3;

// ---- Pictures, cameras and marks (target/layout.js) --------------------------------------------------------------------
// 01-front and 02-fish are 864 x 1536 and line up (k = 1.25 x zoom); 02-straight is 720 x 1280 (k = 1.5 x zoom).
const front = (z) => view(864, 1536, 433, 700, z), side = (z = 1.3) => view(720, 1280, 440, 600, z);
// A push from z0 to z1 from t0 over d seconds, easing out.
const pushZ = (t, t0, d, z0, z1) => mix(z0, z1, eo((t - t0) / d));
// 033's forward head on 02-straight: made once, the first time the posture shot is drawn (it is slow).
const FORWARD = { head: [24, 6], neck: [540, 770], chin: { at: [482, 668], r: 86, push: [7.9, 36] },
  shade: [[556, 650], [542, 654], [524, 651], [502, 645], [482, 642], [466, 644]], crease: [[542, 654], [524, 651], [502, 645], [482, 642], [466, 644]],
  light: [[538, 660], [522, 659], [500, 654], [481, 653]] };
const EAR = [305, 485], SHOULDER = [305, 755];
let guy = null;
// The four loose outlines round his face (picture px): closed shapes, dashed. They only lie on top; he never changes.
const oval = (rx, ry, n = 2) => Array.from({ length: 49 }, (_, i) => {
  const a = (i / 48) * Math.PI * 2, co = Math.cos(a), si = Math.sin(a);
  return [433 + rx * Math.sign(co) * Math.abs(co) ** (2 / n), 730 + ry * Math.sign(si) * Math.abs(si) ** (2 / n)];
});
const SHAPES = [['SQUARE', oval(285, 335, 5), RED_LINE], ['ROUND', oval(330, 330, 2), CYAN], ['DIAMOND', oval(345, 400, 1.15), '#C79BFF'], ['OVAL', oval(270, 385, 2.1), '#8CE99A']];
function outline(c, pts, color, alpha = 1, width = 9) {
  c.save();
  c.globalAlpha = alpha;
  c.strokeStyle = c.shadowColor = color;
  c.shadowBlur = 18;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.setLineDash([30, 20]);
  c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
  c.stroke();
  c.restore();
}
// The cheek muscle on 02-fish (028's points), and the smile muscle's lens spots on 01-front.
const BUCC = [[[350, 842], [310, 838], [270, 834], [235, 834]], [26, 34, 36, 30]], BUCC_LENS = [290, 835];
const LIFT_SPOTS = [[262, 712], [604, 712]];

// ---- Shots ----------------------------------------------------------------------------------------------------------
// Each number card is a shot of its own, so its cut gets a flash and no caption runs into it.
const SHOTS = [[0, hook], [V['n-2'], three], [W('n-2', 6), rightAway], [V['n-3'], cardThree], [W('n-3', 3), smile],
  [V['n-4'], cardTwo], [W('n-4', 2), cheeks], [V['n-5'], cardOne], [W('n-5', 3), pose], [V['n-6'], same], [V['n-7'], card]];
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;
const len = (i) => shotEnd(i) - SHOTS[i][0];
const NUMBER_CARDS = [rightAway, cardThree, cardTwo, cardOne];

// The camera of each shot at t (also for check()).
const hookCam = (t) => front(pushZ(t, 0, len(0), 1.0, 1.06));
const smileCam = (t) => front(pushZ(t, SHOTS[4][0], len(4), 1.12, 1.2));
const cheeksCam = (t) => front(pushZ(t, SHOTS[6][0], len(6), 1.12, 1.2));
const poseCam = (t) => side(pushZ(t, SHOTS[8][0], len(8), 1.3, 1.34));
const sameCam = (t) => side(pushZ(t, V['n-6'], len(9), 1.34, 1.38));
// The fall on "bone."; the lift from the second "smile" (0.6 s); the fish picture cut in on "in".
const FALL = W('n-1', 9), FISH = W('n-4', 4);
const liftAt = (t) => smooth(t, W('n-3', 5), W('n-3', 5) + 0.6);
// The head: fully forward, gliding back from "Ears" to just after "shoulders,"; in shot 6 forward and back once.
const headAt = (t) => 1 - smooth(t, W('n-5', 8), W('n-5', 10) + 0.4);
const sameAt = (t) => smooth(t, W('n-6', 0), W('n-6', 0) + 0.3) - smooth(t, W('n-6', 2), W('n-6', 2) + 0.4);

// 1. The cover and hook: the four outlines take turns like a slot machine (one bright, three faint, the next every 0.28 s,
// SQUARE first); on "bone." all four fall out of the frame, turning, while his own jaw line draws on in white.
function hook(c, img, t) {
  const cam = hookCam(t), lit = Math.floor(Math.min(t, FALL) / 0.28) % 4;
  picture(c, img['01-front'], cam);
  vignette(c);
  const [ox, oy] = toScreen([433, 730], cam);
  [...SHAPES.keys()].sort((a, b) => (a === lit) - (b === lit)).forEach((i) => { // the bright one on top
    const [, pts, color] = SHAPES[i], u = clamp((t - FALL - 0.05 * i) / 0.55);
    c.save();
    c.translate(ox, oy + 2200 * u * u);
    c.rotate(((i % 2 ? -12 : 12) * u * Math.PI) / 180);
    c.translate(-ox, -oy);
    outline(c, pts.map((p) => toScreen(p, cam)), color, i === lit ? 1 : 0.32, i === lit ? 11 : 6);
    c.restore();
  });
  if (t >= FALL) jawTrace(c, cam, FRONT_JAW, { color: WHITE, width: 11, to: eo((t - FALL) / 0.45) });
  // layout.js has y 300 and 446: 36 px down so the cover passes the 3:4 crop check
  slamWords(c, "YOU CAN'T TRAIN", t, -1, { y: 336, size: 112, box: RED_LINE, color: WHITE });
  slamWords(c, 'YOUR FACE SHAPE', t, -1, { y: 482, size: 112 });
  chip(c, t, [[FALL, 'BONE STAYS PUT']], { x: 540, y: 1420, size: 40 });
}

// 2. Three: black behind, TRAIN THESE THREE; the three panels slide in from the right with their numbers (3 smile,
// 2 fish face, 1 profile), each picture pushing in slowly.
function three(c, img, t) {
  const cells = [[img['03-real-smile'], 864, 433, 745], [img['02-fish'], 864, 433, 745], [img['02-straight'], 720, 365, 520]];
  const at = [W('n-2', 1), W('n-2', 3), W('n-2', 5)], grow = 1 + 0.05 * clamp((t - V['n-2']) / len(1));
  slamWords(c, 'TRAIN THESE THREE', t, W('n-2', 1), { y: 270, size: 108 });
  cells.forEach(([pic, w, x, y], i) => {
    if (t < at[i]) return;
    const p = eo((t - at[i]) / 0.2), dx = 80 * (1 - p), y0 = 400 + i * 360, k = (1080 / w) * 0.86 * grow;
    c.save();
    c.globalAlpha = clamp(p * 2);
    c.beginPath();
    c.roundRect(60 + dx, y0, 900, 340, 34);
    c.clip();
    c.filter = GRADE;
    c.drawImage(pic, 510 + dx - x * k, y0 + 170 - y * k, w * k, w * k * (16 / 9));
    c.restore();
    slamWords(c, String(3 - i), t, at[i], { x: 150 + dx, y: y0 + 170, size: 130, box: i === 2 ? YELLOW : WHITE });
  });
}

// 2b and the number cards.
function rightAway(c, img, t) { numberCard(c, t, W('n-2', 6), '1', 'SHOWS RIGHT AWAY', { dark: true }); }
function cardThree(c, img, t) { numberCard(c, t, V['n-3'], '3', 'SMILE MUSCLES'); }
function cardTwo(c, img, t) { numberCard(c, t, V['n-4'], '2', 'CHEEKS'); }
function cardOne(c, img, t) { numberCard(c, t, V['n-5'], '1', 'YOUR POSTURE', { dark: true }); }

// 3. Smile muscles: the lenses open on his face with the muscle relaxed; from the second "smile" his cheeks lift into
// his real smile (kit/posed.js), the muscle shortens and the lenses ride up with his cheeks.
function smile(c, img, t) {
  const t0 = SHOTS[4][0], cam = smileCam(t), k = liftAt(t), pic = posed(img['01-front'], img['03-real-smile'], SMILE, k);
  const P = (p) => toScreen(p, cam), m = (p) => movedBy(CHEEK_LIFT, p, k);
  picture(c, pic, cam);
  [ZYGO[0], mirror(ZYGO[0])].forEach((line, i) => lens(c, P(m(LIFT_SPOTS[i])), 74 * cam.k, clamp((t - t0 - 0.1 * i) / 0.35), t + i, {
    show: (cc) => xrayPicture(cc, pic, cam),
    inside: (cc) => muscle(cc, line.map((p) => P(m(p))), ZYGO[1].map((w) => w * cam.k), k),
  }));
  vignette(c);
  slamWords(c, 'CHEEKS TO EYES', t, W('n-3', 7), { y: 300, size: 112 });
  chip(c, t, [[t0, 'CHEEK LIFT · ZYGOMATICUS']], { x: 500, y: 1420, size: 38 });
}

// 4. Cheeks: his front picture, then a hard cut to the fish face with the same camera (the two pictures line up, so only
// his cheeks and lips change); the lenses open on the cheek muscle as it works.
function cheeks(c, img, t) {
  const cam = cheeksCam(t), fish = t >= FISH, pic = fish ? img['02-fish'] : img['01-front'], P = (p) => toScreen(p, cam);
  const work = eo((t - FISH) / 0.4);
  picture(c, pic, cam);
  if (fish) [BUCC[0], mirror(BUCC[0])].forEach((line, i) => lens(c, P(i ? mirror([BUCC_LENS])[0] : BUCC_LENS), 66 * cam.k, clamp((t - FISH) / 0.3), t + i, {
    show: (cc) => xrayPicture(cc, pic, cam), inside: (cc) => muscle(cc, line.map(P), BUCC[1].map((w) => w * cam.k), work),
  }));
  vignette(c);
  slamWords(c, 'LIKE A FISH', t, W('n-4', 7), { y: 300, size: 124 });
  chip(c, t, [[FISH, 'FISH FACE · BUCCINATOR']], { x: 500, y: 1420, size: 38 });
}

// His profile at posture amount a (1 forward, 0 upright), with the line from ear to shoulder following his ear.
function profile(c, img, t, a, cam, lineAt) {
  guy ??= posture(img['02-straight'], FORWARD);
  c.save();
  c.translate(540, 960);
  c.scale(cam.k, cam.k);
  c.translate(-cam.fx, -cam.fy);
  c.filter = GRADE;
  guy.draw(c, a);
  c.restore();
  vignette(c);
  guide(c, t, [toScreen(guy.at(EAR, a), cam), toScreen(SHOULDER, cam)], { at: lineAt, color: a > 0.5 ? RED_LINE : CYAN, width: 9 });
}

// 5. Posture: the head forward, the red line, HEAD FORWARD, JAW HIDES; from "Ears" the head glides back, the line turns
// cyan and the tag becomes EARS OVER SHOULDERS; THERE IT IS with the chip.
function pose(c, img, t) {
  const t0 = SHOTS[8][0], a = headAt(t);
  profile(c, img, t, a, poseCam(t), t0 + 0.2);
  hudTag(c, [330, 1335], a > 0.5 ? 'HEAD FORWARD' : 'EARS OVER SHOULDERS', a > 0.5 ? RED_LINE : CYAN, 32);
  if (t < W('n-5', 8)) slamWords(c, 'JAW HIDES', t, W('n-5', 6), { y: 300, size: 118, box: RED_LINE, color: WHITE });
  slamWords(c, 'THERE IT IS', t, W('n-5', 11), { y: 300, size: 118 });
  chip(c, t, [[W('n-5', 11), 'CHIN TUCK · DEEP NECK FLEXORS']], { x: 500, y: 1440, size: 34 });
}

// 6. Same: on from the posture shot with no flash; the head goes forward and back once. SAME BONES, SAME FACE.
function same(c, img, t) {
  profile(c, img, t, sameAt(t), sameCam(t), -1);
  slamWords(c, 'SAME BONES', t, W('n-6', 0), { y: 290, size: 118, box: WHITE });
  slamWords(c, 'SAME FACE', t, W('n-6', 2), { y: 442, size: 118 });
}

// 7. The App Store card (021's): the first time the app is seen.
function card(c, img, t) {
  endCard(c, t, img.icon, img['02-straight'], { cardAt: W('n-7', 4), wordsAt: V['n-7'] + 0.1 });
  slamWords(c, 'WHICH ONE FIRST?', t, W('n-7', 5), { y: 300, size: 104 });
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
// None while a number card is up (the card's own title says it): the lines that start on a card are left out.
const onCard = (from) => NUMBER_CARDS.some((shot) => { const i = SHOTS.findIndex(([, s]) => s === shot); return from >= SHOTS[i][0] - 1e-6 && from < shotEnd(i); });
const CAPS = endAtCuts(captions({
  'n-1': ["You *can't train*", 'your *face shape.*', "Exercises *don't*", '*change* bone.'], // build.md's two longest
  'n-2': ['But you', '*can* train', '*these three.*', '*Number one*', 'shows *right away.*'], // lines ran into the Reels buttons
  'n-3': ['*Three:*', 'smile *muscles.*', 'Lips closed,', 'smile *wide,*', '*cheeks up*', 'toward your *eyes.*'],
  'n-4': ['*Two:* cheeks.', '*Suck them in*', 'and *pucker*', 'like a *fish.*'],
  'n-5': ['*One:*', 'your *posture.*', 'Head *forward,*', 'your *jaw hides.*', '*Ears* over', '*shoulders,*', '*there it is.*'],
  'n-6': ['*Same* bones.', '*Same* face.'],
  'n-7': ['All three', 'are in *FaceRep.*', '*Which one* first?'],
}, WORDS, V).filter((ch) => !onCard(ch.from)), SHOTS.map(([at]) => at));
const CAPTION = { y: 1545, size: 86 };

function frame(c, t, img) {
  const i = shotAt(t), [at, shot] = SHOTS[i];
  c.fillStyle = INK;
  c.fillRect(0, 0, 1080, 1920);
  c.imageSmoothingQuality = 'high';
  shot(c, img, t);
  if (i > 0 && shot !== same) flash(c, t - at); // a white flash on each cut, none on the cover and none into "same"
  caption(c, CAPS, t, CAPTION);
}

// ---- For reels/check.mjs: the shot and where his eyes, brows and mouth are on screen --------------------------------
const movedSpots = (spots, fn) => Object.fromEntries(Object.entries(spots).map(([n, [x0, y0, x1, y1]]) => [n, [...fn([x0, y0]), ...fn([x1, y1])]]));
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i], end = shotEnd(i);
  let face = {}; // the number cards and the panels
  if (shot === hook) face = faceBoxes(hookCam(t), FRONT_SPOTS);
  else if (shot === smile) face = faceBoxes(smileCam(t), movedSpots(FRONT_SPOTS, (p) => movedBy(CHEEK_LIFT, p, liftAt(t))));
  else if (shot === cheeks) face = faceBoxes(cheeksCam(t), FRONT_SPOTS);
  else if (shot === pose || shot === same) { // the profile spots, moved with his head
    const a = shot === pose ? headAt(t) : sameAt(t), at = (p) => (guy ? guy.at(p, a) : p);
    face = faceBoxes(shot === pose ? poseCam(t) : sameCam(t), movedSpots(PROFILE_SPOTS, at));
  } else if (shot === card) face = faceBoxes({ fx: 0, fy: 0, sx: (1080 - 670) / 2, sy: 230, k: 670 / 720 }, PROFILE_SPOTS); // endCard's picture
  return { shot: shot.name, start, end, face };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['01-front', '02-fish', '02-straight', '03-real-smile'],
  stills: [0, 1.2, 3.1, 4.9, 5.9, 7.2, 8.4, 10.3, 11.1, 12.9, 13.7, 15.5, 16.6, 17.9, 19.4, 21.6].map(round2),
  // For page/sound.js: a hit on the cover, each shot and number card, and the fall on "bone."; a whoosh into each cut;
  // dings on "there" and the App Store card.
  cues: {
    hits: [...SHOTS.map(([at]) => at), FALL].sort((a, b) => a - b),
    cuts: SHOTS.slice(1).map(([at]) => at),
    dings: [W('n-5', 11), W('n-7', 4)],
    end: END('n-7') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
