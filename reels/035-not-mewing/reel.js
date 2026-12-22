// "You're not mewing" (script.md), about 18.9 s with the voice: an X-ray lens over his mouth shows what you can't see,
// the tongue. Down is red and wrong, up is cyan and right; the viewer copies it step by step: say N and freeze (the tip),
// lift the back flat against the roof, light and even, breathe through the nose, hold for twenty. FaceRep only at the end.
// The explainer guy: 02-straight (his profile) in art/, the whole reel, with one lens: mouthLens from kit/mouth.js. The
// look, every position, size, colour and camera is target/layout.js (the approved stills in target/); this file adds the
// motion in build.md.
// Render on the Mac: node reels/render.mjs reels/035-not-mewing --stills
// Check here: node reels/check.mjs reels/035-not-mewing
// Voice: voice.json (Gemini Puck), already made into voice/. WORDS below are measured by reels/words.mjs on that take.

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, clamp, endAtCuts, fontsReady, toScreen } from '/page/explain.js';
import { hudTag } from '/page/scanfx/hud.js';
import { INK, RED_RGB, WHITE, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { picture, view, vignette } from '/page/kit/camera.js';
import { slamWords } from '/page/kit/titles.js';
import { dial } from '/page/kit/dial.js';
import { mouthLens } from '/page/kit/mouth.js';
import { N_SPOT, NOSTRIL } from '/page/xray.js';
import { PROFILE_SPOTS, faceBoxes } from '/page/kit/spots.js';
import { endCard } from '/page/kit/endcard.js';
import { looped } from '/page/kit/loop.js';

await fontsReady();

// ---- Timing (measured from the voice by reels/words.mjs) --------------------------------------------------------------
const WORDS = {
  'n-1': [["You're", 0.03, 0.24], ["not", 0.24, 0.56], ["mewing.", 0.56, 1.5], ["You're", 1.5, 1.59], ["just", 1.59, 2.04], ["closing", 2.04, 2.54], ["your", 2.54, 2.64], ["mouth.", 2.64, 3.09]],
  'n-2': [["Say", 0.05, 0.3], ["N,", 0.3, 0.66], ["and", 0.86, 1.15], ["freeze.", 1.15, 1.71], ["That's", 2.08, 2.47], ["where", 2.47, 2.65], ["your", 2.65, 2.78], ["tongue", 2.78, 3.08], ["tip", 3.08, 3.26], ["goes.", 3.26, 3.64]],
  'n-3': [["Now", 0.04, 0.19], ["the", 0.19, 0.26], ["back.", 0.26, 0.66], ["Lift", 0.86, 1.1], ["it", 1.1, 1.19], ["too,", 1.19, 1.55], ["flat", 1.72, 2.11], ["against", 2.11, 2.35], ["the", 2.35, 2.41], ["roof.", 2.41, 2.58]],
  'n-4': [["Light", 0.05, 0.53], ["and", 0.53, 0.67], ["even.", 0.67, 1.12], ["Not", 1.33, 1.52], ["a", 1.52, 1.57], ["hard", 1.57, 1.78], ["press.", 1.78, 2.12]],
  'n-5': [["Breathe", 0.03, 0.22], ["through", 0.22, 0.33], ["your", 0.33, 0.45], ["nose.", 0.45, 0.8], ["Hold", 1.07, 1.33], ["for", 1.33, 1.47], ["twenty.", 1.47, 1.79]],
  'n-6': [["That's", 0.03, 0.28], ["mewing,", 0.28, 0.83], ["in", 0.83, 0.92], ["FaceRep.", 0.92, 1.4], ["Pass,", 1.4, 1.96], ["or", 1.96, 2.03], ["fail?", 2.03, 2.29]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-2': 0.6, 'n-5': 0.4 }, hold: 1.3 });
const LOOP = 0.3;

// ---- Pictures, cameras and marks (target/layout.js) --------------------------------------------------------------------
// 02-straight is 720 x 1280 (k = 1.5 x zoom). near() keeps the mouth lens in the lower middle of the frame, clear of the titles.
const side = (z = 1.3) => view(720, 1280, 440, 560, z), near = (z = 1.9) => view(720, 1280, 470, 540, z);
// A push from z0 to z1 over the shot (t0 its start, d its length), easing out.
const pushZ = (t, t0, d, z0, z1) => mix(z0, z1, eo((t - t0) / d));
// The spot behind the top teeth where the tip goes: a ring that beats. k 0 to 1 grows it.
function spot(c, cam, t, k) {
  const [x, y] = toScreen(N_SPOT, cam), b = 0.5 + 0.5 * Math.sin(t * 9);
  c.save();
  c.globalAlpha = k;
  c.strokeStyle = c.shadowColor = YELLOW;
  c.shadowBlur = 24;
  c.lineWidth = 8;
  c.beginPath();
  c.arc(x, y, (13 + 5 * b) * cam.k, 0, Math.PI * 2);
  c.stroke();
  c.restore();
}
// Air through his nose: short cyan dashes that flow from in front of him into the nostril. on: 0 to 1.
function air(c, cam, t, on) {
  const [nx, ny] = toScreen(NOSTRIL, cam);
  c.save();
  c.lineCap = 'round';
  c.strokeStyle = c.shadowColor = CYAN;
  c.shadowBlur = 14;
  c.lineWidth = 13;
  for (let i = 0; i < 12; i++) {
    const u = (t * 0.9 + i / 12) % 1, lane = (i % 3) - 1, far = 1 - u;
    const at = (f) => [nx + 14 + 250 * f, ny + 26 + lane * 62 * f + 40 * f * f];
    c.globalAlpha = on * Math.min(1, 1.6 * Math.sin(Math.PI * u));
    c.beginPath();
    c.moveTo(...at(far));
    c.lineTo(...at(Math.max(0, far - 0.17)));
    c.stroke();
  }
  c.restore();
}
// The pressure bar: LIGHT on the left (cyan), HARD on the right (red); at 0 to 1 is the needle.
function pressure(c, at, y = 1410) {
  const x0 = 190, x1 = 890, h = 46;
  c.save();
  c.fillStyle = 'rgba(6, 16, 28, 0.86)';
  c.beginPath();
  c.roundRect(x0 - 40, y - 100, x1 - x0 + 80, 172, 30);
  c.fill();
  const g = c.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, CYAN); g.addColorStop(0.45, CYAN); g.addColorStop(0.62, YELLOW); g.addColorStop(1, RED_LINE);
  c.fillStyle = g;
  c.beginPath();
  c.roundRect(x0, y, x1 - x0, h, h / 2);
  c.fill();
  c.font = 'bold 34px Menlo, "SF Mono", monospace';
  c.textBaseline = 'middle';
  c.fillStyle = CYAN; c.textAlign = 'left'; c.fillText('LIGHT', x0, y - 48);
  c.fillStyle = RED_LINE; c.textAlign = 'right'; c.fillText('HARD', x1, y - 48);
  const x = x0 + (x1 - x0) * at;
  c.fillStyle = WHITE;
  c.shadowColor = 'rgba(0, 0, 0, 0.6)';
  c.shadowBlur = 12;
  c.beginPath();
  c.roundRect(x - 9, y - 18, 18, h + 36, 9);
  c.fill();
  c.restore();
}

// ---- Shots ----------------------------------------------------------------------------------------------------------
const SHOTS = [[0, hook], [V['n-2'], sayN], [V['n-3'], theBack], [V['n-4'], light], [V['n-5'], breathe], [V['n-6'], card]];
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;
const len = (i) => shotEnd(i) - SHOTS[i][0];

// Say N's clock: it stops at "freeze." and runs again from "where" (TIP GOES HERE), so the camera and the lens's turning
// ticks hold still for that moment.
const FREEZE = W('n-2', 3), GOES = W('n-2', 5);
const sayClock = (t) => (t < FREEZE ? t : t < GOES ? FREEZE : t - (GOES - FREEZE));
// The camera of each shot at t (also for check()).
const hookCam = (t) => side(pushZ(t, 0, len(0), 1.35, 1.5));
const sayCam = (t) => {
  const lt = sayClock(t) - V['n-2'], d = len(1) - (GOES - FREEZE);
  return near(lt < 0.6 ? mix(1.7, 1.9, eo(lt / 0.6)) : mix(1.9, 1.93, clamp((lt - 0.6) / (d - 0.6))));
};
const backCam = (t) => near(pushZ(t, V['n-3'], len(2), 1.86, 1.94));
const lightCam = (t) => near(pushZ(t, V['n-4'], len(3), 1.72, 1.78));
const breatheCam = (t) => side(pushZ(t, V['n-5'], len(4), 1.36, 1.3));
// The tongue: the tip up on "N," in 0.25 s; the back up from "Lift" in 0.6 s, then its glow pulses. Once up, it stays up.
const tipAt = (t) => smooth(t, W('n-2', 1), W('n-2', 1) + 0.25);
const bodyAt = (t) => smooth(t, W('n-3', 3), W('n-3', 3) + 0.6);
// The needle: 0.24 trembling a little; to 0.8 in 0.2 s on "Not", back to 0.24 in 0.3 s from "press.".
const HARD = W('n-4', 3), SOFT = W('n-4', 6);
const needleAt = (t) => 0.24 + 0.56 * (eo((t - HARD) / 0.2) - eo((t - SOFT) / 0.3)) + 0.01 * Math.sin(t * 31);

// 1. The cover and hook: his profile, the lens open from frame 1 with a red ring and the tongue down, breathing a little.
// YOU'RE NOT / MEWING from frame 1, then JUST CLOSING / YOUR MOUTH from the second "You're": one pair or the other.
function hook(c, img, t) {
  const cam = hookCam(t), pic = img['02-straight'], b = 0.03 * (1 - Math.cos(t * Math.PI));
  picture(c, pic, cam);
  mouthLens(c, pic, cam, t, 1, { tip: b, body: b }, RED_RGB);
  vignette(c);
  if (t >= W('n-1', 4)) hudTag(c, [330, 1330], 'TONGUE DOWN', RED_LINE, 36);
  if (t < W('n-1', 3)) { // layout.js has y 290 and 452: 46 px down so the cover passes the 3:4 crop check
    slamWords(c, "YOU'RE NOT", t, -1, { y: 336, size: 112, box: WHITE });
    slamWords(c, 'MEWING', t, -1, { y: 498, size: 148 });
  } else {
    slamWords(c, 'JUST CLOSING', t, W('n-1', 3), { y: 290, size: 118, box: RED_LINE, color: WHITE });
    slamWords(c, 'YOUR MOUTH', t, W('n-1', 6), { y: 440, size: 110, box: WHITE });
  }
}

// 2. Say N: the lens stays open through the cut, now cyan; on "N," the tip goes up. On "freeze." everything holds still
// (no beat) until TIP GOES HERE and the yellow ring beating on the spot behind his teeth, to the end of the shot.
function sayN(c, img, t) {
  const cam = sayCam(t), pic = img['02-straight'], tip = tipAt(t), lt = sayClock(t);
  picture(c, pic, cam);
  mouthLens(c, pic, cam, lt, 1, { tip, body: 0, front: tip });
  if (t >= GOES) spot(c, cam, t, eo((t - GOES) / 0.2));
  vignette(c);
  if (t < FREEZE) slamWords(c, 'SAY "N"', t, W('n-2', 0), { y: 300, size: 156 });
  else slamWords(c, 'FREEZE', t, FREEZE, { y: 290, size: 148, box: CYAN });
  slamWords(c, 'TIP GOES HERE', t, GOES, { y: 450, size: 88, box: WHITE });
}

// 3. The back: on from say N with no flash, the tip still up; from "Lift" the rest of the tongue rises flat against the
// roof, its back half lit and then pulsing, the front glow fading as it goes.
function theBack(c, img, t) {
  const cam = backCam(t), pic = img['02-straight'], body = bodyAt(t), up = W('n-3', 3) + 0.6;
  const back = t < up ? body : 0.75 + 0.25 * Math.cos((t - up) * 2 * Math.PI * 1.4);
  picture(c, pic, cam);
  mouthLens(c, pic, cam, t, 1, { tip: 1, body, front: 1 - body, back });
  vignette(c);
  slamWords(c, 'NOW THE BACK', t, W('n-3', 0), { y: 290, size: 118 });
  slamWords(c, 'FLAT ON THE ROOF', t, W('n-3', 6), { y: 440, size: 92, box: WHITE });
}

// 4. Light: the tongue up, the pressure bar coming up from below with the needle low; NOT A HARD PRESS swings it high and
// turns the tongue's edge red, then it goes back down and cyan again.
function light(c, img, t) {
  const cam = lightCam(t), pic = img['02-straight'], rise = eo((t - V['n-4'] - 0.05) / 0.25);
  const red = t >= HARD && t < SOFT + 0.15;
  picture(c, pic, cam);
  mouthLens(c, pic, cam, t, 1, { tip: 1, body: 1, front: 0.5, back: 0.5, edge: red ? RED_LINE : null });
  vignette(c);
  if (rise > 0) {
    c.save();
    c.globalAlpha = clamp(rise * 1.5);
    pressure(c, needleAt(t), 1410 + 60 * (1 - rise)); // a short rise, so it never crosses the caption
    c.restore();
  }
  slamWords(c, 'LIGHT AND EVEN', t, W('n-4', 0), { y: 290, size: 112, box: CYAN });
  slamWords(c, 'NOT A HARD PRESS', t, HARD, { y: 440, size: 92, box: WHITE });
}

// 5. Breathe: pulling back to his profile, the tongue up, the air flowing into his nose from "Breathe" and never
// stopping; the dial from "Hold" runs 0 to 20 SEC by the end of the shot.
function breathe(c, img, t) {
  const cam = breatheCam(t), pic = img['02-straight'], a = W('n-5', 4), x = clamp((t - a) / (V['n-6'] - a));
  const n = Math.min(20, Math.floor(x * 20));
  picture(c, pic, cam);
  mouthLens(c, pic, cam, t, 1, { tip: 1, body: 1 });
  air(c, cam, t, eo((t - W('n-5', 0)) / 0.2));
  vignette(c);
  dial(c, t, { x: 250, y: 1330, r: 120, big: String(n), small: 'SEC', fill: x, changedAt: n ? a + (n / 20) * (V['n-6'] - a) : null, at: a });
  slamWords(c, 'BREATHE THROUGH', t, W('n-5', 0), { y: 290, size: 104 });
  slamWords(c, 'YOUR NOSE', t, W('n-5', 3), { y: 434, size: 104, box: WHITE });
}

// 6. The App Store card (021's): the first time the app is seen.
function card(c, img, t) {
  endCard(c, t, img.icon, img['02-straight'], { cardAt: W('n-6', 3), wordsAt: V['n-6'] + 0.1 });
  slamWords(c, 'PASS OR FAIL?', t, W('n-6', 4), { y: 300, size: 118 });
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ["You're *not*", '*mewing.*', "You're *just*", '*closing*', 'your *mouth.*'], // build.md's "You're just closing" ran into the Reels buttons
  'n-2': ['*Say N,*', 'and *freeze.*', "That's where", 'your *tongue tip*', '*goes.*'],
  'n-3': ['Now the *back.*', '*Lift* it too,', '*flat* against', 'the *roof.*'],
  'n-4': ['*Light* and even.', '*Not* a', '*hard press.*'],
  'n-5': ['*Breathe* through', 'your *nose.*', '*Hold* for', '*twenty.*'],
  'n-6': ["That's *mewing,*", 'in *FaceRep.*', '*Pass,* or *fail?*'],
}, WORDS, V), SHOTS.map(([at]) => at));
const CAPTION = { y: 1545, size: 86 };

function frame(c, t, img) {
  const i = shotAt(t), [at, shot] = SHOTS[i];
  c.fillStyle = INK;
  c.fillRect(0, 0, 1080, 1920);
  c.imageSmoothingQuality = 'high';
  shot(c, img, t);
  if (i > 0 && shot !== theBack) flash(c, t - at); // a white flash on each cut, none into the back (the tongue goes on)
  caption(c, CAPS, t, CAPTION);
}

// ---- For reels/check.mjs: the shot and where his eye and brow are on screen (the lens covers his mouth on purpose) ----
const SPOTS = { eye: PROFILE_SPOTS.eye, brow: PROFILE_SPOTS.brow };
const CAMS = [hookCam, sayCam, backCam, lightCam, breatheCam];
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i], end = shotEnd(i);
  const face = shot === card ? faceBoxes({ fx: 0, fy: 0, sx: (1080 - 670) / 2, sy: 230, k: 670 / 720 }, PROFILE_SPOTS) // endCard's picture
    : faceBoxes(CAMS[i](t), SPOTS);
  return { shot: shot.name, start, end, face };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['02-straight'],
  stills: [0, 0.9, 2.9, 3.9, 4.8, 5.4, 6.9, 7.6, 8.9, 10.3, 11.2, 12.2, 13.4, 15.1, 17.6].map(round2),
  // For page/sound.js: a hit on the cover, on each cut, on the second "You're" and on "freeze.", with a whoosh into each
  // cut; no beat from "freeze." to "That's"; dings on "where", "roof." and the App Store card.
  cues: {
    hits: [...SHOTS.map(([at]) => at), W('n-1', 3), FREEZE].sort((a, b) => a - b),
    cuts: SHOTS.slice(1).map(([at]) => at),
    quiet: [[FREEZE, W('n-2', 4)]],
    dings: [GOES, W('n-3', 9), W('n-6', 3)],
    end: END('n-6') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
