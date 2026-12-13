// "Jawline" (script.md), 26 s: why a jawline disappears in photos (flat light, the angle), then training the front of
// the neck with FaceRep's Chin Lift. The explainer guy from 014-017: straight on (art/01-front.png, 017's) and turned
// three-quarters (02-turn: Figma's image tool from his look in words, 12 Dec). Code relights the front picture (flat
// flash light or light from above, page/jaw/light.js) and draws the jaw trace, the viewfinder, the light and the
// platysma on top (page/jaw/marks.js); nothing in his face moves. The phonk beat (page/sound.js).
// Voice: Gemini (voice.json, one narrator), cut by hand at the right pauses and with one sound patched (script.md);
// word times from reels/words.mjs.
//   node reels/render.mjs reels/019-jawline --stills

import { grain } from '/page/cast/pen.js';
import { flash, phone, shake, slam, words as bigWords } from '/page/draw.js';
import {
  YELLOW, camera, caption, captions, chip, clamp, easeBack, easeOut, fontsReady, popIn, storeCard, toScreen,
} from '/page/explain.js';
import { FRONT_JAW, FRONT_MID, TURN_JAW } from '/page/jaw/face.js';
import { relit } from '/page/jaw/light.js';
import { bloom, cornerArc, jawTrace, platysma, raysFromAbove, viewfinder } from '/page/jaw/marks.js';

await fontsReady();

const APP_NAME = 'FaceRep: Looksmax Face Workout';
const BPM = 120;
const INK = '#0B0D10', RED = '#E5322D', TRACE_RED = '#FF4A3D';
const GRADE = 'contrast(1.08) saturate(1.04) brightness(0.95)';
const XRAY = 'contrast(1.3) saturate(0.15) brightness(0.45)';

// Each clip's words (node reels/words.mjs reels/019-jawline); the clips follow each other 0.18 s apart.
const WORDS = {
  'n-1': [["Why",0.01,0.25],["your",0.25,0.53],["jawline",0.53,1.16],["disappears",1.16,1.92],["in",1.92,2.11],["photos.",2.11,2.59]],
  'n-2': [["One:",0.06,0.4],["flat",0.67,0.9],["light.",0.9,1.17]],
  'n-3': [["Front",0.06,0.36],["light",0.36,0.65],["erases",0.65,1.21],["your",1.21,1.47],["jaw.",1.47,1.69],["Light",2.09,2.3],["from",2.3,2.49],["above",2.49,2.86],["puts",2.86,3.04],["a",3.04,3.15],["shadow",3.15,3.47],["under",3.47,3.76],["it.",3.76,3.89]],
  'n-4': [["Two:",0.06,0.26],["the",0.48,0.64],["angle.",0.64,0.92]],
  'n-5': [["Straight",0.06,0.45],["on,",0.45,0.63],["your",0.63,0.88],["jaw",0.88,1.09],["looks",1.09,1.37],["flat.",1.37,1.62],["Turn",1.88,2.01],["your",2.01,2.14],["face",2.14,2.32],["a",2.32,2.39],["little.",2.39,2.61]],
  'n-6': [["Three:",0.06,0.35],["train",0.73,0.96],["the",0.96,1.14],["front",1.14,1.37],["of",1.37,1.52],["your",1.52,1.73],["neck.",1.73,1.93]],
  'n-7': [["FaceRep's",0.07,0.59],["Chin",0.59,0.81],["Lift:",0.81,1.02],["tilt",1.3,1.49],["your",1.49,1.68],["head",1.68,1.87],["back",1.87,2.07],["and",2.07,2.23],["push",2.23,2.42],["your",2.42,2.61],["lower",2.61,2.91],["lip",2.91,3.08],["over",3.08,3.35],["your",3.35,3.54],["top",3.54,3.71],["lip.",3.71,3.87]],
  'n-8': [["Plus",0.06,0.26],["a",0.26,0.38],["camera",0.38,0.81],["mirror,",0.81,1.15],["and",1.15,1.33],["a",1.33,1.44],["face",1.44,1.73],["scan",1.73,1.93],["that",1.93,2.13],["measures",2.13,2.62],["how",2.62,2.79],["your",2.79,3],["face",3,3.28],["moves.",3.28,3.6]],
  'n-9': [["Search",0.05,0.29],["FaceRep",0.29,0.71],["on",0.71,0.84],["the",0.84,0.99],["App",0.99,1.15],["Store.",1.15,1.44]],
};
const V = {}; // when each clip starts
Object.keys(WORDS).reduce((at, id) => {
  V[id] = at;
  return at + WORDS[id].at(-1)[2] + 0.18;
}, 0.15);
const W = (id, i) => V[id] + WORDS[id][i][1];
const END = (id) => V[id] + WORDS[id].at(-1)[2];
const GONE = W('n-1', 3); // "disappears": a shutter flash, and the jaw's line is gone

const CAPS = captions({
  'n-1': ['Why your *jawline*', '*disappears* in *photos.*'],
  'n-2': ['*One:* *flat light.*'],
  'n-3': ['*Front light*', '*erases* your jaw.', 'Light from *above*', 'puts a *shadow*', 'under it.'],
  'n-4': ['*Two:* the *angle.*'],
  'n-5': ['*Straight on,*', 'your jaw looks *flat.*', '*Turn* your face', 'a *little.*'],
  'n-6': ['*Three:* train', 'the *front of your neck.*'],
  'n-7': ["*FaceRep's Chin Lift:*", 'tilt your *head back*', 'and push your', '*lower lip*', 'over your *top lip.*'],
  'n-8': ['Plus a *camera mirror,*', 'and a *face scan*', 'that measures how', 'your *face moves.*'],
  'n-9': ['Search *FaceRep*', 'on the *App Store.*'],
}, WORDS, V).filter((ch) => ch.from >= V['n-2'] - 0.05); // the cover title says the first line

// view(x, y, z): z times closer, centred on the picture's point (x, y) but never past its edges (both 864 x 1536).
function view(x, y, z = 1) {
  const k = (1080 / 864) * z, hw = 540 / k, hh = 960 / k;
  return { fx: clamp(x, hw, 864 - hw), fy: clamp(y, hh, 1536 - hh), k };
}
const smooth = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
// The front picture with flat light (0-1) and light from above (0-1) faded over it; the turned picture.
function front(c, img, cam, { flat = 0, top = 0 } = {}) {
  const lit = relit(img['01-front']);
  camera(c, cam, () => {
    c.filter = GRADE;
    c.drawImage(img['01-front'], 0, 0);
    c.filter = 'none';
    if (top > 0) {
      c.globalAlpha = top;
      c.drawImage(lit.top, 0, 0);
    }
    if (flat > 0) {
      c.globalAlpha = flat;
      c.drawImage(lit.flat, 0, 0);
    }
  });
}
const turned = (c, img, cam, filter = GRADE) => camera(c, cam, () => {
  c.filter = filter;
  c.drawImage(img['02-turn'], 0, 0);
});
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
    camera(b, view(400, 760, 1.1), () => {
      b.filter = 'blur(18px) brightness(0.34) saturate(0.8)';
      b.drawImage(img['02-turn'], 0, 0);
    });
    const g = b.createRadialGradient(540, 880, 0, 540, 880, 950);
    g.addColorStop(0, 'rgba(62, 216, 228, 0.18)');
    g.addColorStop(1, 'rgba(62, 216, 228, 0)');
    b.fillStyle = g;
    b.fillRect(0, 0, 1080, 1920);
  }
  c.drawImage(blurred, 0, 0);
}
// The tip's number in a yellow badge, top left, slammed in at `at`: a sticker with a dark ring, drawn after the big
// words so it can sit on the corner of a long label.
function badge(c, n, t, at) {
  const pop = slam(t, at);
  if (!pop) return;
  c.save();
  c.translate(118, 196);
  c.scale(pop, pop);
  c.fillStyle = YELLOW;
  c.strokeStyle = INK;
  c.lineWidth = 8;
  c.beginPath();
  c.arc(0, 0, 66, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.fillStyle = INK;
  c.font = '100px Anton';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(n, 0, 6);
  c.restore();
}
// Big words; in the tips they sit a little right of centre (x: TIP_X), clear of the number badge.
const TIP_X = 585;
const big = (c, t, str, at, { x = 540, y = 330, size = 120, box = YELLOW, color = INK } = {}) =>
  bigWords(c, str, { x, y, size, color, box, pop: slam(t, at), shake: shake(t, at) });
// The split's line between flat light (left) and light from above (right), with a round handle.
function divider(c, x, y, alpha) {
  c.save();
  c.globalAlpha = alpha;
  c.fillStyle = '#FFFFFF';
  c.shadowColor = 'rgba(0, 0, 0, 0.45)';
  c.shadowBlur = 12;
  c.fillRect(x - 3, 0, 6, 1920);
  c.beginPath();
  c.arc(x, y, 36, 0, Math.PI * 2);
  c.fill();
  c.shadowBlur = 0;
  c.fillStyle = INK;
  for (const d of [-1, 1]) {
    c.beginPath();
    c.moveTo(x + d * 24, y);
    c.lineTo(x + d * 9, y - 12);
    c.lineTo(x + d * 9, y + 12);
    c.closePath();
    c.fill();
  }
  c.restore();
}

// 1. The cover and hook: JAWLINE, GONE IN PHOTOS? over his face split down the middle: flat flash light on the left,
// light from above on the right with his jaw's line in yellow. On "disappears" a shutter flash: the line whips across,
// the whole face goes flat and the yellow line is gone; no beat until "One". A viewfinder on "photos".
function hook(c, s, img, t) {
  const cam = view(FRONT_MID, 800, 1.1 + 0.1 * smooth(t, 0, V['n-2']));
  const wipe = easeOut(clamp((t - GONE) / 0.22)), mid = toScreen([FRONT_MID, 0], cam)[0];
  const x = mid + (1100 - mid) * wipe;
  front(c, img, cam, { top: 1 });
  c.save();
  c.beginPath();
  c.rect(0, 0, x, 1920);
  c.clip();
  front(c, img, cam, { flat: 1 });
  c.restore();
  c.save();
  c.beginPath();
  c.rect(x, 0, 1080 - x, 1920);
  c.clip();
  jawTrace(c, cam, FRONT_JAW.slice(13), { alpha: 1 - wipe });
  c.restore();
  vignette(c, 0.45);
  if (wipe < 1) divider(c, x, toScreen([0, 900], cam)[1], 1 - wipe);
  viewfinder(c, t, popIn(t, W('n-1', 5) - 0.05, 0.15));
  bigWords(c, 'JAWLINE', { y: 290, size: 170, color: INK, box: YELLOW, shake: shake(t, GONE) });
  bigWords(c, 'GONE IN PHOTOS?', { y: 470, size: 96, color: '#FFFFFF', box: RED, shake: shake(t, GONE) });
  if (t >= GONE) flash(c, t - GONE);
}

// 2. "One: flat light. Front light erases your jaw.": the flat face, a soft flash bloom; a red line along his jaw is
// wiped away on "erases". "Light from above puts a shadow under it.": light streams down from the top, the light on
// his face turns from flat to from above, the shadow forms under his jaw and its line draws on in yellow.
function light(c, s, img, t) {
  const above = smooth(t, W('n-3', 5), W('n-3', 9));
  const cam = view(FRONT_MID, 870, 1.45 + 0.12 * clamp(s / 5.4));
  front(c, img, cam, { flat: 1 - above, top: above });
  vignette(c, 0.4);
  const pop = t >= W('n-3', 0) ? Math.exp(-(t - W('n-3', 0)) * 4) : 0; // a camera flash on "Front"
  bloom(c, (1 - above) * (0.3 + 0.7 * pop), [540, 1280]);
  raysFromAbove(c, above);
  jawTrace(c, cam, FRONT_JAW, {
    color: TRACE_RED,
    to: easeOut(clamp((t - W('n-3', 0)) / 0.45)),
    from: smooth(t, W('n-3', 2), W('n-3', 4) + 0.15),
  });
  jawTrace(c, cam, FRONT_JAW, { to: easeOut(clamp((t - W('n-3', 10)) / 0.55)) });
  if (t < W('n-3', 5)) {
    big(c, t, 'FLAT LIGHT', W('n-2', 1), { x: TIP_X, y: 300, size: 140, box: RED, color: '#FFFFFF' });
    big(c, t, 'ERASES YOUR JAW', W('n-3', 2), { x: TIP_X, y: 460, size: 96, box: '#FFFFFF' });
  } else big(c, t, 'LIGHT FROM ABOVE', W('n-3', 5), { x: TIP_X, y: 300, size: 116 });
  badge(c, '1', t, V['n-2']);
  chip(c, t, [[W('n-3', 10), 'SHADOW']], { x: 820, y: 1560, size: 44, to: toScreen([520, 1060], cam) });
}

// 3. "Two: the angle. Straight on, your jaw looks flat.": his face straight on in a viewfinder, plain light; a red
// line round his jaw, a rounded U.
function angle(c, s, img, t) {
  const cam = view(FRONT_MID, 780, 1.18 + 0.08 * clamp(s / 3));
  front(c, img, cam);
  vignette(c, 0.45);
  viewfinder(c, t, 1);
  jawTrace(c, cam, FRONT_JAW, { color: TRACE_RED, to: easeOut(clamp((t - W('n-5', 3)) / 0.45)), alpha: 0.9 });
  if (t < W('n-5', 0)) big(c, t, 'THE ANGLE', W('n-4', 1), { x: TIP_X, y: 300, size: 140 });
  else big(c, t, 'STRAIGHT ON', W('n-5', 0), { x: TIP_X, y: 300, size: 130, box: '#FFFFFF' });
  big(c, t, 'LOOKS FLAT', W('n-5', 5), { x: TIP_X, y: 460, size: 110, box: RED, color: '#FFFFFF' });
  badge(c, '2', t, V['n-4']);
}

// 4. "Turn your face a little.": the turned picture; his jaw's line draws on in yellow from his ear to his chin, with
// the corner it turns marked.
function turn(c, s, img, t) {
  const cam = view(400, 830, 1.22 + 0.06 * clamp(s / 0.9));
  turned(c, img, cam);
  vignette(c, 0.45);
  viewfinder(c, t, 1);
  jawTrace(c, cam, TURN_JAW, { to: easeOut(clamp((s - 0.08) / 0.45)) });
  cornerArc(c, cam, clamp((t - W('n-5', 10)) / 0.25));
  big(c, t, 'TURN A LITTLE', W('n-5', 6), { y: 300, size: 120 });
}

// 5. "Three: train the front of your neck.": closer on his neck; it turns to an X-ray and the platysma draws on in red
// from his jaw to his collar.
function neck(c, s, img, t) {
  const cam = view(370, 1010, 1.6 + 0.12 * clamp(s / 2));
  const xr = smooth(t, W('n-6', 1) - 0.05, W('n-6', 1) + 0.25);
  turned(c, img, cam);
  if (xr > 0) {
    c.save();
    c.globalAlpha = 0.85 * xr;
    turned(c, img, cam, XRAY);
    c.restore();
  }
  vignette(c, 0.5);
  platysma(c, cam, clamp((t - W('n-6', 1)) / 0.8), xr);
  big(c, t, 'TRAIN YOUR NECK', W('n-6', 1), { x: TIP_X, y: 300, size: 120 });
  badge(c, '3', t, V['n-6']);
  chip(c, t, [[W('n-6', 3), 'PLATYSMA']], { x: 760, y: 1590, size: 46, to: toScreen([420, 1100], cam) });
}

// 6. The app: a phone with the real Chin Lift page springs up; CHIN LIFT, HEAD BACK, LIP OVER LIP.
const SCREEN_AT = { x: 540, y: 860, w: 470, rot: -0.04 };
function app(c, s, img, t) {
  backdrop(c, img);
  phone(c, img['exercise-man'], { ...SCREEN_AT, y: 2350 - 1490 * easeBack(clamp(s / 0.5)) });
  if (t < W('n-7', 3)) big(c, t, 'CHIN LIFT', W('n-7', 1), { y: 200, size: 130 });
  else if (t < W('n-7', 10)) big(c, t, 'HEAD BACK', W('n-7', 3), { y: 200, size: 120, box: '#FFFFFF' });
  else big(c, t, 'LIP OVER LIP', W('n-7', 10), { y: 200, size: 120 });
}

// 7. The camera mirror, then the face scan: the phone's screen changes on the words.
function mirror(c, s, img, t) {
  backdrop(c, img);
  const scanAt = W('n-8', 6), now = t < scanAt ? 'workout-mirror-man' : 'scan-result';
  const since = t < scanAt ? s : t - scanAt;
  phone(c, img[now], { ...SCREEN_AT, scale: 1 + 0.05 * (1 - clamp(since / 0.15)) });
  if (t < scanAt) big(c, t, 'CAMERA MIRROR', W('n-8', 2), { y: 200, size: 110 });
  else big(c, t, 'FACE SCAN', scanAt, { y: 200, size: 110, box: RED, color: '#FFFFFF' });
}

// 8. "Search FaceRep on the App Store": the turned picture again, the App Store card; a hold.
function outro(c, s, img, t) {
  turned(c, img, view(400, 780, 1.1 + 0.05 * clamp(s / 3.6)));
  vignette(c, 0.7);
  storeCard(c, img.icon, { y: 1600, pop: popIn(t, V['n-9'] + 0.05, 0.35), name: APP_NAME });
}

const SHOTS = [
  [0, hook], [V['n-2'], light], [V['n-4'], angle], [W('n-5', 6), turn], [V['n-6'], neck], [V['n-7'], app],
  [V['n-8'], mirror], [V['n-9'], outro],
];
const CAPTION_Y = new Map([[app, 1450], [mirror, 1450]]); // under the phone; elsewhere 1344
const NO_KICK = new Set([hook, mirror]); // the hook and the same phone

let buffer = null;
export const REEL = {
  seconds: Math.ceil(END('n-9') + 2.2),
  bpm: BPM,
  screens: ['exercise-man', 'workout-mirror-man', 'scan-result'],
  art: ['01-front', '02-turn'],
  stills: [0, 0.7, 1.2, 1.4, 2.5, 3.2, 3.8, 4.6, 5.3, 6.2, 6.9, 7.7, 8.2, 8.7, 9.6, 10.9, 11.5, 12.0, 12.5, 13.1, 13.9, 14.6, 15.9, 17.3, 18.6, 20.3, 21.6, 22.5, 24.0, 25.7],
  // For page/sound.js: hits on the first frame, the drop and each tip and the app; no beat from the shutter flash
  // until "One" ("...disappears in photos" said dry); a whoosh into the other cuts; a record scratch on "erases";
  // dings on the shadow, the jaw's corner, PLATYSMA and the App Store card; a tick for the shutter.
  cues: {
    hits: [0, V['n-2'], V['n-4'], V['n-6'], V['n-7']],
    cuts: [W('n-5', 6), V['n-8'], W('n-8', 6), V['n-9']],
    dings: [W('n-3', 10), W('n-5', 10), W('n-6', 3), V['n-9'] + 0.1],
    ticks: [GONE],
    scratches: [W('n-3', 2) - 0.05],
    quiet: [[GONE, V['n-2']]],
    end: END('n-9') + 0.6,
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
