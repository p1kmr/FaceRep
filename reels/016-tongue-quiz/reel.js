// "Tongue check: 1, 2 or 3?" (script.md), 30 s: 015-tongue-check made to stop the scroll (the owner, 11 Dec: "not
// that much eye catching"). The same guy and mouth X-ray (page/xray.js), now a quiz: the X-ray is open from the first
// frame under a TONGUE CHECK title; on "Don't move it." the picture freezes (a record scratch, the beat stops); the
// beat drops back in with three answers (1 low, 2 tip up, 3 whole tongue up); then the steps to 3, the app's Mewing
// exercise, its real face scan screen, and "Comment your number" over the answers again. A darker picture, big words
// and the phonk beat (page/sound.js) in place of 015's pale look and soft bed. 015 stays as it was.
// Voice: Gemini (voice.json, one narrator); word times from reels/words.mjs.
//   node reels/render.mjs reels/016-tongue-quiz --stills

import { grain } from '/page/cast/pen.js';
import { flash, phone, pulse, shake, slam, words as bigWords } from '/page/draw.js';
import {
  CYAN, YELLOW, camera, caption, captions, chip, clamp, easeBack, easeOut, fontsReady, popIn, scanLine, storeCard,
  toScreen,
} from '/page/explain.js';
import { NOSTRIL, N_SPOT, XRAY, tongueTop, xray, xrayCard } from '/page/xray.js';

await fontsReady();

const APP_NAME = 'FaceRep: Looksmax Face Workout';
const BPM = 120, BEAT = 60 / BPM;
const INK = '#0B0D10', RED = '#E5322D', GREEN = '#2FBF71';
const GRADE = 'contrast(1.14) saturate(1.1) brightness(0.86)'; // darker than 015, so the X-ray and the words pop

// Each clip's words (node reels/words.mjs reels/016-tongue-quiz). The clips follow each other 0.18 s apart; after
// "Don't move it." 0.4 s (the record scratch, then the beat drops back in with the answers).
const WORDS = {
  'n-1': [["Where's",0,0.24],["your",0.24,0.38],["tongue",0.38,0.63],["right",0.63,0.79],["now?",0.79,0.91],["Don't",1.36,1.49],["move",1.49,1.67],["it.",1.67,1.76]],
  'n-2': [["One:",0.06,0.26],["low,",0.26,0.39],["behind",0.71,1.11],["your",1.11,1.34],["bottom",1.34,1.74],["teeth.",1.74,2],["Two:",2.37,2.64],["just",2.8,3.01],["the",3.01,3.19],["tip",3.19,3.37],["up.",3.37,3.52],["Three:",3.95,4.29],["the",4.43,4.56],["whole",4.56,4.81],["tongue",4.81,5.07],["up.",5.07,5.18]],
  'n-3': [["If",0.06,0.21],["you're",0.21,0.54],["a",0.54,0.66],["one",0.66,0.93],["or",0.93,1.07],["a",1.07,1.19],["two,",1.19,1.37],["try",1.37,1.55],["this.",1.55,1.76]],
  'n-4': [["Put",0.06,0.24],["the",0.24,0.41],["tip",0.41,0.59],["where",0.59,0.92],["you'd",0.92,1.12],["say",1.12,1.3],["the",1.3,1.48],["letter",1.48,2.01],["N.",2.01,2.04]],
  'n-5': [["Then",0.06,0.26],["lift",0.26,0.45],["your",0.45,0.65],["whole",0.65,0.96],["tongue",0.96,1.29],["flat",1.29,1.49],["to",1.49,1.63],["the",1.63,1.8],["roof",1.8,1.99],["of",1.99,2.13],["your",2.13,2.33],["mouth,",2.33,2.55],["back",2.68,2.89],["part",2.89,3.11],["too.",3.11,3.29]],
  'n-6': [["Lips",0.06,0.33],["closed,",0.33,0.78],["teeth",0.94,1.22],["lightly",1.22,1.68],["touching,",1.68,2.18],["breathe",2.34,2.58],["through",2.58,2.76],["your",2.76,2.89],["nose.",2.89,3.07]],
  'n-7': [["It's",0.06,0.29],["a",0.29,0.44],["resting",0.44,0.93],["spot,",0.93,1.19],["not",1.19,1.42],["a",1.42,1.57],["hard",1.57,1.83],["press.",1.83,2.13]],
  'n-8': [["In",0.06,0.19],["FaceRep",0.19,0.6],["it's",0.6,0.75],["called",0.75,1.05],["mewing:",1.05,1.36],["four",1.63,1.83],["holds",1.83,2.05],["of",2.05,2.19],["twenty",2.19,2.53],["seconds.",2.53,2.89]],
  'n-9': [["And",0.06,0.21],["the",0.21,0.35],["face",0.35,0.59],["scan",0.59,0.76],["measures",0.76,1.17],["how",1.17,1.32],["your",1.32,1.48],["face",1.48,1.73],["moves.",1.73,1.99]],
  'n-10': [["So,",0.06,0.23],["one,",0.23,0.54],["two",0.54,0.74],["or",0.74,0.91],["three?",0.91,1.18],["Comment",1.51,1.75],["your",1.75,1.88],["number.",1.88,2.1]],
};
const V = {}; // when each clip starts
Object.keys(WORDS).reduce((at, id, i) => {
  V[id] = at;
  return at + WORDS[id].at(-1)[2] + (i === 0 ? 0.4 : 0.18);
}, 0.15);
const W = (id, i) => V[id] + WORDS[id][i][1];
const END = (id) => V[id] + WORDS[id].at(-1)[2];
const FREEZE = W('n-1', 5); // "Don't"

const CAPS = captions({
  'n-1': ["Where's your *tongue*", '*right now?*', "Don't *move it.*"],
  'n-2': ['*One:* low,', 'behind your *bottom teeth.*', '*Two:* just the *tip up.*', '*Three:* the *whole tongue up.*'],
  'n-3': ["If you're a *one*", 'or a *two,*', '*try this.*'],
  'n-4': ['Put the *tip*', "where you'd say", 'the letter *N.*'],
  'n-5': ['Then *lift*', 'your *whole tongue*', 'flat to the *roof*', 'of your mouth,', '*back part too.*'],
  'n-6': ['*Lips closed,*', 'teeth *lightly touching,*', 'breathe through', 'your *nose.*'],
  'n-7': ["It's a *resting spot,*", 'not a *hard press.*'],
  'n-8': ['In *FaceRep*', "it's called *mewing:*", '*four holds*', 'of *twenty seconds.*'],
  'n-9': ['And the *face scan*', 'measures how', 'your *face moves.*'],
  'n-10': ['So, *one, two*', 'or *three?*', '*Comment* your *number.*'],
}, WORDS, V).filter((ch) => ch.words[0].text !== "Don't" && ch.from < V['n-10']); // the stamp and the last board say those
CAPS[0].from = -0.2; // the first frame is the cover: it already says "Where's your tongue"

// The pictures are 720 x 1280: view(x, y, z) is z times closer, centred on the picture's point (x, y) but never
// past its edges.
function view(x, y, z = 1) {
  const k = 1.5 * z, hw = 540 / k, hh = 960 / k;
  return { fx: clamp(x, hw, 720 - hw), fy: clamp(y, hh, 1280 - hh), k };
}
const smooth = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const picture = (c, pic, cam, filter = GRADE) => camera(c, cam, () => {
  c.filter = filter;
  c.drawImage(pic, 0, 0);
});
function vignette(c, dark = 0.6) {
  const g = c.createRadialGradient(540, 900, 420, 540, 960, 1300);
  g.addColorStop(0, 'rgba(3, 5, 9, 0)');
  g.addColorStop(1, `rgba(3, 5, 9, ${dark})`);
  c.fillStyle = g;
  c.fillRect(0, 0, 1080, 1920);
}
// His profile blurred and dark, with a cyan glow: behind the answers and the phone. Drawn once.
let blurred = null;
function backdrop(c, img) {
  if (!blurred) {
    blurred = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 });
    const b = blurred.getContext('2d');
    b.fillStyle = INK;
    b.fillRect(0, 0, 1080, 1920);
    picture(b, img['01-straight'], view(430, 620, 1.1), 'blur(18px) brightness(0.34) saturate(0.8)');
    const g = b.createRadialGradient(540, 880, 0, 540, 880, 950);
    g.addColorStop(0, 'rgba(62, 216, 228, 0.18)');
    g.addColorStop(1, 'rgba(62, 216, 228, 0)');
    b.fillStyle = g;
    b.fillRect(0, 0, 1080, 1920);
  }
  c.drawImage(blurred, 0, 0);
}

// The three answers: the tongue's tip and body (0 low, 1 up), and the word each one slides in on.
const ANSWERS = [
  { n: '1', label: 'LOW', tip: 0, body: 0, word: ['n-2', 0] },
  { n: '2', label: 'TIP UP', tip: 1, body: 0, word: ['n-2', 6] },
  { n: '3', label: 'WHOLE TONGUE UP', tip: 1, body: 1, word: ['n-2', 11] },
];
// One answer: his X-rayed lower face in a wide card, the number in a yellow badge and the label. It slides in from
// the right (pop 0 to 1); dim fades it, hi lights its edge yellow.
function answer(c, img, a, { y, pop, dim = 0, hi = 0 }) {
  if (pop <= 0) return;
  c.save();
  c.translate(760 * (1 - easeBack(clamp(pop))), 0);
  c.globalAlpha = clamp(pop * 2.5) * (1 - 0.65 * dim);
  xrayCard(c, img['01-straight'], a, { y, filter: `${GRADE} brightness(0.85)` });
  c.lineWidth = 5;
  c.strokeStyle = hi > 0 ? YELLOW : 'rgba(255, 255, 255, 0.22)';
  c.shadowColor = YELLOW;
  c.shadowBlur = 36 * hi;
  c.beginPath();
  c.roundRect(80, y - 145, 920, 290, 40);
  c.stroke();
  c.shadowBlur = 0;
  c.fillStyle = YELLOW;
  c.beginPath();
  c.arc(170, y - 50, 62, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = INK;
  c.font = '92px Anton';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(a.n, 170, y - 46);
  c.textAlign = 'left';
  c.fillStyle = '#FFFFFF';
  c.font = '56px Anton';
  c.shadowColor = 'rgba(0, 0, 0, 0.7)';
  c.shadowBlur = 14;
  c.fillText(a.label, 112, y + 82);
  c.restore();
}

// 1. The cover and hook: his profile with the X-ray already open (tongue low), TONGUE CHECK, a scan line sweeping down.
function hook(c, s, img, t) {
  const cam = view(490, 565, 1.7 + 0.3 * smooth(t, 0, FREEZE));
  picture(c, img['01-straight'], cam);
  vignette(c);
  xray(c, cam, { tip: 0, body: 0, glow: pulse(t, BEAT) });
  if (t > 0 && t < 0.8) scanLine(c, -60 + 2100 * easeOut(t / 0.8), { alpha: 1 - clamp((t - 0.6) / 0.2) });
  bigWords(c, 'TONGUE CHECK', { y: 300, size: 150, color: INK, box: YELLOW });
}

// 2. "Don't move it.": the picture freezes, drained of colour, a punch in, DON'T MOVE IT stamped on in red.
function freeze(c, s, img, t) {
  const cam = view(490, 565, 2.0 + 0.3 * easeOut(clamp(s / 0.12)));
  picture(c, img['01-straight'], cam, 'contrast(1.3) saturate(0.2) brightness(0.75)');
  vignette(c, 0.8);
  xray(c, cam, { tip: 0, body: 0 });
  c.save();
  c.translate(540, 420);
  c.rotate(-0.07);
  bigWords(c, "DON'T MOVE IT", { x: 0, y: 0, size: 150, box: RED, pop: slam(t, FREEZE), shake: shake(t, FREEZE) });
  c.restore();
  flash(c, s);
}

// 3. The quiz: the answers slide in on "One", "Two", "Three"; on "try this" 1 and 2 fade and 3 lights up.
function board(c, s, img, t) {
  backdrop(c, img);
  bigWords(c, 'WHICH ONE ARE YOU?', { y: 235, size: 100, pop: slam(t, V['n-2']), shake: shake(t, V['n-2']) });
  const focus = smooth(t, W('n-3', 7), W('n-3', 7) + 0.25);
  ANSWERS.forEach((a, i) => answer(c, img, a, {
    y: 560 + i * 340, pop: popIn(t, W(...a.word) - 0.04, 0.38), dim: i < 2 ? focus : 0, hi: i === 2 ? focus : 0,
  }));
  flash(c, s);
}

// The N spot behind his top teeth: a yellow ring that breathes until the tip lands (since >= 0), then one burst.
function nSpot(c, [x, y], shown, since) {
  if (shown < 0.15 || since > 0.5) return;
  c.save();
  c.strokeStyle = YELLOW;
  c.shadowColor = YELLOW;
  c.shadowBlur = 20;
  const k = since < 0 ? 0 : easeOut(since / 0.5);
  c.globalAlpha = since < 0 ? clamp((shown - 0.15) / 0.2) : 1 - k;
  c.lineWidth = since < 0 ? 6 : 12 * (1 - k) + 2;
  c.beginPath();
  c.arc(x, y, since < 0 ? 34 + 8 * Math.sin(shown * 9) : 34 + 150 * k, 0, Math.PI * 2);
  c.stroke();
  c.restore();
}

// 4. Close on the X-ray: the tip goes up to the N spot, then the whole tongue lies flat on the roof, then its back
// part glows.
function lift(c, s, img, t) {
  const cam = view(480, 560, 2.4);
  const tip = smooth(t, W('n-4', 2), W('n-4', 8) + 0.15);
  const body = smooth(t, W('n-5', 1), W('n-5', 8) + 0.3);
  const backAt = W('n-5', 12), back = t < backAt ? 0 : clamp((t - backAt) / 0.3) * (0.6 + 0.4 * Math.sin((t - backAt) * 9));
  picture(c, img['01-straight'], cam);
  vignette(c);
  xray(c, cam, { tip, body, back, glow: 0.6 * pulse(t, BEAT) });
  nSpot(c, toScreen(N_SPOT, cam), s, t - (W('n-4', 8) + 0.15));
  if (t < V['n-5']) chip(c, t, [[W('n-4', 2), 'TIP ON THE N SPOT']], { x: 540, y: 300, size: 44, to: toScreen(tongueTop(tip, 0)[0], cam) });
  else chip(c, t, [[W('n-5', 3), 'WHOLE TONGUE UP'], [W('n-5', 12), 'BACK PART TOO']], { x: 540, y: 300, size: 44, to: toScreen(tongueTop(1, body)[3], cam) });
}

// A checklist that builds on the words: a green tick and Anton words on a dark pill, one row per item.
function checks(c, t, items, { x, y }) {
  items.forEach(([at, str], i) => {
    const pop = slam(t, at);
    if (!pop) return;
    c.save();
    c.translate(x, y + i * 108);
    c.scale(pop, pop);
    c.font = '50px Anton';
    c.fillStyle = 'rgba(10, 12, 16, 0.8)';
    c.beginPath();
    c.roundRect(0, -42, c.measureText(str).width + 130, 84, 42);
    c.fill();
    c.fillStyle = GREEN;
    c.beginPath();
    c.arc(42, 0, 28, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#FFFFFF';
    c.lineWidth = 7;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(29, 1);
    c.lineTo(38, 11);
    c.lineTo(56, -10);
    c.stroke();
    c.fillStyle = '#FFFFFF';
    c.textBaseline = 'middle';
    c.fillText(str, 90, 3);
    c.restore();
  });
}

// 5. Lips, teeth and nose, ticked off; the X-ray fades and air streams in through his nose.
function breathe(c, s, img, t) {
  const cam = view(500, 550, 2.1 - 0.2 * smooth(t, V['n-6'], END('n-6')));
  picture(c, img['01-straight'], cam);
  vignette(c);
  xray(c, cam, { alpha: 1 - smooth(t, W('n-6', 5), W('n-6', 5) + 0.4), tip: 1, body: 1 });
  checks(c, t, [[W('n-6', 0), 'LIPS CLOSED'], [W('n-6', 2), 'TEETH LIGHTLY TOUCHING'], [W('n-6', 5), 'NOSE BREATHING']], { x: 70, y: 230 });
  const flow = t - W('n-6', 5), [nx, ny] = toScreen(NOSTRIL, cam);
  if (flow <= 0) return;
  c.save();
  c.strokeStyle = CYAN;
  c.lineCap = 'round';
  c.lineWidth = 7;
  c.globalAlpha = clamp(flow / 0.3);
  for (let i = 0; i < 3; i++) { // three dashes stream into the nostril
    const p = (flow * 0.9 + i / 3) % 1, x = nx + 260 * (1 - p), y = ny + 70 * (1 - p) + (i - 1) * 26 * (1 - p);
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + 60, y + 16);
    c.stroke();
  }
  c.restore();
}

// 6. At his desk at night: a resting spot, not a hard press.
function atDesk(c, s, img, t) {
  picture(c, img['03-desk'], view(390, 540, 1.1 + 0.08 * (s / 3)));
  vignette(c, 0.45);
  bigWords(c, 'LIGHT, NOT HARD', { y: 300, size: 110, color: INK, box: YELLOW, pop: slam(t, W('n-7', 4)), shake: shake(t, W('n-7', 4)) });
}

// The app's Mewing card (the exercise page's words: JAWLINE, MEWING, 4 reps · hold 20s · relax 5s) with its icon.
function mewingCard(c, img, t) {
  const pop = popIn(t, W('n-8', 4) - 0.05, 0.3);
  if (pop <= 0) return;
  const k = 0.85 + 0.15 * easeBack(pop);
  c.save();
  c.translate(540, 330);
  c.scale(k, k);
  c.globalAlpha = clamp(pop * 2);
  c.shadowColor = 'rgba(0, 0, 0, 0.45)';
  c.shadowBlur = 40;
  c.shadowOffsetY = 14;
  c.fillStyle = '#FFFFFF';
  c.beginPath();
  c.roundRect(-440, -150, 880, 300, 48);
  c.fill();
  c.shadowColor = 'transparent';
  c.textBaseline = 'alphabetic';
  c.fillStyle = RED;
  c.font = '700 38px -apple-system, system-ui, sans-serif';
  c.fillText('JAWLINE', -380, -62);
  c.fillStyle = INK;
  c.font = '130px Anton';
  c.fillText('MEWING', -384, 70);
  c.fillStyle = '#5B616B';
  c.font = '500 40px -apple-system, system-ui, sans-serif';
  c.fillText('4 reps · hold 20s · relax 5s', -380, 124);
  c.beginPath();
  c.roundRect(225, -85, 150, 150, 34);
  c.clip();
  c.drawImage(img.icon, 225, -85, 150, 150);
  c.restore();
}

// 7. The app: his X-ray with the tongue up, the Mewing card on "mewing", 4 X 20 S on "four", the X-ray's ring
// filling like a hold on "twenty seconds", and the App Store card.
function app(c, s, img, t) {
  const cam = view(480, 560, 1.9 + 0.1 * (s / 3));
  picture(c, img['01-straight'], cam);
  vignette(c);
  xray(c, cam, { tip: 1, body: 1, glow: 0.6 * pulse(t, BEAT) });
  const hold = smooth(t, W('n-8', 8), W('n-8', 9) + 0.6);
  if (hold > 0) {
    const [cx, cy] = toScreen(XRAY.at, cam), r = XRAY.r * cam.k + 20;
    c.save();
    c.strokeStyle = YELLOW;
    c.lineWidth = 16;
    c.lineCap = 'round';
    c.shadowColor = YELLOW;
    c.shadowBlur = 24;
    c.beginPath();
    c.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + hold * Math.PI * 2);
    c.stroke();
    c.restore();
  }
  bigWords(c, '4 X 20 S', { x: 790, y: 640, size: 84, color: INK, box: YELLOW, pop: slam(t, W('n-8', 5)), shake: shake(t, W('n-8', 5)) });
  mewingCard(c, img, t);
  storeCard(c, img.icon, { y: 1600, pop: popIn(t, V['n-8'] + 0.15, 0.35), name: APP_NAME });
}

// 8. The face scan: the app's real result screen (reels/screens/scan-result) in a phone that springs up.
function scan(c, s, img, t) {
  backdrop(c, img);
  phone(c, img['scan-result'], { x: 540, y: 2350 - 1490 * easeBack(clamp(s / 0.5)), w: 470, rot: -0.05 });
  bigWords(c, 'FACE SCAN', { y: 210, size: 110, box: RED, pop: slam(t, W('n-9', 2)), shake: shake(t, W('n-9', 2)) });
  storeCard(c, img.icon, { y: 1620, name: APP_NAME });
}

// 9. The ask: 1, 2 OR 3?, the answers again (smaller), COMMENT YOUR NUMBER and the App Store card.
function ask(c, s, img, t) {
  backdrop(c, img);
  bigWords(c, '1, 2 OR 3?', { y: 250, size: 160, color: YELLOW, pop: slam(t, V['n-10']), shake: shake(t, V['n-10']) });
  c.save();
  c.translate(540, 880);
  c.scale(0.8, 0.8);
  c.translate(-540, -880);
  ANSWERS.forEach((a, i) => answer(c, img, a, { y: 560 + i * 340, pop: popIn(t, V['n-10'] + 0.1 * i, 0.3) }));
  c.restore();
  bigWords(c, 'COMMENT YOUR NUMBER', { y: 1420, size: 84, color: INK, box: '#FFFFFF', pop: slam(t, W('n-10', 5)), shake: shake(t, W('n-10', 5)) });
  storeCard(c, img.icon, { y: 1620, pop: popIn(t, V['n-10'] + 0.2, 0.35), name: APP_NAME });
}

const SHOTS = [
  [0, hook], [FREEZE, freeze], [V['n-2'], board], [V['n-4'], lift], [V['n-6'], breathe], [V['n-7'], atDesk],
  [V['n-8'], app], [V['n-9'], scan], [V['n-10'], ask],
];
const CAPTION_Y = new Map([[board, 1520], [scan, 1450]]); // below the answers and the phone; elsewhere 1344

let buffer = null;
export const REEL = {
  seconds: Math.ceil(END('n-10') + 1.5),
  bpm: BPM,
  screens: ['scan-result'],
  art: ['01-straight', '03-desk'],
  stills: [0, 0.5, 1.7, 3.0, 6.7, 9.3, 10.7, 12.8, 14.9, 16.5, 18.0, 19.8, 22.3, 23.6, 24.9, 26.7, 28.4],
  // For page/sound.js: hits on the first frame, the drop, the app and the ask; a record scratch and no beat from
  // "Don't" until the answers; a whoosh into each cut and each answer; dings when the tip lands and on "mewing";
  // ticks for the checklist.
  cues: {
    hits: [0, V['n-2'], V['n-8'], V['n-10']],
    cuts: [...SHOTS.slice(2).map(([at]) => at).filter((at) => at !== V['n-2']), ...ANSWERS.map((a) => W(...a.word))],
    dings: [W('n-4', 8) + 0.15, W('n-8', 4)],
    ticks: [W('n-6', 0), W('n-6', 2), W('n-6', 5)],
    scratches: [FREEZE - 0.05],
    quiet: [[FREEZE, V['n-2']]],
    end: END('n-10') + 0.6,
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
    // Every cut but the freeze lands with a quick zoom and a blur that clears in 0.18 s.
    const kick = i === 0 || shot === freeze ? 0 : 1 - clamp(s / 0.18);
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
