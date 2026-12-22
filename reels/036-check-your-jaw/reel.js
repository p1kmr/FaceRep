// "You're not relaxed. Check your jaw" (script.md), about 19.9 s with the voice: most people watching are holding their
// jaw tight right now. The reel catches it (red, tight, fast), then lets it go: teeth apart, lips closed, shoulders down,
// slow circles with light pressure, breathe out (cyan, slow, calm). Jaw Release in FaceRep only at the end.
// The explainer guy: 01-front and 02-straight in art/. Nothing new painted: the lenses, the loose jaw (his own pixels
// moved by RELAX), the fingertips and the breath rings are code on his pictures. The look, every position, size, colour
// and camera is target/layout.js (the approved stills in target/); this file adds the motion in build.md.
// Render on the Mac: node reels/render.mjs reels/036-check-your-jaw --stills
// Check here: node reels/check.mjs reels/036-check-your-jaw
// Voice: voice.json (Gemini Puck), already made into voice/. WORDS below are measured by reels/words.mjs on that take.

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, caption, captions, chip, clamp, endAtCuts, fontsReady, toScreen } from '/page/explain.js';
import { hudTag } from '/page/scanfx/hud.js';
import { lens } from '/page/scanfx/lens.js';
import { muscle } from '/page/scanfx/muscle.js';
import { CYAN_RGB, rgba, xrayPicture } from '/page/scanfx/xray.js';
import { INK, RED_RGB, WHITE, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { picture, view, vignette } from '/page/kit/camera.js';
import { slamWords } from '/page/kit/titles.js';
import { bumped, movedBy } from '/page/kit/bumped.js';
import { FRONT_SPOTS, PROFILE_SPOTS, faceBoxes, mirror } from '/page/kit/spots.js';
import { endCard } from '/page/kit/endcard.js';
import { looped } from '/page/kit/loop.js';

await fontsReady();

// ---- Timing (measured from the voice by reels/words.mjs) --------------------------------------------------------------
const WORDS = {
  'n-1': [["You're", 0.03, 0.15], ["not", 0.15, 0.53], ["relaxed.", 0.53, 1.31], ["Check", 1.59, 1.8], ["your", 1.8, 1.9], ["jaw.", 1.9, 2.15]],
  'n-2': [["Are", 0.03, 0.24], ["you", 0.24, 0.56], ["clenching,", 0.56, 1.32], ["right", 1.74, 1.9], ["now?", 1.9, 2.2]],
  'n-3': [["Let", 0.03, 0.2], ["your", 0.2, 0.3], ["teeth", 0.3, 0.57], ["part.", 0.57, 0.89], ["Lips", 1.21, 1.43], ["closed.", 1.43, 2.13], ["Shoulders", 2.34, 2.71], ["down.", 2.71, 2.93]],
  'n-4': [["Now,", 0.04, 0.41], ["fingertips", 0.41, 1.16], ["on", 1.16, 1.3], ["your", 1.3, 1.41], ["jaw", 1.41, 1.6], ["muscle.", 1.6, 1.97], ["Slow", 2.4, 2.71], ["circles.", 2.71, 3.28], ["Light", 3.67, 3.86], ["pressure.", 3.86, 4.19]],
  'n-5': [["Breathe", 0.03, 0.57], ["out", 0.57, 0.92], ["slowly.", 0.92, 1.4]],
  'n-6': [["That's", 0.03, 0.31], ["Jaw", 0.31, 0.53], ["Release,", 0.53, 1.1], ["in", 1.1, 1.23], ["FaceRep.", 1.23, 1.78], ["Were", 2.17, 2.25], ["you", 2.25, 2.36], ["clenching?", 2.36, 2.73]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-2': 0.6, 'n-3': 0.3, 'n-4': 0.5, 'n-5': 0.5 }, hold: 1.3 });
const LOOP = 0.3;

// ---- Pictures, cameras and marks (target/layout.js) --------------------------------------------------------------------
// 01-front is 864 x 1536 (k = 1.25 x zoom). low() centres a little lower, on his jaw; letGo() lower still.
const front = (z) => view(864, 1536, 433, 700, z), low = (z = 1.3) => view(864, 1536, 433, 735, z), letGo = (z) => view(864, 1536, 433, 805, z);
// A push from z0 to z1 over the shot (t0 its start, d its length), easing out.
const pushZ = (t, t0, d, z0, z1) => mix(z0, z1, eo((t - t0) / d));
// The chewing muscle at the back of each cheek (021's points on 01-front) and its lens; PRESS: where the fingertips go round.
const MASSETER = [[[226, 700], [214, 790], [206, 885]], [58, 74, 62]], SPOT = [215, 792], PRESS = [252, 790];
// His jaw hangs a little (lips still closed) and his shoulders drop. bumped() keeps a cache per bump list: made once
// here, always given img['01-front'].
const RELAX = [[433, 985, 190, 95, 0, -13], [433, 880, 130, 50, 0, -5], [120, 1330, 190, 120, 0, -26], [746, 1330, 190, 120, 0, -26]];
const loose = (img, q) => bumped(img['01-front'], RELAX, q);
// The two lenses: k is how hard the muscle works (1 clenched, 0 loose), ring the lens's colour; glow > 0 adds a bright halo.
function jawLenses(c, pic, cam, t, k, ring, glow = 0) {
  const P = (p) => toScreen(p, cam);
  [MASSETER[0], mirror(MASSETER[0])].forEach((line, i) => {
    const at = P(i ? mirror([SPOT])[0] : SPOT), R = 92 * cam.k;
    lens(c, at, R, 1, t + i, { show: (cc) => xrayPicture(cc, pic, cam), inside: (cc) => muscle(cc, line.map(P), MASSETER[1].map((w) => w * cam.k), k), ring });
    if (glow <= 0) return;
    c.save();
    c.strokeStyle = c.shadowColor = rgba(ring, glow);
    c.shadowBlur = 40;
    c.lineWidth = 10;
    c.beginPath();
    c.arc(...at, R + 10, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  });
}
// Three fingertips going round on each jaw muscle, as soft pads with a trail: turn is how many circles so far.
function fingers(c, cam, turn, on = 1) {
  for (const m of [0, 1]) {
    const [cx, cy] = toScreen(m ? mirror([PRESS])[0] : PRESS, cam), R = 24 * cam.k, dir = m ? -1 : 1;
    c.save();
    c.globalAlpha = on;
    c.strokeStyle = c.shadowColor = CYAN;
    c.shadowBlur = 16;
    c.lineWidth = 8;
    c.lineCap = 'round';
    c.setLineDash([16, 18]);
    c.beginPath();
    c.arc(cx, cy, R + 30 * cam.k, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);
    const a = dir * turn * Math.PI * 2 - Math.PI / 2, ox = cx + R * Math.cos(a), oy = cy + R * Math.sin(a);
    for (const [dx, dy] of [[0, -32], [0, 0], [0, 32]]) { // index, middle and ring fingertip
      const x = ox + dx * cam.k, y = oy + dy * cam.k, r = 17 * cam.k;
      const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
      g.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
      g.addColorStop(1, 'rgba(160, 235, 242, 0.92)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  }
}
// One line of the checklist: a dark pill with a cyan tick; k 0 to 1 pops it in.
function tick(c, str, y, k) {
  if (k <= 0) return;
  c.save();
  c.translate(540, y);
  c.scale(0.85 + 0.15 * k, 0.85 + 0.15 * k);
  c.globalAlpha = clamp(k * 1.5);
  c.fillStyle = 'rgba(6, 16, 28, 0.86)';
  c.beginPath();
  c.roundRect(-330, -52, 660, 104, 30);
  c.fill();
  c.strokeStyle = c.shadowColor = CYAN;
  c.shadowBlur = 14;
  c.lineWidth = 13;
  c.lineCap = c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(-284, 2); c.lineTo(-262, 26); c.lineTo(-222, -24);
  c.stroke();
  c.shadowBlur = 0;
  c.fillStyle = WHITE;
  c.font = '64px Anton';
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText(str, -180, 4);
  c.restore();
}
// Slow breath rings from his mouth: k 0 to 1 over the breath.
function breath(c, cam, k) {
  const [x, y] = toScreen([433, 850], cam);
  for (let i = 0; i < 3; i++) {
    const u = clamp(k * 1.4 - i * 0.2);
    if (u <= 0 || u >= 1) continue;
    c.save();
    c.globalAlpha = 0.85 * (1 - u);
    c.strokeStyle = c.shadowColor = CYAN;
    c.shadowBlur = 20;
    c.lineWidth = 9;
    c.beginPath();
    c.ellipse(x, y + 330 * u, 90 + 300 * u, 30 + 95 * u, 0, 0.08 * Math.PI, 0.92 * Math.PI);
    c.stroke();
    c.restore();
  }
}

// ---- Shots ----------------------------------------------------------------------------------------------------------
const SHOTS = [[0, hook], [V['n-2'], clenching], [V['n-3'], letItGo], [V['n-4'], circles], [V['n-5'], breatheOut], [V['n-6'], card]];
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;
const len = (i) => shotEnd(i) - SHOTS[i][0];

// The camera of each shot at t (also for check()).
const hookCam = (t) => front(pushZ(t, 0, len(0), 1.06, 1.16));
const clenchCam = (t) => { const lt = t - V['n-2']; return low(lt < 0.5 ? mix(1.2, 1.35, eo(lt / 0.5)) : mix(1.35, 1.38, clamp((lt - 0.5) / (len(1) - 0.5)))); };
const letGoCam = (t) => letGo(pushZ(t, V['n-3'], len(2), 1.12, 1.05));
const circlesCam = (t) => low(pushZ(t, V['n-4'], len(3), 1.24, 1.32));
const breatheCam = (t) => front(pushZ(t, V['n-5'], len(4), 1.08, 1.0));
// The letting go: from "teeth" the muscle eases off and his jaw hangs, both over 0.7 s.
const GO = W('n-3', 2), goneAt = (t) => smooth(t, GO, GO + 0.7);
const AGAIN = W('n-1', 3); // CHECK YOUR JAW slams again here, with a shake and the rings glowing

// 1. The cover and hook: the lenses open from frame 1, red, the chewing muscle tight and pulsing twice a second. Both
// titles from frame 1; on "Check" CHECK YOUR JAW slams again, the frame shakes for 0.15 s and the rings glow.
function hook(c, img, t) {
  const cam = hookCam(t), pic = img['01-front'], s = t - AGAIN;
  c.save();
  if (s >= 0 && s < 0.15) c.translate(8 * Math.sin(s * 170) * (1 - s / 0.15), 8 * Math.cos(s * 130) * (1 - s / 0.15));
  picture(c, pic, cam);
  jawLenses(c, pic, cam, t, 0.9 + 0.1 * Math.cos(t * 4 * Math.PI), RED_RGB, s >= 0 ? 0.9 * (1 - clamp(s / 0.5)) : 0);
  vignette(c);
  c.restore();
  // layout.js has y 300 and 446: 30 px down so the cover passes the 3:4 crop check
  slamWords(c, "YOU'RE NOT RELAXED", t, -1, { y: 330, size: 100 });
  slamWords(c, 'CHECK YOUR JAW', t, s >= 0 ? AGAIN : -1, { y: 476, size: 112, box: WHITE });
}

// 2. Clenching: on from the hook with no flash, lower and closer; the muscle pulses harder and slower, and keeps pulsing
// through the gap after the voice while the viewer checks.
function clenching(c, img, t) {
  const cam = clenchCam(t), pic = img['01-front'];
  picture(c, pic, cam);
  jawLenses(c, pic, cam, t, 0.8 + 0.2 * Math.cos((t - V['n-2']) * 2.5 * Math.PI), RED_RGB);
  vignette(c);
  slamWords(c, 'CLENCHING?', t, W('n-2', 2), { y: 290, size: 148, box: RED_LINE, color: WHITE });
  slamWords(c, 'RIGHT NOW?', t, W('n-2', 3), { y: 452, size: 100 });
  if (t >= V['n-2'] + 0.2) hudTag(c, [330, 1400], 'CHEWING MUSCLE: ON', RED_LINE, 34);
}

// 3. Let it go: on "teeth" the muscle lets go and the rings turn from red to cyan while his jaw hangs and his shoulders
// drop; the checklist ticks pop in on "part.", "closed." and "down.".
function letItGo(c, img, t) {
  const cam = letGoCam(t), q = goneAt(t), pic = loose(img, q), ring = RED_RGB.map((v, i) => mix(v, CYAN_RGB[i], q));
  picture(c, pic, cam);
  jawLenses(c, pic, cam, t, 1 - q, ring);
  vignette(c);
  slamWords(c, 'LET IT GO', t, W('n-3', 0), { y: 300, size: 136, box: CYAN });
  // layout.js has y 1236, 1348 and 1460: 24 px up, so the last pill stays clear of the caption
  tick(c, 'TEETH APART', 1212, eo((t - W('n-3', 3)) / 0.2));
  tick(c, 'LIPS CLOSED', 1324, eo((t - W('n-3', 5)) / 0.2));
  tick(c, 'SHOULDERS DOWN', 1436, eo((t - W('n-3', 7)) / 0.2));
}

// 4. Circles: his jaw loose, the fingertips come in on "fingertips" and go round slowly (one circle every 1.6 s, both
// sides mirrored) to the end of the shot. The safety chip is on screen for the whole shot.
function circles(c, img, t) {
  const cam = circlesCam(t), from = W('n-4', 1);
  picture(c, loose(img, 1), cam);
  if (t >= from) fingers(c, cam, (t - from) / 1.6, eo((t - from) / 0.3));
  vignette(c);
  slamWords(c, 'SLOW CIRCLES', t, W('n-4', 6), { y: 300, size: 132 });
  slamWords(c, 'LIGHT PRESSURE', t, W('n-4', 8), { y: 456, size: 100, box: WHITE });
  chip(c, t, [[V['n-4'] + 0.1, 'JAW PAIN OR CLICKING? SKIP THIS ONE']], { x: 510, y: 1455, size: 30 });
}

// 5. Breathe out: the calm shot, pulling back, no beat and nothing pulsing; the breath rings go slowly down from his mouth.
function breatheOut(c, img, t) {
  const cam = breatheCam(t), a = W('n-5', 0);
  picture(c, loose(img, 1), cam);
  breath(c, cam, clamp((t - a) / (V['n-6'] - 0.1 - a)));
  vignette(c);
  slamWords(c, 'BREATHE OUT', t, a, { y: 300, size: 132, box: CYAN });
}

// 6. The App Store card (021's): the first time the app is seen.
function card(c, img, t) {
  endCard(c, t, img.icon, img['02-straight'], { cardAt: W('n-6', 4), wordsAt: V['n-6'] + 0.1 });
  slamWords(c, 'WERE YOU CLENCHING?', t, W('n-6', 5), { y: 300, size: 88 });
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ["You're *not*", '*relaxed.*', 'Check your *jaw.*'],
  'n-2': ['Are you', '*clenching,*', '*right now?*'],
  'n-3': ['Let your *teeth*', '*part.*', 'Lips *closed.*', 'Shoulders *down.*'],
  'n-4': ['Now, *fingertips*', 'on your *jaw muscle.*', '*Slow* circles.', '*Light* pressure.'],
  'n-5': ['*Breathe out*', 'slowly.'],
  'n-6': ["That's *Jaw Release,*", 'in *FaceRep.*', 'Were you *clenching?*'],
}, WORDS, V), SHOTS.map(([at]) => at));
const CAPTION = { y: 1545, size: 86 };

// The cuts with a flash: the ones the sound marks as cuts (none into clenching, none into the calm breathing shot).
const FLASHED = [letItGo, circles, card];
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
const CAMS = [hookCam, clenchCam, letGoCam, circlesCam, breatheCam];
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i], end = shotEnd(i);
  let face;
  if (shot === card) face = faceBoxes({ fx: 0, fy: 0, sx: (1080 - 670) / 2, sy: 230, k: 670 / 720 }, PROFILE_SPOTS); // endCard's picture
  else { // the front spots, moved with his loose jaw
    const q = i < 2 ? 0 : shot === letItGo ? goneAt(t) : 1, m = (p) => movedBy(RELAX, p, q);
    const spots = Object.fromEntries(Object.entries(FRONT_SPOTS).map(([n, [x0, y0, x1, y1]]) => [n, [...m([x0, y0]), ...m([x1, y1])]]));
    face = faceBoxes(CAMS[i](t), spots);
  }
  return { shot: shot.name, start, end, face };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['01-front', '02-straight'],
  stills: [0, 1.0, 1.9, 3.4, 4.9, 5.7, 6.8, 8.6, 9.8, 11.7, 13.3, 14.7, 18.6].map(round2),
  // For page/sound.js: hits on the cover, "Check", clenching, "right", let it go, circles and the card; whooshes into let
  // it go, circles and the card; no beat in the breathing shot; dings on the three ticks and the App Store card.
  cues: {
    hits: [0, AGAIN, V['n-2'], W('n-2', 3), V['n-3'], V['n-4'], V['n-6']],
    cuts: [V['n-3'], V['n-4'], V['n-6']],
    quiet: [[V['n-5'], V['n-6']]],
    dings: [W('n-3', 3), W('n-3', 5), W('n-3', 7), W('n-6', 4)],
    end: END('n-6') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
