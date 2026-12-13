// "3 face exercises that look stupid" (script.md, scripts-11-15.md script 11), about 25 s with the estimated voice: a
// 3-2-1 countdown on number cards (020's), each a funny-looking FaceRep exercise and what it trains: cheek puff, O
// stretch, lion face; Lion Face carries the app's jaw caution.
// Pictures: 01-front (017/019) and three poses made on the Mac on 14 Dec as edits of 01-front itself (reels/pose.sh,
// 864 x 1536): 03-cheek-puff, 04-o-stretch and 05-lion-face. script.md has the exact prompt for each. Every point in
// POSES below was read off the picture on a 25 px grid.
// Render on the Mac: node reels/render.mjs reels/025-look-stupid --stills
// Check here: node reels/check.mjs reels/025-look-stupid
// Voice: voice.json (Gemini Puck), made on the Mac. WORDS below are ESTIMATES (about 3 words a second); after the
// voice is made, node reels/words.mjs reels/025-look-stupid measures it: paste its lines over WORDS.

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, clamp, endAtCuts, fontsReady, toScreen } from '/page/explain.js';
import { barTimes, landmarks } from '/page/scanfx/mesh.js';
import { hudTag, readout } from '/page/scanfx/hud.js';
import { lens } from '/page/scanfx/lens.js';
import { muscle } from '/page/scanfx/muscle.js';
import { sweep } from '/page/scanfx/sweep.js';
import { rgba, xrayPicture } from '/page/scanfx/xray.js';
import { numberCard } from '/page/signs/marks.js';
import { INK, RED_RGB, WHITE, YELLOW_RGB, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { picture, view, vignette } from '/page/kit/camera.js';
import { slamWords } from '/page/kit/titles.js';
import { endCard } from '/page/kit/endcard.js';
import { looped } from '/page/kit/loop.js';
import { FRONT_LM, FRONT_SPOTS, faceBoxes, mirror } from '/page/kit/spots.js';

await fontsReady();

// ---- Timing (measured from the voice by reels/words.mjs) --------------------------------------------------------------
const WORDS = {
  'n-1': [["Three",0.05,0.33],["face",0.33,0.69],["exercises",0.69,1.43],["that",1.43,1.68],["look",1.68,1.93],["stupid,",1.93,2.35],["and",2.35,2.56],["what",2.56,2.81],["they",2.81,3.06],["train.",3.06,3.34]],
  'n-2': [["Three:",0.12,0.32],["cheek",0.62,0.9],["puff.",0.9,1.14],["Air",1.59,1.86],["in,",1.86,2.09],["cheeks",2.38,2.69],["round.",2.69,2.97],["Cheeks",3.36,3.63],["and",3.63,3.8],["lips.",3.8,4.01]],
  'n-3': [["Two:",0.06,0.25],["O",0.67,0.79],["stretch.",0.79,1.07],["Long",1.07,1.27],["O,",1.27,1.39],["lips",1.84,2.1],["over",2.1,2.48],["your",2.48,2.74],["teeth.",2.74,3.04],["The",3.04,3.27],["ring",3.27,3.53],["around",3.53,4.43],["your",4.43,4.7],["mouth.",4.7,5]],
  'n-4': [["One:",0.06,0.31],["lion",0.67,1.02],["face.",1.02,1.53],["Mouth",1.79,2.07],["wide,",2.07,2.42],["tongue",2.42,2.85],["out,",2.85,3.06],["eyes",3.26,3.47],["wide.",3.47,3.78],["Cheeks",4.23,4.54],["and",4.54,4.75],["neck",4.75,4.99],["at",4.99,5.16],["once.",5.16,5.5]],
  'n-5': [["Jaw",0.06,0.27],["hurts",0.27,0.54],["or",0.54,0.71],["clicks?",0.71,1.02],["Skip",1.27,1.47],["it.",1.47,1.61]],
  'n-6': [["All",0.06,0.22],["three",0.22,0.43],["are",0.43,0.67],["in",0.67,0.81],["FaceRep.",0.81,1.23],["Tag",1.65,1.81],["who'd",1.81,1.99],["do",1.99,2.12],["number",2.12,2.44],["one.",2.44,2.67]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { hold: 1.3 });
const LOOP = 0.3;

// ---- The three poses: points in picture px on the 864 x 1536 pictures, read off a 25 px grid on 14 Dec 2026 (scaled
// to the real picture's width at draw time). The poses are edits of 01-front, so his head is the same size and in the
// same place as there, and the cameras below zoom about as much as 01-front's own shots. -----------------------------
const POSES = {
  '03-cheek-puff': {
    lenses: [[285, 850], [581, 850]], // the middle of each puffed cheek, level with his lips
    bucc: [[[345, 842], [305, 845], [265, 848]], [26, 34, 30]], // the buccinator, his right side (mirror() the other)
    spots: { eyes: [250, 545, 605, 600], brows: [205, 485, 655, 535], mouth: [345, 798, 525, 880] },
  },
  '04-o-stretch': {
    ring: [431, 890, 92, 104], // an ellipse just outside his lips (the tall O): centre x, y, half width, half height
    spots: { eyes: [250, 545, 605, 600], brows: [205, 485, 655, 535], mouth: [350, 798, 512, 985] },
  },
  '05-lion-face': {
    lenses: [[290, 750], [576, 750]], // the zygomaticus, on his raised cheeks
    zygo: [[[258, 672], [290, 752], [322, 832]], [20, 26, 20]], // cheekbone to mouth corner, his right side
    neck: [433, 1146], // the platysma lens, on his throat between chin (y 1100) and collar (y 1280); high and small enough to clear the captions
    neckR: 44,
    platysma: [[[407, 1115], [400, 1160], [393, 1205]], [20, 24, 20]],
    spots: { eyes: [250, 530, 610, 598], brows: [205, 474, 662, 528], mouth: [320, 790, 548, 1055] },
  },
};

// ---- Cameras (pictures 864 x 1536 or the real size: k = 1080 x zoom / width) ----------------------------------------
const dims = (pic) => [pic?.naturalWidth || pic?.width || 864, pic?.naturalHeight || pic?.height || 1536];
const at864 = (w, [x, y]) => [(x * w) / 864, (y * w) / 864];
const frontView = (t0, t, z0, z1, fy, dur = 4, w = 864, h = 1536) =>
  view(w, h, w / 2, (fy * w) / 864, mix(z0, z1, eo((t - t0) / dur)));
const CAMS = {
  hook: (t) => frontView(0, t, 1.0, 1.06, 800),
  puff: (t, w, h) => frontView(W('n-2', 1), t, 1.1, 1.18, 800, 4, w, h),
  stretch: (t, w, h) => frontView(W('n-3', 1), t, 1.1, 1.18, 810, 4, w, h),
  lion: (t, w, h) => frontView(W('n-4', 1), t, 1.02, 1.07, 830, 5, w, h),
  caution: (t) => frontView(V['n-5'], t, 1.1, 1.2, 760, 2.5),
};

// ---- Shots ----------------------------------------------------------------------------------------------------------
// Each number card holds the count word ("Three:"), then the cut to his pose lands on the exercise's name.
const SHOTS = [[0, hook], [V['n-2'], card3], [W('n-2', 1), puff], [V['n-3'], card2], [W('n-3', 1), stretch],
  [V['n-4'], card1], [W('n-4', 1), lion], [V['n-5'], caution], [V['n-6'], card]];
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);

// 1. The hook and cover: his front picture, the scanner bar running down with the X-ray above it, the face points
// joining; three dots pulse on his cheek, his mouth and his neck. AND WHAT THEY TRAIN types in.
const BAR = { at: -0.55, dur: 1.25, y0: -40, y1: 2000 };
const DOTS = [[300, 745], [435, 838], [435, 1150]];
function hook(c, img, t) {
  const pic = img['01-front'], cam = CAMS.hook(t), P = (q) => toScreen(q, cam);
  picture(c, pic, cam);
  const barY = BAR.y0 + ((BAR.y1 - BAR.y0) * (t - BAR.at)) / BAR.dur, xa = 1 - smooth(t, 0.5, 1.1);
  if (xa > 0) sweep(c, barY, (cc) => { cc.globalAlpha = xa; xrayPicture(cc, pic, cam); cc.globalAlpha = 1; }, clamp(1 - (t - 0.6) / 0.2));
  const pts = FRONT_LM.map(P);
  landmarks(c, pts, t, barTimes(pts, BAR), 0.8 * (1 - smooth(t, 1.8, 2.6)));
  vignette(c);
  DOTS.forEach((q, i) => {
    const on = clamp((t - (0.9 + 0.25 * i)) / 0.2);
    if (on <= 0) return;
    const [x, y] = P(q);
    c.save();
    for (let j = 0; j < 2; j++) {
      const ph = (((t - 0.9 - 0.25 * i) * 1.1 + j / 2) % 1 + 1) % 1;
      c.strokeStyle = rgba(YELLOW_RGB, on * (1 - ph) * 0.9);
      c.lineWidth = 4;
      c.beginPath();
      c.arc(x, y, 16 + 44 * ph, 0, Math.PI * 2);
      c.stroke();
    }
    c.fillStyle = c.shadowColor = CYAN;
    c.shadowBlur = 18;
    c.globalAlpha = on;
    c.beginPath();
    c.arc(x, y, 12, 0, Math.PI * 2);
    c.fill();
    c.restore();
  });
  readout(c, [70, 1300], 'AND WHAT THEY TRAIN', t, W('n-1', 6), { size: 40, cps: 30, color: YELLOW });
  slamWords(c, '3 FACE EXERCISES', t, -0.3, { y: 345, size: 96 });
  slamWords(c, 'THAT LOOK STUPID', t, -0.3, { y: 478, size: 88, box: WHITE });
}

// 2. The number cards (020's), each holding its count word.
function card3(c, img, t) { numberCard(c, t, V['n-2'], '3', 'CHEEK PUFF'); }
function card2(c, img, t) { numberCard(c, t, V['n-3'], '2', 'O STRETCH'); }
function card1(c, img, t) { numberCard(c, t, V['n-4'], '1', 'LION FACE', { dark: true }); }

// 3. #3 cheek puff: his puffed cheeks, an X-ray lens on each, the buccinator glowing; tags AIR IN, CHEEKS ROUND, then
// CHEEKS + LIPS.
function puff(c, img, t) {
  const pic = img['03-cheek-puff'], [w, h] = dims(pic), cam = CAMS.puff(t, w, h), s = cam.k, P = (q) => toScreen(at864(w, q), cam);
  const t0 = W('n-2', 1), lt = t - t0, X = POSES['03-cheek-puff'];
  picture(c, pic, cam);
  const k = eo((t - W('n-2', 3)) / 0.4) * (0.85 + 0.15 * Math.sin(lt * 16));
  [X.bucc[0], mirror(X.bucc[0])].forEach((line, i) => lens(c, P(X.lenses[i]), 70 * s * (w / 864), clamp((lt - 0.15 - 0.1 * i) / 0.4), t + i, {
    show: (cc) => xrayPicture(cc, pic, cam),
    inside: (cc) => muscle(cc, line.map(P), X.bucc[1].map((v) => v * s * (w / 864)), Math.max(k, 0.3)),
  }));
  vignette(c);
  const tag = t >= W('n-2', 7) ? ['CHEEKS + LIPS', YELLOW] : t >= W('n-2', 5) ? ['CHEEKS ROUND', CYAN] : t >= W('n-2', 3) ? ['AIR IN', CYAN] : null;
  if (tag) hudTag(c, [540, 1420], tag[0], tag[1], 34); // under the cheek lenses, over his shirt
  if (lt > 0.5) hudTag(c, [290, 1320], 'BUCCINATOR', RED_LINE, 30);
  slamWords(c, '#3 CHEEK PUFF', t, t0, { y: 300, size: 110 });
}

// 4. #2 O stretch: his tall O; on "ring" an ellipse of light runs round his mouth (the muscle ring round the lips),
// then glows; tags LONG O, LIPS OVER TEETH, then THE RING AROUND YOUR MOUTH.
function stretch(c, img, t) {
  const pic = img['04-o-stretch'], [w, h] = dims(pic), cam = CAMS.stretch(t, w, h), s = cam.k * (w / 864);
  const t0 = W('n-3', 1), X = POSES['04-o-stretch'];
  picture(c, pic, cam);
  vignette(c);
  const draw = eo((t - W('n-3', 10)) / 0.6), [cx, cy] = toScreen(at864(w, X.ring), cam);
  if (draw > 0) {
    c.save();
    c.strokeStyle = c.shadowColor = YELLOW;
    c.shadowBlur = 24;
    c.lineWidth = 10;
    c.lineCap = 'round';
    c.globalAlpha = 0.85 + 0.15 * Math.sin((t - W('n-3', 10)) * 9);
    c.beginPath();
    c.ellipse(cx, cy, X.ring[2] * s, X.ring[3] * s, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * draw);
    c.stroke();
    c.restore();
  }
  const tag = t >= W('n-3', 10) ? ['THE RING AROUND YOUR MOUTH', YELLOW] : t >= W('n-3', 5) ? ['LIPS OVER TEETH', CYAN] : t >= W('n-3', 3) ? ['LONG O', CYAN] : null;
  if (tag) hudTag(c, [540, 1420], tag[0], tag[1], 34);
  slamWords(c, '#2 O STRETCH', t, t0, { y: 300, size: 110 });
}

// 5. #1 lion face: mouth wide, tongue out, eyes wide; on "Cheeks" an X-ray lens lights the zygomaticus on each cheek,
// on "neck" one lights the platysma down his neck, both glowing together on "at once".
function lion(c, img, t) {
  const pic = img['05-lion-face'], [w, h] = dims(pic), cam = CAMS.lion(t, w, h), s = cam.k * (w / 864);
  const P = (q) => toScreen(at864(w, q), cam), X = POSES['05-lion-face'];
  const t0 = W('n-4', 1);
  picture(c, pic, cam);
  const pulse = (a) => eo((t - a) / 0.35) * (0.85 + 0.15 * Math.sin((t - a) * 18));
  const zk = pulse(W('n-4', 9)), pk = pulse(W('n-4', 11));
  [X.zygo[0], mirror(X.zygo[0])].forEach((line, i) => lens(c, P(X.lenses[i]), 62 * s, clamp((t - W('n-4', 9) + 0.15 - 0.1 * i) / 0.4), t + i, {
    show: (cc) => xrayPicture(cc, pic, cam),
    inside: (cc) => muscle(cc, line.map(P), X.zygo[1].map((v) => v * s), zk),
  }));
  lens(c, P(X.neck), X.neckR * s, clamp((t - W('n-4', 11) + 0.15) / 0.4), t + 2, {
    show: (cc) => xrayPicture(cc, pic, cam),
    inside: (cc) => [X.platysma[0], mirror(X.platysma[0])].forEach((line) => muscle(cc, line.map(P), X.platysma[1].map((v) => v * s), pk)),
    ring: YELLOW_RGB,
  });
  vignette(c);
  const tag = t >= W('n-4', 12) ? ['CHEEKS + NECK', YELLOW] : t >= W('n-4', 7) ? ['EYES WIDE', CYAN]
    : t >= W('n-4', 5) ? ['TONGUE OUT', CYAN] : t >= W('n-4', 3) ? ['MOUTH WIDE', CYAN] : null;
  if (tag) hudTag(c, [230, 1300], tag[0], tag[1], 30); // beside the neck lens, off his mouth
  slamWords(c, '#1 LION FACE', t, t0, { y: 300, size: 110 });
}

// 6. The jaw caution: his front picture, relaxed; his jaw corners pulse red. JAW HURTS? (red box), SKIP IT.
const JAW = [[228, 905], [638, 905]];
function caution(c, img, t) {
  const t0 = V['n-5'], cam = CAMS.caution(t), P = (q) => toScreen(q, cam);
  picture(c, img['01-front'], cam);
  vignette(c, 0.65);
  const on = clamp((t - t0 - 0.1) / 0.25);
  c.save();
  for (const q of JAW) {
    const [x, y] = P(q);
    for (let j = 0; j < 2; j++) {
      const ph = ((((t - t0) * 1.3 + j / 2) % 1) + 1) % 1;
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
    c.globalAlpha = 1;
    c.shadowBlur = 0;
  }
  c.restore();
  slamWords(c, 'JAW HURTS?', t, t0, { y: 300, size: 118, box: RED_LINE, color: WHITE });
  slamWords(c, 'SKIP IT', t, W('n-5', 4), { y: 450, size: 92, box: WHITE });
}

// 7. The App Store card (021's) with his front picture soft behind; TAG WHO'D DO #1 on "Tag". The last 0.3 s fade
// back into the cover.
function card(c, img, t) {
  endCard(c, t, img.icon, img['01-front'], { cardAt: W('n-6', 4), wordsAt: V['n-6'] + 0.15 });
  slamWords(c, "TAG WHO'D DO #1", t, W('n-6', 5), { y: 300, size: 96 });
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ['*Three* face', '*exercises* that', 'look *stupid,*', 'and what', 'they *train.*'],
  'n-2': ['*Three:*', '*cheek puff.*', '*Air in,*', 'cheeks *round.*', '*Cheeks* and', '*lips.*'],
  'n-3': ['*Two:*', '*O stretch.*', '*Long O,*', '*lips* over', 'your *teeth.*', 'The *ring*', 'around your', '*mouth.*'],
  'n-4': ['*One:*', '*lion face.*', '*Mouth wide,*', '*tongue out,*', '*eyes wide.*', '*Cheeks* and', '*neck* at once.'],
  'n-5': ['*Jaw hurts*', 'or *clicks?*', '*Skip it.*'],
  'n-6': ['All *three*', 'are in', '*FaceRep.*', '*Tag* who\'d', 'do *number one.*'],
}, WORDS, V), SHOTS.map(([at]) => at));

const NO_FLASH = new Set([hook, card3, card2, card1]); // the cover, and the cards slam in on their own
function frame(c, t, img) {
  const i = shotAt(t), [at, shot] = SHOTS[i];
  c.fillStyle = INK;
  c.fillRect(0, 0, 1080, 1920);
  c.imageSmoothingQuality = 'high';
  shot(c, img, t);
  if (!NO_FLASH.has(shot)) flash(c, t - at);
  caption(c, CAPS, t, { y: 1545, size: 86 });
}

// ---- For reels/check.mjs --------------------------------------------------------------------------------------------
const PICS = { puff: '03-cheek-puff', stretch: '04-o-stretch', lion: '05-lion-face' };
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i], end = SHOTS[i + 1]?.[0] ?? REEL_SECONDS, name = shot.name;
  let face = {};
  if (name === 'card') face = faceBoxes({ fx: 0, fy: 0, sx: (1080 - 670) / 2, sy: 230, k: 670 / 864 }, FRONT_SPOTS);
  else if (PICS[name]) face = faceBoxes(CAMS[name](t), POSES[PICS[name]].spots);
  else if (CAMS[name]) face = faceBoxes(CAMS[name](t), FRONT_SPOTS);
  return { shot: name, start, end, face };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['01-front', '03-cheek-puff', '04-o-stretch', '05-lion-face'],
  stills: [0, 0.4, 1.6, V['n-2'] + 0.2, W('n-2', 1) + 0.3, W('n-2', 7), V['n-3'] + 0.2, W('n-3', 5), W('n-3', 12),
    V['n-4'] + 0.2, W('n-4', 5), W('n-4', 12) + 0.2, V['n-5'] + 0.3, W('n-5', 4) + 0.2, W('n-6', 5) + 0.3,
    REEL_SECONDS - 0.4, REEL_SECONDS - 0.05].map(round2),
  // For page/sound.js: a hit on the cover and on each number card, a whoosh into each other cut; dings on "ring",
  // "neck" and the card; a record scratch into the jaw caution.
  cues: {
    hits: [0, V['n-2'], V['n-3'], V['n-4'], V['n-5']],
    cuts: [W('n-2', 1), W('n-3', 1), W('n-4', 1), V['n-6']],
    dings: [W('n-3', 10), W('n-4', 11), W('n-6', 4)],
    scratches: [V['n-5'] - 0.03],
    end: END('n-6') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
