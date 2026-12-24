// "You've never seen your real face" (script.md), about 24 s with the voice: the mirror swaps his left and right, a photo
// doesn't, and that's why photos look wrong to you. It ends kindly (you're just not used to you); FaceRep only on the card.
// The explainer guy with his head turned (019's turn), because his front face is so even that flipping it shows nothing (the
// owner, 24 Dec): in the mirror he looks right, in the photo left. 01-front and 034's real smile near the end, 02-straight
// on the card. His brows and eyes never lift.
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
import { FRONT_SPOTS, PROFILE_SPOTS, faceBoxes } from '/page/kit/spots.js';
import { endCard } from '/page/kit/endcard.js';
import { looped } from '/page/kit/loop.js';

await fontsReady();

// ---- Timing (reels/words.mjs --write) ---------------------------------------------------------------------------------
const WORDS = {
  'n-1': [["You've",0.04,0.36],["never",0.36,0.68],["seen",0.68,0.88],["your",0.88,1.08],["real",1.08,1.29],["face.",1.29,1.58]],
  'n-2': [["The",0.04,0.21],["mirror",0.21,0.56],["flips",0.56,0.79],["it.",0.79,0.94],["Every",1.36,1.77],["morning.",1.77,2.14],["Your",2.56,2.77],["whole",2.77,3.08],["life.",3.08,3.37]],
  'n-3': [["Photos",0.04,0.39],["don't.",0.39,0.59],["So",1.01,1.16],["photos",1.16,1.5],["look",1.5,1.71],["wrong",1.71,1.94],["to",1.94,2.08],["you.",2.08,2.26]],
  'n-4': [["But",0.04,0.21],["that's",0.21,0.45],["the",0.45,0.62],["face",0.62,0.91],["everyone",0.91,1.49],["else",1.49,1.78],["knows.",1.78,2.01]],
  'n-5': [["In",0.04,0.19],["one",0.19,0.45],["study,",0.45,0.77],["people",0.92,1.26],["picked",1.26,1.61],["their",1.61,1.84],["mirror",1.84,2.19],["face.",2.19,2.48],["Their",2.9,3.13],["friends",3.13,3.42],["picked",3.42,3.77],["the",3.77,3.95],["real",3.95,4.15],["one.",4.15,4.41]],
  'n-6': [["So",0.04,0.19],["you",0.19,0.36],["don't",0.36,0.56],["look",0.56,0.77],["bad",0.77,0.94],["in",0.94,1.08],["photos.",1.08,1.43],["You're",1.85,2.17],["just",2.17,2.37],["not",2.37,2.55],["used",2.55,2.84],["to",2.84,2.98],["you.",2.98,3.16]],
  'n-7': [["Training",0.04,0.45],["that",0.45,0.65],["face?",0.65,0.94],["That's",1.36,1.59],["FaceRep.",1.59,2.06],["Mirror",2.48,2.82],["you,",2.82,3],["or",3.15,3.29],["photo",3.29,3.61],["you?",3.61,3.78]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-1': 0.15, 'n-2': 0.2, 'n-4': 0.2, 'n-5': 0.25, 'n-6': 0.3 }, hold: 1.4 });
const LOOP = 0.3;

// ---- The two of him -------------------------------------------------------------------------------------------------------
// As the mirror shows him (04-turn: he looks right) and as he is (left). Side by side they look at each other.
const mirrored = (img) => img['04-turn'], real = (img) => flipped(img['04-turn']);

// ---- The mirror ---------------------------------------------------------------------------------------------------------
// A round-topped mirror with a warm light behind it, 820 x 1170 at z 1, growing from its middle (540, 1175). His face in it
// is through mirrorCam(z).
const LIGHT = '#FFEFD2';
const mirrorBox = (z) => [540 - 410 * z, 1175 - 585 * z, 820 * z, 1170 * z];
const mirrorCam = (z) => ({ fx: 433, fy: 640, sx: 540, sy: 1175 - 45 * z, k: 1.12 * z });
function arch(c, x, y, w, h) {
  c.beginPath();
  c.moveTo(x, y + h - 40);
  c.lineTo(x, y + w / 2);
  c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
  c.lineTo(x + w, y + h - 40);
  c.arcTo(x + w, y + h, x + w - 40, y + h, 40);
  c.lineTo(x + 40, y + h);
  c.arcTo(x, y + h, x, y + h - 40, 40);
  c.closePath();
}
// turn 1: him as he is; -1: flipped; in between the picture is turning. light 0 to 1: the lit edge and the glow. glint 0 to 1:
// a band of light crossing the glass. label: a pill that turns with him, so it ends up written backwards.
function mirrorShot(c, img, z, { turn = -1, light = 1, glint = -1, label = null } = {}) {
  const g = c.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, '#232C38');
  g.addColorStop(0.72, '#161C25');
  g.addColorStop(1, '#0B0F15');
  c.fillStyle = g;
  c.fillRect(0, 0, 1080, 1920);
  const [x, y, w, h] = mirrorBox(z);
  c.save();
  c.shadowColor = `rgba(255, 236, 200, ${0.95 * light})`;
  c.shadowBlur = 110;
  c.fillStyle = light > 0.5 ? LIGHT : '#8D97A5';
  arch(c, x - 16, y - 16, w + 32, h + 32);
  c.fill();
  c.fill();
  c.restore();
  c.save();
  arch(c, x, y, w, h);
  c.clip();
  c.fillStyle = '#0E131B';
  c.fillRect(x, y, w, h);
  c.save();
  c.translate(540, 0);
  c.scale(Math.abs(turn) < 0.02 ? 0.02 : turn, 1);
  c.translate(-540, 0);
  picture(c, real(img), mirrorCam(z), 'contrast(1.08) saturate(1.02) brightness(0.92)');
  if (label) pill(c, label, 540, 1560, { size: 66, bg: turn < 0 ? CYAN : YELLOW, fg: INK });
  c.fillStyle = `rgba(5, 8, 14, ${0.55 * (1 - Math.abs(turn))})`;
  c.fillRect(0, 0, 1080, 1920);
  c.restore();
  c.fillStyle = WHITE;
  for (const [a, b, s] of [[120, 250, 0.13], [300, 350, 0.13]]) band(c, x + a * z, x + b * z, y, h, s * light);
  if (glint > 0 && glint < 1) band(c, x - 200 + 1500 * glint, x + 1500 * glint, y, h, 0.3 * Math.sin(Math.PI * glint));
  c.restore();
}
function band(c, x0, x1, y, h, alpha) {
  c.globalAlpha = alpha;
  c.beginPath();
  c.moveTo(x0, y - 20);
  c.lineTo(x1, y - 20);
  c.lineTo(x1 - 420, y + h);
  c.lineTo(x0 - 420, y + h);
  c.fill();
  c.globalAlpha = 1;
}

// ---- Small drawings -----------------------------------------------------------------------------------------------------
// A row of n small people, centred on (x, y); k(i) 0 to 1 pops each one in.
function people(c, x, y, n, color, k, size = 25) {
  c.save();
  c.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const s = eb(k(i)) * size;
    if (s <= 0) continue;
    const px = x + (i - (n - 1) / 2) * size * 2.5;
    c.beginPath();
    c.arc(px, y - s * 0.75, s * 0.62, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.arc(px, y + s * 1.12, s, Math.PI, 0);
    c.fill();
  }
  c.restore();
}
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
const SHOTS = [[0, hook], [V['n-2'], flips], [V['n-3'], photo], [V['n-4'], others], [V['n-5'], study], [V['n-6'], kind], [V['n-7'], end]];
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;
const push = (t, i, z0, z1) => mix(z0, z1, eo((t - SHOTS[i][0]) / (shotEnd(i) - SHOTS[i][0])));

// 1. The cover and hook: him in the lit mirror, flipped, as he sees himself. YOUR REAL FACE slams again on "real" while a band
// of light crosses the glass.
const hookZ = (t) => push(t, 0, 1, 1.05);
const REAL = W('n-1', 4);
function hook(c, img, t) {
  mirrorShot(c, img, hookZ(t), { glint: (t - REAL) / 0.7 });
  slamWords(c, "YOU'VE NEVER SEEN", t, -1, { y: 330, size: 108, box: WHITE });
  slamWords(c, 'YOUR REAL FACE', t, t >= REAL ? REAL : -1, { y: 484, size: 124 });
}

// 2. The flip: him as he is, labelled REAL YOU, the mirror dark. On "flips" he turns over in 0.45 s, the light comes on and both
// the label and FLIPS IT end up backwards. Then every morning: a counter runs to 7,300 (20 years of them).
const flipsZ = (t) => push(t, 1, 1, 1.04);
const TURN = W('n-2', 2), MORNING = W('n-2', 4), LIFE = W('n-2', 6), DAYS = 7300;
const turnAt = (t) => Math.cos(Math.PI * smooth(t, TURN, TURN + 0.45));
function flips(c, img, t) {
  const turn = turnAt(t);
  mirrorShot(c, img, flipsZ(t), { turn, light: smooth(t, TURN + 0.2, TURN + 0.45), label: t < MORNING ? 'REAL YOU' : null, glint: (t - MORNING) / 0.8 });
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

// 3. The photo: a flash, and a printed photo of him drops in, not flipped. On "wrong" it tips the other way and
// LOOKS WRONG? slams.
const PRINT = [160, 582, 760, 880], INSIDE = [200, 622, 680, 690], SHOWS = { k: 0.95, fy: 625 };
const WRONG = W('n-3', 5);
const tip = (t) => (t < WRONG ? mix(-9, -3, eb((t - V['n-3']) / 0.35)) : mix(-3, 3, eb((t - WRONG) / 0.3)));
function photo(c, img, t) {
  backdrop(c, img['01-front']);
  const s = t - V['n-3'], z = mix(1.25, 1, eo(s / 0.3));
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
  picture(c, real(img), cardCam(INSIDE, SHOWS));
  c.restore();
  c.fillStyle = INK;
  c.font = '84px Anton';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('REAL YOU', 540, 1388);
  c.restore();
  slamWords(c, "PHOTOS DON'T", t, W('n-3', 0), { y: 330, size: 124 });
  slamWords(c, 'LOOKS WRONG?', t, WRONG, { y: 484, size: 116, box: RED_LINE, color: WHITE });
  if (s < 0.25) { // the camera's flash, once
    c.fillStyle = `rgba(255, 255, 255, ${0.85 * (1 - s / 0.25)})`;
    c.fillRect(0, 0, 1080, 1920);
  }
}

// 4. Side by side: the mirror and the real one. On "everyone" the real card lights up, the mirror one goes dark, and a crowd
// comes in under it; under the mirror there's only one person.
const LEFT = [36, 570, 494, 750], RIGHT = [550, 570, 494, 750], SIDE = { k: 0.74, fy: 620 };
const L_AT = { ...SIDE, fx: 405 }, R_AT = { ...SIDE, fx: 459 }; // his face in the middle of each card
const ALL = W('n-4', 4);
function others(c, img, t) {
  const q = smooth(t, ALL, ALL + 0.3), at = V['n-4'];
  const rise = (d) => 60 * (1 - eo((t - at - d) / 0.25));
  backdrop(c, img['01-front']);
  const l = [LEFT[0], LEFT[1] + rise(0), LEFT[2], LEFT[3]], r = [RIGHT[0], RIGHT[1] + rise(0.08), RIGHT[2], RIGHT[3]];
  card(c, mirrored(img), l, L_AT, { ring: CYAN, dim: q });
  card(c, real(img), r, R_AT, { ring: YELLOW, glow: q });
  pill(c, 'MIRROR', 283, l[1] + 750, { bg: CYAN, fg: INK, back: true });
  pill(c, 'REAL', 797, r[1] + 750, { bg: YELLOW, fg: INK });
  people(c, 283, 1420, 1, CYAN, () => (t - at - 0.2) / 0.25);
  people(c, 797, 1420, 7, YELLOW, (i) => (t - ALL - i * 0.05) / 0.25);
  slamWords(c, 'YOU SEE THE LEFT ONE', t, at, { y: 320, size: 92, box: CYAN });
  slamWords(c, 'EVERYONE ELSE: THE RIGHT', t, ALL, { y: 456, size: 84 });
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

// 6. The kind part: the real photo of him fills the frame. On "used" he smiles.
const kindCam = (t) => view(864, 1536, 433, 700, push(t, 5, 1.04, 1.14));
const smileAt = (t) => smooth(t, W('n-6', 10), W('n-6', 10) + 0.45);
function kind(c, img, t) {
  picture(c, posed(img['01-front'], img['03-real-smile'], SMILE, smileAt(t)), kindCam(t), GRADE);
  vignette(c);
  slamWords(c, "YOU DON'T LOOK BAD", t, W('n-6', 1), { y: 330, size: 104, box: WHITE });
  slamWords(c, "YOU'RE NOT USED TO YOU", t, W('n-6', 7), { y: 474, size: 88 });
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
  'n-3': ["Photos *don't.*", 'So photos', 'look *wrong*', 'to you.'],
  'n-4': ["But that's the face", '*everyone else*', 'knows.'],
  'n-5': ['In one *study,*', 'people picked their', '*mirror* face.', 'Their *friends* picked', 'the *real* one.'],
  'n-6': ["So you don't", 'look *bad*', 'in photos.', "You're just", '*not used* to you.'],
  'n-7': ['Training that face?', "That's *FaceRep.*", '*Mirror* you,', 'or *photo* you?'],
}, WORDS, V), SHOTS.map(([at]) => at));
const CAPTION = { y: 1545, size: 86 };

const FLASHED = [flips, others, study, end]; // the photo has its own flash; none into the kind part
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
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i], face = {};
  const add = (cam, suffix = '', spots = FRONT_SPOTS) => Object.assign(face, faceBoxes(cam, spots, suffix));
  if (shot === hook) add(mirrorCam(hookZ(t)), '', IN_MIRROR);
  else if (shot === flips) add(mirrorCam(flipsZ(t)), '', t < TURN + 0.22 ? IN_PHOTO : IN_MIRROR);
  else if (shot === photo) add(cardCam(INSIDE, SHOWS), '', IN_PHOTO);
  else if (shot === others) { add(cardCam(LEFT, L_AT), ' mirror', IN_MIRROR); add(cardCam(RIGHT, R_AT), ' real', IN_PHOTO); }
  else if (shot === study) studyCards(t).forEach((m, n) => {
    const at = n ? R_AT : L_AT;
    add({ ...at, sx: m.x, sy: m.y, k: at.k * m.z }, n ? ' real' : ' mirror', n ? IN_PHOTO : IN_MIRROR);
  });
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
  art: ['01-front', '02-straight', '03-real-smile', '04-turn'],
  stills: [0, REAL + 0.35, W('n-2', 1) + 0.25, TURN + 0.14, TURN + 0.5, LIFE + 0.35, V['n-3'] + 0.5, WRONG + 0.4, ALL - 0.1, ALL + 0.7,
    YOU + 0.5, FRIENDS + 0.5, W('n-6', 5), W('n-6', 12), W('n-7', 5) + 0.5].map(round2),
  // For page/sound.js: hits on the cover, "real", the flip, the photo, "wrong", "everyone" and the card; whooshes into each
  // shot and on the flip; a tick for the running mornings; dings on the two picks and on the App Store card.
  cues: {
    hits: [0, REAL, TURN + 0.4, V['n-3'], WRONG, ALL, V['n-6'], V['n-7']],
    cuts: [V['n-2'], TURN, V['n-3'], V['n-4'], V['n-5'], V['n-7']],
    dings: [YOU, FRIENDS, W('n-7', 4)],
    ticks: Array.from({ length: 6 }, (_, i) => mix(LIFE, END('n-2'), i / 6)),
    end: END('n-7') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
