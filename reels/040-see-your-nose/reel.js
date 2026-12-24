// "You can see your nose right now" (script.md), about 22 s with the voice: a light on his nose, then the view through your own
// eyes, with the side of your nose, blurred, at the edge of it. Your brain wipes it away, it comes back, and it won't leave (sorry). Then
// the same trick with your tongue and your jaw: muscles you never think about. FaceRep only in the last line.
// The explainer guy in 034's pictures: 01-front, 02-straight and 04-real-smile; his brows and eyes never lift. Your nose is
// page/kit/pov.js; the mouth X-ray is 035's (page/kit/mouth.js), the chewing muscle 036's.
// Render on the Mac: node reels/render.mjs reels/040-see-your-nose --stills
// Check here: node reels/check.mjs reels/040-see-your-nose
// Voice: voice.json (Gemini Puck). WORDS below are a guess until the voice is made: node reels/words.mjs <this folder> --write

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, clamp, endAtCuts, fontsReady, scanLine, toScreen } from '/page/explain.js';
import { hudTag } from '/page/scanfx/hud.js';
import { lens } from '/page/scanfx/lens.js';
import { muscle } from '/page/scanfx/muscle.js';
import { CYAN_RGB, xrayPicture } from '/page/scanfx/xray.js';
import { INK, RED_RGB, WHITE, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { picture, view, vignette } from '/page/kit/camera.js';
import { slamWords } from '/page/kit/titles.js';
import { movedBy } from '/page/kit/bumped.js';
import { SMILE, posed } from '/page/kit/posed.js';
import { mouthLens } from '/page/kit/mouth.js';
import { eyeView, ownNose } from '/page/kit/pov.js';
import { FRONT_SPOTS, MASSETER, PROFILE_SPOTS, ZYGO, faceBoxes, mirror } from '/page/kit/spots.js';
import { endCard } from '/page/kit/endcard.js';
import { looped } from '/page/kit/loop.js';

await fontsReady();

// ---- Timing (measured from the voice by reels/words.mjs) --------------------------------------------------------------
const WORDS = {
  'n-1': [["You",0.04,0.21],["can",0.21,0.39],["see",0.39,0.56],["your",0.56,0.77],["nose",0.77,1.06],["right",1.06,1.29],["now.",1.29,1.46]],
  'n-2': [["You",0.04,0.21],["always",0.21,0.56],["could.",0.56,0.79],["Your",1.21,1.42],["brain",1.42,1.65],["just",1.65,1.85],["hides",1.85,2.17],["it.",2.17,2.32]],
  'n-3': [["Now",0.04,0.21],["you",0.21,0.39],["can't",0.39,0.59],["stop",0.59,0.79],["seeing",0.79,1.06],["it.",1.06,1.2],["Sorry.",1.62,1.94]],
  'n-4': [["And",0.04,0.21],["your",0.21,0.42],["tongue?",0.42,0.77],["Now",1.19,1.36],["you",1.36,1.53],["can",1.53,1.71],["feel",1.71,1.91],["it",1.91,2.05],["too.",2.05,2.23]],
  'n-5': [["Put",0.04,0.21],["the",0.21,0.39],["tip",0.39,0.56],["where",0.56,0.88],["you",0.88,1.06],["say",1.06,1.23],["N.",1.23,1.26],["Better.",1.68,2.03]],
  'n-6': [["And",0.04,0.21],["your",0.21,0.42],["jaw:",0.42,0.59],["were",0.59,0.88],["you",0.88,1.06],["clenching?",1.06,1.49],["Let",1.91,2.08],["your",2.08,2.29],["teeth",2.29,2.52],["part.",2.52,2.72]],
  'n-7': [["You",0.04,0.21],["never",0.21,0.53],["think",0.53,0.77],["about",0.77,1.08],["those",1.08,1.4],["muscles.",1.4,1.78],["FaceRep",2.2,2.66],["does.",2.66,2.87],["Which",3.29,3.52],["one",3.52,3.78],["got",3.78,3.95],["you?",3.95,4.13]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-1': 0.25, 'n-2': 0.4, 'n-3': 0.55, 'n-4': 0.3, 'n-5': 0.35, 'n-6': 0.5 }, hold: 1.3 });
const LOOP = 0.3;

// ---- Pictures and cameras ---------------------------------------------------------------------------------------------
// 01-front is 864 x 1536 (k = 1.25 x zoom), 02-straight 720 x 1280 (k = 1.5 x zoom). near() keeps the mouth lens low.
const front = (z) => view(864, 1536, 433, 700, z), low = (z) => view(864, 1536, 433, 735, z);
const near = (z) => view(720, 1280, 470, 540, z);
const pushZ = (t, t0, d, z0, z1) => mix(z0, z1, eo((t - t0) / d));
const lit = (b) => `contrast(1.14) saturate(1.1) brightness(${b.toFixed(3)})`;

// ---- Shots ----------------------------------------------------------------------------------------------------------
const SHOTS = [[0, hook], [V['n-2'], hides], [V['n-3'], stays], [V['n-4'], tongue], [V['n-5'], tip], [V['n-6'], jaw], [V['n-7'], muscles], [W('n-7', 6) - 0.1, end]];
const FLASHED = [hides, tongue, jaw, muscles, end]; // the nose and the tongue go on without a cut
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;
const len = (i) => shotEnd(i) - SHOTS[i][0];

// 1. The cover and hook: him in the dark with a round light on his nose and rings going out from it. YOUR NOSE slams again
// on "nose".
const NOSE = W('n-1', 4), ON_NOSE = [434, 664, 118, 134];
const hookCam = (t) => front(pushZ(t, 0, len(0), 1.12, 1.2));
function hook(c, img, t) {
  const cam = hookCam(t), [x, y] = toScreen(ON_NOSE, cam), rx = ON_NOSE[2] * cam.k, ry = ON_NOSE[3] * cam.k;
  const oval = (g) => { c.beginPath(); c.ellipse(x, y, rx + g, ry + g, 0, 0, Math.PI * 2); };
  picture(c, img['01-front'], cam, lit(0.3));
  c.save();
  oval(0);
  c.clip();
  picture(c, img['01-front'], cam, lit(1.05));
  c.restore();
  vignette(c, 0.7);
  c.save();
  c.strokeStyle = c.shadowColor = CYAN;
  c.shadowBlur = 30;
  c.lineWidth = 9 + 6 * (t >= NOSE ? 1 - clamp((t - NOSE) / 0.4) : 0);
  oval(0);
  c.stroke();
  for (let i = 0; i < 3; i++) {
    const u = (t * 0.8 + i / 3) % 1;
    c.globalAlpha = 0.6 * (1 - u);
    c.lineWidth = 6 * (1 - u) + 1;
    oval(150 * u);
    c.stroke();
  }
  c.restore();
  slamWords(c, 'YOU CAN SEE', t, -1, { y: 338, size: 118, box: WHITE });
  slamWords(c, 'YOUR NOSE', t, t >= NOSE ? NOSE : -1, { y: 498, size: 140 });
}

// 2. Through your own eye: him in front of you and the side of your nose at the left, YOUR EYES SEE THIS. On "hides" a line wipes the
// nose away from the top down: YOUR BRAIN HIDES IT.
const ALWAYS = W('n-2', 1), BRAIN = W('n-2', 4), HIDES = W('n-2', 6);
const povCam = (t) => front(1 + 0.03 * smooth(t, V['n-2'], V['n-4']));
function hides(c, img, t) {
  const gone = smooth(t, HIDES, HIDES + 0.4), y = mix(500, 1560, gone);
  picture(c, img['01-front'], povCam(t));
  eyeView(c);
  c.save();
  if (gone > 0) { c.beginPath(); c.rect(0, y, 1080, 1920 - y); c.clip(); }
  if (gone < 1) ownNose(c, (t - V['n-2'] - 0.1) / 0.35);
  c.restore();
  if (gone > 0 && gone < 1) scanLine(c, y);
  if (t >= ALWAYS && t < HIDES) pointer(c, eo((t - ALWAYS) / 0.2));
  slamWords(c, 'YOUR EYES SEE THIS', t, V['n-2'], { y: 330, size: 96, box: WHITE });
  if (t >= BRAIN) slamWords(c, 'YOUR BRAIN HIDES IT', t, BRAIN, { y: 468, size: 96 });
}
function pointer(c, k) { // YOUR NOSE, with an arrow to it
  c.save();
  c.globalAlpha = k;
  c.strokeStyle = c.shadowColor = YELLOW;
  c.shadowBlur = 16;
  c.lineWidth = 11;
  c.lineCap = c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(640, 1384);
  c.lineTo(420, 1384);
  c.moveTo(470, 1340);
  c.lineTo(418, 1384);
  c.lineTo(470, 1428);
  c.stroke();
  c.restore();
  if (k > 0) hudTag(c, [790, 1384], 'YOUR NOSE', YELLOW, 44);
}

// 3. It comes back, bigger, and beats: CAN'T UNSEE IT. On "Sorry" the music stops and he grins.
const CANT = W('n-3', 2), SORRY = W('n-3', 6);
const grin = (t) => smooth(t, SORRY - 0.05, SORRY + 0.4);
function stays(c, img, t) {
  const beat = t < SORRY ? 0.05 * Math.abs(Math.sin((t - CANT) * Math.PI * 2)) : 0;
  picture(c, posed(img['01-front'], img['04-real-smile'], SMILE, grin(t)), povCam(t));
  eyeView(c);
  ownNose(c, (t - V['n-3']) / 0.3, { size: 1.16 + beat, solid: 0.97 });
  slamWords(c, "CAN'T UNSEE IT", t, CANT, { y: 338, size: 124, box: RED_LINE, color: WHITE });
  slamWords(c, 'SORRY', t, SORRY, { y: 496, size: 140 });
}

// 4 and 5. The mouth lens on his profile: the tongue lies low and moves a little (NOW YOU FEEL / YOUR TONGUE); on "N" the tip
// goes up to its spot behind the top teeth, and BETTER.
const FEEL = W('n-4', 3), TIP = W('n-5', 6), BETTER = W('n-5', 7), N_SPOT = [540, 552];
const tongueCam = (t) => near(mix(1.72, 1.9, smooth(t, V['n-4'], V['n-6'])));
function tongue(c, img, t) {
  const cam = tongueCam(t), b = 0.09 * (1 - Math.cos((t - V['n-4']) * 5));
  picture(c, img['02-straight'], cam);
  mouthLens(c, img['02-straight'], cam, t, clamp((t - V['n-4'] - 0.05) / 0.3), { tip: b, body: b * 0.6 }, RED_RGB);
  vignette(c);
  slamWords(c, 'AND YOUR TONGUE?', t, V['n-4'], { y: 330, size: 104, box: WHITE });
  slamWords(c, 'NOW YOU FEEL IT', t, FEEL, { y: 476, size: 112 });
}
function tip(c, img, t) {
  const cam = tongueCam(t), up = smooth(t, TIP, TIP + 0.25);
  const b = 0.09 * (1 - Math.cos((t - V['n-4']) * 5)) * (1 - up);
  picture(c, img['02-straight'], cam);
  mouthLens(c, img['02-straight'], cam, t, 1, { tip: Math.max(b, up), body: b * 0.6, front: up }, RED_RGB.map((v, i) => mix(v, CYAN_RGB[i], up)));
  const [x, y] = toScreen(N_SPOT, cam);
  c.save();
  c.strokeStyle = c.shadowColor = YELLOW;
  c.shadowBlur = 24;
  c.lineWidth = 8;
  c.globalAlpha = eo((t - W('n-5', 2)) / 0.2);
  c.beginPath();
  c.arc(x, y, (15 + 4 * Math.sin(t * 9)) * cam.k, 0, Math.PI * 2);
  c.stroke();
  c.restore();
  vignette(c);
  slamWords(c, 'TIP UP: SAY "N"', t, V['n-5'], { y: 330, size: 112, box: WHITE });
  slamWords(c, 'BETTER', t, BETTER, { y: 458, size: 100, box: CYAN });
}

// 6. The chewing muscles, tight and red (CLENCHING?); on "Let" they let go and turn cyan: TEETH APART.
const CLENCH = W('n-6', 5), LET = W('n-6', 6), PART = W('n-6', 8), SPOT = [215, 792];
const jawCam = (t) => low(t < LET ? pushZ(t, V['n-6'], LET - V['n-6'], 1.2, 1.32) : mix(1.32, 1.22, eo((t - LET) / 0.8)));
function jaw(c, img, t) {
  const cam = jawCam(t), go = smooth(t, LET, LET + 0.7), k = (0.82 + 0.18 * Math.cos((t - V['n-6']) * 9)) * (1 - go);
  const ring = RED_RGB.map((v, i) => mix(v, CYAN_RGB[i], go)), P = (p) => toScreen(p, cam);
  picture(c, img['01-front'], cam);
  [MASSETER[0], mirror(MASSETER[0])].forEach((line, i) => lens(c, P(i ? mirror([SPOT])[0] : SPOT), 92 * cam.k, clamp((t - V['n-6'] - 0.05) / 0.3), t + i, {
    show: (cc) => xrayPicture(cc, img['01-front'], cam),
    inside: (cc) => muscle(cc, line.map(P), MASSETER[1].map((w) => w * cam.k), k),
    ring,
  }));
  vignette(c);
  if (t < LET) {
    slamWords(c, 'AND YOUR JAW?', t, V['n-6'], { y: 330, size: 112, box: WHITE });
    slamWords(c, 'CLENCHING?', t, CLENCH, { y: 474, size: 114, box: RED_LINE, color: WHITE });
  } else {
    slamWords(c, 'LET GO', t, LET, { y: 330, size: 124, box: WHITE });
    slamWords(c, 'TEETH APART', t, PART, { y: 482, size: 124, box: CYAN });
  }
}

// 7. All of it at once: his X-ray with the smile and chewing muscles lighting up one after another.
const LIGHTS = [0, 1, 2, 3].map((i) => mix(V['n-7'] + 0.1, W('n-7', 5), i / 3));
const muscleCam = (t) => front(pushZ(t, V['n-7'], len(6), 1.04, 1.14));
function muscles(c, img, t) {
  const cam = muscleCam(t);
  xrayPicture(c, img['01-front'], cam);
  const all = [[MASSETER, 0], [ZYGO, 0], [ZYGO, 1], [MASSETER, 1]];
  all.forEach(([[line, widths], other], i) => {
    const s = t - LIGHTS[i], pts = (other ? mirror(line) : line).map((p) => toScreen(p, cam)), ws = widths.map((w) => w * cam.k);
    c.save();
    c.shadowColor = s >= 0 ? 'rgba(255, 90, 79, 0.95)' : 'transparent';
    c.shadowBlur = 40;
    muscle(c, pts, ws, s < 0 ? 0 : 0.6 + 0.4 * Math.cos(s * 7), { alpha: s < 0 ? 0.25 : 1 });
    c.restore();
  });
  vignette(c);
  slamWords(c, 'MUSCLES YOU', t, V['n-7'], { y: 330, size: 112, box: WHITE });
  slamWords(c, 'NEVER THINK ABOUT', t, W('n-7', 1), { y: 474, size: 104 });
}

// 8. The App Store card (021's): the first time the app is seen.
function end(c, img, t) {
  endCard(c, t, img.icon, img['02-straight'], { cardAt: W('n-7', 6), wordsAt: W('n-7', 6) });
  slamWords(c, 'NOSE, TONGUE OR JAW?', t, W('n-7', 8), { y: 300, size: 88 });
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ['You can *see*', 'your *nose*', '*right now.*'],
  'n-2': ['You *always*', 'could.', 'Your *brain*', 'just *hides* it.'],
  'n-3': ["Now you *can't*", '*stop seeing* it.', '*Sorry.*'],
  'n-4': ['And your', '*tongue?*', 'Now you can', '*feel it* too.'],
  'n-5': ['Put the *tip*', 'where you', '*say N.*', '*Better.*'],
  'n-6': ['And your *jaw:*', 'were you', '*clenching?*', 'Let your', '*teeth part.*'],
  'n-7': ['You *never*', 'think about', 'those *muscles.*', '*FaceRep* does.', '*Which one*', 'got you?'],
}, WORDS, V), SHOTS.map(([at]) => at));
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
const CAMS = new Map([[hook, hookCam], [hides, povCam], [stays, povCam], [jaw, jawCam], [muscles, muscleCam]]);
const smiled = (k) => Object.fromEntries(Object.entries(FRONT_SPOTS).map(([n, [x0, y0, x1, y1]]) => [n, [...movedBy(SMILE, [x0, y0], k), ...movedBy(SMILE, [x1, y1], k)]]));
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i];
  let face;
  if (shot === end) face = faceBoxes({ fx: 0, fy: 0, sx: (1080 - 670) / 2, sy: 230, k: 670 / 720 }, PROFILE_SPOTS); // endCard's picture
  else if (shot === tongue || shot === tip) face = faceBoxes(tongueCam(t), PROFILE_SPOTS);
  else face = faceBoxes(CAMS.get(shot)(t), smiled(shot === stays ? grin(t) : 0));
  return { shot: shot.name, start, end: shotEnd(i), face };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['01-front', '02-straight', '04-real-smile'],
  stills: [0, NOSE + 0.3, ALWAYS + 0.3, BRAIN + 0.25, HIDES + 0.2, END('n-2'), CANT + 0.4, SORRY + 0.5, W('n-4', 2) + 0.2, FEEL + 0.4, W('n-5', 2) + 0.3, TIP + 0.2, BETTER + 0.3,
    CLENCH + 0.3, LET + 0.25, PART + 0.4, W('n-7', 2), W('n-7', 5) + 0.2, W('n-7', 9) + 0.2].map(round2),
  // For page/sound.js: hits on the cover, "nose", "can't", the tongue, the jaw and the card; a scratch and no beat on "Sorry";
  // dings on "Better", the letting go and the card.
  cues: {
    hits: [0, NOSE, HIDES, CANT, FEEL, CLENCH, ...LIGHTS],
    cuts: SHOTS.filter(([, s]) => FLASHED.includes(s)).map(([at]) => at),
    dings: [BETTER, PART, W('n-7', 6)],
    scratches: [SORRY - 0.12],
    quiet: [[SORRY - 0.12, V['n-4']]],
    end: END('n-7') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
