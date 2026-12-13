// "Hunter eyes" (script.md), 40 s: looksmax tips, then FaceRep. Hunter eyes are mostly bone, but three habits around
// the eyes are yours: stop raising your brows, squinch (lift the lower lids a little) rather than squint, and clean
// up the middle and the strays without over-plucking. Then the app's eyes program (its real Brow Lift screen), the
// camera mirror and the face scan, and the App Store card. One face drawn in code (page/eyes/) in extreme close-up:
// only its muscles move (brows, lids), never its shape. The phonk beat (page/sound.js); Gemini voice (voice.json,
// Puck), word times from reels/words.mjs.
//   node reels/render.mjs reels/017-hunter-eyes --stills

import { grain } from '/page/cast/pen.js';
import { flash, phone, shake, slam, words as bigWords } from '/page/draw.js';
import {
  YELLOW, camera, caption, captions, chip, clamp, easeBack, easeOut, fontsReady, popIn, scanLine, storeCard,
  toScreen,
} from '/page/explain.js';
import { STRAYS, browLine } from '/page/eyes/brows.js';
import { lids, lowerLid } from '/page/eyes/eye.js';
import { face } from '/page/eyes/face.js';
import { bracket, checks, header, shade, verdict } from '/page/eyes/labels.js';
import { glasses, lidGauge, orbit, rings, sparkle, viewfinder } from '/page/eyes/marks.js';

await fontsReady();

const APP_NAME = 'FaceRep: Looksmax Face Workout';
const BPM = 120;
const INK = '#0B0D10', RED = '#E5322D', GREEN = '#2FBF71';

// Each clip's words (node reels/words.mjs reels/017-hunter-eyes). The clips follow each other 0.18 s apart; after
// "Hunter eyes are mostly bone." 0.35 s (the snap, no beat, then the drop).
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
Object.keys(WORDS).reduce((at, id, i) => {
  V[id] = at;
  return at + WORDS[id].at(-1)[2] + (i === 0 ? 0.35 : 0.18);
}, 0.15);
const W = (id, i) => V[id] + WORDS[id][i][1];
const END = (id) => V[id] + WORDS[id].at(-1)[2];
const SNAP = W('n-1', 4); // "bone": the eyes snap to the lens, the bone shows
const GLASSES = W('n-8', 13);
// The strays go one by one: five between the brows from "clean", three under them on "strays".
const STRAY_AT = [0, 1, 2, 3, 4].map((i) => W('n-9', 1) + 0.05 + 0.24 * i).concat([0, 1, 2].map((i) => W('n-9', 8) - 0.05 + 0.14 * i));

const CAPS = captions({
  'n-1': ['Hunter eyes', 'are mostly *bone.*'],
  'n-2': ['But *three habits*', 'around your *eyes*', 'are *all yours.*'],
  'n-3': ['*One:* stop', 'raising your *eyebrows.*'],
  'n-4': ['Lots of people', 'do it *all day,*', 'at their *phone*', 'or when they *talk.*'],
  'n-5': ['*Relax* your forehead', 'and your brows', 'sit *lower,*', 'so less *eyelid* shows.'],
  'n-6': ['*Two:* *squinch,*', "don't *squint.*"],
  'n-7': ['*Lift* your', '*lower lids*', 'just a little.'],
  'n-8': ['In *photos*', 'it looks *confident.*', 'A *full squint*', 'looks like you', 'lost your *glasses.*'],
  'n-9': ['*Three:* clean up', 'between your *brows*', 'and the *strays.*'],
  'n-10': ['Keep them *thick,*', "and don't *over-pluck*", 'the *arch.*'],
  'n-11': ["*FaceRep's* eyes program", 'trains these *muscles*', 'on *purpose:*', '*brow lifts,*', 'and *wide eyes*', 'without lifting', 'your *brows.*'],
  'n-12': ['Plus a *camera mirror,*', 'and a *face scan*', 'that measures how', 'your *face moves.*'],
  'n-13': ['Search *FaceRep*', 'on the *App Store.*'],
}, WORDS, V).filter((ch) => ch.words[0].text !== 'Hunter'); // the cover's title says it

const smooth = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const ease = (t, at, d) => easeOut(clamp((t - at) / d));
const mix = (a, b, f) => ({ fx: a.fx + (b.fx - a.fx) * f, fy: a.fy + (b.fy - a.fy) * f, k: a.k + (b.k - a.k) * f });

// The face's muscles over time (one schedule for every shot, so cuts never jump).
function browAt(t) {
  const up = W('n-3', 2), talk = W('n-4', 11), relax = W('n-5', 0);
  const bob = (x) => 0.72 + 0.28 * Math.cos((x - talk) * Math.PI * 2 * 2.4); // up and down while talking
  if (t < talk) return smooth(t, up, up + 0.25);
  if (t < relax) return bob(t);
  return bob(relax) * (1 - ease(t, relax, 0.5));
}
function lookAt(t) {
  if (t < SNAP) return [-0.5, 0.35]; // the cover: looking away
  const down = smooth(t, W('n-4', 7) - 0.1, W('n-4', 7) + 0.15) * (1 - smooth(t, W('n-4', 11), W('n-4', 11) + 0.15));
  const snap = smooth(t, SNAP, SNAP + 0.06);
  return [-0.5 * (1 - snap) + 0.1 * down, 0.35 * (1 - snap) + 0.9 * down];
}
const BLINKS = [3.6, 7.4, 13.45, 24.6, 38.7];
const blinkAt = (t) => Math.max(0, ...BLINKS.map((b) => (t < b ? 1 - clamp((b - t) / 0.07) : 1 - clamp((t - b) / 0.1))));
function pose(t) {
  const brow = browAt(t), cut = t >= V['n-9'];
  return {
    brow,
    red: t < V['n-6'] ? brow : 0,
    squinch: t >= V['n-13'] ? 0.55 * ease(t, V['n-13'], 0.5) : cut ? 0 : smooth(t, W('n-7', 0), END('n-7')),
    squint: cut ? 0 : ease(t, W('n-8', 6), 0.3),
    pluck: t >= V['n-11'] ? 0 : ease(t, W('n-10', 5), 0.3),
    blink: blinkAt(t),
    look: lookAt(t),
    phone: smooth(t, W('n-4', 7), W('n-4', 7) + 0.2) * (1 - smooth(t, W('n-4', 11), W('n-4', 11) + 0.2)),
    stray: (i) => clamp((t - STRAY_AT[i]) / 0.3),
  };
}

// The phone's cold light from below, and its top edge at the bottom of the frame.
function phoneGlow(c, a) {
  if (a <= 0) return;
  c.save();
  c.globalAlpha = a;
  c.globalCompositeOperation = 'screen';
  const g = c.createLinearGradient(0, 900, 0, 1920);
  g.addColorStop(0, 'rgba(120, 190, 255, 0)');
  g.addColorStop(1, 'rgba(120, 190, 255, 0.4)');
  c.fillStyle = g;
  c.fillRect(0, 900, 1080, 1020);
  c.globalCompositeOperation = 'source-over';
  c.translate(540, 1690 + 200 * (1 - a));
  c.rotate(-0.06);
  c.fillStyle = '#0F1114';
  c.beginPath();
  c.roundRect(-250, 0, 500, 640, 72);
  c.fill();
  const s = c.createLinearGradient(0, 20, 0, 420);
  s.addColorStop(0, '#D6EEFF');
  s.addColorStop(1, '#5E8FBF');
  c.fillStyle = s;
  c.beginPath();
  c.roundRect(-226, 22, 452, 600, 54);
  c.fill();
  c.restore();
}

// The face blurred and dark, with a cyan glow: behind the app's screens. Drawn once.
let blurred = null;
function backdrop(c) {
  if (!blurred) {
    const sharp = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 });
    face(sharp.getContext('2d'), { fx: 0, fy: 30, k: 1.2 }, { stray: () => 1 });
    blurred = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 });
    const b = blurred.getContext('2d');
    b.fillStyle = INK;
    b.fillRect(0, 0, 1080, 1920);
    b.filter = 'blur(18px) brightness(0.34) saturate(0.85)';
    b.drawImage(sharp, 0, 0);
    b.filter = 'none';
    const g = b.createRadialGradient(540, 880, 0, 540, 880, 950);
    g.addColorStop(0, 'rgba(62, 216, 228, 0.18)');
    g.addColorStop(1, 'rgba(62, 216, 228, 0)');
    b.fillStyle = g;
    b.fillRect(0, 0, 1080, 1920);
  }
  c.drawImage(blurred, 0, 0);
}

const BASE = { fx: 0, fy: 30, k: 1.14 };
const TITLE_Y = 470; // the cover's title, on the forehead just above the brows

// 1. The cover: the eyes looking away, HUNTER EYES, a scan line sweeping down.
function hook(c, s, img, t) {
  face(c, { ...BASE, k: 1.14 + 0.05 * smooth(t, 0, SNAP) }, pose(t));
  shade(c);
  if (t < 0.9) scanLine(c, 120 + 1500 * easeOut(t / 0.9), { alpha: 1 - clamp((t - 0.7) / 0.2) });
  bigWords(c, 'HUNTER EYES', { y: TITLE_Y, size: 160, color: INK, box: YELLOW });
}

// 2. "bone": the eyes snap to the lens, a punch in, the bone around them glows through as an X-ray.
function snap(c, s, img, t) {
  const cam = { fx: 0, fy: 0, k: 1.19 + 0.2 * ease(t, SNAP, 0.12) };
  face(c, cam, pose(t));
  shade(c);
  orbit(c, cam, clamp(s / 0.1));
  chip(c, t, [[SNAP + 0.08, 'BONE']], { x: 760, y: 1215, size: 42, to: toScreen([300, 152], cam) });
  bigWords(c, 'HUNTER EYES', { y: TITLE_Y, size: 160, color: INK, box: YELLOW, shake: shake(t, SNAP) });
  flash(c, s);
}

// 3. The drop: the X-ray fades, 3 HABITS, the ring of muscle round each eye draws itself on and thumps on "yours".
function habits(c, s, img, t) {
  const f = ease(t, V['n-2'], 0.5), cam = mix({ fx: 0, fy: 0, k: 1.39 }, BASE, f);
  face(c, cam, pose(t));
  shade(c);
  orbit(c, cam, 1 - clamp(s / 0.3));
  const yours = W('n-2', 8);
  rings(c, cam, ease(t, W('n-2', 3), 0.6), 1, t > yours ? Math.exp(-(t - yours) / 0.25) : 0);
  if (t < W('n-2', 1)) bigWords(c, 'HUNTER EYES', { y: TITLE_Y, size: 160, color: INK, box: YELLOW });
  bigWords(c, '3 HABITS', { y: TITLE_Y, size: 160, color: INK, box: YELLOW, pop: slam(t, W('n-2', 1)), shake: shake(t, W('n-2', 1)) });
}

// 4. Tip 1: the brows shoot up with red forehead lines, stay up at the phone and bob while talking; on "Relax" they
// drop, and a bracket shows how little eyelid shows now.
function tip1(c, s, img, t) {
  const cam = { ...BASE, k: 1.14 + 0.06 * smooth(t, V['n-3'], V['n-6']) }, o = pose(t);
  face(c, cam, o);
  shade(c);
  phoneGlow(c, o.phone);
  chip(c, t, [[W('n-4', 9), 'AT YOUR PHONE'], [W('n-4', 11), 'WHEN YOU TALK']], { x: 540, y: 1160, size: 42, out: V['n-5'] });
  if (t > W('n-5', 0) + 0.3) {
    const brow = browLine(1, o)[2], { u1, u2 } = lids(o);
    const [x, y0] = toScreen([290, brow.y + brow.th / 2 + 6], cam), [, y1] = toScreen([290, -0.5 + 0.375 * (u1 + u2) - 8], cam);
    bracket(c, x, y0, y1, ease(t, W('n-5', 0) + 0.3, 0.2));
    chip(c, t, [[W('n-5', 10), 'LESS EYELID SHOWS']], { x: 540, y: 1160, size: 42, to: [x - 30, (y0 + y1) / 2] });
  }
  const low = W('n-5', 7);
  if (t < low) header(c, '1', 'STOP RAISING YOUR BROWS', { box: RED, color: '#FFFFFF', pop: slam(t, W('n-3', 1)), jolt: shake(t, W('n-3', 1)) });
  else header(c, '1', 'BROWS LOW', { box: GREEN, color: '#FFFFFF', pop: slam(t, low), jolt: shake(t, low) });
}

// 5. Tip 2: close on one eye, the lower lid lifts with a cyan gauge; back out for a photo (viewfinder, shutter,
// CONFIDENT); then a full squint, FULL SQUINT, and glasses drop on.
function tip2(c, s, img, t) {
  const near = { fx: 289, fy: -10, k: 2.3 }, cam = mix(mix(BASE, near, ease(t, V['n-6'], 0.6)), BASE, ease(t, V['n-8'], 0.35)), o = pose(t);
  face(c, cam, o);
  shade(c);
  if (t >= W('n-7', 0)) lidGauge(c, cam, 1, lowerLid({}), lowerLid(o), 1 - ease(t, V['n-8'], 0.2));
  chip(c, t, [[W('n-7', 2), 'LOWER LID UP']], { x: 540, y: 1200, size: 44, out: V['n-8'] });
  const click = W('n-8', 1), next = W('n-8', 5);
  if (t >= click && t < next) viewfinder(c, cam, 1 - clamp((t - next + 0.15) / 0.15), (t - click) / 0.25);
  if (t >= click) flash(c, t - click);
  if (t < next) verdict(c, t, W('n-8', 4), 'CONFIDENT', true);
  else verdict(c, t, W('n-8', 6), 'FULL SQUINT', false);
  glasses(c, cam, (t - GLASSES + 0.05) / 0.4);
  header(c, '2', "SQUINCH, DON'T SQUINT", { pop: slam(t, V['n-6'] + 0.04), jolt: shake(t, V['n-6'] + 0.04) });
}

// 6. Tip 3: close on the middle, a yellow ring, the strays pop off one by one with sparkles; back out: KEEP THEM
// THICK, then the brows thin into a high arch: DON'T OVER-PLUCK.
function tip3(c, s, img, t) {
  const near = { fx: 0, fy: -120, k: 1.9 }, cam = mix(mix(BASE, near, ease(t, V['n-9'], 0.45)), BASE, ease(t, V['n-10'], 0.4));
  face(c, cam, pose(t));
  shade(c);
  const ring = ease(t, W('n-9', 1) - 0.15, 0.25) * (1 - ease(t, STRAY_AT[4] + 0.35, 0.3));
  if (ring > 0) {
    c.save();
    c.globalAlpha = ring;
    camera(c, cam, () => {
      c.strokeStyle = YELLOW;
      c.shadowColor = YELLOW;
      c.shadowBlur = 20 / cam.k;
      c.lineWidth = 7;
      c.setLineDash([18, 14]);
      c.beginPath();
      c.ellipse(0, -132, 104, 60, 0, 0, Math.PI * 2);
      c.stroke();
    });
    c.restore();
  }
  STRAY_AT.forEach((at, i) => {
    const u = (t - at) / 0.35;
    if (u < 0 || u > 1) return;
    const [x, y] = toScreen([STRAYS[i][0], STRAYS[i][1] - 20], cam);
    sparkle(c, x, y, 34 * (1 - u * 0.6), 1 - u);
  });
  if (t < W('n-10', 4)) verdict(c, t, W('n-10', 2), 'KEEP THEM THICK', true);
  else verdict(c, t, W('n-10', 5), "DON'T OVER-PLUCK", false);
  header(c, '3', 'CLEAN THE MIDDLE', { pop: slam(t, V['n-9'] + 0.04), jolt: shake(t, V['n-9'] + 0.04) });
}

// 7. The app: its real screens in a phone, one after another (Brow Lift in the eyes program, the camera mirror, the
// face scan), a title for each, and the App Store card.
const PHONES = [['workout-man', () => V['n-11'], -0.04], ['workout-mirror-man', () => W('n-12', 2), 0.04], ['scan', () => W('n-12', 6), -0.03]];
function app(c, s, img, t) {
  backdrop(c);
  PHONES.forEach(([name, at, rot], i) => {
    const from = at(), next = PHONES[i + 1]?.[1]();
    if (t < from || (next && t > next + 0.4)) return;
    const enter = easeBack(clamp((t - from) / (i === 0 ? 0.5 : 0.4))), leave = next ? easeOut(clamp((t - next) / 0.35)) : 0;
    const x = (i === 0 ? 540 : 1500 - 960 * enter) - 1060 * leave, y = i === 0 ? 2350 - 1490 * enter : 860;
    phone(c, img[name], { x, y, w: 470, rot });
  });
  const lift = W('n-11', 8), mirror = W('n-12', 2), scanAt = W('n-12', 6);
  const hi = ease(t, lift, 0.2) * (1 - ease(t, mirror - 0.3, 0.3));
  if (hi > 0) { // the screen's BROW LIFT title, ringed on "brow lifts"
    c.save();
    c.globalAlpha = hi;
    c.strokeStyle = YELLOW;
    c.shadowColor = YELLOW;
    c.shadowBlur = 24;
    c.lineWidth = 7;
    c.beginPath();
    c.roundRect(380, 1062, 320, 90, 24);
    c.stroke();
    c.restore();
  }
  if (t < mirror) {
    bigWords(c, 'WIDE EYES', { x: 820, y: 430, size: 70, color: INK, box: YELLOW, pop: slam(t, W('n-11', 11)), shake: shake(t, W('n-11', 11)), maxW: 420 });
    bigWords(c, 'BROWS STILL', { x: 820, y: 530, size: 56, color: INK, box: '#FFFFFF', pop: slam(t, W('n-11', 13)), shake: shake(t, W('n-11', 13)), maxW: 420 });
  }
  const title = t >= scanAt ? ['FACE SCAN', scanAt] : t >= mirror ? ['CAMERA MIRROR', mirror] : ['EYES PROGRAM', W('n-11', 1)];
  bigWords(c, title[0], { y: 200, size: 110, box: RED, pop: slam(t, title[1]), shake: shake(t, title[1]) });
  storeCard(c, img.icon, { y: 1620, pop: popIn(t, V['n-11'] + 0.25, 0.35), name: APP_NAME });
}

// 8. The end: the eyes again, brows low and lower lids up a little, the three habits ticked, the App Store card.
function end(c, s, img, t) {
  face(c, { ...BASE, k: 1.14 + 0.06 * smooth(t, V['n-13'], V['n-13'] + 3) }, pose(t));
  shade(c);
  checks(c, t, [[V['n-13'], 'BROWS LOW'], [V['n-13'] + 0.22, 'LOWER LIDS UP'], [V['n-13'] + 0.44, 'CLEAN MIDDLE']], { x: 70, y: 190 });
  storeCard(c, img.icon, { y: 1620, pop: popIn(t, V['n-13'] + 0.1, 0.35), name: APP_NAME });
}

const SHOTS = [
  [0, hook], [SNAP, snap], [V['n-2'], habits], [V['n-3'], tip1], [V['n-6'], tip2], [V['n-9'], tip3], [V['n-11'], app], [V['n-13'], end],
];
const CAPTION_Y = new Map([[app, 1450]]); // under the phone; elsewhere 1344

let buffer = null;
export const REEL = {
  seconds: Math.ceil(END('n-13') + 1.8),
  bpm: BPM,
  screens: PHONES.map(([name]) => name),
  stills: [0, 0.6, 1.45, 2.7, 4.4, 5.8, 8.7, 10.8, 12.9, 14.6, 17.0, 17.9, 18.8, 20.3, 21.35, 22.6, 23.9, 25.1, 26.2, 28.2, 30.5, 31.6, 33.5, 35.0, 37.0, 39.9],
  // For page/sound.js: hits on the first frame, the snap, the drop, the app and the end; no beat from the snap to the
  // drop, and from "glasses" (a record scratch) to tip 3; a whoosh into each cut and zoom; dings when the brows settle,
  // the lids are up, on "confident" and when the strays are gone; a tick for the shutter and for each stray.
  cues: {
    hits: [0, SNAP, V['n-2'], V['n-11'], V['n-13']],
    cuts: [V['n-3'], V['n-6'], V['n-8'], V['n-9'], V['n-10'], V['n-11'], W('n-12', 2), W('n-12', 6), V['n-13']],
    dings: [W('n-5', 0) + 0.5, END('n-7'), W('n-8', 4), STRAY_AT[7] + 0.3],
    ticks: [W('n-8', 1), ...STRAY_AT],
    scratches: [GLASSES - 0.05],
    quiet: [[SNAP, V['n-2']], [GLASSES, V['n-9']]],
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
    // Every cut after the snap lands with a quick zoom and a blur that clears in 0.18 s.
    const kick = i < 2 ? 0 : 1 - clamp(s / 0.18);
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
