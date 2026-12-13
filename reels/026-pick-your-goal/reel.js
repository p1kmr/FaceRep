// "Jawline, cheekbones or eyes?" (script.md, scripts-11-15.md script 12), about 25.3 s with the estimated voice: one
// FaceRep exercise for each of three of the app's programs, then the App Store card with the five program names.
// Jawline is Jaw Jut on its own profile picture (03-jaw-jut, Figma, 13 Dec; its prompt is in script.md). Jaw Jut is a
// jawCaution exercise, so "Clicks? Skip it." stays in the line and shows red.
// Pictures: 01-front (017/019) and 03-jaw-jut, both his own. Code only moves his pixels (023's cheek lift,
// page/kit/bumped.js lifted(); 017's lower lids, page/hunter/warp.js) or draws on top.
// Render on the Mac: node reels/render.mjs reels/026-pick-your-goal --stills
// Check here: node reels/check.mjs reels/026-pick-your-goal
// Voice: voice.json (Gemini Puck), made on the Mac. WORDS below are ESTIMATES (about 3 words a second); after the
// voice is made, node reels/words.mjs reels/026-pick-your-goal measures it: paste its lines over WORDS.

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, chip, clamp, endAtCuts, fontsReady, popIn, toScreen } from '/page/explain.js';
import { lidArrows, lockOn } from '/page/hunter/marks.js';
import { warped } from '/page/hunter/warp.js';
import { barTimes, landmarks } from '/page/scanfx/mesh.js';
import { hudTag, readout } from '/page/scanfx/hud.js';
import { lens } from '/page/scanfx/lens.js';
import { muscle } from '/page/scanfx/muscle.js';
import { sweep } from '/page/scanfx/sweep.js';
import { rgba, xrayPicture } from '/page/scanfx/xray.js';
import { INK, RED_RGB, WHITE, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { picture, view, vignette } from '/page/kit/camera.js';
import { slamWords } from '/page/kit/titles.js';
import { endCard } from '/page/kit/endcard.js';
import { looped } from '/page/kit/loop.js';
import { FRONT_LM, FRONT_SPOTS, ZYGO, faceBoxes, mirror } from '/page/kit/spots.js';
import { CHEEK_LIFT, lifted, movedBy } from '/page/kit/bumped.js';

await fontsReady();

// ---- Timing (ESTIMATES until the Mac measures the voice) ------------------------------------------------------------
const WORDS = {
  'n-1': [["Jawline,",0.06,0.53],["cheekbones",0.65,1.27],["or",1.27,1.46],["eyes?",1.46,1.76],["Here's",1.98,2.4],["one",2.4,2.64],["exercise",2.64,3.16],["for",3.16,3.41],["each.",3.41,3.71]],
  'n-2': [["Jawline:",0.06,0.53],["jaw",0.75,0.99],["jut.",0.99,1.24],["Chin",1.46,1.76],["up",1.76,1.95],["a",1.95,2.08],["little,",2.08,2.49],["lower",2.61,2.97],["jaw",2.97,3.21],["forward.",3.21,3.68],["Feel",3.9,4.2],["it",4.2,4.39],["under",4.39,4.74],["your",4.74,5.04],["chin.",5.04,5.34],["Clicks?",5.56,5.97],["Skip",6.19,6.49],["it.",6.49,6.68]],
  'n-3': [["Cheekbones:",0.06,0.69],["cheek",0.91,1.26],["lift.",1.26,1.56],["Closed-lip",1.78,2.36],["smile,",2.36,2.71],["push",2.83,3.13],["your",3.13,3.43],["cheeks",3.43,3.84],["up.",3.84,4.04]],
  'n-4': [["Eyes:",0.06,0.36],["lower",0.58,0.94],["lid",0.94,1.18],["lift.",1.18,1.48],["Look",1.7,2],["up",2,2.19],["and",2.19,2.44],["lift",2.44,2.73],["your",2.73,3.03],["lower",3.03,3.39],["lids,",3.39,3.69],["like",3.81,4.11],["squinting",4.11,4.68],["into",4.68,4.98],["the",4.98,5.23],["sun.",5.23,5.47]],
  'n-5': [["FaceRep",0.06,0.53],["has",0.53,0.77],["a",0.77,0.91],["program",0.91,1.37],["for",1.37,1.62],["each.",1.62,1.92],["Which",2.14,2.49],["one's",2.49,2.85],["yours?",2.85,3.2]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { hold: 1.3 });
const LOOP = 0.3;

// ---- Cameras --------------------------------------------------------------------------------------------------------
// Both pictures are 864 x 1536 (k = 1.25 x zoom). On 03-jaw-jut his brows (y 445) land below y 575, and focus x 505
// keeps the picture's right edge past the frame (it ends at x 864, just past his nose).
const front = (t0, t, z0, z1, x = 432, y = 768, dur = 4) => view(864, 1536, x, y, mix(z0, z1, eo((t - t0) / dur)));
const profile = (t0, t, z0, z1) => view(864, 1536, 505, 675, mix(z0, z1, eo((t - t0) / 5)));
const CAMS = {
  hook: (t) => front(0, t, 1.0, 1.06),
  jawline: (t) => profile(V['n-2'], t, 1.22, 1.32),
  cheeks: (t) => front(V['n-3'], t, 1.12, 1.2),
  eyes: (t) => front(V['n-4'], t, 1.5, 1.62, 432, 640, 5),
};

// ---- Shots ----------------------------------------------------------------------------------------------------------
const SHOTS = [[0, hook], [V['n-2'], jawline], [V['n-3'], cheeks], [V['n-4'], eyes], [V['n-5'], card]];
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);

// 1. The hook and cover: his front picture; the scanner bar (already at his nose on the cover) runs down, the X-ray
// fades to the photo and the face points join; then the three program names type in, each with a leader to its part
// of his face.
const BAR = { at: -0.55, dur: 1.25, y0: -40, y1: 2000 }; // the bar: linear from y0 at `at` to y1 at at + dur
function hook(c, img, t) {
  const pic = img['01-front'], cam = CAMS.hook(t), P = (q) => toScreen(q, cam);
  picture(c, pic, cam);
  const barY = BAR.y0 + ((BAR.y1 - BAR.y0) * (t - BAR.at)) / BAR.dur, xa = 1 - smooth(t, 0.5, 1.1);
  if (xa > 0) sweep(c, barY, (cc) => { cc.globalAlpha = xa; xrayPicture(cc, pic, cam); cc.globalAlpha = 1; }, clamp(1 - (t - 0.6) / 0.2));
  const pts = FRONT_LM.map(P);
  landmarks(c, pts, t, barTimes(pts, BAR), 0.9 * (1 - smooth(t, 2.6, 3.4)));
  vignette(c);
  chip(c, t, [[Math.max(W('n-1', 0), 0.3), 'JAWLINE']], { x: 250, y: 1390, to: P([228, 905]) });
  chip(c, t, [[W('n-1', 1), 'CHEEKBONES']], { x: 770, y: 1170, to: P([612, 705]) });
  chip(c, t, [[W('n-1', 3), 'EYES']], { x: 150, y: 640, to: P([262, 572]) });
  readout(c, [70, 1250], 'ONE MOVE EACH', t, W('n-1', 4), { size: 40, cps: 30 });
  // The cover's words sit inside y 280-1640 (the grid crops).
  slamWords(c, 'JAWLINE, CHEEKBONES', t, -0.3, { y: 345, size: 92 });
  slamWords(c, 'OR EYES?', t, -0.3, { y: 470, size: 88, box: WHITE });
}

// 2. Jawline: jaw jut. His profile with chin up and lower jaw forward (03-jaw-jut). Yellow chevrons: up at his chin on
// "Chin up", forward at his lower lip on "forward"; on "Feel it under your chin" a cyan line runs under his chin and down
// his neck; on "Clicks?" red rings pulse on his jaw corner and the title turns to CLICKS? SKIP IT in red.
// Points on 03-jaw-jut, read off a 25 px grid: eye x 545-615, y 500-550; brow x 530-635, y 445-490; lips x 625-705,
// y 645-710 (the lower lip just ahead of the upper); chin front (688, 745); the jaw corner below his ear (418, 688).
const JAW_SPOTS = { eye: [545, 500, 615, 550], brow: [530, 445, 635, 490], mouth: [625, 645, 705, 710] };
const UNDER_CHIN = [[665, 782], [628, 800], [590, 808], [560, 832], [543, 900], [528, 980]];
const JAW_CORNER = [418, 688];
function chevrons(c, [x, y], [dx, dy], t, on) {
  if (on <= 0) return;
  c.save();
  c.strokeStyle = c.shadowColor = YELLOW;
  c.shadowBlur = 14;
  c.lineWidth = 7;
  c.lineCap = c.lineJoin = 'round';
  const [nx, ny] = [-dy, dx]; // across the arrow
  for (let j = 0; j < 2; j++) {
    const ph = (((t * 1.4 + j / 2) % 1) + 1) % 1, cx = x + dx * 50 * ph, cy = y + dy * 50 * ph;
    c.globalAlpha = on * (1 - ph);
    c.beginPath();
    c.moveTo(cx - dx * 14 + nx * 16, cy - dy * 14 + ny * 16);
    c.lineTo(cx, cy);
    c.lineTo(cx - dx * 14 - nx * 16, cy - dy * 14 - ny * 16);
    c.stroke();
  }
  c.restore();
}
function trace(c, pts, p, color) { // the first p (0 to 1) of the line through pts, glowing
  if (p <= 0) return;
  const segs = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  let left = p * segs.reduce((a, b) => a + b, 0);
  c.save();
  c.strokeStyle = c.shadowColor = color;
  c.shadowBlur = 18;
  c.lineWidth = 8;
  c.lineCap = c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(...pts[0]);
  for (let i = 0; i < segs.length && left > 0; i++) {
    const f = Math.min(1, left / segs[i]);
    c.lineTo(pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f);
    left -= segs[i];
  }
  c.stroke();
  c.restore();
}
function jawline(c, img, t) {
  const t0 = V['n-2'], cam = CAMS.jawline(t), P = (q) => toScreen(q, cam), clicks = W('n-2', 15);
  picture(c, img['03-jaw-jut'], cam);
  vignette(c);
  chevrons(c, P([700, 805]), [0, -1], t, clamp((t - W('n-2', 3)) / 0.2) * (1 - smooth(t, W('n-2', 9), W('n-2', 10))));
  chevrons(c, P([725, 700]), [1, 0], t, clamp((t - W('n-2', 7)) / 0.2) * (1 - smooth(t, W('n-2', 14), clicks)));
  trace(c, UNDER_CHIN.map(P), smooth(t, W('n-2', 10), W('n-2', 14)), CYAN);
  const on = clamp((t - clicks) / 0.25);
  if (on > 0) {
    const [x, y] = P(JAW_CORNER);
    c.save();
    for (let j = 0; j < 2; j++) {
      const ph = ((((t - clicks) * 1.3 + j / 2) % 1) + 1) % 1;
      c.strokeStyle = rgba(RED_RGB, on * (1 - ph));
      c.lineWidth = 6;
      c.beginPath();
      c.arc(x, y, 26 + 60 * ph, 0, Math.PI * 2);
      c.stroke();
    }
    c.fillStyle = c.shadowColor = RED_LINE;
    c.shadowBlur = 24;
    c.globalAlpha = on;
    c.beginPath();
    c.arc(x, y, 18, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
  const tag = t >= clicks ? ['JAW CORNER', RED_LINE] : t >= W('n-2', 10) ? ['UNDER YOUR CHIN', CYAN]
    : t >= W('n-2', 7) ? ['LOWER JAW FORWARD', YELLOW] : t >= W('n-2', 3) ? ['CHIN UP A LITTLE', YELLOW] : null;
  if (tag) hudTag(c, [330, 1215], tag[0], tag[1], 32);
  slamWords(c, 'JAWLINE', t, t0, { y: 300, size: 118 });
  if (t < clicks) slamWords(c, 'JAW JUT', t, W('n-2', 1), { y: 450, size: 84, box: WHITE });
  else slamWords(c, 'CLICKS? SKIP IT', t, clicks, { y: 450, size: 76, box: RED_LINE, color: WHITE });
}

// 3. Cheekbones: cheek lift. His front picture; his cheeks lift into a closed-lip smile (023's lift: his own pixels
// moved), the zygomaticus in a lens on each cheek shortens as he lifts, the face points ride up with his cheeks.
const lensAt = (i, k) => movedBy(CHEEK_LIFT, i === 0 ? [262, 712] : [604, 712], k);
function cheeks(c, img, t) {
  const t0 = V['n-3'], lt = t - t0, k = smooth(t, W('n-3', 4), W('n-3', 8));
  const pic = lifted(img['01-front'], k), cam = CAMS.cheeks(t), s = cam.k, P = (q) => toScreen(q, cam);
  picture(c, pic, cam);
  landmarks(c, FRONT_LM.map((p) => P(movedBy(CHEEK_LIFT, p, k))), t, FRONT_LM.map((_, i) => t0 + i * 0.01), 0.6);
  [ZYGO[0], mirror(ZYGO[0])].forEach((line, i) => lens(c, P(lensAt(i, k)), 74 * s, clamp((lt - 0.15 - 0.1 * i) / 0.4), t + i, {
    show: (cc) => xrayPicture(cc, pic, cam),
    inside: (cc) => muscle(cc, line.map((p) => P(movedBy(CHEEK_LIFT, p, k))), ZYGO[1].map((w) => w * s), k),
  }));
  vignette(c);
  // The tags go under his mouth: above the lenses they'd cover his eyes, beside them his mouth.
  if ((lt - 0.15) / 0.4 > 0.5) hudTag(c, [290, 1215], 'ZYGOMATICUS');
  if (t >= W('n-3', 3)) hudTag(c, [770, 1215], k > 0.3 ? 'CHEEKS UP' : 'CLOSED-LIP SMILE', YELLOW);
  slamWords(c, 'CHEEKBONES', t, t0, { y: 300, size: 112 });
  slamWords(c, 'CHEEK LIFT', t, W('n-3', 1), { y: 440, size: 84, box: WHITE });
}

// 4. Eyes: lower lid lift. Close on his eyes; his lower lids lift (017's squinch: page/hunter/warp.js moves his own
// pixels), rings lock on, chevrons rise under his lids.
function eyes(c, img, t) {
  const t0 = V['n-4'], cam = CAMS.eyes(t);
  const lids = smooth(t, W('n-4', 7), W('n-4', 10)) * (1 - 0.35 * smooth(t, W('n-4', 14), END('n-4') + 0.3));
  picture(c, warped(img['01-front'], { lids }), cam);
  lockOn(c, cam, eo((t - t0 - 0.1) / 0.5), clamp((t - t0) / 0.3));
  lidArrows(c, cam, t, clamp((t - W('n-4', 7)) / 0.2));
  vignette(c);
  const tag = t >= W('n-4', 11) ? 'SQUINT INTO THE SUN' : t >= W('n-4', 7) ? 'LOWER LIDS UP' : t >= W('n-4', 4) ? 'LOOK UP' : null;
  if (tag) hudTag(c, [540, 1130], tag, CYAN, 32);
  slamWords(c, 'EYES', t, t0, { y: 300, size: 118 });
  slamWords(c, 'LOWER LID LIFT', t, W('n-4', 1), { y: 450, size: 84, box: WHITE });
}

// 5. The App Store card, with the app's five programs; on "Which one's yours?" a yellow highlight hops along them.
const PROGRAMS = [['JAWLINE', 'CHEEKBONES', 'LIPS'], ['EYES', 'MASSAGE']];
function programChips(c, t, at, hopAt) {
  const all = PROGRAMS.flat();
  const hop = t >= hopAt ? Math.floor((t - hopAt) / 0.28) % all.length : -1;
  let n = 0;
  PROGRAMS.forEach((row, r) => {
    c.save();
    c.font = 'bold 34px Menlo, "SF Mono", monospace';
    const ws = row.map((w) => c.measureText(w).width + 40), total = ws.reduce((a, b) => a + b, 0) + 22 * (row.length - 1);
    c.restore();
    let x = 540 - total / 2;
    row.forEach((name, i) => {
      const k = popIn(t, at + 0.1 * n, 0.25);
      if (k > 0) {
        c.save();
        c.globalAlpha = k;
        hudTag(c, [x + ws[i] / 2, 300 + 82 * r - 14 * (1 - k)], name, hop === n ? YELLOW : CYAN, 34);
        c.restore();
      }
      x += ws[i] + 22;
      n++;
    });
  });
}
function card(c, img, t) {
  endCard(c, t, img.icon, img['01-front'], { cardAt: W('n-5', 3), wordsAt: V['n-5'] + 0.1 });
  programChips(c, t, W('n-5', 3), W('n-5', 6));
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ['*Jawline,*', '*cheekbones*', 'or *eyes?*', "Here's *one* exercise", 'for *each.*'],
  'n-2': ['*Jawline:*', '*jaw jut.*', '*Chin up* a little,', 'lower jaw', '*forward.*', '*Feel it*', 'under your *chin.*',
    '*Clicks?*', '*Skip it.*'],
  'n-3': ['*Cheekbones:*', '*cheek lift.*', '*Closed-lip* smile,', '*push* your', '*cheeks up.*'],
  'n-4': ['*Eyes:*', '*lower lid lift.*', '*Look up*', 'and *lift* your', '*lower lids,*', 'like *squinting*', 'into the *sun.*'],
  'n-5': ['*FaceRep* has', 'a *program*', 'for *each.*', "Which one's", '*yours?*'],
}, WORDS, V), SHOTS.map(([at]) => at));

function frame(c, t, img) {
  const i = shotAt(t), [at, shot] = SHOTS[i];
  c.fillStyle = INK;
  c.fillRect(0, 0, 1080, 1920);
  c.imageSmoothingQuality = 'high';
  shot(c, img, t);
  if (i > 0) flash(c, t - at); // a white flash on each cut, none on the cover
  caption(c, CAPS, t, { y: 1545, size: 86 });
}

// ---- For reels/check.mjs: the shot and where his eyes, brows and mouth are on screen --------------------------------
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i], end = SHOTS[i + 1]?.[0] ?? REEL_SECONDS;
  const name = shot.name;
  let face;
  if (name === 'jawline') face = faceBoxes(CAMS.jawline(t), JAW_SPOTS);
  else if (name === 'card') face = faceBoxes({ fx: 0, fy: 0, sx: (1080 - 670) / 2, sy: 230, k: 670 / 864 }, FRONT_SPOTS);
  else face = faceBoxes(CAMS[name](t), FRONT_SPOTS);
  return { shot: name, start, end, face };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['01-front', '03-jaw-jut'],
  stills: [0, 0.5, 1.9, 3.0, V['n-2'] + 0.8, W('n-2', 7) + 0.4, W('n-2', 13), W('n-2', 15) + 0.3, V['n-3'] + 0.8, W('n-3', 8) + 0.3,
    V['n-4'] + 0.8, W('n-4', 10) + 0.3, W('n-4', 13), V['n-5'] + 0.6, W('n-5', 7), REEL_SECONDS - 0.4, REEL_SECONDS - 0.05]
    .map(round2),
  // For page/sound.js: a hit on the cover and each cut with a whoosh into it; dings on the three program names in the
  // hook and on the App Store card.
  cues: {
    hits: SHOTS.map(([at]) => at),
    cuts: SHOTS.slice(1).map(([at]) => at),
    dings: [Math.max(W('n-1', 0), 0.3), W('n-1', 1), W('n-1', 3), W('n-5', 3)],
    end: END('n-5') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
