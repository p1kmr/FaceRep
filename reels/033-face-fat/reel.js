// "You can't burn face fat" (script.md), about 23.9 s with the voice: fat comes off the whole body, you can't pick
// where; but not all of it is fat: water (salt, bad sleep) usually goes down, posture changes how the face looks, and
// the muscle under it you can train (Cheek Lift). FaceRep only in the last line.
// The explainer guy: 01-front (021's front picture) and 02-straight (029's profile). Nothing new painted: the X-ray,
// the water lenses, the posture glide and the cheek lift are code on his own pictures. The look, every position,
// size, colour and camera is target/layout.js (the approved stills in target/); this file adds the motion in build.md.
// Render on the Mac: node reels/render.mjs reels/033-face-fat --stills
// Check here: node reels/check.mjs reels/033-face-fat
// Voice: voice.json (Gemini Puck), already made into voice/. WORDS below are measured by reels/words.mjs on that take.

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, caption, captions, clamp, endAtCuts, fontsReady, guide, toScreen } from '/page/explain.js';
import { hudTag, readout } from '/page/scanfx/hud.js';
import { lens } from '/page/scanfx/lens.js';
import { muscle } from '/page/scanfx/muscle.js';
import { barTimes, landmarks } from '/page/scanfx/mesh.js';
import { sweep } from '/page/scanfx/sweep.js';
import { xrayPicture } from '/page/scanfx/xray.js';
import { GRADE, INK, WHITE, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { picture, view, vignette } from '/page/kit/camera.js';
import { slamWords } from '/page/kit/titles.js';
import { CHEEK_LIFT, movedBy } from '/page/kit/bumped.js';
import { SMILE, posed } from '/page/kit/posed.js';
import { FRONT_LM, FRONT_SPOTS, PROFILE_SPOTS, ZYGO, faceBoxes, mirror } from '/page/kit/spots.js';
import { endCard } from '/page/kit/endcard.js';
import { looped } from '/page/kit/loop.js';
import { posture } from '/page/profile/posture.js';

await fontsReady();

// ---- Timing (measured from the voice by reels/words.mjs) --------------------------------------------------------------
const WORDS = {
  'n-1': [["You",0.01,0.24],["can't",0.24,0.51],["burn",0.51,0.77],["face",0.77,1.15],["fat",1.15,1.38],["with",1.38,1.65],["face",1.65,2.03],["exercises.",2.03,2.83]],
  'n-2': [["Fat",0.06,0.21],["comes",0.21,0.48],["off",0.48,0.62],["your",0.62,0.8],["whole",0.8,1.07],["body.",1.07,1.31],["You",1.45,1.62],["can't",1.62,1.81],["choose",1.81,2.14],["where.",2.14,2.45]],
  'n-3': [["But",0.06,0.55],["not",0.55,0.75],["all",0.75,0.96],["of",0.96,1.12],["it",1.12,1.29],["is",1.29,1.46],["fat.",1.46,1.66]],
  'n-4': [["Salty",0.05,0.38],["dinner?",0.38,0.74],["Bad",1.02,1.26],["sleep?",1.26,1.59],["That's",2.04,2.37],["water.",2.37,2.82],["It",3.02,3.13],["usually",3.13,3.49],["goes",3.49,3.65],["down.",3.65,3.81]],
  'n-5': [["Head",0.06,0.25],["forward",0.25,0.59],["all",0.59,0.75],["day?",0.75,0.91],["That's",1.36,1.56],["posture.",1.56,1.95],["Ears",2.19,2.41],["over",2.41,2.72],["shoulders.",2.72,3.19],["Look",3.64,3.8],["again.",3.8,4.06]],
  'n-6': [["And",0.06,0.21],["the",0.21,0.36],["muscle",0.36,0.66],["under",0.66,0.94],["it?",0.94,1.06],["That,",1.51,1.72],["you",1.95,2.12],["can",2.12,2.28],["train.",2.28,2.5]],
  'n-7': [["That",0.06,0.28],["part's",0.28,0.53],["FaceRep.",0.53,1.04],["Salt,",1.49,1.77],["sleep",2.03,2.24],["or",2.24,2.55],["posture:",2.55,2.97],["which",3.42,3.58],["is",3.58,3.68],["you?",3.68,3.8]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-2': 0.15, 'n-3': 0.1 }, hold: 1.3 });
const WEND = (id, i) => V[id] + WORDS[id][i][2]; // when word i of clip id ends
const LOOP = 0.3;

// ---- Pictures and cameras (target/layout.js) --------------------------------------------------------------------------
// 01-front is 864 x 1536 (k = 1.25 x zoom), 02-straight 720 x 1280 (k = 1.5 x zoom).
const front = (z) => view(864, 1536, 433, 700, z), side = (z = 1.3) => view(720, 1280, 440, 600, z);
// A push from z0 to z1 over the shot (t0 its start, d its length), easing out.
const pushZ = (t, t0, d, z0, z1) => mix(z0, z1, eo((t - t0) / d));
// The forward head on 02-straight (layout.js): made once, the first time the posture shot is drawn (it is slow).
const FORWARD = { head: [24, 6], neck: [540, 770], chin: { at: [482, 668], r: 86, push: [7.9, 36] },
  shade: [[556, 650], [542, 654], [524, 651], [502, 645], [482, 642], [466, 644]], crease: [[542, 654], [524, 651], [502, 645], [482, 642], [466, 644]],
  light: [[538, 660], [522, 659], [500, 654], [481, 653]] };
const EAR = [305, 485], SHOULDER = [305, 755];
let guy = null;
const WATER_SPOTS = [[262, 762], [604, 762]], LIFT_SPOTS = [[262, 712], [604, 712]];

// Water in a round lens (layout.js): level 0 to 1, a moving surface, a paler wave behind it, bubbles rising.
// shadowBlur = 0 matters: lens() sets a red glow for muscles.
function water(c, [cx, cy], r, level, t) {
  const top = cy + r - 2 * r * level;
  const wave = (x, p) => top + Math.sin(x * 0.045 + t * 3.2 + p) * 6 + Math.sin(x * 0.021 - t * 2.1 + p) * 4;
  c.save();
  c.shadowBlur = 0;
  for (const [p, color] of [[1.7, 'rgba(120, 200, 255, 0.45)'], [0, 'rgba(40, 140, 235, 0.82)']]) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(cx - r, cy + r);
    for (let x = cx - r; x <= cx + r; x += 6) c.lineTo(x, wave(x, p) - (p ? 8 : 0));
    c.lineTo(cx + r, cy + r);
    c.closePath();
    c.fill();
  }
  c.strokeStyle = 'rgba(225, 245, 255, 0.95)';
  c.lineWidth = 4;
  c.beginPath();
  for (let x = cx - r; x <= cx + r; x += 6) (x === cx - r ? c.moveTo(x, wave(x, 0)) : c.lineTo(x, wave(x, 0)));
  c.stroke();
  for (let i = 0; i < 7; i++) {
    const u = (t * 0.35 + i * 0.37) % 1, x = cx + r * 0.62 * Math.sin(i * 2.4), y = cy + r - u * (cy + r - top - 12);
    c.fillStyle = `rgba(235, 250, 255, ${0.75 * Math.sin(Math.PI * u)})`;
    c.beginPath();
    c.arc(x, y, 4 + (i % 3) * 2.5, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}

// ---- Shots ----------------------------------------------------------------------------------------------------------
const SHOTS = [[0, hook], [V['n-2'], body], [V['n-3'], but], [V['n-4'], waterShot], [V['n-5'], pose], [V['n-6'], train], [V['n-7'], card]];
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;
const len = (i) => shotEnd(i) - SHOTS[i][0];

// The camera of each shot at t (also for check()).
const hookCam = (t) => front(pushZ(t, 0, len(0), 1.1, 1.2));
const bodyCam = (t) => front(mix(1.2, 1.0, eo((t - V['n-2']) / 1.2)));
const butCam = (t) => { const cam = front(1.0); return { ...cam, k: cam.k * (1 + 0.08 * eo((t - V['n-3']) / 0.12)) }; };
const waterCam = (t) => front(pushZ(t, V['n-4'], len(3), 1.12, 1.22));
const poseCam = (t) => side(pushZ(t, V['n-5'], len(4), 1.3, 1.34));
const trainCam = (t) => front(pushZ(t, V['n-6'], len(5), 1.12, 1.22));
// The head: fully forward until "Ears", then gliding back by the end of "shoulders.", then upright.
const headAt = (t) => 1 - smooth(t, W('n-5', 6), WEND('n-5', 8));
// The cheek lift: relaxed until "That,", then up in 0.5 s and held.
const liftAt = (t) => smooth(t, W('n-6', 5), W('n-6', 5) + 0.5);
// The water level: up to 0.55 as the lenses open, down to 0.2 from "down." (word 8: "goes").
const levelAt = (t) => 0.55 * eo((t - V['n-4'] - 0.1) / 0.7) - 0.35 * eo((t - W('n-4', 8)) / 0.45);

// 1. The cover and hook: the bar from just under his eyes down his face, the X-ray above it, the face points popping
// in as the bar reaches them. Both titles there from the first frame.
const HOOK_BAR = { y0: 860, y1: 1500 };
function hook(c, img, t) {
  const pic = img['01-front'], cam = hookCam(t), d = len(0), y = mix(HOOK_BAR.y0, HOOK_BAR.y1, eo(t / d));
  const pts = FRONT_LM.map((p) => toScreen(p, cam));
  picture(c, pic, cam);
  sweep(c, y, (cc) => xrayPicture(cc, pic, cam));
  landmarks(c, pts, t, barTimes(pts, { at: 0, dur: d, ...HOOK_BAR }));
  vignette(c);
  slamWords(c, "YOU CAN'T BURN", t, -1, { y: 340, size: 104, box: WHITE });
  slamWords(c, 'FACE FAT', t, -1, { y: 500, size: 136 });
}

// 2. The whole body: on from the hook with no flash, the camera pulls back while the bar runs on over his shoulders
// and out of the frame; then all of him is X-ray, the points dimmer.
function body(c, img, t) {
  const t0 = V['n-2'], lt = t - t0, pic = img['01-front'], cam = bodyCam(t), y = mix(1500, 2100, eo(lt / 1.0));
  const pts = FRONT_LM.map((p) => toScreen(p, cam));
  picture(c, pic, cam);
  sweep(c, y, (cc) => xrayPicture(cc, pic, cam), 1 - clamp((lt - 0.8) / 0.2));
  landmarks(c, pts, t, barTimes(pts, { at: t0, dur: 1.0, y0: 1500, y1: 2100 }), mix(0.9, 0.6, eo(lt / 1.0)));
  vignette(c);
  slamWords(c, 'WHOLE BODY', t, W('n-2', 4), { y: 300, size: 124 });
  slamWords(c, 'NOT ONE SPOT', t, W('n-2', 7), { y: 460, size: 100, box: RED_LINE, color: WHITE });
}

// 3. "But": the photo again, drained of colour and frozen after a small punch in. The one still moment.
function but(c, img, t) {
  picture(c, img['01-front'], butCam(t), `${GRADE} grayscale(0.8) contrast(1.3) brightness(0.86)`);
  vignette(c);
  slamWords(c, 'BUT...', t, W('n-3', 0), { y: 320, size: 160 });
  slamWords(c, 'NOT ALL OF IT IS FAT', t, W('n-3', 1), { y: 488, size: 80, box: WHITE });
}

// 4. Water: colour back, a lens on each cheek filling with water; SALT, + BAD SLEEP, then THAT'S WATER and the water
// sinks. His face never changes.
function waterShot(c, img, t) {
  const t0 = V['n-4'], lt = t - t0, pic = img['01-front'], cam = waterCam(t), lv = levelAt(t);
  picture(c, pic, cam);
  WATER_SPOTS.forEach((p, i) => {
    const q = toScreen(p, cam), r = 80 * cam.k;
    lens(c, q, r, clamp((lt - 0.1 - 0.1 * i) / 0.4), t + i, {
      show: (cc) => xrayPicture(cc, pic, cam), inside: (cc) => water(cc, q, r, lv, t + i), label: i ? null : 'WATER', beam: false,
    });
  });
  vignette(c);
  if (t < W('n-4', 7)) readout(c, [70, 1410], 'CHEEKS ▸ WATER', t, t0 + 0.5, { size: 40, cps: 60 });
  else readout(c, [70, 1410], 'WATER ▸ GOING DOWN', t, W('n-4', 7), { size: 40, cps: 60 });
  if (t < W('n-4', 4)) {
    slamWords(c, 'SALT', t, W('n-4', 0), { y: 300, size: 124 });
    slamWords(c, '+ BAD SLEEP', t, W('n-4', 2), { y: 460, size: 100, box: WHITE });
  } else slamWords(c, "THAT'S WATER", t, W('n-4', 4), { y: 330, size: 124 });
}

// 5. Posture: his profile with the head forward and a red line from ear to shoulder; his head glides back, the line
// follows his ear and turns cyan.
function pose(c, img, t) {
  const t0 = V['n-5'], cam = poseCam(t), a = headAt(t), upright = t >= W('n-5', 8);
  guy ??= posture(img['02-straight'], FORWARD);
  c.save();
  c.translate(540, 960);
  c.scale(cam.k, cam.k);
  c.translate(-cam.fx, -cam.fy);
  c.filter = GRADE;
  guy.draw(c, a);
  c.restore();
  vignette(c);
  const E = toScreen(guy.at(EAR, a), cam), S = toScreen(SHOULDER, cam);
  guide(c, t, [E, S], { at: t0 + 0.3, color: upright ? CYAN : RED_LINE, width: 9 });
  if (t >= t0 + 0.3) hudTag(c, [330, 1335], upright ? 'EARS OVER SHOULDERS' : 'HEAD FORWARD', upright ? CYAN : RED_LINE, 32);
  slamWords(c, 'POSTURE', t, W('n-5', 5), { y: 300, size: 118 });
  slamWords(c, 'LOOK AGAIN', t, W('n-5', 9), { y: 452, size: 92, box: WHITE });
}

// 6. The muscle: a lens on each cheek with the smile muscle; on "That," his cheeks lift (kit/posed.js, his real smile), the muscle
// shortens and the lenses ride up with his cheeks.
function train(c, img, t) {
  const t0 = V['n-6'], lt = t - t0, cam = trainCam(t), k = liftAt(t), pic = posed(img['01-front'], img['03-real-smile'], SMILE, k);
  const P = (p) => toScreen(p, cam), m = (p) => movedBy(CHEEK_LIFT, p, k), R = 74 * cam.k;
  picture(c, pic, cam);
  [ZYGO[0], mirror(ZYGO[0])].forEach((line, i) => lens(c, P(m(LIFT_SPOTS[i])), R, clamp((lt - 0.1 - 0.1 * i) / 0.4), t + i, {
    show: (cc) => xrayPicture(cc, pic, cam),
    inside: (cc) => muscle(cc, line.map((p) => P(m(p))), ZYGO[1].map((w) => w * cam.k), k),
  }));
  vignette(c);
  // The tag under the left lens, riding with it (layout.js's [262, 1140] at the target's camera and full lift).
  const [lx, ly] = P(m(LIFT_SPOTS[0]));
  if (t >= W('n-6', 2)) hudTag(c, [lx - 28, ly + R + 92], 'SMILE MUSCLE', CYAN, 26);
  slamWords(c, 'THIS YOU CAN TRAIN', t, W('n-6', 5), { y: 300, size: 104 });
  slamWords(c, 'CHEEK LIFT', t, W('n-6', 8), { y: 446, size: 88, box: WHITE });
}

// 7. The App Store card (021's): the first time the app is seen.
function card(c, img, t) {
  endCard(c, t, img.icon, img['02-straight'], { cardAt: W('n-7', 2), wordsAt: V['n-7'] + 0.1 });
  slamWords(c, 'SALT, SLEEP OR POSTURE?', t, W('n-7', 3), { y: 300, size: 76 });
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ["You *can't burn*", '*face fat* with', '*face exercises.*'], // script.md's 'with face exercises.' ran into the Reels buttons
  'n-2': ['Fat comes off', 'your *whole body.*', "You *can't choose*", '*where.*'],
  'n-3': ['But *not all*', 'of it is *fat.*'],
  'n-4': ['*Salty* dinner?', 'Bad *sleep?*', "That's *water.*", 'It usually', 'goes *down.*'],
  'n-5': ['Head *forward*', 'all day?', "That's *posture.*", '*Ears* over', '*shoulders.*', '*Look again.*'],
  'n-6': ['And the *muscle*', 'under it?', '*That,* you can', '*train.*'],
  'n-7': ["That part's", '*FaceRep.*', '*Salt,* sleep', 'or *posture:*', 'which is *you?*'],
}, WORDS, V), SHOTS.map(([at]) => at));
const CAPTION = { y: 1545, size: 86 };

function frame(c, t, img) {
  const i = shotAt(t), [at, shot] = SHOTS[i];
  c.fillStyle = INK;
  c.fillRect(0, 0, 1080, 1920);
  c.imageSmoothingQuality = 'high';
  shot(c, img, t);
  if (i > 1) flash(c, t - at); // a white flash on each cut, none on the cover and none from the hook into the body
  caption(c, CAPS, t, CAPTION);
}

// ---- For reels/check.mjs: the shot and where his eyes, brows and mouth are on screen --------------------------------
const CAMS = [hookCam, bodyCam, butCam, waterCam, poseCam, trainCam];
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i], end = shotEnd(i);
  let face;
  if (shot === card) face = faceBoxes({ fx: 0, fy: 0, sx: (1080 - 670) / 2, sy: 230, k: 670 / 720 }, PROFILE_SPOTS); // endCard's picture
  else if (shot === pose) { // the profile spots, moved with his head
    const a = headAt(t), at = (p) => (guy ? guy.at(p, a) : p);
    const spots = Object.fromEntries(Object.entries(PROFILE_SPOTS).map(([k, [x0, y0, x1, y1]]) => [k, [...at([x0, y0]), ...at([x1, y1])]]));
    face = faceBoxes(poseCam(t), spots);
  } else if (shot === train) { // the front spots, moved with the lift
    const k = liftAt(t), m = (p) => movedBy(CHEEK_LIFT, p, k);
    const spots = Object.fromEntries(Object.entries(FRONT_SPOTS).map(([n, [x0, y0, x1, y1]]) => [n, [...m([x0, y0]), ...m([x1, y1])]]));
    face = faceBoxes(trainCam(t), spots);
  } else face = faceBoxes(CAMS[i](t), FRONT_SPOTS);
  return { shot: shot.name, start, end, face };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['01-front', '02-straight', '03-real-smile'],
  stills: [0, 1.6, 3.4, 4.5, 5.3, 6.3, 7.2, 8.4, 9.5, 11.75, 12.6, 14.5, 15.8, 17.0, 18.6, 21.0].map(round2),
  // For page/sound.js: a hit on the cover and on each cut with a whoosh into each cut; no beat on "But" with a record
  // scratch into it; dings on "water.", "posture.", "That," and the App Store card.
  cues: {
    hits: SHOTS.map(([at]) => at),
    cuts: SHOTS.slice(1).map(([at]) => at),
    quiet: [[V['n-3'], V['n-4']]],
    scratches: [V['n-3'] - 0.03],
    dings: [W('n-4', 5), W('n-5', 5), W('n-6', 5), W('n-7', 2)],
    end: END('n-7') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
