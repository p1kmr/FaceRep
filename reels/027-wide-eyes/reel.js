// "Eyes wide, brows still" (script.md, scripts-11-15.md script 13), about 20 s with the estimated voice: a challenge.
// Open your eyes wide without moving your eyebrows; most people's brows go up (that's the forehead doing the work);
// FaceRep's Wide Eyes trains the muscles that lift the eyelids; stuck? rest a fingertip on each brow.
// One picture: 01-front (017/019). His brows go up and his eyes open wide by moving his own pixels
// (page/hunter/warp.js: brows, and the new `open` amount added for this reel). Nothing is painted on his face; code
// draws only on top (brackets, rings, creases, two dots).
// Render on the Mac: node reels/render.mjs reels/027-wide-eyes --stills
// Check here: node reels/check.mjs reels/027-wide-eyes
// Voice: voice.json (Gemini Puck), made on the Mac. WORDS below are ESTIMATES (about 3 words a second); after the
// voice is made, node reels/words.mjs reels/027-wide-eyes measures it: paste its lines over WORDS.

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, clamp, endAtCuts, fontsReady, toScreen } from '/page/explain.js';
import { creases, lidBracket, lockOn } from '/page/hunter/marks.js';
import { warped } from '/page/hunter/warp.js';
import { barTimes, landmarks } from '/page/scanfx/mesh.js';
import { hudTag } from '/page/scanfx/hud.js';
import { sweep } from '/page/scanfx/sweep.js';
import { rgba, xrayPicture } from '/page/scanfx/xray.js';
import { INK, RED_RGB, WHITE, YELLOW_RGB, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { picture, view, vignette } from '/page/kit/camera.js';
import { slamWords } from '/page/kit/titles.js';
import { dial } from '/page/kit/dial.js';
import { endCard } from '/page/kit/endcard.js';
import { looped } from '/page/kit/loop.js';
import { FRONT_LM, FRONT_SPOTS, faceBoxes } from '/page/kit/spots.js';

await fontsReady();

// ---- Timing (measured from the voice by reels/words.mjs) --------------------------------------------------------------
const WORDS = {
  'n-1': [["Open",0.06,0.38],["your",0.38,0.6],["eyes",0.6,0.82],["wide",0.82,1.13],["without",1.13,1.54],["moving",1.54,1.92],["your",1.92,2.14],["eyebrows.",2.14,2.58]],
  'n-2': [["Try",0.06,0.18],["it",0.18,0.28],["right",0.28,0.45],["now.",0.45,0.57]],
  'n-3': [["Did",0.06,0.21],["your",0.21,0.39],["brows",0.39,0.6],["go",0.6,0.72],["up?",0.72,0.85],["That's",1.3,1.52],["your",1.52,1.71],["forehead",1.71,2.17],["doing",2.17,2.39],["the",2.39,2.56],["work.",2.56,2.75]],
  'n-4': [["Eyes",0.06,0.38],["wide,",0.38,0.83],["forehead",0.83,1.61],["still.",1.61,1.97],["Wide",2.42,2.71],["Eyes",2.71,2.91],["trains",2.91,3.16],["the",3.16,3.34],["muscles",3.34,3.71],["that",3.71,3.91],["lift",3.91,4.11],["your",4.11,4.46],["eyelids.",4.46,4.83]],
  'n-5': [["Stuck?",0.06,0.54],["Rest",0.82,1],["a",1,1.11],["fingertip",1.11,1.59],["on",1.59,1.72],["each",1.72,1.91],["brow.",1.91,2.09]],
  'n-6': [["It's",0.06,0.26],["in",0.26,0.43],["FaceRep's",0.43,1.01],["eyes",1.01,1.25],["program.",1.25,1.69],["Comment",1.99,2.22],["if",2.22,2.31],["you",2.31,2.42],["got",2.42,2.53],["it.",2.53,2.62]],
};
// After "Try it right now." the 3, 2, 1 runs on for 1.4 s more, so the viewer has time to try.
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-2': 1.4 }, hold: 1.3 });
const LOOP = 0.3;

// ---- Cameras (01-front, 864 x 1536: k = 1.25 x zoom) ----------------------------------------------------------------
const front = (t0, t, z0, z1, x, y, dur = 4) => view(864, 1536, x, y, mix(z0, z1, eo((t - t0) / dur)));
const CAMS = {
  hook: (t) => front(0, t, 1.5, 1.56, 432, 640),
  tryIt: (t) => front(V['n-2'], t, 1.56, 1.66, 432, 640, 2.8),
  browsUp: (t) => front(V['n-3'], t, 1.22, 1.3, 432, 640),
  wide: (t) => front(V['n-4'], t, 1.5, 1.62, 432, 640, 5),
  fingertip: (t) => front(V['n-5'], t, 1.4, 1.46, 432, 620, 3),
};

// Brackets round each brow (picture px): the brows should stay inside them.
const BROW_BOX = [[195, 470, 425, 560], [440, 470, 680, 560]];
function browBrackets(c, cam, t, at, { color = CYAN, alpha = 1 } = {}) {
  if (t < at || alpha <= 0) return;
  const k = eo((t - at) / 0.25), grow = 1 + 0.4 * (1 - k);
  c.save();
  c.globalAlpha = alpha * clamp((t - at) / 0.12);
  c.strokeStyle = c.shadowColor = color;
  c.shadowBlur = 16;
  c.lineWidth = 6;
  c.lineCap = 'round';
  for (const [x0, y0, x1, y1] of BOX_SCREEN(cam)) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = ((x1 - x0) / 2) * grow, hh = ((y1 - y0) / 2) * grow, L = 30;
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const x = cx + sx * hw, y = cy + sy * hh;
      c.beginPath();
      c.moveTo(x - sx * L, y);
      c.lineTo(x, y);
      c.lineTo(x, y - sy * L);
      c.stroke();
    }
  }
  c.restore();
}
const BOX_SCREEN = (cam) => BROW_BOX.map(([x0, y0, x1, y1]) => [...toScreen([x0, y0], cam), ...toScreen([x1, y1], cam)]);

// ---- Shots ----------------------------------------------------------------------------------------------------------
const SHOTS = [[0, hook], [V['n-2'], tryIt], [V['n-3'], browsUp], [V['n-4'], wide], [V['n-5'], fingertip], [V['n-6'], card]];
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);

// 1. The hook and cover: close on his eyes, the scanner bar (on the cover just under his eyes) runs down, the X-ray
// fades to the photo, and brackets snap onto his brows.
const BAR = { at: -0.5, dur: 1.2, y0: -40, y1: 2000 };
function hook(c, img, t) {
  const pic = img['01-front'], cam = CAMS.hook(t), P = (q) => toScreen(q, cam);
  picture(c, pic, cam);
  const barY = BAR.y0 + ((BAR.y1 - BAR.y0) * (t - BAR.at)) / BAR.dur, xa = 1 - smooth(t, 0.5, 1.1);
  if (xa > 0) sweep(c, barY, (cc) => { cc.globalAlpha = xa; xrayPicture(cc, pic, cam); cc.globalAlpha = 1; }, clamp(1 - (t - 0.6) / 0.2));
  const pts = FRONT_LM.map(P);
  landmarks(c, pts, t, barTimes(pts, BAR), 0.8 * (1 - smooth(t, 1.6, 2.4)));
  vignette(c);
  browBrackets(c, cam, t, W('n-1', 6));
  if (t >= W('n-1', 6)) hudTag(c, [540, 1180], 'BROWS: LOCKED', CYAN, 32);
  slamWords(c, 'EYES WIDE.', t, -0.3, { y: 345, size: 112 });
  slamWords(c, 'BROWS STILL.', t, -0.3, { y: 478, size: 88, box: WHITE });
}

// 2. Try it: a 3, 2, 1 dial beside the title, a tick on each count, rings closing in on his eyes.
const COUNT = () => [V['n-2'] + 0.15, V['n-2'] + 1.05, V['n-2'] + 1.95];
function tryIt(c, img, t) {
  const t0 = V['n-2'], cam = CAMS.tryIt(t);
  picture(c, img['01-front'], cam);
  const [a] = COUNT(), n = COUNT().filter((x) => t >= x).length, last = COUNT()[Math.max(0, n - 1)];
  lockOn(c, cam, eo((t - t0) / 2.2), 1);
  vignette(c);
  browBrackets(c, cam, t, -1);
  slamWords(c, 'TRY IT', t, t0, { x: 470, y: 300, size: 118 });
  slamWords(c, 'RIGHT NOW', t, W('n-2', 2), { x: 470, y: 450, size: 84, box: WHITE });
  if (n) dial(c, t, { big: String(4 - n), small: 'GO', fill: (t - a) / (V['n-3'] - a), changedAt: last, at: a - 0.05, color: YELLOW });
}

// 3. Brows went up: his brows rise (his own pixels), the forehead creases turn red, the brackets turn red as his
// brows leave them.
function browsUp(c, img, t) {
  const t0 = V['n-3'], cam = CAMS.browsUp(t);
  const up = smooth(t, W('n-3', 2), W('n-3', 4) + 0.1), warn = smooth(t, W('n-3', 7), W('n-3', 8));
  picture(c, warped(img['01-front'], { brows: up }), cam);
  creases(c, cam, up, warn);
  vignette(c);
  browBrackets(c, cam, t, -1, { color: up > 0.4 ? RED_LINE : CYAN });
  if (t >= W('n-3', 7)) hudTag(c, [540, 1140], 'FOREHEAD DOING THE WORK', RED_LINE, 32);
  slamWords(c, 'BROWS WENT UP?', t, W('n-3', 2), { y: 300, size: 100, box: RED_LINE, color: WHITE });
}

// 4. Wide eyes: his brows settle back, then his eyes open wide (warp.js `open`: the upper lids up, the lower lids down
// a touch, his own pixels), the lid brackets glow cyan and the brow brackets stay still and cyan.
function wide(c, img, t) {
  const t0 = V['n-4'], cam = CAMS.wide(t);
  const brows = 1 - smooth(t, t0, t0 + 0.35), open = smooth(t, W('n-4', 1) - 0.1, W('n-4', 1) + 0.35);
  picture(c, warped(img['01-front'], { brows, open: brows > 0.01 ? 0 : open }), cam);
  lidBracket(c, cam, 0, clamp((t - W('n-4', 1)) / 0.25));
  vignette(c);
  browBrackets(c, cam, t, -1);
  const tag = t >= W('n-4', 10) ? 'LIFTS YOUR EYELIDS' : t >= W('n-4', 2) ? 'FOREHEAD STILL' : null;
  if (tag) hudTag(c, [540, 1150], tag, CYAN, 32);
  slamWords(c, 'WIDE EYES', t, t0, { y: 300, size: 118 });
}

// 5. Stuck? Two small cyan dots sit on his brows, where a fingertip would rest (no hand is drawn), with a ring
// pulsing out of each; his eyes stay wide.
function fingertip(c, img, t) {
  const t0 = V['n-5'], cam = CAMS.fingertip(t), P = (q) => toScreen(q, cam);
  picture(c, warped(img['01-front'], { open: 1 }), cam);
  vignette(c);
  const on = clamp((t - W('n-5', 3)) / 0.25);
  if (on > 0) {
    c.save();
    for (const q of [[312, 508], [553, 508]]) {
      const [x, y] = P(q);
      for (let i = 0; i < 2; i++) {
        const ph = (((t - W('n-5', 3)) * 1.2 + i / 2) % 1 + 1) % 1;
        c.strokeStyle = rgba(YELLOW_RGB, on * (1 - ph) * 0.9);
        c.lineWidth = 4;
        c.beginPath();
        c.arc(x, y, 18 + 46 * ph, 0, Math.PI * 2);
        c.stroke();
      }
      c.fillStyle = c.shadowColor = CYAN;
      c.shadowBlur = 18;
      c.globalAlpha = on;
      c.beginPath();
      c.arc(x, y, 14, 0, Math.PI * 2);
      c.fill();
      c.globalAlpha = 1;
      c.shadowBlur = 0;
    }
    c.restore();
  }
  slamWords(c, 'STUCK?', t, t0, { y: 300, size: 118 });
  slamWords(c, 'FINGERTIP ON EACH BROW', t, W('n-5', 3), { y: 440, size: 70, box: WHITE });
}

// 6. The App Store card (021's), EYES PROGRAM on "eyes".
function card(c, img, t) {
  endCard(c, t, img.icon, img['01-front'], { cardAt: W('n-6', 2), wordsAt: V['n-6'] + 0.1 });
  slamWords(c, 'EYES PROGRAM', t, W('n-6', 3), { y: 300, size: 96 });
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ['*Open* your eyes', '*wide*', 'without moving', 'your *eyebrows.*'],
  'n-2': ['*Try it*', 'right *now.*'],
  'n-3': ['Did your *brows*', '*go up?*', "That's your", '*forehead* doing', 'the *work.*'],
  'n-4': ['*Eyes wide,*', '*forehead still.*', '*Wide Eyes* trains', 'the *muscles*', 'that *lift*', 'your *eyelids.*'],
  'n-5': ['*Stuck?*', 'Rest a *fingertip*', 'on each *brow.*'],
  'n-6': ["It's in", "*FaceRep's*", '*eyes* program.', '*Comment* if', 'you *got it.*'],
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

// ---- For reels/check.mjs --------------------------------------------------------------------------------------------
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i], end = SHOTS[i + 1]?.[0] ?? REEL_SECONDS, name = shot.name;
  const cam = name === 'card' ? { fx: 0, fy: 0, sx: (1080 - 670) / 2, sy: 230, k: 670 / 864 } : CAMS[name](t);
  return { shot: name, start, end, face: faceBoxes(cam, FRONT_SPOTS) };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['01-front'],
  stills: [0, 0.4, W('n-1', 6) + 0.3, V['n-2'] + 0.4, COUNT()[1] + 0.2, COUNT()[2] + 0.3, W('n-3', 4) + 0.2, W('n-3', 8),
    V['n-4'] + 0.2, W('n-4', 1) + 0.5, W('n-4', 10), W('n-5', 3) + 0.4, V['n-6'] + 0.6, REEL_SECONDS - 0.4, REEL_SECONDS - 0.05]
    .map(round2),
  // For page/sound.js: a hit on the cover and each cut with a whoosh into it; a tick on each count of 3, 2, 1; no beat
  // through the count (the viewer is trying it) with a record scratch where it stops; dings on "wide" and the card.
  cues: {
    hits: SHOTS.map(([at]) => at),
    cuts: SHOTS.slice(1).map(([at]) => at),
    dings: [W('n-4', 1), W('n-6', 2)],
    ticks: COUNT(),
    quiet: [[COUNT()[0], V['n-3']]],
    scratches: [COUNT()[0] - 0.03],
    end: END('n-6') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
