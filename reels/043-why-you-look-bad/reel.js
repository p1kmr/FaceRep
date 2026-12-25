// "Why you look bad" (script.md), 22.3 s: the wrong answer first (his bones, crossed out), then the four things he can change: hair, skin,
// posture, and never smiling. FaceRep only in the last line.
// Cole, the 2D cartoon guy of 042, cut from picture to picture: 01-front, 04-smile and 06-side are 042's own; 02-bad-hair is an edit of
// 01-front made with agy (script.md). In the side shot his head moves as one solid piece (kit/nod.js).
// Render on the Mac: node reels/render.mjs reels/043-why-you-look-bad --stills
// Check here: node reels/check.mjs reels/043-why-you-look-bad
// Voice: voice.json (Gemini Puck), in voice/. WORDS are measured by reels/words.mjs.

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, clamp, endAtCuts, fontsReady, guide, toScreen } from '/page/explain.js';
import { INK, WHITE, eb, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { picture, view } from '/page/kit/camera.js';
import { slamWords } from '/page/kit/titles.js';
import { nod } from '/page/kit/nod.js';
import { bubble } from '/page/kit/you.js';
import { faceBoxes } from '/page/kit/spots.js';
import { endCard } from '/page/kit/endcard.js';
import { looped } from '/page/kit/loop.js';
import { GREEN, checkBadge, photoCard } from '/page/signs/photo.js';

await fontsReady();

// ---- Timing (measured from the voice by reels/words.mjs) --------------------------------------------------------------
const WORDS = {
  'n-1': [["Here's",0.03,0.38],["why",0.38,0.56],["you",0.56,0.75],["look",0.75,0.97],["bad.",0.97,1.16],["It's",1.61,1.86],["not",1.86,2.11],["your",2.11,2.4],["bones.",2.4,2.85]],
  'n-2': [["One:",0.06,0.41],["your",0.66,0.86],["hair.",0.86,1.06],["Cut",1.51,1.72],["it",1.72,1.9],["before",1.9,2.43],["it",2.43,2.61],["looks",2.61,2.89],["bad,",2.89,3.1],["not",3.1,3.31],["after.",3.31,3.7]],
  'n-3': [["Two:",0.06,0.36],["your",0.36,0.71],["skin.",0.71,1.06],["Wash",1.44,1.7],["it,",1.7,1.88],["moisturize,",2.19,2.96],["wear",2.96,3.2],["sunscreen.",3.2,3.72]],
  'n-4': [["Three:",0.06,0.39],["your",0.39,0.67],["posture.",0.67,1.32],["Ears",1.72,1.97],["over",1.97,2.32],["your",2.32,2.57],["shoulders.",2.57,3.1]],
  'n-5': [["Four:",0.06,0.45],["you",0.64,0.82],["never",0.82,1.15],["smile.",1.15,1.48],["People",1.72,1.94],["think",1.94,2.04],["you're",2.04,2.13],["mad.",2.13,2.39]],
  'n-6': [["FaceRep",0.06,0.49],["trains",0.49,0.73],["number",0.73,1.05],["four.",1.05,1.24],["Which",1.69,1.87],["one",1.87,2.07],["is",2.07,2.18],["you?",2.18,2.31]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-1': 0.15, 'n-2': 0.15, 'n-3': 0.2, 'n-4': 0.35, 'n-5': 1.05 }, hold: 1.3 });
const LOOP = 0.3;

// ---- Cole: 864 x 1536, in his own bright colours. Face spots read off a 50 px grid (042). ------------------------------
const cole = (z, y = 700) => view(864, 1536, 432, y, z);
const draw = (c, pic, cam) => picture(c, pic, cam, 'none');
const EYES = [250, 545, 615, 612], BROWS = [215, 500, 650, 552];
const COLE = { eyes: EYES, brows: BROWS, mouth: [325, 795, 540, 865] }, GRIN = { eyes: EYES, brows: BROWS, mouth: [295, 755, 580, 880] };

function disc(c, x, y, p, r, color, mark) { // a round badge popping in, with a mark drawn inside
  if (p <= 0) return;
  c.save();
  c.translate(x, y);
  c.scale(eb(p), eb(p));
  c.shadowColor = 'rgba(0, 0, 0, 0.35)';
  c.shadowBlur = 18;
  c.fillStyle = color;
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fill();
  c.shadowColor = 'transparent';
  c.lineCap = c.lineJoin = 'round';
  mark(r);
  c.restore();
}
const cross = (c, x, y, p, r = 54) => disc(c, x, y, p, r, RED_LINE, () => {
  c.strokeStyle = WHITE;
  c.lineWidth = r * 0.22;
  c.beginPath();
  for (const m of [-1, 1]) { c.moveTo(-r * 0.36, -m * r * 0.36); c.lineTo(r * 0.36, m * r * 0.36); }
  c.stroke();
});
function sky(c) {
  const g = c.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, '#7FC4FF');
  g.addColorStop(1, '#CBE7FF');
  c.fillStyle = g;
  c.fillRect(0, 0, 1080, 1920);
}

// ---- Shots ------------------------------------------------------------------------------------------------------------
const SHOTS = [[0, hook], [V['n-2'], hair], [V['n-3'], skin], [V['n-4'], posture], [V['n-5'], smile], [V['n-6'], end]];
const FLASHED = [hair, skin, posture, smile, end];
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;

// 1. The cover and hook. Then the wrong answer everyone gives, his jaw traced in red, and it's crossed out.
const ITS = W('n-1', 5), NOT = W('n-1', 6), BONES = W('n-1', 8);
const hookCam = (t) => cole(mix(1, 1.09, clamp(t / V['n-2'])));
const JAW = [[212, 748], [222, 838], [262, 892], [305, 935], [345, 974], [385, 986], [432, 988], [479, 986], [519, 974], [559, 935], [602, 892], [642, 838], [652, 748]];
function hook(c, img, t) {
  const cam = hookCam(t);
  draw(c, img['01-front'], cam);
  if (t < ITS - 0.08) {
    slamWords(c, 'WHY YOU', t, -1, { y: 346, size: 140, box: YELLOW });
    slamWords(c, 'LOOK BAD', t, -1, { y: 520, size: 150, box: RED_LINE, color: WHITE });
    return;
  }
  guide(c, t, JAW.map((p) => toScreen(p, cam)), { at: ITS - 0.08, dur: 0.3, color: RED_LINE, width: 12, dots: false });
  slamWords(c, 'YOUR BONES?', t, ITS - 0.08, { y: 400, size: 146, box: WHITE });
  if (t >= NOT) { // the red line through it, and the cross
    const k = eo((t - NOT) / 0.18);
    c.save();
    c.strokeStyle = RED_LINE;
    c.lineWidth = 26;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(150, 440);
    c.lineTo(150 + 780 * k, 440 - 80 * k);
    c.stroke();
    c.restore();
  }
  slamWords(c, 'WRONG', t, BONES, { y: 1330, size: 150, box: RED_LINE, color: WHITE, rot: -0.06 });
}

// 2. Hair: grown out, on him; then two photos of when to cut it.
const CUT = W('n-2', 3), NOTAFTER = W('n-2', 9);
const hairCam = (t) => cole(mix(1.02, 1.1, clamp((t - V['n-2']) / 1.6)), 560);
const CROP = [70, 60, 724, 860];
function hair(c, img, t) {
  if (t < CUT) {
    draw(c, img['02-bad-hair'], hairCam(t));
    slamWords(c, '1. HAIR', t, V['n-2'], { y: 1330, size: 170 });
    return;
  }
  sky(c);
  const a = clamp((t - CUT + 0.05) / 0.25), b = clamp((t - CUT - 0.12) / 0.25), late = smooth(t, NOTAFTER, NOTAFTER + 0.15);
  photoCard(c, img['01-front'], { x: 290, y: 950, w: 436, scale: eb(a), alpha: a, crop: CROP, rot: -0.04, label: 'CUT IT HERE', ring: smooth(t, W('n-2', 5), W('n-2', 5) + 0.2) });
  photoCard(c, img['02-bad-hair'], { x: 778, y: 950, w: 436, scale: eb(b), alpha: b, crop: CROP, rot: 0.04, label: 'TOO LATE', dim: 0.4 * late });
  cross(c, 950, 672, (t - NOTAFTER) / 0.2);
  slamWords(c, 'CUT IT BEFORE', t, CUT, { y: 330, size: 124 });
  slamWords(c, 'NOT AFTER', t, NOTAFTER, { y: 482, size: 118, box: RED_LINE, color: WHITE });
}

// 3. Skin: wash (water runs down), moisturize (cream on the cheeks), sunscreen (a sun). Each gets its own badge.
const WASH = W('n-3', 3), CREAM = W('n-3', 5), SUN = W('n-3', 7);
const skinCam = (t) => cole(mix(1.1, 1.15, clamp((t - V['n-3']) / 3)), 830);
const drop = (c, r) => { c.beginPath(); c.moveTo(0, -r); c.bezierCurveTo(r * 0.3, -r * 0.45, r * 0.7, -r * 0.05, r * 0.7, r * 0.3); c.arc(0, r * 0.3, r * 0.7, 0, Math.PI); c.bezierCurveTo(-r * 0.7, -r * 0.05, -r * 0.3, -r * 0.45, 0, -r); c.fill(); };
const ICONS = [
  [WASH, 'WASH', CYAN, (c, r) => { c.fillStyle = WHITE; drop(c, r * 0.6); }],
  [CREAM, 'MOISTURIZE', WHITE, (c, r) => { c.fillStyle = '#7FC4FF'; c.beginPath(); c.roundRect(-r * 0.5, -r * 0.05, r, r * 0.55, 10); c.fill(); c.fillStyle = INK; c.beginPath(); c.roundRect(-r * 0.56, -r * 0.35, r * 1.12, r * 0.26, 8); c.fill(); }],
  [SUN, 'SUNSCREEN', YELLOW, (c, r) => { c.fillStyle = c.strokeStyle = '#FF8A1F'; c.lineWidth = r * 0.12; c.beginPath(); c.arc(0, 0, r * 0.32, 0, Math.PI * 2); c.fill(); c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; c.moveTo(Math.cos(a) * r * 0.48, Math.sin(a) * r * 0.48); c.lineTo(Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68); } c.stroke(); }],
];
function water(c, cam, t) {
  const s = t - WASH;
  if (s < 0 || t > CREAM + 0.2) return;
  c.save();
  c.globalAlpha = 0.85 * (1 - smooth(t, CREAM - 0.1, CREAM + 0.2));
  for (let i = 0; i < 16; i++) {
    const y = 380 + (((i * 137) % 520) + s * (300 + (i % 4) * 60)) % 560, [x, yy] = toScreen([255 + ((i * 61) % 355), y], cam);
    c.save();
    c.translate(x, yy);
    c.fillStyle = '#5CC6F2';
    c.strokeStyle = '#1E6FA8';
    c.lineWidth = 4;
    drop(c, 17 + (i % 3) * 5);
    c.stroke();
    c.restore();
  }
  c.restore();
}
function cream(c, cam, t) { // two strokes on each cheek, rubbed in when the sun comes
  const k = eo((t - CREAM) / 0.25), rub = smooth(t, SUN, SUN + 0.5);
  if (k <= 0) return;
  c.save();
  c.globalAlpha = 0.95 * (1 - 0.75 * rub);
  c.strokeStyle = WHITE;
  c.lineCap = 'round';
  c.lineWidth = (26 + 22 * rub) * cam.k;
  for (const m of [0, 1]) for (const j of [0, 1]) {
    const at = (x, y) => toScreen([m ? 866 - x : x, y], cam);
    c.beginPath();
    c.moveTo(...at(250, 690 + j * 46));
    c.lineTo(...at(250 + 82 * k, 700 + j * 46));
    c.stroke();
  }
  c.restore();
}
function skin(c, img, t) {
  const cam = skinCam(t);
  draw(c, img['01-front'], cam);
  water(c, cam, t);
  cream(c, cam, t);
  slamWords(c, '2. SKIN', t, V['n-3'], { y: 330, size: 170, box: CYAN });
  ICONS.forEach(([at, label, color, mark], i) => {
    const x = 200 + i * 290;
    disc(c, x, 1262, (t - at) / 0.2, 84, color, (r) => mark(c, r));
    slamWords(c, label, t, at, { x, y: 1400, size: 52, box: WHITE });
  });
}

// 4. Posture, from the side: the head pokes forward (wrong), then it comes back until the ear sits over the shoulder.
const EARS = W('n-4', 3), SHOULDERS = W('n-4', 6);
const HEAD = { w: 1040, sky: 50, slope: 0.4, jaw: 715, collar: 985, pivot: [300, 780] };
const poke = (t) => 118 * (1 - smooth(t, EARS - 0.05, EARS + 0.55)) * eo((t - V['n-4'] + 0.2) / 0.5);
const sideCam = () => view(1040, 1536, 480, 760, 1.21);
const EAR = [305, 655], SHOULDER = [305, 1128];
function posture(c, img, t) {
  const cam = sideCam(), dx = poke(t), P = (p) => toScreen(p, cam), [ex, ey] = P([EAR[0] + dx, EAR[1]]), [sx, sy] = P(SHOULDER);
  draw(c, nod(img['06-side'], HEAD, { dx, tip: 0.06 * (dx / 118) }), cam);
  const good = dx < 4, col = good ? GREEN : RED_LINE;
  c.save();
  c.lineCap = 'round';
  c.setLineDash([4, 26]);
  c.strokeStyle = WHITE;
  c.lineWidth = 10;
  c.beginPath();
  c.moveTo(sx, sy);
  c.lineTo(sx, ey - 60);
  c.stroke();
  c.setLineDash([]);
  c.strokeStyle = col;
  c.lineWidth = 14;
  c.beginPath();
  c.moveTo(sx, sy);
  c.lineTo(ex, ey);
  c.stroke();
  for (const [x, y] of [[ex, ey], [sx, sy]]) {
    c.fillStyle = WHITE;
    c.strokeStyle = col;
    c.beginPath();
    c.arc(x, y, 24, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  }
  c.restore();
  if (t < EARS) {
    slamWords(c, '3. POSTURE', t, V['n-4'], { y: 330, size: 158 });
    cross(c, 780, 1290, (t - W('n-4', 2)) / 0.2, 84);
  } else {
    slamWords(c, 'EARS OVER', t, EARS, { y: 326, size: 128, box: WHITE });
    slamWords(c, 'SHOULDERS', t, SHOULDERS, { y: 484, size: 134, box: GREEN, color: WHITE });
    if (good) checkBadge(c, 780, 1290, clamp((t - EARS - 0.5) / 0.2), 84);
  }
}

// 5. He never smiles: what people think, in bubbles. Then he does, and they're gone.
const PEOPLE = W('n-5', 4), MAD = W('n-5', 7), GRINS = END('n-5') + 0.4;
const smileCam = (t) => cole(t < GRINS ? mix(1.02, 1.1, clamp((t - V['n-5']) / (GRINS - V['n-5']))) : 1.08 + 0.05 * (1 - eo((t - GRINS) / 0.3)), 760);
function smile(c, img, t) {
  const cam = smileCam(t), happy = t >= GRINS;
  draw(c, img[happy ? '04-smile' : '01-front'], cam);
  if (happy) return slamWords(c, 'BETTER', t, GRINS, { y: 330, size: 160, box: GREEN, color: WHITE });
  slamWords(c, t < PEOPLE ? '4. NO SMILE' : "PEOPLE THINK YOU'RE", t, t < PEOPLE ? V['n-5'] : PEOPLE, { y: 330, size: t < PEOPLE ? 152 : 100, box: t < PEOPLE ? YELLOW : WHITE });
  slamWords(c, 'MAD', t, MAD, { y: 490, size: 170, box: RED_LINE, color: WHITE });
  [[205, 1290, 'IS HE OK?'], [800, 1230, 'WHAT DID I DO?']].forEach(([x, y, s], i) => bubble(c, s, x, y, (t - PEOPLE - i * 0.22) / 0.2, { size: 54 - i * 6 }));
}

// 6. The App Store card (021's), with Cole: the first time the app is seen.
function end(c, img, t) {
  endCard(c, t, img.icon, img['04-smile'], { cardAt: V['n-6'] + 0.1, wordsAt: V['n-6'] + 0.25 });
  slamWords(c, t < W('n-6', 4) ? 'TRAINS NUMBER 4' : 'WHICH ONE IS YOU?', t, t < W('n-6', 4) ? W('n-6', 1) : W('n-6', 4), { y: 300, size: 96, box: t < W('n-6', 4) ? CYAN : YELLOW });
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ["Here's *why*", 'you *look bad.*', "It's *not*", 'your *bones.*'],
  'n-2': ['One: your *hair.*', 'Cut it *before*', 'it looks bad,', '*not after.*'],
  'n-3': ['Two: your *skin.*', '*Wash* it,', '*moisturize,*', 'wear *sunscreen.*'],
  'n-4': ['Three: your', '*posture.*', '*Ears* over', 'your *shoulders.*'],
  'n-5': ['Four: you', '*never smile.*', 'People think', "you're *mad.*"],
  'n-6': ['*FaceRep* trains', '*number four.*', 'Which one', 'is *you?*'],
}, WORDS, V), [...SHOTS.map(([at]) => at), GRINS].sort((a, b) => a - b)); // GRINS: no "mad" under his smile
const CAPTION = { y: 1545, size: 86 };

function frame(c, t, img) {
  const i = shotAt(t), [at, shot] = SHOTS[i];
  c.fillStyle = INK;
  c.fillRect(0, 0, 1080, 1920);
  c.imageSmoothingQuality = 'high';
  shot(c, img, t);
  if (FLASHED.includes(shot)) flash(c, t - at);
  caption(c, CAPS, t, CAPTION);
}

// ---- For reels/check.mjs: the shot and where his eyes, brows and mouth are on screen --------------------------------
const SIDE_SPOTS = { eye: [560, 540, 650, 610], mouth: [610, 790, 700, 860] };
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i];
  let face = {};
  if (shot === hook) face = faceBoxes(hookCam(t), COLE);
  else if (shot === hair && t < CUT) face = faceBoxes(hairCam(t), COLE);
  else if (shot === skin) face = faceBoxes(skinCam(t), COLE);
  else if (shot === posture) face = faceBoxes(sideCam(t), SIDE_SPOTS);
  else if (shot === smile) face = faceBoxes(smileCam(t), t < GRINS ? COLE : GRIN);
  else if (shot === end) face = faceBoxes({ fx: 0, fy: 0, sx: 205, sy: 230, k: 670 / 864 }, GRIN); // endCard's picture
  return { shot: shot.name, start, end: shotEnd(i), face };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['01-front', '02-bad-hair', '04-smile', '06-side'],
  stills: [0, W('n-1', 4), ITS + 0.25, BONES + 0.3, V['n-2'] + 0.5, CUT + 0.5, NOTAFTER + 0.4, WASH + 0.2, CREAM + 0.4, SUN + 0.5, W('n-4', 2) + 0.3, EARS + 0.2, SHOULDERS + 0.3, V['n-5'] + 0.5,
    MAD + 0.25, GRINS + 0.35, W('n-6', 3), W('n-6', 7) + 0.5].map(round2),
  // For page/sound.js: hits on the titles, a scratch when the bones are crossed out, dings on the good ones and the card.
  cues: {
    hits: [0, ITS, BONES, V['n-2'], CUT, NOTAFTER, V['n-3'], WASH, CREAM, SUN, V['n-4'], SHOULDERS, V['n-5'], MAD, V['n-6']],
    cuts: SHOTS.filter(([, s]) => FLASHED.includes(s)).map(([at]) => at),
    dings: [W('n-2', 5), EARS + 0.55, GRINS, W('n-6', 3)],
    scratches: [NOT],
    end: END('n-6') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
