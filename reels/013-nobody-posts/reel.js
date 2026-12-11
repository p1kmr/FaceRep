// "Nobody posts this" (script.md), 28 s. The girls' looksmax reel: at her vanity at night Mia shows the part of her
// routine nobody posts, face reps (the app's real workout screen, Cheek Lift and Chin Lift with the app's red muscle
// glow on the area they work). Her roommate Jess walks in on her Fish Face (a record scratch, the beat stops), Mia
// doesn't break ("Shh. Rep six."), and Jess sits down beside her. Hand-painted anime pictures (art/, made in Figma from
// the same words for Mia and Jess, see script.md); code adds the words, the glow, the phone, Rep and the end card.
// Voices: Gemini (voice.json); Mia's take was cut by hand at its pauses (voice.mjs's cutter misplaced three lines);
// n-1 is reel 010's narrator clip, "Download FaceRep. On the App Store."
//   node reels/render.mjs reels/013-nobody-posts --stills

import { painting, shade } from '/page/art.js';
import { grain, use } from '/page/cast/pen.js';
import { repStand } from '/page/cast/stage.js';
import { RED, WHITE, background, button, clamp, easeBack, easeOut, flash, icon, liftCircle, phone, shake, slam, text, words } from '/page/draw.js';

// When each clip starts (word onsets inside the clips were measured with whisper and the pauses).
const V = { 'm-1': 0.3, 'm-2': 2.6, 'm-3': 6.1, 'm-4': 8.1, 'm-5': 10.6, 'm-6': 12.1, 'j-1': 14.85, 'm-7': 17.6, 'j-2': 19.1, 'n-1': 23.2 };
const RING = V['m-4'] + 1.5; // the app's ring lifts out after "Every night."
const CAUGHT = 14.5, BACK = 17.5; // the beat stops when Jess walks in and comes back on "Shh."

const pop = (t, at, d = 0.25) => easeBack(clamp((t - at) / d));
// Mia's words are white on red, Jess's red on white: who is talking reads with the sound off.
const mia = (c, t, str, y, at, size = 120, jolt = 0) => words(c, str, { y, size, box: RED, pop: slam(t, at), shake: jolt });
const jess = (c, t, str, y, at, size = 120) => words(c, str, { y, size, color: RED, box: WHITE, pop: slam(t, at) });

// Draws fn in the picture's own pixels, wherever painting() put the picture (the same sums as page/art.js).
function onPicture(c, pic, { zoom = 1, fx = 0.5, fy = 0.5 }, fn) {
  const k = Math.max(1080 / pic.width, 1920 / pic.height) * zoom, w = pic.width * k, h = pic.height * k;
  c.save();
  c.translate(clamp(540 - fx * w, 1080 - w, 0), clamp(960 - fy * h, 1920 - h, 0));
  c.scale(k, k);
  fn();
  c.restore();
}

// The app's red muscle colour on the area a move works: a soft band from (x1, y1) to (x2, y2), w wide, with fine
// fibres, fading in after `at` and squeezing on the beat like the app's ring.
function glow(c, t, at, [x1, y1, x2, y2], w) {
  const a = clamp((t - at) / 0.35) * (0.55 + 0.2 * Math.sin((t - at) * Math.PI * 2));
  if (a <= 0) return;
  const len = Math.hypot(x2 - x1, y2 - y1);
  c.save();
  c.translate((x1 + x2) / 2, (y1 + y2) / 2);
  c.rotate(Math.atan2(y2 - y1, x2 - x1));
  c.globalAlpha = a;
  c.filter = 'blur(10px)';
  const g = c.createRadialGradient(0, 0, 0, 0, 0, len / 2);
  g.addColorStop(0, 'rgba(240, 52, 45, 0.9)');
  g.addColorStop(1, 'rgba(240, 52, 45, 0)');
  c.fillStyle = g;
  c.beginPath();
  c.ellipse(0, 0, len / 2, w / 2, 0, 0, Math.PI * 2);
  c.fill();
  c.filter = 'none';
  c.strokeStyle = 'rgba(200, 30, 30, 0.55)';
  c.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    c.beginPath();
    c.moveTo(-len * 0.38, i * w * 0.1);
    c.quadraticCurveTo(0, i * w * 0.14, len * 0.38, i * w * 0.1);
    c.stroke();
  }
  c.restore();
}

// A small dark tag naming the area, like the app's face map.
const tag = (c, t, str, x, y, at) => words(c, str, { x, y, size: 54, box: 'rgba(11, 13, 16, 0.72)', pop: pop(t, at) });

// Every shot gets s (seconds since its cut) and t (seconds since the start). Her face is high in every picture: the
// words go low, never below y 1600 (Instagram's caption).
function hook(c, s, img, t) {
  painting(c, img['01-fish-face'], { zoom: 1.08 - 0.06 * easeOut(clamp(s / 0.4)) + 0.02 * (s / 2.5), fy: 0.4 });
  shade(c, false);
  words(c, 'THE PART OF MY ROUTINE', { y: 1270, size: 92, pop: slam(t, 0) });
  mia(c, t, 'NOBODY POSTS', 1430, V['m-1'] + 1.08, 150);
}

function skincare(c, s, img, t) {
  painting(c, img['02-skincare'], { zoom: 1.04 + 0.04 * (s / 3.5), fy: 0.4 });
  shade(c, false);
  const at = V['m-2'];
  mia(c, t, 'SKINCARE ✓', 1060, at + 0.06, 110);
  mia(c, t, 'SLEEP ✓', 1190, at + 0.8, 110);
  mia(c, t, 'WATER ✓', 1320, at + 1.43, 110);
  words(c, 'EVERYONE POSTS THAT.', { y: 1470, size: 90, pop: slam(t, at + 2.19) });
}

function serious(c, s, img, t) {
  painting(c, img['03-serious'], { zoom: 1.12 - 0.08 * easeOut(clamp(s / 0.3)) + 0.03 * (s / 2), fy: 0.4 });
  shade(c, false);
  const at = V['m-3'];
  words(c, 'NOBODY POSTS', { y: 1320, size: 100, pop: slam(t, at + 0.06) });
  mia(c, t, 'FACE REPS.', 1480, at + 0.55, 160, shake(t, at + 0.55));
}

// Her phone on the vanity with the app's real workout screen (the woman's Cheek Lift); its ring lifts out.
function app(c, s, img, t) {
  painting(c, img['01-fish-face'], { zoom: 1.2, fx: 0.5, fy: 0.3, blur: 18, dark: 0.4 });
  const up = easeOut(clamp(s / 0.4));
  phone(c, img.workout, { x: 540, y: 1150 + 900 * (1 - up), w: 560, rot: -0.03 * (1 - up) });
  liftCircle(c, img.workout, { sx: 540, sy: 2043, sr: 165, x: 800, y: 1560, r: 170, pop: clamp((t - RING) / 0.3) });
  repStand(c, { x: 190, y: 1700, size: 190 * pop(t, RING + 0.1), eyes: 'open', arms: 'up' });
  mia(c, t, '5 MINUTES.', 230, V['m-4'] + 0.06, 130);
  mia(c, t, 'EVERY NIGHT.', 390, V['m-4'] + 0.85, 120);
}

// A punch in on the beat, the move's name and the red glow on the muscles it works.
const move = (pic, name, at, bands, label, { size = 130, y = 1440, sub = null } = {}) => (c, s, img, t) => {
  const view = { zoom: 1.08 - 0.06 * easeOut(clamp(s / 0.3)) + 0.02 * (s / 2), fy: 0.4 };
  painting(c, img[pic], view);
  onPicture(c, img[pic], view, () => bands.forEach(([line, w]) => glow(c, t, at + 0.15, line, w)));
  shade(c, false);
  tag(c, t, label.str, label.x, label.y, at + 0.4);
  mia(c, t, name, y, at + 0.02, size);
  if (sub) words(c, sub.str, { y: y + 140, size: 70, pop: slam(t, sub.at) });
};

// Jess walks in. The beat stops on a record scratch; a slow push in.
function caught(c, s, img, t) {
  painting(c, img['06-caught'], { zoom: 1 + 0.06 * easeOut(clamp(s / 2.5)), fx: 0.3, fy: 0.35 });
  shade(c, false);
  jess(c, t, 'UM…', 1290, V['j-1'] + 0.02, 100);
  jess(c, t, 'ARE YOU OKAY??', 1440, V['j-1'] + 0.5, 130);
}

// She doesn't break. The beat comes back on the cut.
function shh(c, s, img, t) {
  painting(c, img['07-shh'], { zoom: 1.1 - 0.07 * easeOut(clamp(s / 0.3)), fy: 0.4 });
  shade(c, false);
  mia(c, t, 'SHH.', 1300, V['m-7'] + 0.04, 150);
  mia(c, t, 'REP SIX.', 1460, V['m-7'] + 0.6, 130);
}

function both(c, s, img, t) {
  painting(c, img['08-both'], { zoom: 1.1 - 0.07 * easeOut(clamp(s / 0.5)) + 0.02 * (s / 4), fy: 0.4 });
  shade(c, false);
  const at = V['j-2'];
  jess(c, t, 'OKAY…', 1150, at + 0.06, 100);
  jess(c, t, 'SCOOT OVER.', 1300, at + 1.46, 140);
  words(c, 'FACE DAY FOR TWO.', { y: 1480, size: 100, box: RED, pop: slam(t, 21.4) });
  repStand(c, { x: 175, y: 1700, size: 180 * pop(t, 21.6), eyes: 'open', arms: 'up' });
}

function end(c, s, img, t) {
  background(c, 'red');
  words(c, 'NOW YOU KNOW.', { y: 250, size: 110, pop: slam(t, 23.05) });
  words(c, 'DOWNLOAD', { y: 490, size: 96, pop: slam(t, V['n-1'] + 0.06) });
  words(c, 'FACEREP', { y: 630, size: 140, color: RED, box: WHITE, pop: slam(t, V['n-1'] + 0.79) });
  icon(c, img.icon, { x: 540, y: 910, size: 260 * pop(t, V['n-1']) });
  if (t > V['n-1'] + 0.79) text(c, 'Face Yoga & Jawline', { y: 1100, size: 50, alpha: 0.92 });
  button(c, 'ON THE APP STORE', { y: 1280, w: 680, h: 130, pop: clamp((t - (V['n-1'] + 1.39)) / 0.3) });
  words(c, 'FOLLOW FOR MORE', { y: 1450, size: 60, pop: slam(t, 26) });
  const hop = Math.abs(Math.sin(s * 2 * Math.PI)) * 40;
  repStand(c, { x: 540, y: 1735 - hop, size: 200 * pop(t, 23.3), eyes: 'open', arms: 'up', legs: 'jump' });
}

// Every cut is hard, on the beat, with a 5% zoom kick and a flash. The glow bands are [x1, y1, x2, y2] in the
// picture's pixels (1024 x 1536) and their width: cheekbone to the corner of the mouth; under the chin down the neck.
const SHOTS = [
  [0, hook], [2.5, skincare], [6, serious], [8, app],
  [10.5, move('04-cheek-lift', 'CHEEK LIFT', V['m-5'], [[[310, 565, 400, 725], 70], [[720, 565, 650, 720], 70]],
    { str: 'CHEEKS', x: 950, y: 850 })],
  [12, move('05-chin-lift', 'CHIN LIFT', V['m-6'], [[[690, 540, 575, 820], 95]], { str: 'NECK', x: 880, y: 900 },
    { size: 130, y: 1330, sub: { str: 'FEEL YOUR NECK STRETCH', at: V['m-6'] + 0.75 } })],
  [CAUGHT, caught], [BACK, shh], [19, both], [23, end],
];

export const REEL = {
  seconds: 28,
  bpm: 120,
  screens: ['workout'],
  art: ['01-fish-face', '02-skincare', '03-serious', '04-cheek-lift', '05-chin-lift', '06-caught', '07-shh', '08-both'],
  stills: [0.1, 2.2, 5.2, 7.5, 9.9, 11.4, 13.6, 16.4, 18.6, 22.2, 26.6],
  // For page/sound.js: hits on the first frame, the app, Jess walking in, "Shh." and the end card; a whoosh into each
  // cut but Jess's (a record scratch there); a ding as the ring lifts out; no beat while Jess stares.
  cues: {
    hits: [0, 8, CAUGHT, BACK, 23],
    cuts: SHOTS.slice(1).map(([at]) => at).filter((at) => at !== CAUGHT),
    dings: [RING + 0.05],
    scratches: [CAUGHT - 0.05],
    quiet: [[CAUGHT, BACK]],
    end: 26.5,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw(c, t, img) {
    use(c);
    const i = SHOTS.findLastIndex(([at]) => t >= at), s = t - SHOTS[i][0];
    const zoom = i === 0 ? 1 : 1 + 0.05 * (1 - clamp(s / 0.15));
    c.save();
    c.translate(540, 960);
    c.scale(zoom, zoom);
    c.translate(-540, -960);
    SHOTS[i][1](c, s, img, t);
    c.restore();
    if (i > 0) flash(c, s);
    grain(c, 0.035);
  },
};
