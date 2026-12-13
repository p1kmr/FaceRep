// "Hunter eyes" (script.md), 40 s: three habits around the eyes, then FaceRep. The explainer guy from 014-016, now
// from the front (art/01-front.png: Figma's image tool, from his look in words; the owner's pick, 11 Dec) and on his
// phone (02-phone, 014's). Code moves his brows and lids on that one picture (page/hunter/warp.js) and draws the
// creases, the bone, the lock-on rings, the stray hairs and the brow outlines on top (page/hunter/marks.js).
// The phonk beat (page/sound.js). The first version, with a face drawn in code, was stopped half-made by the owner and
// is kept as reel-drawn.js (with page/eyes/).
// Voice: Gemini (voice.json, one narrator); word times from reels/words.mjs.
//   node reels/render.mjs reels/017-hunter-eyes --stills

import { grain } from '/page/cast/pen.js';
import { flash, phone, shake, slam, words as bigWords } from '/page/draw.js';
import {
  YELLOW, camera, caption, captions, chip, clamp, easeBack, easeOut, fontsReady, popIn, storeCard, toScreen,
} from '/page/explain.js';
import { bones, browShape, creases, lidArrows, lidBracket, lockOn, middleZone, strays } from '/page/hunter/marks.js';
import { warped } from '/page/hunter/warp.js';

await fontsReady();

const APP_NAME = 'FaceRep: Looksmax Face Workout';
const BPM = 120;
const INK = '#0B0D10', RED = '#E5322D', GREEN = '#2FBF71';
const GRADE = 'contrast(1.12) saturate(1.06) brightness(0.9)';
const XRAY = 'contrast(1.4) saturate(0.1) brightness(0.5)';

// Each clip's words (node reels/words.mjs reels/017-hunter-eyes); the clips follow each other 0.18 s apart.
const WORDS = {
  'n-1': [["Hunter",0.02,0.37],["eyes",0.37,0.58],["are",0.58,0.84],["mostly",0.84,1.2],["bone.",1.2,1.49]],
  'n-2': [["But",0.06,0.4],["three",0.4,0.65],["habits",0.65,1.02],["around",1.02,1.39],["your",1.39,1.61],["eyes",1.61,1.83],["are",1.83,2.11],["all",2.11,2.29],["yours.",2.29,2.54]],
  'n-3': [["One:",0.06,0.41],["stop",0.41,0.68],["raising",0.68,1.18],["your",1.18,1.45],["eyebrows.",1.45,1.99]],
  'n-4': [["Lots",0.06,0.23],["of",0.23,0.34],["people",0.34,0.63],["do",0.63,0.75],["it",0.75,0.87],["all",0.87,1.01],["day,",1.01,1.15],["at",1.38,1.53],["their",1.53,1.76],["phone",1.76,2.09],["or",2.09,2.23],["when",2.23,2.44],["they",2.44,2.64],["talk.",2.64,2.85]],
  'n-5': [["Relax",0.06,0.36],["your",0.36,0.55],["forehead",0.55,1.01],["and",1.01,1.41],["your",1.41,1.6],["brows",1.6,1.82],["sit",1.82,1.98],["lower,",1.98,2.28],["so",2.49,2.66],["less",2.66,2.9],["eyelid",2.9,3.32],["shows.",3.32,3.59]],
  'n-6': [["Two:",0.07,0.48],["squinch,",0.48,1.17],["don't",1.34,1.65],["squint.",1.65,2.04]],
  'n-7': [["Lift",0.06,0.24],["your",0.24,0.42],["lower",0.42,0.71],["lids",0.71,0.89],["just",0.89,1.07],["a",1.07,1.17],["little.",1.17,1.48]],
  'n-8': [["In",0.06,0.21],["photos",0.21,0.56],["it",0.56,0.7],["looks",0.7,0.94],["confident.",0.94,1.46],["A",1.91,2.02],["full",2.02,2.22],["squint",2.22,2.47],["looks",2.47,2.7],["like",2.7,2.98],["you",2.98,3.14],["lost",3.14,3.34],["your",3.34,3.54],["glasses.",3.54,3.9]],
  'n-9': [["Three:",0.06,0.34],["clean",0.69,0.94],["up",0.94,1.1],["between",1.1,1.51],["your",1.51,1.73],["brows",1.73,1.99],["and",1.99,2.18],["the",2.18,2.37],["strays.",2.37,2.65]],
  'n-10': [["Keep",0.06,0.28],["them",0.28,0.5],["thick,",0.5,0.75],["and",0.75,0.94],["don't",0.94,1.16],["over-pluck",1.16,1.72],["the",1.72,1.91],["arch.",1.91,2.13]],
  'n-11': [["FaceRep's",0.06,0.6],["eyes",0.6,0.82],["program",0.82,1.23],["trains",1.23,1.51],["these",1.51,1.86],["muscles",1.86,2.27],["on",2.27,2.42],["purpose:",2.42,2.93],["brow",3.38,3.59],["lifts,",3.59,3.84],["and",3.84,4.02],["wide",4.02,4.32],["eyes",4.32,4.53],["without",4.53,4.93],["lifting",4.93,5.32],["your",5.32,5.54],["brows.",5.54,5.78]],
  'n-12': [["Plus",0.06,0.24],["a",0.24,0.35],["camera",0.35,0.74],["mirror,",0.74,1.06],["and",1.06,1.21],["a",1.21,1.32],["face",1.32,1.58],["scan",1.58,1.76],["that",1.76,1.95],["measures",1.95,2.39],["how",2.39,2.55],["your",2.55,2.73],["face",2.73,2.99],["moves.",2.99,3.28]],
  'n-13': [["Search",0.06,0.28],["FaceRep",0.28,0.68],["on",0.68,0.8],["the",0.8,0.95],["App",0.95,1.1],["Store.",1.1,1.37]],
};
const V = {}; // when each clip starts
Object.keys(WORDS).reduce((at, id) => {
  V[id] = at;
  return at + WORDS[id].at(-1)[2] + 0.18;
}, 0.15);
const W = (id, i) => V[id] + WORDS[id][i][1];
const END = (id) => V[id] + WORDS[id].at(-1)[2];
const LOCK = 0.42; // the rings lock onto his eyes
const BONE = W('n-1', 4) - 0.1; // "bone."

const CAPS = captions({
  'n-1': ['*Hunter eyes*', 'are *mostly bone.*'],
  'n-2': ['But *three habits*', 'around your eyes', 'are *all yours.*'],
  'n-3': ['*One:* stop', '*raising* your *eyebrows.*'],
  'n-4': ['Lots of people', 'do it *all day,*', 'at their *phone*', 'or when they *talk.*'],
  'n-5': ['*Relax* your forehead', 'and your brows', 'sit *lower,*', 'so *less eyelid* shows.'],
  'n-6': ['*Two:* *squinch,*', "*don't squint.*"],
  'n-7': ['Lift your *lower lids*', '*just a little.*'],
  'n-8': ['In *photos*', 'it looks *confident.*', 'A *full squint*', 'looks like you', '*lost your glasses.*'],
  'n-9': ['*Three:* clean up', 'between your *brows*', 'and the *strays.*'],
  'n-10': ['Keep them *thick,*', "and don't *over-pluck*", 'the *arch.*'],
  'n-11': ["*FaceRep's* eyes program", 'trains these *muscles*', 'on purpose:', '*brow lifts,*', 'and *wide eyes*', 'without lifting your brows.'],
  'n-12': ['Plus a *camera mirror,*', 'and a *face scan*', 'that measures how', 'your *face moves.*'],
  'n-13': ['Search *FaceRep*', 'on the *App Store.*'],
}, WORDS, V).filter((ch) => ch.words[0].text !== 'Hunter'); // the cover title says it

// view(x, y, z): z times closer, centred on the picture's point (x, y) but never past its edges. The front picture is
// 864 x 1536; the phone picture (014's) 720 x 1280.
function view(x, y, z = 1, w = 864, h = 1536) {
  const k = (1080 / w) * z, hw = 540 / k, hh = 960 / k;
  return { fx: clamp(x, hw, w - hw), fy: clamp(y, hh, h - hh), k };
}
const mix = (a, b, p) => ({ fx: a.fx + (b.fx - a.fx) * p, fy: a.fy + (b.fy - a.fy) * p, k: a.k + (b.k - a.k) * p });
const smooth = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const picture = (c, pic, cam, filter = GRADE) => camera(c, cam, () => {
  c.filter = filter;
  c.drawImage(pic, 0, 0);
});
const face = (img, amounts) => warped(img['01-front'], amounts);
function vignette(c, dark = 0.6) {
  const g = c.createRadialGradient(540, 900, 420, 540, 960, 1300);
  g.addColorStop(0, 'rgba(3, 5, 9, 0)');
  g.addColorStop(1, `rgba(3, 5, 9, ${dark})`);
  c.fillStyle = g;
  c.fillRect(0, 0, 1080, 1920);
}
// His face blurred and dark, with a cyan glow: behind the phone. Drawn once.
let blurred = null;
function backdrop(c, img) {
  if (!blurred) {
    blurred = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 });
    const b = blurred.getContext('2d');
    b.fillStyle = INK;
    b.fillRect(0, 0, 1080, 1920);
    picture(b, img['01-front'], view(432, 640, 1.1), 'blur(18px) brightness(0.34) saturate(0.8)');
    const g = b.createRadialGradient(540, 880, 0, 540, 880, 950);
    g.addColorStop(0, 'rgba(62, 216, 228, 0.18)');
    g.addColorStop(1, 'rgba(62, 216, 228, 0)');
    b.fillStyle = g;
    b.fillRect(0, 0, 1080, 1920);
  }
  c.drawImage(blurred, 0, 0);
}
// The tip's number in a yellow badge, top left, slammed in at `at`.
function badge(c, n, t, at) {
  const pop = slam(t, at);
  if (!pop) return;
  c.save();
  c.translate(118, 196);
  c.scale(pop, pop);
  c.fillStyle = YELLOW;
  c.beginPath();
  c.arc(0, 0, 66, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = INK;
  c.font = '100px Anton';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(n, 0, 6);
  c.restore();
}
const big = (c, t, str, at, { y = 330, size = 120, box = YELLOW, color = INK } = {}) =>
  bigWords(c, str, { y, size, color, box, pop: slam(t, at), shake: shake(t, at) });

// 1. The cover and hook: HUNTER EYES over his face; rings lock onto his eyes with a punch in; on "bone" the picture
// turns to an X-ray of the bone around his eyes, with no beat; the beat drops on "But", with 3 HABITS, ALL YOURS.
function hook(c, s, img, t) {
  const cam = mix(view(432, 640, 1.12), view(432, 575, 1.55 + 0.15 * smooth(t, LOCK, V['n-2'])), easeOut(clamp((t - LOCK) / 0.22)));
  const xr = smooth(t, BONE, BONE + 0.15) * (1 - smooth(t, V['n-2'], V['n-2'] + 0.35));
  picture(c, face(img), cam);
  if (xr > 0) {
    c.save();
    c.globalAlpha = xr;
    picture(c, face(img), cam, XRAY);
    c.restore();
  }
  vignette(c);
  if (t > 0.04) lockOn(c, cam, easeOut(clamp((t - 0.04) / (LOCK - 0.04))), 1 - smooth(t, BONE, BONE + 0.25)); // frame 0, the cover, stays clean
  bones(c, cam, clamp((t - BONE) / 0.4), 1 - smooth(t, V['n-2'], V['n-2'] + 0.35));
  if (t < W('n-2', 1)) bigWords(c, 'HUNTER EYES', { y: 300, size: 150, color: INK, box: YELLOW, shake: shake(t, LOCK) });
  big(c, t, '3 HABITS', W('n-2', 1), { y: 300, size: 150 });
  big(c, t, 'ALL YOURS', W('n-2', 7), { y: 460, size: 110, box: '#FFFFFF' });
  if (t >= LOCK) flash(c, t - LOCK);
}

// 2. "One: stop raising your eyebrows": his brows go up, creases light up red on his forehead.
const BROWS_CAM = view(432, 545, 1.75);
function raise(c, s, img, t) {
  const up = smooth(t, W('n-3', 2), W('n-3', 2) + 0.35) + 0.12 * Math.sin(Math.max(0, t - V['n-4']) * 7) * clamp(t - V['n-4']);
  picture(c, face(img, { brows: clamp(up) }), BROWS_CAM);
  vignette(c);
  creases(c, BROWS_CAM, clamp(up), 1);
  badge(c, '1', t, V['n-3']);
  big(c, t, 'STOP RAISING', W('n-3', 1), { box: RED, color: '#FFFFFF' });
  big(c, t, 'YOUR BROWS', W('n-3', 2), { y: 470, box: '#FFFFFF' });
  if (t >= V['n-4']) chip(c, t, [[W('n-4', 5), 'ALL DAY']], { x: 540, y: 640, size: 44 });
}

// 3. "at their phone": 014's picture of him on his phone, lit by the screen.
function atPhone(c, s, img, t) {
  const cam = view(470, 560, 1.3 + 0.06 * s, 720, 1280);
  picture(c, img['02-phone'], cam);
  const [px, py] = toScreen([640, 770], cam), g = c.createRadialGradient(px, py, 0, px, py, 700);
  g.addColorStop(0, 'rgba(150, 230, 255, 0.35)');
  g.addColorStop(1, 'rgba(150, 230, 255, 0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 1080, 1920);
  vignette(c, 0.55);
  chip(c, t, [[W('n-4', 8), 'AT YOUR PHONE']], { x: 540, y: 330, size: 50, to: toScreen([455, 398], cam) }); // his brow
}

// 4. "or when they talk": his brows bob up and down.
function talk(c, s, img, t) {
  const up = 0.35 + 0.65 * Math.abs(Math.sin(s * 8));
  picture(c, face(img, { brows: up }), BROWS_CAM);
  vignette(c);
  creases(c, BROWS_CAM, up, 1);
  chip(c, t, [[W('n-4', 11), 'WHEN YOU TALK']], { x: 540, y: 330, size: 50 });
}

// 5. "Relax your forehead and your brows sit lower, so less eyelid shows": the brows come down, the creases go, the
// bracket beside his eye shrinks.
function relax(c, s, img, t) {
  const up = 1 - smooth(t, W('n-5', 0), W('n-5', 7) + 0.2);
  const cam = mix(BROWS_CAM, view(432, 555, 1.95), smooth(t, V['n-5'], END('n-5')));
  picture(c, face(img, { brows: up }), cam);
  vignette(c);
  creases(c, cam, up, 0);
  const mid = lidBracket(c, cam, up, popIn(t, V['n-5'] + 0.1, 0.3));
  big(c, t, 'BROWS LOW', W('n-5', 7), { y: 330 });
  chip(c, t, [[W('n-5', 9), 'LESS EYELID']], { x: 300, y: 560, size: 46, to: mid });
}

// 6. "Two: squinch, don't squint": a squinch on "squinch", a full squint on "squint".
const EYES_CAM = view(432, 572, 2.0);
function squinch(c, s, img, t) {
  const lids = smooth(t, W('n-6', 1), W('n-6', 1) + 0.25), squint = smooth(t, W('n-6', 3), W('n-6', 3) + 0.2);
  picture(c, face(img, { lids: lids * (1 - squint), squint }), EYES_CAM);
  vignette(c);
  badge(c, '2', t, V['n-6']);
  big(c, t, 'SQUINCH', W('n-6', 1), { y: 300, size: 140 });
  big(c, t, 'NOT SQUINT', W('n-6', 2), { y: 460, size: 110, box: RED, color: '#FFFFFF' });
}

// 7. "Lift your lower lids just a little": closer; the lower lids rise, arrows under them.
function lift(c, s, img, t) {
  const cam = view(432, 576, 2.3 + 0.1 * clamp(s / 1.5));
  const lids = smooth(t, W('n-7', 0), W('n-7', 3) + 0.3), squint = 1 - smooth(t, V['n-7'], V['n-7'] + 0.15);
  picture(c, face(img, { lids: lids * (1 - squint), squint }), cam);
  vignette(c);
  lidArrows(c, cam, t, clamp((t - W('n-7', 0)) / 0.2) * (1 - smooth(t, W('n-7', 6), END('n-7') + 0.3)));
  big(c, t, 'JUST A LITTLE', W('n-7', 4), { y: 330, size: 120 });
}

// 8. "In photos it looks confident": a shutter flash and a photo frame round his squinch, CONFIDENT ticked green.
// "A full squint looks like you lost your glasses": the frame drops, his eyes squint shut, a record scratch.
function photo(c, s, img, t) {
  const full = W('n-8', 5), squint = smooth(t, full, full + 0.2), drop = smooth(t, full, full + 0.25);
  const cam = view(432, 590, 1.6 + 0.25 * smooth(t, full, full + 0.3));
  picture(c, face(img, { lids: 1 - squint, squint }), cam);
  vignette(c, 0.5);
  if (drop < 1) { // the photo: dim around a frame, a white border
    c.save();
    c.globalAlpha = 1 - drop;
    c.fillStyle = 'rgba(5, 7, 10, 0.55)';
    c.beginPath();
    c.rect(0, 0, 1080, 1920);
    c.roundRect(90, 420, 900, 1100, 28);
    c.fill('evenodd');
    c.strokeStyle = '#FFFFFF';
    c.lineWidth = 16;
    c.beginPath();
    c.roundRect(90, 420, 900, 1100, 28);
    c.stroke();
    c.restore();
  }
  if (t < full) big(c, t, 'CONFIDENT', W('n-8', 4), { y: 300, size: 120, box: GREEN, color: '#FFFFFF' });
  if (squint > 0) {
    c.fillStyle = `rgba(229, 50, 45, ${0.16 * squint})`;
    c.fillRect(0, 0, 1080, 1920);
  }
  big(c, t, 'LOST YOUR GLASSES?', W('n-8', 11), { y: 330, size: 104, box: RED, color: '#FFFFFF' });
  flash(c, s);
}

// 9. "Three: clean up between your brows and the strays": stray hairs, a dashed box between the brows; the middle ones
// go first, then the rest, each with a sparkle.
function clean(c, s, img, t) {
  const cam = view(433, 522, 2.3);
  picture(c, face(img), cam);
  vignette(c);
  const done = 0.5 * smooth(t, W('n-9', 1), W('n-9', 5)) + 0.5 * smooth(t, W('n-9', 7), END('n-9') + 0.2);
  strays(c, cam, clamp(s / 0.25), done);
  middleZone(c, cam, popIn(t, W('n-9', 1) - 0.1, 0.2) * (1 - smooth(t, W('n-9', 6), W('n-9', 7))));
  badge(c, '3', t, V['n-9']);
  big(c, t, 'CLEAN THE MIDDLE', W('n-9', 1), { y: 330, size: 110 });
  big(c, t, 'AND THE STRAYS', W('n-9', 7), { y: 470, size: 96, box: '#FFFFFF' });
}

// 10. "Keep them thick, and don't over-pluck the arch": yellow outlines round both brows, then a thin red arch, crossed.
function shape(c, s, img, t) {
  const cam = view(433, 515, 1.75);
  picture(c, face(img), cam);
  vignette(c);
  browShape(c, cam, 'thick', clamp((t - W('n-10', 2)) / 0.35) * (1 - smooth(t, W('n-10', 4), W('n-10', 5))));
  browShape(c, cam, 'thin', clamp((t - W('n-10', 5)) / 0.35));
  if (t < W('n-10', 4)) big(c, t, 'KEEP THEM THICK', W('n-10', 2), { y: 330, size: 110 });
  else big(c, t, "DON'T OVER-PLUCK", W('n-10', 4), { y: 330, size: 110, box: RED, color: '#FFFFFF' });
}

// 11. The app: a phone with the real workout screen (the brow lift) springs up; EYES PROGRAM, BROW LIFTS, WIDE EYES.
const SCREEN_AT = { x: 540, y: 860, w: 470, rot: -0.04 };
function program(c, s, img, t) {
  backdrop(c, img);
  phone(c, img['workout-man'], { ...SCREEN_AT, y: 2350 - 1490 * easeBack(clamp(s / 0.5)) });
  if (t < W('n-11', 8)) big(c, t, 'EYES PROGRAM', W('n-11', 1), { y: 200, size: 110 });
  else if (t < W('n-11', 11)) big(c, t, 'BROW LIFTS', W('n-11', 8), { y: 200, size: 110 });
  else big(c, t, 'WIDE EYES', W('n-11', 11), { y: 200, size: 110 });
}

// 12. The camera mirror, then the face scan: the phone's screen changes on the words.
function mirror(c, s, img, t) {
  backdrop(c, img);
  const scanAt = W('n-12', 6), now = t < scanAt ? 'workout-mirror-man' : 'scan-result';
  const since = t < scanAt ? s : t - scanAt;
  phone(c, img[now], { ...SCREEN_AT, scale: 1 + 0.05 * (1 - clamp(since / 0.15)) });
  if (t < scanAt) big(c, t, 'CAMERA MIRROR', W('n-12', 2), { y: 200, size: 110 });
  else big(c, t, 'FACE SCAN', scanAt, { y: 200, size: 110, box: RED, color: '#FFFFFF' });
}

// 13. "Search FaceRep on the App Store": his face again, brows low and a slight squinch, the App Store card; a hold.
function outro(c, s, img, t) {
  picture(c, face(img, { lids: 0.6 }), view(432, 610, 1.2 + 0.05 * clamp(s / 3.5)));
  vignette(c, 0.7);
  storeCard(c, img.icon, { y: 1600, pop: popIn(t, V['n-13'] + 0.05, 0.35), name: APP_NAME });
}

const SHOTS = [
  [0, hook], [V['n-3'], raise], [W('n-4', 7), atPhone], [W('n-4', 11), talk], [V['n-5'], relax], [V['n-6'], squinch],
  [V['n-7'], lift], [V['n-8'], photo], [V['n-9'], clean], [V['n-10'], shape], [V['n-11'], program],
  [V['n-12'], mirror], [V['n-13'], outro],
];
const CAPTION_Y = new Map([[program, 1450], [mirror, 1450]]); // under the phone; elsewhere 1344
const NO_KICK = new Set([hook, photo, mirror]); // the hook, the shutter flash and the same phone

let buffer = null;
export const REEL = {
  seconds: Math.ceil(END('n-13') + 2.2),
  bpm: BPM,
  screens: ['workout-man', 'workout-mirror-man', 'scan-result'],
  art: ['01-front', '02-phone'],
  stills: [0, 0.6, 1.6, 3.0, 4.2, 5.8, 7.5, 8.5, 9.3, 11.0, 12.9, 14.3, 15.4, 16.9, 18.7, 20.9, 22.0, 23.4, 24.2, 25.1, 26.1, 28.0, 30.8, 33.2, 34.8, 37.0, 39.5],
  // For page/sound.js: hits on the first frame, the drop and each tip and the app; no beat from just after the lock
  // until "But" ("Hunter eyes are mostly bone" said dry over the X-ray); a whoosh into each other cut; dings on the
  // lock, BROWS LOW, CONFIDENT, KEEP THEM THICK and the App Store card; a tick for the shutter; a record scratch on
  // "A full squint".
  cues: {
    hits: [0, V['n-2'], V['n-3'], V['n-6'], V['n-9'], V['n-11']],
    cuts: [W('n-4', 7), W('n-4', 11), V['n-5'], V['n-7'], V['n-10'], V['n-12'], W('n-12', 6), V['n-13']],
    dings: [LOCK, W('n-5', 7), W('n-8', 4), W('n-10', 2), V['n-13'] + 0.1],
    ticks: [V['n-8']],
    scratches: [W('n-8', 5) - 0.05],
    quiet: [[0.6, V['n-2']]],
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
    // Every other cut lands with a quick zoom and a blur that clears in 0.18 s.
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
    grain(c, 0.025);
  },
};
