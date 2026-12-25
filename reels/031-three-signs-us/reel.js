// 031: the new US account's remake of 020 "3 signs" (script.md): the same script word for word, a new guy and a new
// voice (owner, 15 Dec 2026: "keep script same, just animation character little different"). The guy is Logan, a flat
// 2D cartoon (new-account/options/j-logan.png = art/c01-front); every other picture of him is an edit of it
// (reels/pose.sh): c02-serious, c03-smile, c04-skull, c05-selfie, c06-campus; c07-grid and c08-average are other
// faces in his style. His points: page/signs/logan.js. Code only draws on top (page/signs/). The phonk beat
// (page/sound.js). Voice: Gemini Fenrir (voice.json, one narrator).
//   node reels/render.mjs reels/031-three-signs-us --stills

import { grain } from '/page/cast/pen.js';
import { flash, phone, shake, slam, words as bigWords } from '/page/draw.js';
import {
  YELLOW, camera, caption, captions, chip, clamp, easeBack, fontsReady, popIn, scanLine, storeCard, toScreen,
} from '/page/explain.js';
import { MESH, SERIOUS_BROWS } from '/page/signs/logan.js';
import { faceGrid } from '/page/signs/grid.js';
import { browOutline, faceMesh, mirrorFrame, numberCard } from '/page/signs/marks.js';
import { GREEN, checkBadge, photoCard } from '/page/signs/photo.js';

await fontsReady();

const APP_NAME = 'FaceRep: Looksmax Face Workout';
const INK = '#0B0D10', RED = '#E5322D', WHITE = '#FFFFFF';
const GRADE = 'saturate(1.06) contrast(1.04)';

// Each clip's words (node reels/words.mjs reels/031-three-signs-us); the clips follow each other 0.18 s apart.
const WORDS = {
  'n-1': [["Three",0.02,0.22],["signs",0.22,0.43],["you're",0.43,0.7],["better",0.7,1.01],["looking",1.01,1.34],["than",1.34,1.52],["you",1.52,1.67],["think.",1.67,1.87]],
  'n-2': [["And",0.06,0.21],["number",0.21,0.52],["one,",0.52,0.75],["almost",0.75,1.05],["nobody",1.05,1.43],["believes",1.43,1.87],["about",1.87,2.15],["themselves.",2.15,2.63]],
  'n-3': [["Number",0.06,0.44],["three:",0.44,0.69],["you",0.69,0.88],["hate",0.88,1.2],["photos",1.2,1.58],["of",1.58,1.74],["yourself.",1.74,2.18]],
  'n-4': [["Your",0.06,0.24],["whole",0.24,0.51],["life,",0.51,0.76],["you've",0.76,1.03],["seen",1.03,1.21],["your",1.21,1.38],["face",1.38,1.63],["flipped",1.63,1.96],["in",1.96,2.08],["the",2.08,2.23],["mirror.",2.23,2.53]],
  'n-5': [["In",0.06,0.23],["a",0.23,0.36],["study,",0.36,0.72],["friends",0.72,1.05],["liked",1.05,1.41],["the",1.41,1.61],["real",1.61,1.84],["photo",1.84,2.2],["better.",2.2,2.6],["That's",3.05,3.22],["the",3.22,3.35],["face",3.35,3.56],["they",3.56,3.7],["know.",3.7,3.85]],
  'n-6': [["Number",0.06,0.33],["two:",0.33,0.47],["people",0.92,1.22],["say",1.22,1.37],["you",1.37,1.52],["looked",1.52,1.82],["intimidating",1.82,2.5],["before",2.5,2.88],["they",2.88,3.05],["knew",3.05,3.23],["you.",3.23,3.38]],
  'n-7': [["Often,",0.06,0.46],["that's",0.46,0.75],["your",0.75,1.01],["brows.",1.01,1.3],["In",1.75,1.92],["studies,",1.92,2.37],["low,",2.37,2.57],["relaxed",2.57,3.12],["brows",3.12,3.4],["read",3.4,3.64],["as",3.64,3.81],["dominant.",3.81,4.39]],
  'n-8': [["Want",0.06,0.32],["an",0.32,0.51],["AI's",0.51,0.73],["take",0.73,1.1],["on",1.1,1.28],["yours?",1.28,1.58],["FaceRep's",1.99,2.53],["face",2.53,2.84],["scan",2.84,3.06],["gives",3.06,3.41],["you",3.41,3.6],["an",3.6,3.76],["AI",3.76,3.92],["rating",3.92,4.29],["out",4.29,4.48],["of",4.48,4.64],["10.",4.64,4.88]],
  'n-9': [["Search",0.07,0.31],["FaceRep",0.31,0.74],["on",0.74,0.87],["the",0.87,1.03],["App",1.03,1.19],["Store.",1.19,1.48]],
  'n-10': [["And",0.06,0.19],["number",0.19,0.44],["one:",0.44,0.63],["you",0.97,1.13],["think",1.13,1.35],["your",1.35,1.54],["face",1.54,1.82],["is",1.82,1.95],["just",1.95,2.14],["average.",2.14,2.66]],
  'n-11': [["In",0.06,0.19],["studies,",0.19,0.54],["faces",0.68,0.97],["blended",0.97,1.32],["into",1.32,1.58],["an",1.58,1.72],["average",1.72,2.22],["were",2.22,2.49],["rated",2.49,2.9],["better",2.9,3.22],["looking",3.22,3.57],["than",3.57,3.75],["most",3.75,3.94],["real",3.94,4.12],["ones.",4.12,4.39]],
  'n-12': [["Average",0.06,0.64],["was",0.64,0.83],["never",0.83,1.17],["an",1.17,1.32],["insult.",1.32,1.69]],
  'n-13': [["So,",0.07,0.18],["how",0.18,0.32],["many",0.32,0.54],["did",0.54,0.68],["you",0.68,0.82],["get?",0.82,0.95],["Comment",1.4,1.64],["your",1.64,1.76],["number.",1.76,1.98]],
};
const V = {}; // when each clip starts
Object.keys(WORDS).reduce((at, id) => {
  V[id] = at;
  return at + WORDS[id].at(-1)[2] + 0.18;
}, 0.15);
const W = (id, i) => V[id] + WORDS[id][i][1];
const END = (id) => V[id] + WORDS[id].at(-1)[2];
// The phone comes in right after "yours?", so its hit has died away before "FaceRep's".
const APP_AT = V['n-8'] + WORDS['n-8'][5][2] + 0.02;

// n-1 has no captions: the cover title says it.
const CAPS = captions({
  'n-2': ['And *number one,*', 'almost *nobody*', '*believes*', 'about themselves.'],
  'n-3': ['*Number three:*', 'you *hate*', '*photos* of yourself.'],
  'n-4': ['Your whole life,', "you've seen your face", '*flipped*', 'in the *mirror.*'],
  'n-5': ['In a *study,*', 'friends liked', 'the *real photo*', '*better.*', "That's the face", 'they *know.*'],
  'n-6': ['*Number two:*', 'people say', 'you looked', '*intimidating*', 'before they knew you.'],
  'n-7': ['Often,', "that's your *brows.*", 'In studies,', '*low, relaxed*', 'brows read as', '*dominant.*'],
  'n-8': ["Want an *AI's take*", 'on yours?', "*FaceRep's* face scan", 'gives you an', '*AI rating*', 'out of *10.*'],
  'n-9': ['Search *FaceRep*', 'on the *App Store.*'],
  'n-10': ['*And number one:*', 'you think your face', 'is just *average.*'],
  'n-11': ['In *studies,*', 'faces *blended*', 'into an *average*', 'were rated', '*better looking*', 'than most real ones.'],
  'n-12': ['*Average*', 'was *never*', 'an *insult.*'],
  'n-13': ['So, how many', 'did you *get?*', '*Comment* your *number.*'],
}, WORDS, V);

// view(x, y, z): z times closer, centred on the picture's point (x, y) but never past its edges (864 x 1536 pictures).
function view(x, y, z = 1, w = 864, h = 1536) {
  const k = (1080 / w) * z, hw = 540 / k, hh = 960 / k;
  return { fx: clamp(x, hw, w - hw), fy: clamp(y, hh, h - hh), k };
}
const smooth = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const picture = (c, pic, cam, filter = GRADE) => camera(c, cam, () => {
  c.filter = filter;
  c.drawImage(pic, 0, 0);
});
// Logan's peach backdrop (his pictures are flat #FFD8B4), in place of the old reels' blue sky() from page/explain.js.
function peach(c) {
  const g = c.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, '#FFE3C8');
  g.addColorStop(1, '#F6C59C');
  c.fillStyle = g;
  c.fillRect(0, 0, 1080, 1920);
  const r = c.createRadialGradient(620, 760, 0, 620, 760, 900);
  r.addColorStop(0, 'rgba(255, 244, 232, 0.7)');
  r.addColorStop(1, 'rgba(255, 244, 232, 0)');
  c.fillStyle = r;
  c.fillRect(0, 0, 1080, 1920);
}
function vignette(c, dark = 0.35) {
  const g = c.createRadialGradient(540, 900, 460, 540, 960, 1300);
  g.addColorStop(0, 'rgba(3, 5, 9, 0)');
  g.addColorStop(1, `rgba(3, 5, 9, ${dark})`);
  c.fillStyle = g;
  c.fillRect(0, 0, 1080, 1920);
}
const big = (c, t, str, at, { y = 300, size = 120, box = YELLOW, color = INK } = {}) =>
  bigWords(c, str, { y, size, color, box, pop: slam(t, at), shake: shake(t, at) });
const source = (c, t, at, str) => chip(c, t, [[at, str]], { x: 540, y: 170, size: 30 });

// 1. Cover and hook: the title over his face. "And number one": NUMBER 1. "nobody": his X-ray, a record scratch, the
// beat stops. "about themselves": his serious face.
function hook(c, s, img, t) {
  const nobody = W('n-2', 4), serious = t >= W('n-2', 6);
  const cam = view(432, 760, 1.1 + 0.12 * smooth(t, 0, V['n-2']));
  picture(c, img[serious ? 'c02-serious' : 'c01-front'], cam);
  const skull = serious ? 0 : smooth(t, nobody - 0.05, nobody + 0.1);
  if (skull > 0) {
    c.save();
    c.globalAlpha = skull;
    picture(c, img['c04-skull'], cam);
    c.restore();
  }
  vignette(c);
  if (t < W('n-2', 1)) {
    bigWords(c, '3 SIGNS', { y: 250, size: 200, color: INK, box: YELLOW });
    bigWords(c, "YOU'RE BETTER LOOKING", { y: 440, size: 96, color: INK, box: WHITE });
    bigWords(c, 'THAN YOU THINK', { y: 562, size: 96, color: INK, box: WHITE });
  } else if (t < nobody) big(c, t, 'NUMBER 1', W('n-2', 1), { size: 140, box: RED, color: WHITE });
  else big(c, t, 'NOBODY BELIEVES IT', nobody, { size: 110, box: WHITE });
  if (t >= nobody) flash(c, t - nobody);
}

// 2. The number cards.
const card3 = (c, s, img, t) => numberCard(c, t, V['n-3'], '3', 'YOU HATE YOUR PHOTOS');
const card2 = (c, s, img, t) => numberCard(c, t, V['n-6'], '2', '"YOU LOOK INTIMIDATING"');
const card1 = (c, s, img, t) => numberCard(c, t, V['n-10'], '1', '"MY FACE IS JUST AVERAGE"', { dark: true });

// 3. "you hate photos of yourself": a shutter flash, his selfie cringe, DELETE PHOTO? at the phone.
function selfie(c, s, img, t) {
  const cam = view(478, 720, 1.12 + 0.06 * clamp(s / 2)); // as far right as it goes: his phone is at the right edge
  picture(c, img['c05-selfie'], cam);
  vignette(c, 0.3);
  big(c, t, 'CRINGE', W('n-3', 3), { size: 130, box: RED, color: WHITE });
  chip(c, t, [[W('n-3', 4), 'DELETE PHOTO?']], { x: 380, y: 1560, size: 40, to: toScreen([785, 800], cam) });
  flash(c, s);
}

// 4. "Your whole life, you've seen your face flipped in the mirror": a mirror on the wall; on "flipped" his face turns
// over like a card and comes back mirrored.
function flipShot(c, s, img, t) {
  peach(c);
  const at = W('n-4', 7), p = smooth(t, at, at + 0.45), sx = Math.cos(Math.PI * p);
  c.save();
  c.translate(540, 0);
  c.scale(sx, 1);
  c.translate(-540, 0);
  picture(c, img['c01-front'], view(432, 800, 1.0), `${GRADE} brightness(${1 - 0.3 * Math.sin(Math.PI * p)})`);
  c.restore();
  mirrorFrame(c, popIn(t, V['n-4'], 0.3));
  if (t < W('n-4', 10)) big(c, t, 'FLIPPED', at, { size: 120, box: WHITE });
  else big(c, t, 'MIRROR YOU', W('n-4', 10), { size: 120 });
}

// 5. "In a study, friends liked the real photo better. That's the face they know.": two instant photos, MIRROR and
// REAL; REAL wins a green frame and a check; then it moves to the middle, bigger.
const FACE_CROP = [200, 360, 464, 640];
function study(c, s, img, t) {
  peach(c);
  const liked = smooth(t, W('n-5', 4), W('n-5', 6) + 0.2), know = smooth(t, W('n-5', 9), W('n-5', 9) + 0.5);
  const pic = img['c01-front'];
  photoCard(c, pic, {
    x: 290 - 560 * know, y: 800, w: 400, crop: FACE_CROP, rot: -0.05, mirror: true, label: 'MIRROR', dim: liked,
    scale: 1 - 0.08 * liked,
  });
  photoCard(c, pic, {
    x: 750 - 210 * know, y: 800 + 40 * know, w: 400, crop: FACE_CROP, rot: 0.04 * (1 - know), label: 'REAL', ring: liked,
    scale: 1 + 0.06 * liked + 0.18 * know,
  });
  source(c, t, V['n-5'], 'STUDY: MITA ET AL., 1977');
  if (t < W('n-5', 9)) big(c, t, 'FRIENDS PICK REAL', W('n-5', 6), { y: 300, size: 100, box: GREEN, color: WHITE });
  else big(c, t, 'THE FACE THEY KNOW', W('n-5', 9), { y: 300, size: 100 });
}

// 6. "people say you looked intimidating before they knew you": the college campus, two students glance back.
function campus(c, s, img, t) {
  picture(c, img['c06-campus'], view(440, 700, 1.0 + 0.06 * clamp(s / 2.5)));
  vignette(c, 0.3);
  big(c, t, 'INTIMIDATING?', W('n-6', 6), { y: 1030, size: 120, box: WHITE }); // on his shirt: his face is near the top
  chip(c, t, [[W('n-6', 2), 'FIRST IMPRESSION']], { x: 540, y: 190, size: 40 });
}

// 7. "Often, that's your brows.": his serious face close up, yellow outlines drawn round both brows.
const BROW_CAM = view(432, 660, 1.75);
function brows(c, s, img, t) {
  picture(c, img['c02-serious'], BROW_CAM);
  vignette(c);
  browOutline(c, BROW_CAM, SERIOUS_BROWS, clamp((t - W('n-7', 2)) / 0.4));
  big(c, t, 'YOUR BROWS', W('n-7', 3), { y: 330 });
}

// 8. "In studies, low, relaxed brows read as dominant.": wider, LOW + RELAXED, then = DOMINANT with a ding.
function dominant(c, s, img, t) {
  const cam = view(432, 720, 1.4 - 0.1 * clamp(s / 2.5));
  picture(c, img['c02-serious'], cam);
  vignette(c);
  browOutline(c, cam, SERIOUS_BROWS, 1);
  source(c, t, W('n-7', 4), 'STUDY: KEATING ET AL., 1977');
  big(c, t, 'LOW + RELAXED', W('n-7', 6), { y: 300, size: 120 });
  big(c, t, '= DOMINANT', W('n-7', 11), { y: 450, size: 130, box: RED, color: WHITE });
}

// 9. "Want an AI's take on yours?": a scan line runs down his face and leaves a mesh of dots behind.
function promoScan(c, s, img, t) {
  const cam = view(432, 780, 1.2);
  picture(c, img['c01-front'], cam);
  c.fillStyle = 'rgba(8, 30, 48, 0.22)';
  c.fillRect(0, 0, 1080, 1920);
  const top = toScreen([0, 430], cam)[1], bottom = toScreen([0, 1010], cam)[1];
  const y = top + (bottom - top) * smooth(t, V['n-8'] + 0.05, W('n-8', 5));
  faceMesh(c, cam, y, 1, MESH);
  if (y < bottom) scanLine(c, y);
  big(c, t, "AN AI'S TAKE?", W('n-8', 2), { y: 300, size: 120 });
}

// 10. The app: a phone with the real face scan springs up; FACE SCAN, AI RATING, OUT OF 10.
const SCREEN_AT = { x: 540, y: 860, w: 470, rot: -0.04 };
function promoApp(c, s, img, t) {
  peach(c);
  phone(c, img.scan, { ...SCREEN_AT, y: 2350 - 1490 * easeBack(clamp(s / 0.5)) });
  if (t < W('n-8', 12)) big(c, t, 'FACE SCAN', W('n-8', 7), { y: 200, size: 110 });
  else if (t < W('n-8', 14)) big(c, t, 'AI RATING', W('n-8', 12), { y: 200, size: 110, box: RED, color: WHITE });
  else big(c, t, 'OUT OF 10', W('n-8', 14), { y: 200, size: 110 });
}

// 11. "Search FaceRep on the App Store": the same phone and the App Store card.
function store(c, s, img, t) {
  peach(c);
  phone(c, img.scan, SCREEN_AT);
  big(c, t, 'OUT OF 10', W('n-8', 14), { y: 200, size: 110 });
  storeCard(c, img.icon, { y: 1600, pop: popIn(t, V['n-9'] + 0.05, 0.35), name: APP_NAME });
}

// 12. "you think your face is just average": his face, a little grey; JUST AVERAGE?
function average(c, s, img, t) {
  picture(c, img['c01-front'], view(432, 760, 1.15 + 0.05 * clamp(s / 2)), `${GRADE} saturate(0.5)`);
  vignette(c, 0.4);
  big(c, t, 'JUST AVERAGE?', W('n-10', 8), { y: 320, size: 130, box: WHITE });
}

// 13. "In studies, faces blended into an average were rated better looking than most real ones.": nine faces pop in,
// fly into the middle and fade into the average face; RATED BETTER LOOKING with a check.
function blend(c, s, img, t) {
  peach(c);
  const merge = smooth(t, W('n-11', 3), W('n-11', 6) + 0.25);
  if (merge > 0) {
    c.save();
    c.globalAlpha = merge;
    picture(c, img['c08-average'], view(432, 760, 1.1 + 0.05 * clamp((t - W('n-11', 6)) / 2)));
    c.restore();
  }
  faceGrid(c, img['c07-grid'], t, V['n-11'] + 0.05, merge, { cx: 540, cy: 820, size: 900 });
  source(c, t, V['n-11'], 'STUDY: LANGLOIS & ROGGMAN, 1990');
  if (t < W('n-11', 9)) big(c, t, 'THE AVERAGE FACE', W('n-11', 6), { y: 300, size: 110, box: WHITE });
  else big(c, t, 'RATED BETTER LOOKING', W('n-11', 9), { y: 300, size: 100, box: GREEN, color: WHITE });
  checkBadge(c, 800, 560, popIn(t, W('n-11', 9), 0.3), 64);
}

// 14. "Average was never an insult.": his smile.
function payoff(c, s, img, t) {
  picture(c, img['c03-smile'], view(432, 750, 1.12 + 0.04 * clamp(s / 1.8)));
  vignette(c, 0.3);
  big(c, t, 'NEVER AN INSULT', W('n-12', 2), { y: 320, size: 120 });
}

// 15. "So, how many did you get? Comment your number.": his smile, the question, the App Store card; a hold.
function outro(c, s, img, t) {
  picture(c, img['c03-smile'], view(432, 750, 1.16 + 0.04 * clamp(s / 4)));
  vignette(c, 0.35);
  bigWords(c, 'HOW MANY DID YOU GET?', { y: 260, size: 100, color: INK, box: WHITE, pop: slam(t, V['n-13']) });
  big(c, t, 'COMMENT YOUR NUMBER', W('n-13', 6), { y: 410, size: 100 });
  storeCard(c, img.icon, { y: 1600, pop: popIn(t, END('n-13') + 0.1, 0.35), name: APP_NAME });
}

const SHOTS = [
  [0, hook], [V['n-3'], card3], [W('n-3', 2), selfie], [V['n-4'], flipShot], [V['n-5'], study], [V['n-6'], card2],
  [W('n-6', 2), campus], [V['n-7'], brows], [W('n-7', 4), dominant], [V['n-8'], promoScan], [APP_AT, promoApp],
  [V['n-9'], store], [V['n-10'], card1], [W('n-10', 3), average], [V['n-11'], blend], [V['n-12'], payoff],
  [V['n-13'], outro],
];
const CAPTION_Y = new Map([[promoApp, 1450], [store, 1450]]); // under the phone; elsewhere 1344
const NO_KICK = new Set([hook, card3, card2, card1, store]); // the cards slam in on their own

let buffer = null;
export const REEL = {
  seconds: Math.ceil(END('n-13') + 2.2),
  bpm: 120,
  screens: ['scan'],
  art: ['c01-front', 'c02-serious', 'c03-smile', 'c04-skull', 'c05-selfie', 'c06-campus', 'c07-grid', 'c08-average'],
  stills: [0, 1.2, 2.7, 3.6, 4.6, 5.6, 6.8, 7.6, 8.4, 10.0, 10.9, 12.2, 13.4, 14.1, 15.0, 16.4, 17.5, 18.4, 19.4, 20.9, 21.8,
    22.9, 24.0, 25.4, 26.2, 27.3, 28.4, 30.3, 31.0, 32.1, 32.8, 34.1, 35.2, 36.6, 37.6, 38.9, 40.8],
  // For page/sound.js: hits on the first frame, each number card and the phone; a whoosh into each other cut; dings on
  // FRIENDS PICK REAL, = DOMINANT, RATED BETTER LOOKING and NEVER AN INSULT; a shutter tick on the selfie; a record
  // scratch on "nobody", then no beat until card 3.
  cues: {
    hits: [0, V['n-3'], V['n-6'], APP_AT, V['n-10']],
    cuts: [W('n-3', 2), V['n-4'], V['n-5'], W('n-6', 2), V['n-7'], W('n-7', 4), V['n-8'], V['n-9'], W('n-10', 3), V['n-11'],
      V['n-12'], V['n-13']],
    dings: [W('n-5', 6), W('n-7', 11), W('n-11', 9), W('n-12', 2)], // none under "FaceRep"
    ticks: [W('n-3', 2)],
    scratches: [W('n-2', 4) - 0.05],
    quiet: [[W('n-2', 4), V['n-3']]],
    end: END('n-13') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw(c, t, img) {
    if (!buffer) buffer = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 });
    const b = buffer.getContext('2d');
    const i = SHOTS.findLastIndex(([at]) => t >= at), s = t - SHOTS[i][0], shot = SHOTS[i][1];
    b.setTransform(1, 0, 0, 1, 0, 0);
    b.clearRect(0, 0, 1080, 1920);
    b.imageSmoothingQuality = 'high';
    shot(b, s, img, t);
    // Other cuts land with a quick zoom and a blur that clears in 0.18 s.
    const kick = NO_KICK.has(shot) ? 0 : 1 - clamp(s / 0.18);
    c.save();
    if (kick > 0) c.filter = `blur(${10 * kick}px)`;
    const z = 1 + 0.07 * kick * kick;
    c.translate(540, 960);
    c.scale(z, z);
    c.translate(-540, -960);
    c.drawImage(buffer, 0, 0);
    c.restore();
    caption(c, CAPS, t, { y: CAPTION_Y.get(shot) ?? 1344 });
    grain(c, 0.02);
  },
};
