// "That's not a smile" (script.md), about 17 s with the voice: he smiles with his mouth only and something looks off;
// it's his eyes. Then the viewer fixes it on their own face: lips closed, smile wide, cheeks up toward the eyes, and
// the eyes join in. Hold five, twelve reps: Cheek Lift. FaceRep only in the last line.
// The explainer guy: 01-front and 02-straight in art/. Nothing new painted: both smiles are his own pixels moved in code
// (mouthSmile moves the mouth corners only, realSmile pushes the cheeks and lower lids up on top of it). The look, every
// position, size, colour and camera is target/layout.js (the approved stills in target/); this file adds the motion in build.md.
// Render on the Mac: node reels/render.mjs reels/034-not-a-smile --stills
// Check here: node reels/check.mjs reels/034-not-a-smile
// Voice: voice.json (Gemini Puck), already made into voice/. WORDS below are measured by reels/words.mjs on that take.

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, caption, captions, chip, clamp, endAtCuts, fontsReady, toScreen } from '/page/explain.js';
import { hudTag } from '/page/scanfx/hud.js';
import { lens } from '/page/scanfx/lens.js';
import { muscle } from '/page/scanfx/muscle.js';
import { xrayPicture } from '/page/scanfx/xray.js';
import { INK, WHITE, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { picture, view, vignette } from '/page/kit/camera.js';
import { slamWords } from '/page/kit/titles.js';
import { bumped, cheekLiftOver, movedBy } from '/page/kit/bumped.js';
import { dial } from '/page/kit/dial.js';
import { FRONT_SPOTS, PROFILE_SPOTS, ZYGO, faceBoxes, mirror } from '/page/kit/spots.js';
import { endCard } from '/page/kit/endcard.js';
import { looped } from '/page/kit/loop.js';

await fontsReady();

// ---- Timing (measured from the voice by reels/words.mjs) --------------------------------------------------------------
const WORDS = {
  'n-1': [["That's", 0.03, 0.23], ["not", 0.23, 0.35], ["a", 0.35, 0.39], ["smile.", 0.39, 0.97]],
  'n-2': [["Your", 0.06, 0.15], ["mouth", 0.15, 0.45], ["is", 0.45, 0.57], ["smiling.", 0.57, 0.94], ["Your", 0.94, 1.1], ["eyes", 1.1, 1.41], ["aren't.", 1.41, 1.62]],
  'n-3': [["Try", 0.07, 0.31], ["it.", 0.31, 0.39], ["Lips", 0.85, 1.11], ["closed.", 1.11, 1.61], ["Smile", 2.09, 2.37], ["wide.", 2.37, 2.61]],
  'n-4': [["Now", 0.06, 0.24], ["push", 0.24, 0.48], ["your", 0.48, 0.59], ["cheeks", 0.59, 0.86], ["up,", 0.86, 1.21], ["toward", 1.5, 1.72], ["your", 1.72, 1.86], ["eyes.", 1.86, 2.11]],
  'n-5': [["Feel", 0.03, 0.23], ["that?", 0.23, 0.49], ["Your", 0.84, 0.99], ["eyes", 0.99, 1.2], ["just", 1.2, 1.36], ["joined", 1.36, 1.59], ["in.", 1.59, 1.8]],
  'n-6': [["Hold", 0.04, 0.31], ["five.", 0.31, 0.78], ["Twelve", 0.78, 1.22], ["reps.", 1.22, 1.59]],
  'n-7': [["That's", 0.03, 0.3], ["Cheek", 0.3, 0.65], ["Lift,", 0.65, 0.99], ["in", 0.99, 1.14], ["FaceRep.", 1.14, 1.65], ["Did", 1.96, 2.09], ["your", 2.09, 2.22], ["eyes", 2.22, 2.38], ["move?", 2.38, 2.6]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-3': 0.5, 'n-4': 0.5, 'n-5': 0.2 }, hold: 1.3 });
const LOOP = 0.3;

// ---- Pictures, cameras and the two smiles (target/layout.js) -----------------------------------------------------------
// 01-front is 864 x 1536 (k = 1.25 x zoom). eyes() centres higher, on his eyes.
const front = (z) => view(864, 1536, 433, 700, z), eyes = (z = 1.55) => view(864, 1536, 433, 620, z);
// A push from z0 to z1 over the shot (t0 its start, d its length), easing out.
const pushZ = (t, t0, d, z0, z1) => mix(z0, z1, eo((t - t0) / d));
// A smile with the mouth only: the corners go up and out, the cheeks and eyes stay still. bumped() keeps a cache per bump
// list, so each list is made once here and always given img['01-front'] (or, for the real one, the finished mouth smile).
const MOUTH_ONLY = [[331, 842, 60, 44, 34, 34], [535, 842, 60, 44, -34, 34], [433, 850, 66, 30, 0, -6]];
const mouthSmile = (img, k) => bumped(img['01-front'], MOUTH_ONLY, k);
// The real one, built on the finished mouth smile: the cheeks push up under the eyes and the lower lids rise. At k 0 it is
// mouthSmile(img, 1) itself, so his face glides from one to the other.
const CHEEKS = [[300, 705, 105, 80, 0, 34], [566, 705, 105, 80, 0, 34], [310, 608, 66, 24, 0, 13], [556, 608, 66, 24, 0, 13]];
const realSmile = (img, k) => bumped(mouthSmile(img, 1), CHEEKS, k, { over: cheekLiftOver });
// Where a point of 01-front ends up on each smile.
const onMouth = (p, k = 1) => movedBy(MOUTH_ONLY, p, k), onReal = (p, k) => movedBy(CHEEKS, onMouth(p), k);
function stroke(c, pts, color, width) {
  c.save();
  c.strokeStyle = c.shadowColor = color;
  c.shadowBlur = 16;
  c.lineWidth = width;
  c.lineCap = c.lineJoin = 'round';
  c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
  c.stroke();
  c.restore();
}
// Corner brackets round a part of his face: [x0, y0, x1, y1] in picture px, through the camera, grown by `grow` screen px.
function brackets(c, cam, [x0, y0, x1, y1], color, grow = 0, len = 46) {
  const [ax, ay] = toScreen([x0, y0], cam).map((v) => v - grow), [bx, by] = toScreen([x1, y1], cam).map((v) => v + grow);
  for (const [x, y, dx, dy] of [[ax, ay, 1, 1], [bx, ay, -1, 1], [ax, by, 1, -1], [bx, by, -1, -1]]) stroke(c, [[x + dx * len, y], [x, y], [x, y + dy * len]], color, 9);
}
const EYES_BOX = [212, 532, 654, 628], MOUTH_BOX = [282, 772, 584, 900];
// The ring muscle round each eye (orbicularis oculi), glowing: k 0 to 1.
function eyeRings(c, cam, k) {
  for (const x of [308, 558]) for (const [rx, ry, a] of [[92, 56, 0.9], [112, 74, 0.55], [132, 92, 0.3]]) {
    const [cx, cy] = toScreen([x, 574], cam);
    c.save();
    c.globalAlpha = a * k;
    c.strokeStyle = c.shadowColor = RED_LINE;
    c.shadowBlur = 20;
    c.lineWidth = 7;
    c.beginPath();
    c.ellipse(cx, cy, rx * cam.k, ry * cam.k, 0, 0.12 * Math.PI, 0.88 * Math.PI);
    c.stroke();
    c.restore();
  }
}

// ---- Shots ----------------------------------------------------------------------------------------------------------
const SHOTS = [[0, hook], [V['n-2'], eyesNo], [V['n-3'], yourTurn], [V['n-4'], cheeksUp], [V['n-5'], joined], [V['n-6'], hold], [V['n-7'], card]];
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;
const len = (i) => shotEnd(i) - SHOTS[i][0];

// The camera of each shot at t (also for check()).
const hookCam = (t) => front(t < 0.5 ? mix(1.0, 1.12, eo(t / 0.5)) : mix(1.12, 1.14, clamp((t - 0.5) / (len(0) - 0.5))));
const eyesNoCam = (t) => front(pushZ(t, V['n-2'], len(1), 1.14, 1.22));
const turnCam = (t) => front(pushZ(t, V['n-3'], len(2), 1.04, 1.12));
const cheeksCam = (t) => front(pushZ(t, V['n-4'], len(3), 1.12, 1.2));
const joinedCam = (t) => { const lt = t - V['n-5']; return eyes(lt < 0.6 ? mix(1.3, 1.55, eo(lt / 0.6)) : mix(1.55, 1.6, clamp((lt - 0.6) / (len(4) - 0.6)))); };
const holdCam = (t) => front(pushZ(t, V['n-6'], len(5), 1.06, 1.1));
// The smiles: SMILE WIDE (mouth only, 0 to 1 in 0.35 s from "Smile"); the cheeks up (0 to 1 in 0.6 s from "cheeks");
// in the reps the cheeks go down to 0.55 and back three times in the 0.7 s the dial counts, ending up.
const wideAt = (t) => smooth(t, W('n-3', 4), W('n-3', 4) + 0.35);
const cheeksAt = (t) => smooth(t, W('n-4', 3), W('n-4', 3) + 0.6);
const REPS_AT = W('n-6', 2), REPS_FOR = 0.7;
const repAt = (t) => { const x = clamp((t - REPS_AT) / REPS_FOR); return 1 - 0.45 * Math.sin(3 * Math.PI * x) ** 2; };

// 1. The cover and hook: the mouth-only smile, a fast push in, the red brackets a little bigger, closing in on his mouth
// over 0.3 s from "not". Both titles there from the first frame.
function hook(c, img, t) {
  const cam = hookCam(t);
  picture(c, mouthSmile(img, 1), cam);
  vignette(c);
  brackets(c, cam, MOUTH_BOX, RED_LINE, 24 * (1 - eo((t - W('n-1', 1)) / 0.3)));
  slamWords(c, "THAT'S NOT", t, -1, { y: 338, size: 124, box: WHITE }); // layout.js has y 300 and 462: 38 px down so the cover passes the 3:4 crop check
  slamWords(c, 'A SMILE', t, -1, { y: 500, size: 136 });
}

// 2. On from the hook with no flash: the brackets on his mouth turn cyan with MOUTH: YES, then jump to his eyes in 0.12 s,
// red, with EYES: NO, and pulse to the end of the shot.
function eyesNo(c, img, t) {
  const cam = eyesNoCam(t), jump = W('n-2', 5), k = eo((t - jump) / 0.12);
  picture(c, mouthSmile(img, 1), cam);
  vignette(c);
  const box = MOUTH_BOX.map((v, i) => mix(v, EYES_BOX[i], k));
  const color = t >= jump ? RED_LINE : t >= W('n-2', 1) ? CYAN : RED_LINE;
  brackets(c, cam, box, color, t >= jump + 0.12 ? 7 * Math.sin((t - jump - 0.12) * 2 * Math.PI * 2.2) ** 2 : 0);
  slamWords(c, 'MOUTH: YES', t, W('n-2', 1), { y: 300, size: 118, box: CYAN });
  slamWords(c, 'EYES: NO', t, jump, { y: 454, size: 118, box: RED_LINE, color: WHITE });
}

// 3. Your turn: his face neutral, YOUR TURN, the chip LIPS CLOSED; on "Smile" SMILE WIDE, the mouth-only smile and two
// arrows pushing out (20 px out and back while the smile holds through the half second of quiet).
function yourTurn(c, img, t) {
  const cam = turnCam(t), at = W('n-3', 4);
  picture(c, t < at ? img['01-front'] : mouthSmile(img, wideAt(t)), cam);
  vignette(c);
  if (t >= at) {
    const out = 10 * (1 - Math.cos(((t - at) * 2 * Math.PI) / 0.8)), a = clamp((t - at) / 0.12);
    c.save();
    c.globalAlpha = a;
    for (const [x, m] of [[262, -1], [604, 1]]) {
      const [x0, sy] = toScreen([x, 800], cam), sx = x0 + m * out;
      stroke(c, [[sx, sy], [sx + m * 80, sy - 46]], CYAN, 12);
      stroke(c, [[sx + m * 44, sy - 60], [sx + m * 80, sy - 46], [sx + m * 68, sy - 8]], CYAN, 12);
    }
    c.restore();
  }
  if (t < at) slamWords(c, 'YOUR TURN', t, W('n-3', 0), { y: 300, size: 136 });
  else slamWords(c, 'SMILE WIDE', t, at, { y: 300, size: 124 });
  chip(c, t, [[W('n-3', 2), 'LIPS CLOSED']], { x: 540, y: 1420, size: 44 });
}

// 4. Cheeks up: the lenses open on the mouth-only smile with the smile muscle relaxed; from "cheeks" his cheeks push up,
// the lenses and the muscle ride up with them and the muscle tightens.
const LIFT_SPOTS = [[262, 712], [604, 712]];
function cheeksUp(c, img, t) {
  const t0 = V['n-4'], cam = cheeksCam(t), k = cheeksAt(t), pic = realSmile(img, k);
  const P = (p) => toScreen(p, cam), m = (p) => movedBy(CHEEKS, p, k), R = 74 * cam.k;
  picture(c, pic, cam);
  [ZYGO[0], mirror(ZYGO[0])].forEach((line, i) => lens(c, P(m(LIFT_SPOTS[i])), R, clamp((t - t0 - 0.05) / 0.35), t + i, {
    show: (cc) => xrayPicture(cc, pic, cam),
    inside: (cc) => muscle(cc, line.map((p) => P(m(p))), ZYGO[1].map((w) => w * cam.k), k),
  }));
  vignette(c);
  // The tag under the left lens, riding with it (layout.js's [262, 1140] at the target's camera and full lift).
  const [lx, ly] = P(m(LIFT_SPOTS[0]));
  if (t >= t0 + 0.15) hudTag(c, [lx - 28, ly + R + 97], 'SMILE MUSCLE', CYAN, 26);
  slamWords(c, 'CHEEKS UP', t, W('n-4', 3), { y: 300, size: 124 });
  slamWords(c, 'TOWARD YOUR EYES', t, W('n-4', 5), { y: 450, size: 88, box: WHITE });
}

// 5. The eyes join in: a push in on his eyes, the real smile; on "joined" the rings under his eyes light up and pulse,
// with EYE MUSCLE: ON.
function joined(c, img, t) {
  const cam = joinedCam(t), on = W('n-5', 5), s = t - on;
  picture(c, realSmile(img, 1), cam);
  if (s >= 0) eyeRings(c, cam, s < 0.25 ? eo(s / 0.25) : 0.8 + 0.2 * Math.cos((s - 0.25) * 2 * Math.PI * 1.6));
  vignette(c);
  slamWords(c, 'YOUR EYES JOINED IN', t, W('n-5', 3), { y: 300, size: 98 });
  if (s >= 0) hudTag(c, [262, 1225], 'EYE MUSCLE: ON', RED_LINE, 32);
}

// 6. Hold: the dial counts 1 to 5 (HOLD, the ring filling) up to "Twelve", then 1 to 12 in 0.7 s (REPS) while his cheeks
// go down and up three times.
function hold(c, img, t) {
  const cam = holdCam(t), a = W('n-6', 0);
  picture(c, realSmile(img, t >= REPS_AT ? repAt(t) : 1), cam);
  vignette(c);
  slamWords(c, 'HOLD 5 SEC', t, a, { y: 300, size: 124 });
  slamWords(c, '12 REPS', t, REPS_AT, { y: 458, size: 118, box: WHITE });
  if (t < REPS_AT) {
    const x = clamp((t - a) / (REPS_AT - a)), n = Math.min(5, 1 + Math.floor(x * 5));
    dial(c, t, { x: 540, y: 1370, r: 116, big: String(n), small: 'HOLD', fill: x, changedAt: a + ((n - 1) / 5) * (REPS_AT - a), at: a });
  } else {
    const x = clamp((t - REPS_AT) / REPS_FOR), n = Math.min(12, 1 + Math.floor(x * 12));
    dial(c, t, { x: 540, y: 1370, r: 116, big: String(n), small: 'REPS', fill: n / 12, changedAt: REPS_AT + ((n - 1) / 12) * REPS_FOR, at: a });
  }
}

// 7. The App Store card (021's): the first time the app is seen.
function card(c, img, t) {
  endCard(c, t, img.icon, img['02-straight'], { cardAt: W('n-7', 4), wordsAt: V['n-7'] + 0.1 });
  slamWords(c, 'DID YOUR EYES MOVE?', t, W('n-7', 5), { y: 300, size: 90 });
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ["That's *not*", 'a *smile.*'],
  'n-2': ['Your *mouth*', 'is smiling.', 'Your *eyes*', "*aren't.*"],
  'n-3': ['*Try it.*', 'Lips *closed.*', 'Smile *wide.*'],
  'n-4': ['Now *push*', 'your *cheeks up,*', 'toward your *eyes.*'],
  'n-5': ['*Feel* that?', 'Your *eyes*', 'just *joined in.*'],
  'n-6': ['*Hold five.*', '*Twelve* reps.'],
  'n-7': ["That's *Cheek Lift,*", 'in *FaceRep.*', 'Did your *eyes*', 'move?'],
}, WORDS, V), SHOTS.map(([at]) => at));
const CAPTION = { y: 1545, size: 86 };

function frame(c, t, img) {
  const i = shotAt(t), [at, shot] = SHOTS[i];
  c.fillStyle = INK;
  c.fillRect(0, 0, 1080, 1920);
  c.imageSmoothingQuality = 'high';
  shot(c, img, t);
  if (i > 1) flash(c, t - at); // a white flash on each cut, none on the cover and none from the hook into the eyes
  caption(c, CAPS, t, CAPTION);
}

// ---- For reels/check.mjs: the shot and where his eyes, brows and mouth are on screen --------------------------------
// The front spots, moved with the smile on screen at t.
const moved = (fn) => Object.fromEntries(Object.entries(FRONT_SPOTS).map(([n, [x0, y0, x1, y1]]) => [n, [...fn([x0, y0]), ...fn([x1, y1])]]));
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i], end = shotEnd(i);
  let face;
  if (shot === card) face = faceBoxes({ fx: 0, fy: 0, sx: (1080 - 670) / 2, sy: 230, k: 670 / 720 }, PROFILE_SPOTS); // endCard's picture
  else if (shot === hook) face = faceBoxes(hookCam(t), moved(onMouth));
  else if (shot === eyesNo) face = faceBoxes(eyesNoCam(t), moved(onMouth));
  else if (shot === yourTurn) face = faceBoxes(turnCam(t), moved((p) => onMouth(p, t < W('n-3', 4) ? 0 : wideAt(t))));
  else if (shot === cheeksUp) face = faceBoxes(cheeksCam(t), moved((p) => onReal(p, cheeksAt(t))));
  else if (shot === joined) face = faceBoxes(joinedCam(t), moved((p) => onReal(p, 1)));
  else face = faceBoxes(holdCam(t), moved((p) => onReal(p, t >= REPS_AT ? repAt(t) : 1)));
  return { shot: shot.name, start, end, face };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['01-front', '02-straight'],
  stills: [0, 0.9, 1.9, 2.8, 3.6, 5.8, 6.6, 8.6, 10.7, 11.8, 12.9, 13.6, 15.8].map(round2),
  // For page/sound.js: a hit on the cover, on each cut, on "eyes" and on "Smile", with a whoosh into each cut; a record
  // scratch into "eyes"; dings on "joined" and the App Store card.
  cues: {
    hits: [...SHOTS.map(([at]) => at), W('n-2', 5), W('n-3', 4)].sort((a, b) => a - b),
    cuts: SHOTS.slice(1).map(([at]) => at),
    scratches: [W('n-2', 5) - 0.03],
    dings: [W('n-5', 5), W('n-7', 4)],
    end: END('n-7') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
