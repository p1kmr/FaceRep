// "You've never seen your real face" (script.md), about 26 s with the voice: in the bathroom mirror he looks good, then someone
// takes a bad photo of him (not flipped, a flash, the phone too close) and he can't believe it. Then the kind part: you don't
// look bad, you're just not used to you. FaceRep only on the card.
// The explainer guy with his head turned (019's turn; his front face is so even that flipping it shows nothing): in the mirror
// he looks right, in real life left. reels/mirror.py made the reflection, the back of his head and the bad photo out of the
// pictures we have. Then 01-front, 034's real smile, and 02-straight on the card. His brows and eyes never lift.
// Render on the Mac: node reels/render.mjs reels/037-mirror-face --stills
// Check here: node reels/check.mjs reels/037-mirror-face
// Voice: voice.json (Gemini Puck). Every time below comes from WORDS: after recording, node reels/words.mjs
// reels/037-mirror-face --write puts the real times in, and nothing else has to change.

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, chip, clamp, endAtCuts, fontsReady } from '/page/explain.js';
import { GRADE, INK, WHITE, eb, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { picture, view, vignette } from '/page/kit/camera.js';
import { backdrop, card, cardCam, flipped, pill } from '/page/kit/cards.js';
import { slamWords } from '/page/kit/titles.js';
import { movedBy } from '/page/kit/bumped.js';
import { SMILE, posed } from '/page/kit/posed.js';
import { bathroom } from '/page/kit/bathroom.js';
import { FRONT_SPOTS, PROFILE_SPOTS, faceBoxes } from '/page/kit/spots.js';
import { endCard } from '/page/kit/endcard.js';
import { looped } from '/page/kit/loop.js';

await fontsReady();

// ---- Timing (reels/words.mjs --write) ---------------------------------------------------------------------------------
const WORDS = {
  'n-1': [["You've",0.04,0.36],["never",0.36,0.68],["seen",0.68,0.88],["your",0.88,1.08],["real",1.08,1.29],["face.",1.29,1.58]],
  'n-2': [["The",0.04,0.21],["mirror",0.21,0.56],["flips",0.56,0.79],["it.",0.79,0.94],["Every",1.36,1.77],["morning.",1.77,2.14],["Your",2.56,2.77],["whole",2.77,3.08],["life.",3.08,3.37]],
  'n-3': [["Then",0.04,0.24],["someone",0.24,0.71],["takes",0.71,1.03],["a",1.03,1.14],["photo.",1.14,1.46],["Not",1.88,2.06],["flipped.",2.06,2.43],["Bad",2.85,3.03],["light.",3.03,3.26],["Phone",3.68,4],["too",4,4.17],["close.",4.17,4.49]],
  'n-4': [["And",0.04,0.21],["you",0.21,0.39],["think:",0.39,0.62],["that's",0.62,0.85],["what",0.85,1.06],["I",1.06,1.17],["look",1.17,1.37],["like?",1.37,1.66]],
  'n-5': [["In",0.04,0.19],["one",0.19,0.45],["study,",0.45,0.77],["people",0.92,1.26],["picked",1.26,1.61],["their",1.61,1.84],["mirror",1.84,2.19],["face.",2.19,2.48],["Their",2.9,3.13],["friends",3.13,3.42],["picked",3.42,3.77],["the",3.77,3.95],["real",3.95,4.15],["one.",4.15,4.41]],
  'n-6': [["So",0.04,0.19],["you",0.19,0.36],["don't",0.36,0.56],["look",0.56,0.77],["bad.",0.77,0.94],["You're",1.36,1.68],["just",1.68,1.88],["not",1.88,2.06],["used",2.06,2.35],["to",2.35,2.49],["you.",2.49,2.66]],
  'n-7': [["Training",0.04,0.45],["that",0.45,0.65],["face?",0.65,0.94],["That's",1.36,1.59],["FaceRep.",1.59,2.06],["Mirror",2.48,2.82],["you,",2.82,3],["or",3.15,3.29],["photo",3.29,3.61],["you?",3.61,3.78]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-1': 0.15, 'n-2': 0.2, 'n-3': 0.2, 'n-4': 0.45, 'n-5': 0.25, 'n-6': 0.3 }, hold: 1.4 });
const LOOP = 0.3;

// ---- The two of him -------------------------------------------------------------------------------------------------------
// As the mirror shows him (04-turn: he looks right) and as he is (left). Side by side they look at each other.
const mirrored = (img) => img['04-turn'], real = (img) => flipped(img['04-turn']);

// ---- The bathroom mirror ----------------------------------------------------------------------------------------------
// His reflection in it at camera 1; mirrorCam(z) is where it lands on screen (the scene grows from (540, 1060)).
const HIM = { fx: 433, fy: 640, sx: 590, sy: 1085, k: 0.9 };
const mirrorCam = (z) => ({ ...HIM, sx: 540 + (HIM.sx - 540) * z, sy: 1060 + (HIM.sy - 1060) * z, k: HIM.k * z });
// turn -1: his reflection; 1: him the right way round; in between he's turning over. label: a pill that turns with him.
function mirrorShot(c, img, z, { turn = -1, lit = 1, glint = -1, label = null, back = false } = {}) {
  const over = Math.abs(turn) < 0.02 ? 0.02 : turn;
  bathroom(c, {
    z, lit, glint, back: back ? { pic: img['06-back'], x: 205, y: 1165, k: 1 } : null,
    him: (cc) => {
      cc.save();
      cc.translate(540, 0);
      cc.scale(-over, 1);
      cc.translate(-540, 0);
      picture(cc, img['05-reflection'], HIM, `contrast(1.06) brightness(${1 - 0.5 * (1 - Math.abs(turn))})`);
      cc.restore();
    },
  });
  if (!label) return;
  c.save();
  c.translate(540, 0);
  c.scale(over, 1);
  c.translate(-540, 0);
  pill(c, label, 540, 1560, { size: 66, bg: turn < 0 ? CYAN : YELLOW, fg: INK });
  c.restore();
}

// ---- Small drawings -----------------------------------------------------------------------------------------------------
// A round tick, popping in from `at`.
function tick(c, t, at, x, y, color, r = 58) {
  if (t < at) return;
  const s = eb((t - at) / 0.28);
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.fillStyle = c.shadowColor = color;
  c.shadowBlur = 30;
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fill();
  c.shadowBlur = 0;
  c.strokeStyle = INK;
  c.lineWidth = r * 0.24;
  c.lineCap = c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(-r * 0.42, r * 0.02);
  c.lineTo(-r * 0.1, r * 0.34);
  c.lineTo(r * 0.44, -r * 0.32);
  c.stroke();
  c.restore();
}

// ---- Shots ----------------------------------------------------------------------------------------------------------------
const SHOTS = [[0, hook], [V['n-2'], flips], [V['n-3'], photo], [V['n-4'], shock], [V['n-5'], study], [V['n-6'], kind], [V['n-7'], end]];
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;
const push = (t, i, z0, z1) => mix(z0, z1, eo((t - SHOTS[i][0]) / (shotEnd(i) - SHOTS[i][0])));

// 1. The cover and hook: him at the bathroom mirror, seen from behind, looking good in it. YOUR REAL FACE slams again on
// "real" while a band of light crosses the glass.
const hookZ = (t) => push(t, 0, 1, 1.05);
const REAL = W('n-1', 4);
function hook(c, img, t) {
  mirrorShot(c, img, hookZ(t), { back: true, glint: (t - REAL) / 0.7 });
  slamWords(c, "YOU'VE NEVER SEEN", t, -1, { y: 330, size: 108, box: WHITE });
  slamWords(c, 'YOUR REAL FACE', t, t >= REAL ? REAL : -1, { y: 484, size: 124 });
}

// 2. The flip, closer: the lamp off, him the right way round, labelled REAL YOU. On "flips" he turns over in 0.45 s, the lamp
// comes on and both the label and FLIPS IT end up backwards. Then every morning: a counter runs to 7,300 (20 years of them).
const flipsZ = (t) => push(t, 1, 1.05, 1.1);
const TURN = W('n-2', 2), MORNING = W('n-2', 4), LIFE = W('n-2', 6), DAYS = 7300;
const turnAt = (t) => Math.cos(Math.PI * smooth(t, TURN, TURN + 0.45));
function flips(c, img, t) {
  const turn = turnAt(t);
  mirrorShot(c, img, flipsZ(t), { turn, lit: smooth(t, TURN + 0.2, TURN + 0.45), label: t < MORNING ? 'REAL YOU' : null, glint: (t - MORNING) / 0.8 });
  if (t < MORNING) {
    slamWords(c, 'THE MIRROR', t, W('n-2', 1), { y: 330, size: 116, box: WHITE });
    c.save();
    c.translate(540, 0);
    c.scale(Math.abs(turn) < 0.02 ? 0.02 : turn, 1);
    c.translate(-540, 0);
    slamWords(c, 'FLIPS IT', t, TURN, { y: 484, size: 132, box: CYAN });
    c.restore();
    return;
  }
  slamWords(c, 'EVERY MORNING', t, MORNING, { y: 330, size: 116, box: WHITE });
  if (t >= LIFE) {
    const n = Math.round(mix(1, DAYS, smooth(t, LIFE, END('n-2'))));
    slamWords(c, `${n.toLocaleString('en-US')} TIMES`, t, LIFE, { y: 484, size: 124 });
  }
}

// 3. The photo: a flash, and a print of the bad photo drops in. NOT FLIPPED, BAD LIGHT and TOO CLOSE slam one after another
// on their words; each knocks the print the other way, and on TOO CLOSE the picture in it comes closer.
const PRINT = [160, 582, 760, 880], INSIDE = [200, 622, 680, 690];
const FAULTS = [[W('n-3', 5), 'NOT FLIPPED'], [W('n-3', 7), 'BAD LIGHT'], [W('n-3', 9), 'TOO CLOSE']];
const faultAt = (t) => FAULTS.findLastIndex(([at]) => t >= at);
const shows = (t) => ({ k: mix(0.95, 1.2, eb((t - FAULTS[2][0]) / 0.3)), fy: 660 });
const TIPS = [-3, 3, -2.5, 2];
function tip(t) {
  const n = faultAt(t);
  return n < 0 ? mix(-9, TIPS[0], eb((t - V['n-3']) / 0.35)) : mix(TIPS[n], TIPS[n + 1], eb((t - FAULTS[n][0]) / 0.25));
}
function photo(c, img, t) {
  backdrop(c, img['01-front']);
  const s = t - V['n-3'], z = mix(1.25, 1, eo(s / 0.3)), n = faultAt(t);
  c.save();
  c.translate(540, 1022);
  c.rotate((tip(t) * Math.PI) / 180);
  c.scale(z, z);
  c.translate(-540, -1022);
  c.shadowColor = 'rgba(0, 0, 0, 0.65)';
  c.shadowBlur = 60;
  c.shadowOffsetY = 24;
  c.fillStyle = '#F6F4EF';
  c.fillRect(...PRINT);
  c.shadowColor = 'transparent';
  c.save();
  c.beginPath();
  c.rect(...INSIDE);
  c.clip();
  picture(c, img['07-bad-photo'], cardCam(INSIDE, shows(t)), 'none');
  c.restore();
  c.fillStyle = INK;
  c.font = '74px Anton';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('YOU, IN A PHOTO', 540, 1388);
  c.restore();
  slamWords(c, 'THEN: A PHOTO', t, V['n-3'], { y: 330, size: 124 });
  if (n >= 0) slamWords(c, FAULTS[n][1], t, FAULTS[n][0], { y: 484, size: 120, box: RED_LINE, color: WHITE });
  if (s < 0.25) { // the camera's flash, once
    c.fillStyle = `rgba(255, 255, 255, ${0.85 * (1 - s / 0.25)})`;
    c.fillRect(0, 0, 1080, 1920);
  }
}

// 4. The shock: how he looks to himself in the mirror and in that photo, side by side. On "that's" the photo gets a red ring and
// a small shake.
const LEFT = [36, 570, 494, 750], RIGHT = [550, 570, 494, 750], SIDE = { k: 0.74, fy: 620 };
const L_AT = { ...SIDE, fx: 405 }, R_AT = { ...SIDE, fx: 459 }; // his turned face in the middle of each card
const BAD_AT = { k: 0.74, fy: 670, fx: 433 };
const THAT = W('n-4', 3);
let seen = null;
function asSeen(img) { // the bathroom mirror as a still picture, for the left card
  if (!seen) {
    seen = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 });
    mirrorShot(seen.getContext('2d'), img, 1);
  }
  return seen;
}
function shock(c, img, t) {
  const at = V['n-4'], q = smooth(t, THAT, THAT + 0.2), s = t - THAT;
  const rise = (d) => 60 * (1 - eo((t - at - d) / 0.25)), shake = s > 0 && s < 0.4 ? 9 * Math.sin(s * 70) * (1 - s / 0.4) : 0;
  const l = [LEFT[0], LEFT[1] + rise(0), LEFT[2], LEFT[3]], r = [RIGHT[0] + shake, RIGHT[1] + rise(0.08), RIGHT[2], RIGHT[3]];
  backdrop(c, img['01-front']);
  card(c, asSeen(img), l, { k: 0.8, fx: 655, fy: 1035 }, { ring: CYAN, dim: 0.35 * q, filter: 'none' });
  card(c, img['07-bad-photo'], r, BAD_AT, { ring: RED_LINE, glow: q, filter: 'none' });
  pill(c, 'IN THE MIRROR', 283, l[1] + 750, { size: 54, bg: CYAN, fg: INK });
  pill(c, 'IN A PHOTO', 797 + shake, r[1] + 750, { size: 54, bg: RED_LINE });
  slamWords(c, 'SAME GUY', t, at, { y: 320, size: 112, box: WHITE });
  slamWords(c, "THAT'S ME?", t, THAT, { y: 462, size: 124, box: RED_LINE, color: WHITE });
}

// 5. The study: the two faces held out like two playing cards. The one that's picked steps forward and gets its tick: the
// mirror one on "mirror" (YOU PICK), the real one on "real" (FRIENDS PICK).
const YOU = W('n-5', 6), FRIENDS = W('n-5', 12), HAND = [-230, -385, 460, 770];
function studyCards(t) { // [mirror, real]: where each card is, how big, how dark, how lit
  const a = eb((t - YOU) / 0.3), b = eb((t - FRIENDS) / 0.3), came = 500 * (1 - eo((t - V['n-5']) / 0.3));
  return [
    { x: 290 - came, y: 960, rot: -4, z: 1 + 0.04 * a - 0.14 * b, dim: 0.7 * clamp(b), glow: clamp(a) * (1 - clamp(b)) },
    { x: 790 + came, y: 960, rot: 4, z: 1 - 0.08 * a + 0.12 * b, dim: 0.7 * clamp(a) * (1 - clamp(b)), glow: clamp(b) },
  ];
}
function held(c, pic, at, m, ring, draw) {
  c.save();
  c.translate(m.x, m.y);
  c.rotate((m.rot * Math.PI) / 180);
  c.scale(m.z, m.z);
  card(c, pic, HAND, at, { ring, dim: m.dim, glow: m.glow });
  draw();
  c.restore();
}
function study(c, img, t) {
  const [l, r] = studyCards(t);
  backdrop(c, img['01-front']);
  const inMirror = () => held(c, mirrored(img), L_AT, l, CYAN, () => {
    pill(c, 'MIRROR', 0, -385, { bg: CYAN, fg: INK, back: true });
    pill(c, 'YOU PICK', 0, 380, { size: 66, k: (t - YOU) / 0.25 });
    tick(c, t, YOU, 186, -330, CYAN);
  });
  const inPhoto = () => held(c, real(img), R_AT, r, YELLOW, () => {
    pill(c, 'REAL', 0, -385, { bg: YELLOW, fg: INK });
    pill(c, 'FRIENDS PICK', -14, 380, { size: 60, k: (t - FRIENDS) / 0.25 });
    tick(c, t, FRIENDS, -186, -330, YELLOW);
  });
  if (t < FRIENDS) { inPhoto(); inMirror(); } else { inMirror(); inPhoto(); } // the picked one on top
  slamWords(c, 'WHICH ONE?', t, V['n-5'], { y: 340, size: 132, box: WHITE });
  chip(c, t, [[V['n-5'] + 0.3, 'ONE SMALL STUDY, 1977']], { x: 540, y: 466, size: 30 });
}

// 6. The kind part: the bad photo fills the frame, YOU DON'T LOOK BAD. On "You're" one more flash, and it's him in good light;
// on "used" he smiles. The chip says what changed: the light, not his face.
const kindCam = (t) => view(864, 1536, 433, 700, push(t, 5, 1.08, 1.16));
const GOOD = W('n-6', 5), USED = W('n-6', 8), smileAt = (t) => smooth(t, USED, USED + 0.45);
function kind(c, img, t) {
  if (t < GOOD) picture(c, img['07-bad-photo'], kindCam(t), 'none');
  else picture(c, posed(img['01-front'], img['03-real-smile'], SMILE, smileAt(t)), kindCam(t), GRADE);
  vignette(c);
  slamWords(c, "YOU DON'T LOOK BAD", t, W('n-6', 1), { y: 330, size: 104, box: WHITE });
  slamWords(c, "YOU'RE NOT USED TO YOU", t, GOOD, { y: 474, size: 88 });
  chip(c, t, [[GOOD + 0.15, 'SAME FACE. BETTER LIGHT.']], { x: 540, y: 1440, size: 32 });
  const s = t - GOOD;
  if (s >= 0 && s < 0.25) {
    c.fillStyle = `rgba(255, 255, 255, ${0.8 * (1 - s / 0.25)})`;
    c.fillRect(0, 0, 1080, 1920);
  }
}

// 7. The App Store card (021's): the first time the app is seen.
function end(c, img, t) {
  endCard(c, t, img.icon, img['02-straight'], { cardAt: W('n-7', 4), wordsAt: V['n-7'] + 0.1 });
  slamWords(c, 'MIRROR OR PHOTO?', t, W('n-7', 5), { y: 300, size: 104 });
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut -------------------------
const CAPS = endAtCuts(captions({
  'n-1': ["You've *never* seen", 'your *real face.*'],
  'n-2': ['The mirror', '*flips it.*', '*Every* morning.', 'Your *whole life.*'],
  'n-3': ['Then someone', 'takes a *photo.*', '*Not* flipped.', '*Bad* light.', 'Phone *too close.*'],
  'n-4': ['And you think:', "that's what", '*I look like?*'],
  'n-5': ['In one *study,*', 'people picked their', '*mirror* face.', 'Their *friends* picked', 'the *real* one.'],
  'n-6': ["So you don't", 'look *bad.*', "You're just", '*not used* to you.'],
  'n-7': ['Training that face?', "That's *FaceRep.*", '*Mirror* you,', 'or *photo* you?'],
}, WORDS, V), SHOTS.map(([at]) => at));
const CAPTION = { y: 1545, size: 86 };

const FLASHED = [flips, shock, study, end]; // the photo has its own flash; none into the kind part
function frame(c, t, img) {
  const i = shotAt(t), [at, shot] = SHOTS[i];
  c.fillStyle = INK;
  c.fillRect(0, 0, 1080, 1920);
  c.imageSmoothingQuality = 'high';
  shot(c, img, t);
  if (FLASHED.includes(shot)) flash(c, t - at);
  if (t < V['n-2'] || t >= MORNING) caption(c, CAPS, t, CAPTION); // in the flip, REAL YOU has the caption's place
}

// ---- For reels/check.mjs: the shot and where his eyes, brows and mouth are on screen ----------------------------------------
const IN_MIRROR = { eyes: [370, 525, 710, 610], brows: [330, 460, 730, 545], mouth: [450, 780, 610, 855] }; // on 04-turn
const IN_PHOTO = Object.fromEntries(Object.entries(IN_MIRROR).map(([k, [x0, y0, x1, y1]]) => [k, [864 - x1, y0, 864 - x0, y1]]));
const BAD_SPOTS = { eyes: [195, 505, 670, 600], brows: [150, 440, 710, 505], mouth: [295, 850, 570, 945] }; // on 07-bad-photo
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i], face = {};
  const add = (cam, suffix = '', spots = FRONT_SPOTS) => Object.assign(face, faceBoxes(cam, spots, suffix));
  if (shot === hook) add(mirrorCam(hookZ(t)), '', IN_MIRROR);
  else if (shot === flips) add(mirrorCam(flipsZ(t)), '', t < TURN + 0.22 ? IN_PHOTO : IN_MIRROR);
  else if (shot === photo) add(cardCam(INSIDE, shows(t)), '', BAD_SPOTS);
  else if (shot === shock) { add({ ...HIM, k: HIM.k * 0.8, sx: 283 + (HIM.sx - 655) * 0.8, sy: 945 + (HIM.sy - 1035) * 0.8 }, ' mirror', IN_MIRROR); add(cardCam(RIGHT, BAD_AT), ' photo', BAD_SPOTS); }
  else if (shot === study) studyCards(t).forEach((m, n) => {
    const at = n ? R_AT : L_AT;
    add({ ...at, sx: m.x, sy: m.y, k: at.k * m.z }, n ? ' real' : ' mirror', n ? IN_PHOTO : IN_MIRROR);
  });
  else if (shot === kind && t < GOOD) add(kindCam(t), '', BAD_SPOTS);
  else if (shot === kind) {
    const m = (p) => movedBy(SMILE, p, smileAt(t));
    add(kindCam(t), '', Object.fromEntries(Object.entries(FRONT_SPOTS).map(([n, [x0, y0, x1, y1]]) => [n, [...m([x0, y0]), ...m([x1, y1])]])));
  } else add({ fx: 0, fy: 0, sx: (1080 - 670) / 2, sy: 230, k: 670 / 720 }, '', PROFILE_SPOTS); // endCard's picture
  return { shot: shot.name, start, end: shotEnd(i), face };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['01-front', '02-straight', '03-real-smile', '04-turn', '05-reflection', '06-back', '07-bad-photo'],
  stills: [0, REAL + 0.35, W('n-2', 1) + 0.25, TURN + 0.14, TURN + 0.5, LIFE + 0.35, V['n-3'] + 0.5, ...FAULTS.map(([at]) => at + 0.3),
    THAT - 0.1, THAT + 0.5, YOU + 0.5, FRIENDS + 0.5, GOOD - 0.3, USED + 0.6, W('n-7', 5) + 0.5].map(round2),
  // For page/sound.js: hits on the cover, "real", the flip, the photo, its three faults, "that's", the good light and the card; whooshes into each
  // shot and on the flip; a tick for the running mornings; dings on the two picks and on the App Store card.
  cues: {
    hits: [0, REAL, TURN + 0.4, V['n-3'], ...FAULTS.map(([at]) => at), THAT, GOOD, V['n-7']],
    cuts: [V['n-2'], TURN, V['n-3'], V['n-4'], V['n-5'], V['n-7']],
    dings: [YOU, FRIENDS, W('n-7', 4)],
    ticks: Array.from({ length: 6 }, (_, i) => mix(LIFE, END('n-2'), i / 6)),
    end: END('n-7') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
