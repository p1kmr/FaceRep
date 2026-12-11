// "Phone neck" (script.md), 29 s. A faceless explainer, after the posture reels the owner sent (2026-12-07): a
// narrator, short captions with a yellow keyword, and one guy in profile. He is AI pictures (art/, the words in
// script.md): standing straight, on his phone, at his desk at night. Code moves his head forward and fills a double
// chin under his jaw in the straight picture (page/profile/posture.js), so both postures are the same picture and his
// head can glide between them. Code adds the guide lines, the label chips, the scan line, the app's real Coach screen
// with its Posture Check reminder, and an App Store card.
// Voice: Gemini (voice.json, one narrator); word times from reels/words.mjs.
//   node reels/render.mjs reels/014-phone-neck --stills

import { softBed } from '/page/bed.js';
import { grain } from '/page/cast/pen.js';
import { liftCard, phone } from '/page/draw.js';
import {
  CYAN, RED_LINE, camera, caption, captions, chip, clamp, easeOut, fontsReady, guide, popIn, scanLine, sky, storeCard, toScreen,
} from '/page/explain.js';
import { posture } from '/page/profile/posture.js';

await fontsReady();

// When each voice clip starts, and when each word is said inside it (node reels/words.mjs reels/014-phone-neck).
const V = { 'n-1': 0.15, 'n-2': 3.45, 'n-3': 6.55, 'n-4': 7.95, 'n-5': 10.2, 'n-6': 13.55, 'n-7': 17.6, 'n-8': 22.5, 'n-9': 26.35 };
const WORDS = {
  'n-1': [['That', 0, 0.22], ['double', 0.22, 0.59], ['chin', 0.59, 0.81], ['might', 0.81, 1.06], ['not', 1.06, 1.25], ['be', 1.25, 1.4], ['fat.', 1.4, 1.59], ['It', 1.84, 1.99], ['might', 1.99, 2.22], ['be', 2.22, 2.36], ['your', 2.36, 2.57], ['posture.', 2.57, 3.03]],
  'n-2': [['When', 0.06, 0.26], ['your', 0.26, 0.47], ['head', 0.47, 0.67], ['drifts', 0.67, 0.94], ['forward,', 0.94, 1.32], ['the', 1.32, 1.49], ['skin', 1.49, 1.7], ['under', 1.7, 2.02], ['your', 2.02, 2.22], ['chin', 2.22, 2.42], ['bunches', 2.42, 2.8], ['up.', 2.8, 2.95]],
  'n-3': [['Even', 0.06, 0.32], ['lean', 0.32, 0.51], ['guys', 0.51, 0.69], ['get', 0.69, 0.85], ['one.', 0.85, 1.09]],
  'n-4': [['Now', 0.06, 0.24], ['pull', 0.24, 0.45], ['your', 0.45, 0.66], ['head', 0.66, 0.87], ['back', 0.87, 1.08], ['over', 1.08, 1.38], ['your', 1.38, 1.59], ['shoulders.', 1.59, 2.04]],
  'n-5': [['Watch', 0.06, 0.25], ['the', 0.25, 0.39], ['angle', 0.39, 0.64], ['under', 0.64, 0.9], ['your', 0.9, 1.06], ['jaw.', 1.06, 1.2], ['Same', 1.65, 1.96], ['face,', 1.96, 2.26], ['two', 2.38, 2.58], ['seconds.', 2.58, 3]],
  'n-6': [['Phone,', 0.06, 0.43], ['laptop,', 0.43, 0.83], ['desk:', 0.83, 1.06], ['hours', 1.2, 1.52], ['a', 1.52, 1.67], ['day', 1.67, 1.91], ['with', 1.91, 2.18], ['your', 2.18, 2.46], ['head', 2.46, 2.74], ['pushed', 2.74, 3.21], ['forward.', 3.21, 3.72]],
  'n-7': [['The', 0.06, 0.26], ['fix', 0.26, 0.46], ['is', 0.46, 0.63], ['a', 0.63, 0.76], ['chin', 0.76, 1], ['tuck.', 1, 1.23], ['Glide', 1.65, 1.94], ['your', 1.94, 2.12], ['head', 2.12, 2.31], ['straight', 2.31, 2.6], ['back,', 2.6, 2.78], ['hold', 3.1, 3.34], ['five', 3.34, 3.68], ['seconds,', 3.68, 4.13], ['ten', 4.13, 4.33], ['reps.', 4.33, 4.57]],
  'n-8': [["It's", 0.06, 0.21], ['in', 0.21, 0.33], ["FaceRep's", 0.33, 0.75], ['jawline', 0.75, 1.15], ['program,', 1.15, 1.47], ['and', 1.47, 1.62], ['the', 1.62, 1.77], ['coach', 1.77, 1.97], ['can', 1.97, 2.11], ['remind', 2.11, 2.41], ['you', 2.41, 2.56], ['to', 2.56, 2.68], ['check', 2.68, 2.88], ['your', 2.88, 3.05], ['posture.', 3.05, 3.45]],
  'n-9': [['Comment', 0.06, 0.39], ['if', 0.39, 0.52], ['you', 0.52, 0.67], ['just', 0.67, 0.84], ['sat', 0.84, 1], ['up', 1, 1.12], ['straight.', 1.12, 1.4]],
};
// When a word starts, in reel time.
const W = (id, i) => V[id] + WORDS[id][i][1];
const CAPS = captions({
  'n-1': ['That *double chin*', 'might not be *fat.*', 'It might be', 'your *posture.*'],
  'n-2': ['When your head', '*drifts forward,*', 'the skin under', 'your *chin*', 'bunches up.'],
  'n-3': ['Even lean guys', 'get *one.*'],
  'n-4': ['Now pull your', '*head back*', 'over your *shoulders.*'],
  'n-5': ['Watch the *angle*', 'under your *jaw.*', 'Same face,', '*two seconds.*'],
  'n-6': ['Phone, laptop,', 'desk:', '*hours* a day', 'with your head', 'pushed *forward.*'],
  'n-7': ['The fix is', 'a *chin tuck.*', 'Glide your head', '*straight back,*', 'hold *five seconds,*', '*ten reps.*'],
  'n-8': ["It's in *FaceRep's*", '*jawline* program,', 'and the coach', 'can remind you', 'to check your *posture.*'],
  'n-9': ['Comment if you', 'just *sat up straight.*'],
}, WORDS, V);
CAPS[0].from = -0.2; // the first frame is the cover: it already says "That double chin", fully faded in

// The pictures are 720 x 1280: at 1.5 screen pixels per picture pixel one fills the frame. view(x, y, z): z times
// closer, centred on the picture's point (x, y) but never past its edges.
function view(x, y, z = 1) {
  const k = 1.5 * z, hw = 540 / k, hh = 960 / k;
  return { fx: clamp(x, hw, 720 - hw), fy: clamp(y, hh, 1280 - hh), k };
}
const ease = (t, a, b) => easeOut(clamp((t - a) / (b - a)));
const smooth = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };

// His posture in the straight picture (art/01-straight.png), in its pixels: at 1 his head is 24 px forward and the
// skin under his chin fills the corner above his neck.
const FORWARD = {
  head: [24, 6],
  neck: [540, 770],
  chin: { at: [482, 668], r: 86, push: [7.9, 36] },
  shade: [[556, 650], [542, 654], [524, 651], [502, 645], [482, 642], [466, 644]],
  crease: [[542, 654], [524, 651], [502, 645], [482, 642], [466, 644]],
  light: [[538, 660], [522, 659], [500, 654], [481, 653]],
};
// Points on him in the straight picture: the line under his jaw, its angle, his ear and his shoulder below it.
const UNDER_CHIN = [[560, 654], [530, 663], [495, 664], [462, 667], [450, 695]];
const CHIN = [560, 654], CORNER = [458, 666], NECK = [436, 730], EAR = [305, 485], SHOULDER = [305, 755];

let guy = null;
const him = (img) => (guy ??= posture(img['01-straight'], FORWARD));
// The straight picture with his head forward by fwd (0 straight, 1 forward with a double chin), under a camera.
const pose = (c, img, cam, fwd) => camera(c, cam, () => him(img).draw(c, fwd));
const picture = (c, pic, cam) => camera(c, cam, () => c.drawImage(pic, 0, 0));
// Where a point of the straight picture is on screen, with his head forward by fwd.
const on = (img, pt, fwd, cam) => toScreen(him(img).at(pt, fwd), cam);

// 1. Hook: the double chin, then his head glides back on "your posture".
function hook(c, s, img, t) {
  const fwd = 1 - smooth(t, W('n-1', 10), W('n-1', 11) + 0.25);
  pose(c, img, view(440, 600, 1.3 + 0.06 * (s / 3.3)), fwd);
}

// 2. On his phone: the camera follows his head down toward the phone.
function onPhone(c, s, img, t) {
  const k = smooth(t, W('n-2', 2), W('n-2', 4) + 0.3);
  picture(c, img['02-phone'], view(390 + 12 * k, 470 + 24 * k, 1.12 + 0.03 * (s / 1.3) + 0.08 * k));
}

// 3. The pouch under his chin: a red line along it and its name; on "even lean guys" the camera pulls back to all of him.
function pouch(c, s, img, t) {
  const back = smooth(t, V['n-3'], V['n-3'] + 0.7);
  const cam = view(470 - 110 * back, 640 - 40 * back, 1.6 + 0.03 * (s / 3) - 0.6 * back);
  pose(c, img, cam, 1);
  const line = UNDER_CHIN.map((pt) => on(img, pt, 1, cam));
  guide(c, t, line, { at: W('n-2', 8), color: RED_LINE, dur: 0.5, alpha: 1 - back });
  chip(c, t, [[W('n-2', 10), 'DOUBLE CHIN']], { x: 800, y: 1560, to: line[2], out: V['n-3'] + 0.35 });
}

// 4. A scan line wipes down: above it his head is already back.
function wipe(c, s, img, t) {
  const cam = view(420, 620, 1.2);
  const y = 120 + 1500 * smooth(t, W('n-4', 2), W('n-4', 6));
  c.save();
  c.beginPath();
  c.rect(0, 0, 1080, y);
  c.clip();
  pose(c, img, cam, 0);
  c.restore();
  c.save();
  c.beginPath();
  c.rect(0, y, 1080, 1920 - y);
  c.clip();
  pose(c, img, cam, 1);
  c.restore();
  if (y < 1610) scanLine(c, y);
  guide(c, t, [toScreen(EAR, cam), toScreen(SHOULDER, cam)], { at: W('n-4', 7), color: CYAN, dur: 0.35 });
  chip(c, t, [[W('n-4', 7), 'EARS OVER SHOULDERS']], { x: 540, y: 300 });
}

// 5. The angle under his jaw, then "same face, two seconds": he flicks between the two.
function angle(c, s, img, t) {
  const cam = view(470, 620, 1.5 + 0.05 * (s / 3.3));
  const flicks = [W('n-5', 6), W('n-5', 7), W('n-5', 8), W('n-5', 9)];
  const fwd = flicks.filter((f) => t >= f).length % 2;
  pose(c, img, cam, fwd);
  if (!fwd) {
    const pts = [CHIN, CORNER, NECK].map((pt) => toScreen(pt, cam));
    guide(c, t, pts, { at: W('n-5', 2), color: CYAN, dur: 0.5 });
    chip(c, t, [[W('n-5', 2), 'JAW ANGLE']], { x: 830, y: 1520, to: pts[1], out: flicks[0] });
  }
}

// 6. Hours at his desk at night; the camera creeps in on "with your head pushed forward".
function atDesk(c, s, img, t) {
  const creep = smooth(t, W('n-6', 6), W('n-6', 10) + 0.3);
  picture(c, img['03-desk'], view(380 + 20 * creep, 560 - 50 * creep, 1.08 + 0.04 * (s / 4) + 0.2 * creep));
  chip(c, t, [[W('n-6', 3), 'HOURS A DAY']], { x: 540, y: 230 });
}

// 7. The fix: a chin tuck. He glides his head straight back (an arrow), holds, and does quick reps.
function tuck(c, s, img, t) {
  const cam = view(450, 600, 1.4);
  const glide = smooth(t, W('n-7', 6), W('n-7', 10) + 0.2);
  const reps = t > W('n-7', 14) ? Math.abs(Math.sin((t - W('n-7', 14)) * Math.PI * 1.6)) : 0;
  const fwd = 0.7 * (1 - glide) + 0.45 * reps;
  pose(c, img, cam, fwd);
  chip(c, t, [[W('n-7', 4), 'CHIN TUCK'], [W('n-7', 11), 'HOLD 5 S'], [W('n-7', 14), 'x10 REPS']], { x: 540, y: 300 });
  if (t > W('n-7', 6) && t < W('n-7', 11)) { // an arrow in front of his chin: straight back
    const [x, y] = on(img, [575, 600], fwd, cam);
    guide(c, t, [[x + 230, y], [x + 50, y]], { at: W('n-7', 6), color: CYAN, dur: 0.5, dots: false });
    c.save();
    c.fillStyle = CYAN;
    c.translate(x + 34, y);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(34, -22);
    c.lineTo(34, 22);
    c.closePath();
    c.globalAlpha = ease(t, W('n-7', 6) + 0.4, W('n-7', 6) + 0.6);
    c.fill();
    c.restore();
  }
}

// 8. The app: the real Coach screen, its Posture Check reminder lifted out, and the App Store card.
function app(c, s, img, t) {
  sky(c, { glowX: 540, glowY: 900 });
  const up = ease(t, V['n-8'], V['n-8'] + 0.45);
  phone(c, img.coach, { x: 540, y: 820 + 900 * (1 - up), w: 520, rot: -0.03 * (1 - up) });
  liftCard(c, img.coach, { sx: 40, sy: 1500, sw: 1000, sh: 410, sRadius: 50, x: 560, y: 1000, w: 900, rot: -0.02, pop: popIn(t, W('n-8', 9), 0.3) });
  storeCard(c, img.icon, { y: 1600, pop: popIn(t, W('n-8', 2), 0.35) });
}

// 9. The ask: he sits up straight once more.
function ask(c, s, img, t) {
  const fwd = 0.5 * (1 - smooth(t, W('n-9', 4), W('n-9', 6) + 0.2));
  pose(c, img, view(440, 600, 1.3 + 0.05 * (s / 2.6)), fwd);
  storeCard(c, img.icon, { y: 1600, pop: popIn(t, V['n-9'] + 0.3, 0.35) });
}

const SHOTS = [
  [0, hook], [V['n-2'], onPhone], [W('n-2', 5), pouch], [V['n-4'], wipe], [V['n-5'], angle], [V['n-6'], atDesk],
  [V['n-7'], tuck], [V['n-8'], app], [V['n-9'], ask],
];

let buffer = null;
export const REEL = {
  seconds: 29,
  screens: ['coach'],
  art: ['01-straight', '02-phone', '03-desk'],
  stills: [0, 0.8, 3.1, 4.4, 6.4, 8.9, 10.9, 12.3, 15.2, 18.6, 20.0, 21.2, 24.9, 27.6],
  // The soft bed (page/bed.js): a light whoosh into each cut, a ding as the reminder lifts out, the drums stop
  // after the last word and the chords ring out.
  makeSound: softBed,
  cues: { cuts: SHOTS.slice(1).map(([at]) => at), dings: [W('n-8', 9)], end: 28.2 },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw(c, t, img) {
    if (!buffer) buffer = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 });
    const b = buffer.getContext('2d');
    const i = SHOTS.findLastIndex(([at]) => t >= at), s = t - SHOTS[i][0];
    b.setTransform(1, 0, 0, 1, 0, 0);
    b.clearRect(0, 0, 1080, 1920);
    b.imageSmoothingQuality = 'high';
    SHOTS[i][1](b, s, img, t);
    // Every cut lands with a quick zoom and a blur that clears in 0.18 s.
    const kick = i === 0 ? 0 : 1 - clamp(s / 0.18);
    c.save();
    if (kick > 0) c.filter = `blur(${10 * kick}px)`;
    const z = 1 + 0.07 * kick * kick;
    c.translate(540, 960);
    c.scale(z, z);
    c.translate(-540, -960);
    c.drawImage(buffer, 0, 0);
    c.restore();
    caption(c, CAPS, t);
    grain(c, 0.025);
  },
};
