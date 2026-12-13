// "5 looksmax face exercises, ranked" (script.md), about 25 s with the voice: a countdown from 5 to 1 (mewing, fish
// face, chin lift, jaw clench, chin tuck), each with an X-ray lens on the muscle or bones it works, then the App Store
// card. The explainer guy from 014-019 in every shot:
//   01-front (019's front picture), 02-straight (014's profile), 03-fish-face, 04-chin-lift (Figma's image tool,
//   Gemini, 13 Dec). Code draws the scan (the shared look in page/scanfx/), the numbers, the chips and the card on top.
// The phonk beat (page/sound.js).
// This is the port of reel.py (kept next to it) to the browser renderer, the one to render now:
//   node reels/render.mjs reels/021-five-exercises --stills
// Voice: voice.json (Gemini Puck, one narrator), made with reels/voice.mjs into voice/. WORDS below are measured by
// node reels/words.mjs reels/021-five-exercises on that take; a new take means pasting its lines over WORDS again.
// The shots follow the clips, so nothing else changes.

import { flash, words as bigWords } from '/page/draw.js';
import {
  CYAN, RED_LINE, YELLOW, camera, caption, captions, chip, clamp, easeBack, easeOut, endAtCuts, fontsReady, popIn, storeCard,
  toScreen,
} from '/page/explain.js';
import { barTimes, landmarks } from '/page/scanfx/mesh.js';
import { readout } from '/page/scanfx/hud.js';
import { lens } from '/page/scanfx/lens.js';
import { catmull, muscle } from '/page/scanfx/muscle.js';
import { sweep } from '/page/scanfx/sweep.js';
import { CYAN_RGB, rgba, xrayPicture } from '/page/scanfx/xray.js';

await fontsReady();

const APP_NAME = 'FaceRep: Looksmax Face Workout';
const BPM = 120; // reel.py's beat: 0.5 s
const INK = '#0B0D10', WHITE = '#FFFFFF';
const RED_RGB = [255, 90, 79], YELLOW_RGB = [255, 210, 51];
const GRADE = 'contrast(1.14) saturate(1.1) brightness(0.86)'; // scanfx.grade's darker look, as in 022-024
const eo = (x) => easeOut(clamp(x)), eb = (x) => easeBack(clamp(x)); // reel.py's ease_out, ease_back (clamped)
const mix = (a, b, k) => a + (b - a) * k;

// ---- Timing: each voice clip's words --------------------------------------------------------------------------------
// Each clip's words, measured on the voice take (see the top): node reels/words.mjs reels/021-five-exercises.
const WORDS = {
  'n-1': [["Five",0.04,0.37],["looksmax",0.37,0.82],["face",0.82,1.15],["exercises,",1.15,1.83],["ranked.",1.83,2.22]],
  'n-2': [["Number",0.06,0.34],["five,",0.34,0.57],["mewing:",0.84,1.18],["tongue",1.48,1.74],["up",1.74,1.85],["on",1.85,1.96],["the",1.96,2.1],["roof,",2.1,2.25],["lips",2.4,2.61],["closed.",2.61,2.98],["Posture",3.17,3.65],["only,",3.65,3.95],["it",3.95,4.1],["won't",4.1,4.31],["move",4.31,4.61],["bone.",4.61,4.91]],
  'n-3': [["Number",0.06,0.38],["four,",0.38,0.57],["fish",0.78,0.97],["face:",0.97,1.23],["suck",1.37,1.58],["your",1.58,1.8],["cheeks",1.8,2.07],["in,",2.07,2.22],["hold",2.34,2.58],["five.",2.58,2.91]],
  'n-4': [["Number",0.06,0.29],["three,",0.29,0.45],["chin",0.78,1.02],["lift:",1.02,1.26],["look",1.57,1.8],["up,",1.8,1.97],["lower",2.16,2.44],["lip",2.44,2.6],["over",2.6,2.86],["the",2.86,3.02],["top.",3.02,3.17]],
  'n-5': [["Number",0.06,0.35],["two,",0.35,0.49],["jaw",0.73,0.95],["clench",0.95,1.29],["at",1.29,1.48],["half",1.48,1.74],["strength.",1.74,2.15],["If",2.46,2.6],["your",2.6,2.79],["jaw",2.79,2.96],["clicks,",2.96,3.21],["skip",3.21,3.4],["it.",3.4,3.54]],
  'n-6': [["Number",0.06,0.34],["one,",0.34,0.55],["chin",0.74,0.89],["tuck:",0.89,1.04],["chin",1.37,1.58],["straight",1.58,1.9],["back,",1.9,2.11],["ears",2.11,2.32],["over",2.32,2.61],["your",2.61,2.82],["shoulders.",2.82,3.26]],
  'n-7': [["Train",0.06,0.21],["them",0.21,0.34],["with",0.34,0.47],["FaceRep,",0.47,0.76],["on",1.02,1.11],["the",1.11,1.21],["App",1.21,1.31],["Store.",1.31,1.5]],
};
// When each clip starts: the hook gets at least 1.85 s, each move at least 3.4 s (reel.py gave each 3.6 s), and a
// clip that runs longer pushes the next one back so no two lines overlap.
const MIN_SLOT = { 'n-1': 1.85 };
const V = {};
Object.keys(WORDS).reduce((at, id) => {
  V[id] = at;
  return at + Math.max(MIN_SLOT[id] ?? 3.4, WORDS[id].at(-1)[2] + 0.3);
}, 0.15);
const W = (id, i) => V[id] + WORDS[id][i][1]; // when word i of clip id starts
const END = (id) => V[id] + WORDS[id].at(-1)[2];
const MOVES = ['n-2', 'n-3', 'n-4', 'n-5', 'n-6'];
// A shot runs from just before its clip to just before the next clip.
const SLOT = (id) => { const i = Object.keys(V).indexOf(id); return [V[id] - 0.1, (Object.values(V)[i + 1] ?? END(id) + 1) - 0.1]; };
const REEL_SECONDS = Math.ceil(END('n-7') + 1.0);

// The cover title says the first line, so the captions start with "Number five".
const CAPS = endAtCuts(captions({
  'n-2': ['*Number five,*', '*mewing:*', '*tongue up* on the roof,', '*lips closed.*', '*Posture* only,', "it *won't move bone.*"],
  'n-3': ['*Number four,*', '*fish face:*', 'suck your *cheeks in,*', '*hold five.*'],
  'n-4': ['*Number three,*', '*chin lift:*', '*look up,*', '*lower lip* over the top.'],
  'n-5': ['*Number two,*', '*jaw clench*', 'at *half strength.*', 'If your jaw *clicks,*', '*skip it.*'],
  'n-6': ['*Number one,*', '*chin tuck:*', 'chin *straight back,*', '*ears* over your *shoulders.*'],
  'n-7': ['Train them with', '*FaceRep,*', 'on the *App Store.*'],
}, WORDS, V), Object.keys(V).map((id) => SLOT(id)[0]));

// ---- Pictures and cameras -------------------------------------------------------------------------------------------
// reel.py fitted each picture to cover the frame and pushed in slowly over a section: z from z0 to z1 over 3.6 s from
// t0, centred on frame point (fx, fy) but never past the picture's edges. 03-fish-face and 04-chin-lift (768 x 1376)
// cover at 1.40625x and lose 7.5 px top and bottom.
const SIZE = { '01-front': [864, 1536], '02-straight': [720, 1280], '03-fish-face': [768, 1376], '04-chin-lift': [768, 1376] };
function view(w, h, x, y, z = 1) {
  const k = (1080 / w) * z, hw = 540 / k, hh = 960 / k;
  return { fx: clamp(x, hw, w - hw), fy: clamp(y, hh, h - hh), k };
}
function push(name, t0, t, z0, z1, fx, fy) {
  const [w, h] = SIZE[name], s = 1080 / w, off = (h * s - 1920) / 2;
  return view(w, h, fx / s, (fy + off) / s, z0 + (z1 - z0) * eo((t - t0) / 3.6));
}
const picture = (c, pic, cam, filter = GRADE) => camera(c, cam, () => {
  c.filter = filter;
  c.drawImage(pic, 0, 0);
  c.filter = 'none';
});
function vignette(c, dark = 0.55) {
  const g = c.createRadialGradient(540, 900, 420, 540, 960, 1300);
  g.addColorStop(0, 'rgba(3, 5, 9, 0)');
  g.addColorStop(1, `rgba(3, 5, 9, ${dark})`);
  c.fillStyle = g;
  c.fillRect(-300, -300, 1680, 2520); // past the frame, so no edge is left undarkened
}
const line = (c, pts) => { c.beginPath(); c.moveTo(...pts[0]); for (const p of pts.slice(1)) c.lineTo(...p); };

// ---- Points (picture px, as in reel.py) -----------------------------------------------------------------------------
// On the front picture: the masseters and the cheek muscles (centre lines and widths, left then right), face points.
const MASSETER = [[[[226, 700], [214, 790], [206, 885]], [58, 74, 62]], [[[642, 700], [654, 790], [662, 885]], [58, 74, 62]]];
const BUCC_FRONT = [[[[336, 832], [282, 820], [230, 812]], [30, 38, 34]], [[[530, 832], [584, 820], [636, 812]], [30, 38, 34]]];
const FRONT_LM = [[290, 565], [350, 568], [515, 568], [580, 565], [300, 515], [565, 515], [435, 470], [435, 640],
  [435, 705], [392, 742], [480, 742], [335, 832], [530, 832], [435, 805], [435, 866], [435, 1015], [195, 830], [300, 950],
  [565, 950], [670, 830], [215, 670], [655, 670], [370, 925], [500, 925]];
// The fish face: the buccinator, from the mouth corner back into the hollow of each cheek.
const BUCC_FISH = [[[[352, 806], [300, 800], [250, 795], [205, 800]], [30, 40, 44, 36]],
  [[[428, 806], [480, 800], [530, 795], [575, 800]], [30, 40, 44, 36]]];
// The chin lift: the platysma, two sheets from under the jaw down to the collarbone.
const PLATYSMA = [[[[590, 758], [556, 860], [515, 960], [478, 1045]], [62, 74, 84, 92]],
  [[[478, 748], [446, 852], [404, 952], [356, 1030]], [54, 64, 72, 80]]];
// The mouth X-ray on the profile: the same points as page/xray.js.
const ROOF = [[548, 553], [530, 542], [506, 534], [476, 531], [446, 535], [419, 543], [396, 555]];
const TOP_TEETH = [546, 545], LOW_TEETH = [544, 569];
const TONGUE_LOW = [[540, 581], [528, 575], [506, 572], [478, 571], [450, 574], [423, 580], [398, 588]];
const TONGUE_UP = [[545, 556], [531, 548], [507, 540], [477, 537], [447, 541], [420, 548], [397, 559]];
const UNDER = [[390, 630], [430, 612], [465, 608], [498, 605], [523, 597], [539, 588]];
const EAR = [300, 478], SHOULDER = [300, 873], C7 = [262, 782];
const tongueTop = (tip, body) => TONGUE_LOW.map(([x, y], i) => {
  const k = mix(tip, body, Math.min(1, i / 2));
  return [mix(x, TONGUE_UP[i][0], k), mix(y, TONGUE_UP[i][1], k)];
});

// ---- What every exercise shares (reel.py's) -------------------------------------------------------------------------
// A title in a box that slams in at `at` (1.35x to 1x in 0.18 s with a small shake).
function slamWords(c, str, t, at, { y = 330, size = 118, box = YELLOW, color = INK } = {}) {
  if (t < at) return;
  const p = (t - at) / 0.18;
  const jolt = p < 1 ? Math.sin((t - at) * 90) * 8 * (1 - clamp(p)) : 0;
  bigWords(c, str, { x: 540 + jolt, y, size, color, box, pop: 1.35 - 0.35 * eo(p) });
}
// The rank: a yellow disc with a dark ring, top left, sprung in.
function badge(c, n, t, at) {
  const k = eb((t - at) / 0.2), r = 78 * k;
  if (r < 4) return;
  c.save();
  c.fillStyle = YELLOW;
  c.strokeStyle = INK;
  c.lineWidth = 9;
  c.beginPath();
  c.arc(120, 330, r, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.font = `${118 * k}px Anton`;
  c.fillStyle = INK;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(n, 120, 334);
  c.restore();
}
const NUMBERS = { 'n-2': ['5', 'MEWING'], 'n-3': ['4', 'FISH FACE'], 'n-4': ['3', 'CHIN LIFT'], 'n-5': ['2', 'JAW CLENCH'], 'n-6': ['1', 'CHIN TUCK'] };
function header(c, t, id) {
  const [n, title] = NUMBERS[id], at = SLOT(id)[0];
  badge(c, n, t, at + 0.05);
  slamWords(c, title, t, at + 0.12, { y: 330, size: 112 });
}
// Muscles drawn with a red glow (reel.py's glow_layer).
function glowing(c, fn, blur = 18) {
  c.save();
  c.shadowColor = 'rgba(255, 90, 79, 0.8)';
  c.shadowBlur = blur;
  fn();
  c.restore();
}

// ---- Shots ----------------------------------------------------------------------------------------------------------
// 1. The cover: the scanner bar already halfway down his face, X-ray above it, then it runs to the bottom, the face
// points join up as it passes them, and the masseters and cheek muscles light up red. 5 LOOKSMAX / FACE EXERCISES
// are on from the first frame, RANKED types in on "ranked".
function hook(c, img, t) {
  const pic = img['01-front'], cam = push('01-front', 0, t, 1.0, 1.05, 540, 950), s = cam.k;
  const P = (p) => toScreen(p, cam);
  picture(c, pic, cam);
  const [y0, y1, dur] = [820, 2000, 0.95];
  sweep(c, y0 + (y1 - y0) * eo(t / dur), (cc) => xrayPicture(cc, pic, cam), 1 - clamp((t - 0.9) / 0.2));
  const pts = FRONT_LM.map(P);
  landmarks(c, pts, t, barTimes(pts, { at: 0, dur, y0, y1 }), 0.9);
  [MASSETER, BUCC_FRONT].forEach((group, gi) => {
    const at = 0.75 + 0.18 * gi, a = clamp((t - at) / 0.12);
    if (a <= 0) return;
    const k = 0.5 + 0.5 * Math.sin((t - at) * 14);
    glowing(c, () => group.forEach(([pts, widths]) => muscle(c, pts.map(P), widths.map((w) => w * s), k, { alpha: a })));
  });
  vignette(c);
  readout(c, [70, 1450], t < 1.05 ? `SCANNING FACE ${String(Math.round(100 * clamp(t / dur))).padStart(3)}%` : '5 MOVES FOUND',
    t, -1.0, { size: 40, cps: 60 });
  slamWords(c, '5 LOOKSMAX', t, -0.3, { y: 300, size: 130 });
  slamWords(c, 'FACE EXERCISES', t, -0.3, { y: 470, size: 104, box: WHITE });
  chip(c, t, [[W('n-1', 4), 'RANKED']], { x: 540, y: 1600, size: 64 });
}

// 2. Mewing (#5): the tongue-check X-ray on his profile, the window over his mouth; the tongue low and red, then on
// "tongue up" the tip and the whole tongue rise flat to the roof of the mouth and turn cyan; the back part glows.
function mewing(c, img, t) {
  const t0 = SLOT('n-2')[0], lt = t - t0, pic = img['02-straight'];
  const cam = push('02-straight', t0, t, 1.22, 1.34, 700, 860), s = cam.k, P = (p) => toScreen(p, cam);
  picture(c, pic, cam);
  const tip = eo((t - W('n-2', 3)) / 0.45), body = eo((t - W('n-2', 4)) / 0.6);
  const glowAt = W('n-2', 9), back = clamp((t - glowAt) / 0.3) * (0.6 + 0.4 * Math.sin((t - glowAt) * 9));
  const up = Math.min(tip, body);
  lens(c, P([494, 566]), 128 * s, clamp(lt / 0.4), t, {
    show: (cc) => xrayPicture(cc, pic, cam),
    inside: (cc) => {
      const top = catmull(tongueTop(tip, body).map(P), 6), under = catmull(UNDER.map(P), 6);
      cc.lineJoin = 'round';
      cc.lineCap = 'round';
      cc.fillStyle = `rgba(235, ${Math.round(mix(95, 120, up))}, ${Math.round(mix(120, 140, up))}, 0.88)`;
      line(cc, [...top, ...under]);
      cc.closePath();
      cc.fill();
      cc.strokeStyle = 'rgba(255, 170, 185, 0.59)'; // a lighter band under the edge: the tongue's upper surface
      cc.lineWidth = 10 * s;
      line(cc, top.map(([x, y]) => [x, y + 14 * s]));
      cc.stroke();
      cc.strokeStyle = up > 0.5 ? CYAN : RED_LINE;
      cc.lineWidth = 7 * s;
      line(cc, top);
      cc.stroke();
      if (back > 0) {
        cc.strokeStyle = rgba(YELLOW_RGB, back);
        cc.lineWidth = 12 * s;
        line(cc, top.slice(Math.floor(top.length / 2)));
        cc.stroke();
      }
      cc.fillStyle = 'rgba(240, 246, 255, 0.94)';
      for (const [[x, y], h] of [[TOP_TEETH, 18], [LOW_TEETH, 17]]) {
        const [ax, ay] = P([x, y]), [bx, by] = P([x + 10, y + h]);
        cc.beginPath();
        cc.roundRect(ax, ay, bx - ax, by - ay, 4 * s);
        cc.fill();
      }
      const roof = catmull(ROOF.map(P), 4); // the roof of the mouth, dashed
      cc.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      cc.lineWidth = 5 * s;
      cc.beginPath();
      for (let i = 0; i < roof.length - 1; i++) if (i % 3 !== 2) { cc.moveTo(...roof[i]); cc.lineTo(...roof[i + 1]); }
      cc.stroke();
    },
    label: 'X-RAY',
  });
  vignette(c);
  const posture = t >= W('n-2', 10);
  readout(c, [70, 445], posture ? 'POSTURE ONLY ▸ NO BONE CHANGE' : tip > 0 ? 'TONGUE ▸ ROOF OF MOUTH' : 'TONGUE ▸ LOW', t,
    posture ? W('n-2', 10) : tip > 0 ? W('n-2', 3) : t0 + 0.4, { size: 36, color: posture ? YELLOW : CYAN });
  chip(c, t, [[t0 + 0.35, 'TONGUE LOW'], [W('n-2', 3), 'TONGUE UP']], { x: 70, y: 1360, size: 42, align: 'left' });
}

// 3. Fish face (#4): an X-ray lens on each cheek; the buccinator pulls in on "suck" and stays in, a yellow ring and
// HOLD n/5 count the hold, sped up, with a tick on each count.
const HOLD_FROM = W('n-3', 4) + 0.3, HOLD_TO = SLOT('n-3')[1] - 0.15, HOLD_PER = (HOLD_TO - HOLD_FROM) / 5;
function fish(c, img, t) {
  const t0 = SLOT('n-3')[0], lt = t - t0, pic = img['03-fish-face'];
  const cam = push('03-fish-face', t0, t, 1.0, 1.07, 540, 1060), s = cam.k, P = (p) => toScreen(p, cam);
  picture(c, pic, cam);
  const hold = clamp((t - HOLD_FROM) / (HOLD_TO - HOLD_FROM));
  const k = eo((t - W('n-3', 4)) / 0.4) * (0.85 + 0.15 * Math.sin(lt * 20));
  BUCC_FISH.forEach(([pts, widths], i) => lens(c, P(i === 0 ? [268, 800] : [512, 800]), 88 * s,
    clamp((lt - 0.1 * i) / 0.4), t + i, {
      show: (cc) => xrayPicture(cc, pic, cam),
      inside: (cc) => muscle(cc, pts.map(P), widths.map((w) => w * s), k),
      progress: hold, label: i === 0 ? 'CHEEK MUSCLE' : null,
    }));
  vignette(c);
  const n = Math.min(5, Math.floor((t - HOLD_FROM) / HOLD_PER) + 1);
  readout(c, [70, 445], t >= HOLD_FROM ? `HOLD ${n}/5 ▶▶ SPED UP` : 'BUCCINATOR', t, t >= HOLD_FROM ? HOLD_FROM : t0 + 0.4,
    { size: 36, cps: t >= HOLD_FROM ? 200 : 28 });
}

// 4. Chin lift (#3): one big lens on the front of his neck; the platysma's two sheets tighten each time he pushes his
// lower lip over the top one. A white arrow by his face on "look up".
function lift(c, img, t) {
  const t0 = SLOT('n-4')[0], lt = t - t0, pic = img['04-chin-lift'];
  const cam = push('04-chin-lift', t0, t, 1.0, 1.07, 640, 1150), s = cam.k, P = (p) => toScreen(p, cam);
  picture(c, pic, cam);
  const on = W('n-4', 6), k = Math.max(0, eo((t - on) / 0.3) * (0.55 + 0.45 * Math.sin((t - on) * 7)));
  lens(c, P([512, 892]), 158 * s, clamp(lt / 0.45), t, {
    show: (cc) => xrayPicture(cc, pic, cam),
    inside: (cc) => PLATYSMA.forEach(([pts, widths]) => muscle(cc, pts.map(P), widths.map((w) => w * s), k, { fibers: 9 })),
    label: 'PLATYSMA',
  });
  const a = clamp((t - W('n-4', 4)) / 0.3);
  if (a > 0) { // look up
    const [x, y] = P([720, 470]);
    c.save();
    c.globalAlpha = a;
    c.strokeStyle = c.fillStyle = WHITE;
    c.lineWidth = 9;
    line(c, [[x, y + 90], [x, y - 20]]);
    c.stroke();
    line(c, [[x, y - 56], [x - 24, y - 16], [x + 24, y - 16]]);
    c.closePath();
    c.fill();
    c.restore();
  }
  vignette(c);
  readout(c, [70, 445], 'NECK ▸ UNDER THE JAW', t, t0 + 0.5, { size: 36 });
}

// 5. Jaw clench (#2): a lens on each jaw corner; the masseters tighten at half strength and a meter stops at 50%. On
// "clicks" the rings turn red: skip it.
function clench(c, img, t) {
  const t0 = SLOT('n-5')[0], pic = img['01-front'];
  const cam = push('01-front', t0, t, 1.0, 1.07, 540, 1000), s = cam.k, P = (p) => toScreen(p, cam);
  picture(c, pic, cam);
  const on = W('n-5', 3), k = 0.5 * eo((t - on) / 0.4) * (0.75 + 0.25 * Math.sin((t - on) * 6));
  const clicks = t >= W('n-5', 10), ring = clicks ? RED_RGB : CYAN_RGB;
  MASSETER.forEach(([pts, widths], i) => lens(c, P(i === 0 ? [215, 792] : [653, 792]), 100 * s,
    clamp((t - t0 - 0.1 * i) / 0.4), t + i, {
      show: (cc) => xrayPicture(cc, pic, cam),
      inside: (cc) => muscle(cc, pts.map(P), widths.map((w) => w * s), k),
      ring, label: i === 0 ? 'MASSETER' : null,
    }));
  const half = W('n-5', 5);
  if (t >= half - 0.2) { // the strength meter, half full
    const x0 = 960, y0 = 470, f = 0.5 * eo((t - half + 0.2) / 0.6);
    c.save();
    c.fillStyle = 'rgba(4, 12, 24, 0.78)';
    c.strokeStyle = WHITE;
    c.lineWidth = 5;
    c.beginPath();
    c.roundRect(x0, y0, 50, 300, 22);
    c.fill();
    c.stroke();
    c.fillStyle = YELLOW;
    c.beginPath();
    c.roundRect(x0 + 9, y0 + 291 - 282 * f, 32, 282 * f, 15);
    c.fill();
    c.font = '56px Anton';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineWidth = 12;
    c.lineJoin = 'round';
    c.strokeStyle = INK;
    c.strokeText('50%', x0 + 25, y0 + 340);
    c.fillText('50%', x0 + 25, y0 + 340);
    c.restore();
  }
  vignette(c);
  readout(c, [70, 445], clicks ? 'JAW CLICKS ▸ SKIP IT' : 'JAW ▸ HALF STRENGTH', t, clicks ? W('n-5', 10) : t0 + 0.5,
    { size: 36, color: clicks ? RED_LINE : CYAN });
}

// Seven neck bones stacked up from C7 (reel.py's spine); ang (degrees) tips the stack forward. P maps profile px to
// the screen, s is screen px per profile px. Returns the top of the stack.
function spine(c, P, [x, y], ang, seg, s, rgb) {
  let heading = -90;
  const mids = [];
  for (let i = 0; i < 7; i++) {
    heading += ang / 7;
    const h = (heading * Math.PI) / 180, nx = x + Math.cos(h) * seg, ny = y + Math.sin(h) * seg;
    mids.push([(x + nx) / 2, (y + ny) / 2, heading]);
    [x, y] = [nx, ny];
  }
  for (const [cx, cy, hd] of mids) {
    const h = ((hd + 90) * Math.PI) / 180, u = [Math.cos(h), Math.sin(h)], v = [Math.cos((hd * Math.PI) / 180), Math.sin((hd * Math.PI) / 180)];
    const bw = 19, bh = 11;
    const body = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => P([cx + u[0] * a * bw + v[0] * b * bh, cy + u[1] * a * bw + v[1] * b * bh]));
    c.fillStyle = rgba(rgb, 210 / 255);
    c.strokeStyle = WHITE;
    c.lineWidth = 2 * s;
    line(c, body);
    c.closePath();
    c.fill();
    c.stroke();
    c.strokeStyle = rgba(rgb, 230 / 255);
    c.lineWidth = 6 * s;
    line(c, [P([cx - u[0] * bw, cy - u[1] * bw]), P([cx - u[0] * (bw + 20) + v[0] * 6, cy - u[1] * (bw + 20) + v[1] * 6])]);
    c.stroke();
  }
  return [x, y];
}

// 6. Chin tuck (#1): a lens on his neck shows the neck bones tipped forward (red), then gliding back into a straight
// stack (cyan) on "chin straight back"; then the ear-over-shoulder line on "ears", and the jaw's angle.
function tuck(c, img, t) {
  const t0 = SLOT('n-6')[0], lt = t - t0, pic = img['02-straight'];
  const cam = push('02-straight', t0, t, 1.0, 1.07, 600, 1000), s = cam.k, P = (p) => toScreen(p, cam);
  picture(c, pic, cam);
  const back = eo((t - W('n-6', 4)) / 0.9), col = RED_RGB.map((a, i) => Math.round(mix(a, CYAN_RGB[i], back)));
  const ca = clamp((t - W('n-6', 7)) / 0.4); // the ears-over-shoulders line, on 'ears'
  lens(c, P([292, 668]), 150 * s, clamp(lt / 0.45), t, {
    show: (cc) => xrayPicture(cc, pic, cam),
    inside: (cc) => {
      const top = spine(cc, P, C7, 34 * (1 - back), 31, s, col), [tx, ty] = P(top);
      cc.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      cc.lineWidth = 4 * s;
      cc.beginPath();
      cc.arc(tx, ty, 16 * s, 0, Math.PI * 2);
      cc.stroke();
    },
    label: ca > 0.5 ? null : 'NECK', ring: col, // the line's ear ring takes the label's place
  });
  c.save();
  c.lineJoin = 'round';
  c.shadowColor = CYAN;
  c.shadowBlur = 16;
  if (ca > 0) { // ears over shoulders
    c.strokeStyle = rgba(CYAN_RGB, ca);
    c.lineWidth = 9;
    line(c, [P(EAR), P(SHOULDER)]);
    c.stroke();
    c.lineWidth = 8;
    for (const p of [EAR, SHOULDER]) { c.beginPath(); c.arc(...P(p), 20, 0, Math.PI * 2); c.stroke(); }
  }
  const ja = clamp((t - W('n-6', 10) - 0.2) / 0.4);
  if (ja > 0) { // the jaw's angle
    const angle = P([465, 670]);
    c.strokeStyle = rgba(CYAN_RGB, ja);
    c.lineWidth = 9;
    line(c, [P([565, 628]), angle, P([427, 740])]);
    c.stroke();
    c.strokeStyle = rgba(YELLOW_RGB, ja);
    c.shadowColor = YELLOW;
    c.lineWidth = 8;
    c.beginPath();
    c.arc(...angle, 70, (-10 * Math.PI) / 180, (122 * Math.PI) / 180);
    c.stroke();
  }
  c.restore();
  vignette(c);
  const stacked = back > 0.5;
  readout(c, [70, 445], stacked ? 'NECK ▸ STACKED' : 'NECK ▸ TIPPED FORWARD', t, t0 + 0.4, { size: 36, color: stacked ? CYAN : RED_LINE });
  chip(c, t, [[t0 + 0.3, 'HEAD FORWARD'], [W('n-6', 7), 'EARS OVER SHOULDERS']], { x: 1030, y: 520, size: 38, align: 'right' });
}

// 7. The card: a pale blue studio gradient, his face small and soft-edged behind, ON THE APP STORE and the store card.
let faded = null;
function card(c, img, t) {
  const g = c.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, 'rgb(211, 223, 241)');
  g.addColorStop(1, 'rgb(180, 198, 227)');
  c.fillStyle = g;
  c.fillRect(0, 0, 1080, 1920);
  if (!faded) { // his face at 62% of the frame inside a blurred oval, made once
    const w = Math.round(1080 * 0.62), h = Math.round(1920 * 0.62);
    faded = Object.assign(document.createElement('canvas'), { width: w, height: h });
    const f = faded.getContext('2d');
    f.drawImage(img['01-front'], 0, 0, w, h);
    const m = Object.assign(document.createElement('canvas'), { width: w, height: h }), mc = m.getContext('2d');
    mc.filter = 'blur(40px)';
    mc.fillStyle = '#FFFFFF';
    mc.beginPath();
    mc.ellipse(w / 2, (180 + h - 120) / 2, (w - 120) / 2, (h - 300) / 2, 0, 0, Math.PI * 2);
    mc.fill();
    f.globalCompositeOperation = 'destination-in';
    f.drawImage(m, 0, 0);
  }
  c.drawImage(faded, (1080 - faded.width) / 2, 230);
  const at = W('n-7', 3); // the card on "FaceRep"
  storeCard(c, img.icon, { y: 1330, pop: popIn(t, at, 0.4), name: APP_NAME });
  slamWords(c, 'ON THE APP STORE', t, W('n-7', 5), { y: 1130, size: 96, box: INK, color: WHITE });
}

const SHOTS = [[0, hook], ...MOVES.map((id, i) => [SLOT(id)[0], [mewing, fish, lift, clench, tuck][i]]), [SLOT('n-7')[0], card]];
const SHOT_ID = new Map(MOVES.map((id, i) => [SHOTS[i + 1][1], id]));

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: BPM,
  screens: [],
  art: ['01-front', '02-straight', '03-fish-face', '04-chin-lift'],
  stills: [0, 1.2, ...MOVES.flatMap((id) => [SLOT(id)[0] + 0.6, (SLOT(id)[0] + SLOT(id)[1]) / 2, SLOT(id)[1] - 0.3]),
    SLOT('n-7')[0] + 0.5, REEL_SECONDS - 0.04].map((x) => Math.round(x * 100) / 100),
  // For page/sound.js (reel.py's sound): a whoosh and a hit into each shot, a tick on each count of the fish face
  // hold, a ding when the meter reaches 50%, when the neck stacks and on the App Store card.
  cues: {
    hits: SHOTS.map(([at]) => at),
    cuts: SHOTS.slice(1).map(([at]) => at),
    ticks: [0, 1, 2, 3, 4].map((i) => HOLD_FROM + i * HOLD_PER),
    dings: [W('n-5', 5) + 0.4, W('n-6', 4) + 0.9, W('n-7', 3)],
    end: END('n-7') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw(c, t, img) {
    const i = SHOTS.findLastIndex(([at]) => t >= at), [at, shot] = SHOTS[i];
    c.save();
    c.fillStyle = INK;
    c.fillRect(0, 0, 1080, 1920);
    c.imageSmoothingQuality = 'high';
    shot(c, img, t);
    if (SHOT_ID.has(shot)) header(c, t, SHOT_ID.get(shot));
    caption(c, CAPS, t, { y: 1560, size: 92 });
    if (i > 0) flash(c, t - at); // a white flash on each cut, none on the cover
    c.restore();
  },
};
