// "Mewing vs tongue press" (script.md, scripts-11-15.md script 15), about 22.7 s with the estimated voice: two tongue
// moves people mix up. Mewing is a resting spot (the whole tongue light and even on the roof); tongue press is a rep
// (the front pushed firmly up behind the top teeth, and a hum) that you feel under your chin. Neither one moves bone.
// Both are in FaceRep's Jawline program.
// The explainer guy's profile, 02-straight (014's picture, as in 021 and 024), with 021's mouth X-ray lens. Nothing
// new painted: every picture is his own, and code only draws on top (the lens, the tongue, the muscle, the waves).
// The shared bits (titles, dials, the tongue inside the lens, the end card, the loop) are in page/kit.js.
// Render on the Mac: node reels/render.mjs reels/029-mewing-vs-press --stills
// Check here: node reels/check.mjs reels/029-mewing-vs-press
// Voice: voice.json (Gemini Puck), made on the Mac with reels/voice.mjs. WORDS below are ESTIMATES (about 3 words a
// second); after the voice is made, node reels/words.mjs reels/029-mewing-vs-press measures it: paste its lines over
// WORDS.

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, clamp, endAtCuts, fontsReady, toScreen } from '/page/explain.js';
import { hudTag } from '/page/scanfx/hud.js';
import { lens } from '/page/scanfx/lens.js';
import { muscle } from '/page/scanfx/muscle.js';
import { CYAN_RGB, rgba, xrayPicture } from '/page/scanfx/xray.js';
import {
  GREY_RGB, INK, MOUTH, PROFILE_SPOTS, WHITE, YELLOW_RGB, dial, endCard, eo, faceBoxes, looped, mix, mouthInside, picture,
  reps, round2, slamWords, smooth, timing, view, vignette,
} from '/page/kit.js';

await fontsReady();

// ---- Timing (ESTIMATES until the Mac measures the voice) ------------------------------------------------------------
const WORDS = {
  'n-1': [["Mewing",0.06,0.47],["and",0.47,0.72],["tongue",0.72,1.13],["press",1.13,1.48],["are",1.48,1.73],["not",1.73,1.97],["the",1.97,2.22],["same",2.22,2.52],["thing.",2.52,2.87]],
  'n-2': [["Mewing",0.06,0.47],["is",0.47,0.66],["a",0.66,0.8],["resting",0.8,1.26],["spot.",1.26,1.56],["Whole",1.78,2.14],["tongue",2.14,2.55],["on",2.55,2.74],["the",2.74,2.98],["roof,",2.98,3.28],["light",3.4,3.76],["and",3.76,4],["even,",4,4.3],["lips",4.42,4.72],["closed.",4.72,5.13]],
  'n-3': [["Tongue",0.06,0.47],["press",0.47,0.83],["is",0.83,1.02],["a",1.02,1.15],["rep.",1.15,1.4],["Push",1.62,1.92],["the",1.92,2.16],["front",2.16,2.52],["firmly",2.52,2.93],["up",2.93,3.12],["behind",3.12,3.53],["your",3.53,3.83],["top",3.83,4.07],["teeth,",4.07,4.43],["and",4.54,4.79],["hum.",4.79,5.04]],
  'n-4': [["That",0.06,0.36],["one",0.36,0.6],["you",0.6,0.85],["feel",0.85,1.15],["under",1.15,1.5],["your",1.5,1.8],["chin.",1.8,2.1]],
  'n-5': [["Neither",0.06,0.53],["one",0.53,0.77],["moves",0.77,1.13],["bone.",1.13,1.43]],
  'n-6': [["Both",0.06,0.36],["are",0.36,0.6],["in",0.6,0.79],["FaceRep's",0.79,1.37],["jawline",1.37,1.83],["program.",1.83,2.3],["Which",2.52,2.88],["were",2.88,3.17],["you",3.17,3.42],["doing?",3.42,3.77]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { hold: 1.3 });
const LOOP = 0.3;

// ---- Pictures and cameras -------------------------------------------------------------------------------------------
// 02-straight is 720 x 1280: k = 1.5 x zoom. Every camera keeps his eye (picture y 412-448) under the header boxes.
const PW = 720, PH = 1280;
// The split frame: his profile twice, each half 540 px wide, the mouth lens in each.
const half = (side, z = 1.33) => view(PW, PH, 490, 600, z, { sx: side ? 810 : 270, half: 270 });
// The full-frame profile, pushing in slowly over a shot (021's mewing push: 1.22 to 1.34 on the same point).
const pushCam = (t0, t, z0, z1, x = 467, y = 573, dur = 4) => view(PW, PH, x, y, mix(z0, z1, eo((t - t0) / dur)));

// Points on 02-straight (picture px, read off a 25 px grid).
const LARYNX = [446, 700]; // the front of his throat, where the hum starts
const UNDER_CHIN = [[548, 655], [512, 663], [474, 666], [452, 676]]; // the muscles under his chin, front to back
const BONE = [[560, 640], [518, 653], [458, 640], [404, 614], [393, 560]]; // his jaw bone's line, chin to ear

// ---- Shots ----------------------------------------------------------------------------------------------------------
const SHOTS = [[0, hook], [V['n-2'], mewing], [V['n-3'], press], [V['n-4'], chin], [V['n-5'], bone], [V['n-6'], card]];
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;

// The tongue press's reps: from "up" to the end of its shot, three shown (the counter says how many of 10).
const REP_FROM = () => W('n-3', 9), REP_TO = () => V['n-4'] - 0.15, REPS_SHOWN = 3;
// The hum: from "hum." on through the chin shot.
const HUM = () => W('n-3', 15);

const lensR = (s) => 100 * s;
// The mouth lens on a camera: tongue state { tip, body, front, back, edge, dim }.
function mouthLens(c, pic, cam, t, p, state, ring = CYAN_RGB) {
  const s = cam.k, P = (q) => toScreen(q, cam);
  lens(c, P(MOUTH), lensR(s), p, t, {
    show: (cc) => xrayPicture(cc, pic, cam),
    inside: (cc) => mouthInside(cc, P, s, state),
    ring,
    beam: !state.dim,
  });
}

// Sound waves from his throat, facing forward (right), for the hum: rings that grow and fade, `on` 0 to 1.
function hum(c, cam, t, on) {
  if (on <= 0) return;
  const [x, y] = toScreen(LARYNX, cam), s = cam.k;
  c.save();
  c.lineCap = 'round';
  c.shadowColor = YELLOW;
  c.shadowBlur = 12;
  for (let i = 0; i < 3; i++) {
    const ph = ((t - HUM()) * 1.6 + i / 3) % 1, r = (24 + 70 * ph) * s;
    c.strokeStyle = rgba(YELLOW_RGB, on * (1 - ph) * 0.95);
    c.lineWidth = 5 * s * (1 - 0.5 * ph);
    c.beginPath();
    c.arc(x, y, r, -0.75, 0.75);
    c.stroke();
  }
  c.restore();
}

// 1. The hook and cover: his profile twice, side by side, the mouth X-ray in each: left the whole tongue up (mewing),
// right only the front up (tongue press). VS between them turns into "not equal" on "not".
function split(c, img, t, { dim = 0, boneAt = null }) {
  const pic = img['02-straight'];
  for (const side of [0, 1]) {
    const cam = half(side), s = cam.k, P = (q) => toScreen(q, cam);
    c.save();
    c.beginPath();
    c.rect(side * 540, 0, 540, 1920);
    c.clip();
    picture(c, pic, cam);
    c.fillStyle = `rgba(3, 5, 9, ${0.45 * dim})`;
    c.fillRect(side * 540, 0, 540, 1920);
    const press = side === 1 ? 0.75 + 0.25 * Math.sin(t * 7) : 1; // the press side pulses: a rep, not a rest
    mouthLens(c, pic, cam, t, 1, side === 0
      ? { tip: 1, body: 1, back: 0.35 * (1 - dim), dim, edge: dim ? rgba(GREY_RGB, 1) : null }
      : { tip: press, body: 0, front: 0.7 * (1 - dim), dim, edge: dim ? rgba(GREY_RGB, 1) : null },
    dim ? GREY_RGB : CYAN_RGB);
    if (boneAt != null) { // his jaw bone, drawn in grey and dashed, on both sides alike
      const k = eo((t - boneAt) / 0.4);
      c.save();
      c.strokeStyle = rgba([236, 240, 246], 0.95);
      c.shadowColor = 'rgba(0, 0, 0, 0.6)';
      c.shadowBlur = 8;
      c.lineWidth = 9;
      c.lineCap = 'round';
      c.setLineDash([22, 16]);
      const pts = BONE.map(P), n = Math.max(1, Math.round(k * (pts.length - 1)));
      c.beginPath();
      pts.slice(0, n + 1).forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
      c.stroke();
      c.restore();
    }
    c.restore();
    const [lx] = P(MOUTH);
    if (!dim) hudTag(c, [lx - (side ? 12 : 0), 1160], side ? 'FRONT ONLY' : 'WHOLE TONGUE', side ? YELLOW : CYAN, 30);
  }
  c.fillStyle = WHITE; // the seam
  c.fillRect(537, 0, 6, 1920);
  vignette(c);
}
function badge(c, t, notAt) {
  const x = 540, y = 1290, r = 70, not = t >= notAt, k = not ? 1 + 0.3 * (1 - clamp((t - notAt) / 0.18)) : 1;
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  c.fillStyle = not ? RED_LINE : YELLOW;
  c.strokeStyle = INK;
  c.lineWidth = 8;
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.fillStyle = not ? WHITE : INK;
  if (not) { // the "not equal" sign, drawn: two bars and a slash
    c.fillRect(-36, -22, 72, 13);
    c.fillRect(-36, 9, 72, 13);
    c.strokeStyle = WHITE;
    c.lineWidth = 11;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(18, -40);
    c.lineTo(-18, 40);
    c.stroke();
  } else {
    c.font = '64px Anton';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('VS', 0, 4);
  }
  c.restore();
}
function hook(c, img, t) {
  split(c, img, t, {});
  badge(c, t, W('n-1', 5));
  // The cover's words sit inside y 280-1640 (the grid crops), so a little lower than the other titles.
  slamWords(c, 'MEWING', t, -0.3, { y: 345, size: 112 });
  slamWords(c, 'VS TONGUE PRESS', t, -0.3, { y: 478, size: 88, box: WHITE });
}

// 2. Mewing: the profile, the lens over his mouth; the tongue low and red, then on "Whole tongue" the tip and the
// whole tongue rise flat to the roof and turn cyan; on "light and even" the whole edge glows softly, evenly. A
// 20 s hold dial beside the title (the app's hold; the ring fills faster than real time).
function mewing(c, img, t) {
  const t0 = V['n-2'], pic = img['02-straight'], cam = pushCam(t0, t, 1.22, 1.34);
  picture(c, pic, cam);
  const tip = eo((t - W('n-2', 5)) / 0.45), body = eo((t - W('n-2', 6)) / 0.6), even = smooth(t, W('n-2', 10), W('n-2', 10) + 0.4);
  mouthLens(c, pic, cam, t, clamp((t - t0) / 0.4), { tip, body, front: 0.45 * even, back: 0.45 * even });
  vignette(c);
  const tag = t >= W('n-2', 13) ? 'LIPS CLOSED' : t >= W('n-2', 10) ? 'LIGHT + EVEN' : t >= W('n-2', 5) ? 'WHOLE TONGUE UP' : null;
  if (tag) hudTag(c, [300, 1215], tag, CYAN, 32);
  slamWords(c, 'MEWING', t, t0, { y: 300, size: 118 });
  slamWords(c, 'RESTING SPOT', t, W('n-2', 3), { y: 450, size: 84, box: WHITE });
  const from = W('n-2', 5);
  dial(c, t, { big: '20s', small: 'HOLD', fill: (t - from) / (V['n-3'] - 0.1 - from), at: from - 0.1 });
}

// 3. Tongue press: the same lens, only the front of the tongue goes up, behind the top teeth (it glows yellow), in
// reps; the rep counter beside the title; on "hum" sound waves come from his throat.
function press(c, img, t) {
  const t0 = V['n-3'], pic = img['02-straight'], cam = pushCam(t0, t, 1.26, 1.38);
  picture(c, pic, cam);
  const r = reps(t, REP_FROM(), REP_TO(), REPS_SHOWN);
  const first = eo((t - W('n-3', 9)) / 0.3); // "up": the front rises
  const tip = t < REP_FROM() ? first : 0.35 + 0.65 * clamp(r.k * 1.8);
  const front = clamp((t - W('n-3', 7)) / 0.3) * (0.55 + 0.45 * tip);
  mouthLens(c, pic, cam, t, clamp((t - t0) / 0.4), { tip, body: 0, front });
  hum(c, cam, t, clamp((t - HUM()) / 0.3));
  vignette(c);
  const tag = t >= W('n-3', 10) ? 'BEHIND TOP TEETH' : t >= W('n-3', 5) ? 'FRONT ONLY' : null;
  if (tag) hudTag(c, [310, 1215], tag, YELLOW, 32);
  slamWords(c, 'TONGUE PRESS', t, t0, { x: 500, y: 300, size: 104 });
  slamWords(c, 'A REP', t, W('n-3', 4), { x: 500, y: 450, size: 84, box: WHITE });
  dial(c, t, { big: `${Math.max(1, r.n)}/10`, small: 'REPS', fill: r.k, changedAt: r.changedAt, at: REP_FROM() - 0.1, color: YELLOW });
}

// 4. Under the chin: closer on his chin and neck, the muscles under his chin drawn on top and tightening with the
// hum (the app's step: "feel the muscles under your chin tighten").
function chin(c, img, t) {
  const t0 = V['n-4'], pic = img['02-straight'], cam = pushCam(t0, t, 1.3, 1.45, 500, 640, 2.4), s = cam.k;
  const P = (q) => toScreen(q, cam);
  picture(c, pic, cam);
  const on = clamp((t - (W('n-4', 3) - 0.2)) / 0.4), k = on * (0.55 + 0.45 * Math.sin((t - t0) * 9));
  if (on > 0) {
    c.save();
    c.shadowColor = 'rgba(255, 90, 79, 0.8)';
    c.shadowBlur = 18;
    muscle(c, UNDER_CHIN.map(P), [14, 20, 18, 12].map((w) => w * s), k, { alpha: on, fibers: 7 });
    c.restore();
  }
  hum(c, cam, t, 1);
  vignette(c);
  if (t >= W('n-4', 4)) hudTag(c, [540, 1200], 'UNDER-CHIN MUSCLES', YELLOW, 32);
  slamWords(c, 'UNDER YOUR CHIN', t, W('n-4', 3), { y: 300, size: 100 });
}

// 5. Neither one moves bone: the split again, both lenses dimmed to grey, his jaw bone drawn the same on both sides.
function bone(c, img, t) {
  const t0 = V['n-5'];
  split(c, img, t, { dim: 1, boneAt: t0 + 0.1 });
  slamWords(c, 'NEITHER ONE', t, t0, { y: 300, size: 104, box: WHITE });
  slamWords(c, 'MOVES BONE', t, W('n-5', 2), { y: 450, size: 104, box: RED_LINE, color: WHITE });
}

// 6. The App Store card (021's), with "JAWLINE PROGRAM" on "jawline".
function card(c, img, t) {
  endCard(c, t, img.icon, img['02-straight'], { cardAt: W('n-6', 3), wordsAt: V['n-6'] + 0.1 });
  slamWords(c, 'JAWLINE PROGRAM', t, W('n-6', 4), { y: 300, size: 92 });
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ['*Mewing* and', '*tongue press*', 'are *not* the', '*same* thing.'],
  'n-2': ['*Mewing* is', 'a *resting* spot.', '*Whole tongue*', 'on the *roof,*', '*light* and even,', '*lips closed.*'],
  'n-3': ['*Tongue press*', 'is a *rep.*', '*Push* the', '*front* firmly', '*up* behind', 'your *top teeth,*', 'and *hum.*'],
  'n-4': ['*That one*', 'you *feel*', 'under your *chin.*'],
  'n-5': ['*Neither one*', 'moves *bone.*'],
  'n-6': ['*Both* are in', "*FaceRep's*", '*jawline* program.', 'Which were you', '*doing?*'],
}, WORDS, V), SHOTS.map(([at]) => at));
const CAPTION = { y: 1545, size: 86 };

function frame(c, t, img) {
  const i = shotAt(t), [at, shot] = SHOTS[i];
  c.fillStyle = INK;
  c.fillRect(0, 0, 1080, 1920);
  c.imageSmoothingQuality = 'high';
  shot(c, img, t);
  if (i > 0) flash(c, t - at); // a white flash on each cut, none on the cover
  caption(c, CAPS, t, CAPTION);
}

// ---- For reels/check.mjs: the shot and where his eye, brow and mouth are on screen ---------------------------------
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i], end = shotEnd(i);
  let face;
  if (shot === hook || shot === bone) face = { ...faceBoxes(half(0), PROFILE_SPOTS, 'L'), ...faceBoxes(half(1), PROFILE_SPOTS, 'R') };
  else if (shot === mewing) face = faceBoxes(pushCam(start, t, 1.22, 1.34), PROFILE_SPOTS);
  else if (shot === press) face = faceBoxes(pushCam(start, t, 1.26, 1.38), PROFILE_SPOTS);
  else if (shot === chin) face = faceBoxes(pushCam(start, t, 1.3, 1.45, 500, 640, 2.4), PROFILE_SPOTS);
  else face = faceBoxes({ fx: 0, fy: 0, sx: (1080 - 670) / 2, sy: 230, k: 670 / PW }, PROFILE_SPOTS); // endCard's picture
  return { shot: shot.name, start, end, face };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['02-straight'],
  stills: [0, 1.9, V['n-2'] + 0.8, W('n-2', 6) + 0.7, W('n-2', 13) + 0.2, V['n-3'] + 1.3, W('n-3', 9) + 0.5, HUM() + 0.3,
    V['n-4'] + 0.4, W('n-4', 4) + 0.5, W('n-5', 2) + 0.3, V['n-6'] + 0.6, W('n-6', 4) + 0.4, REEL_SECONDS - 0.4, REEL_SECONDS - 0.05]
    .map(round2),
  // For page/sound.js: a hit on the cover and on each cut with a whoosh into it, dings on "resting", "rep", "chin"
  // and the App Store card, a tick on each rep shown.
  cues: {
    hits: SHOTS.map(([at]) => at),
    cuts: SHOTS.slice(1).map(([at]) => at),
    dings: [W('n-2', 3), W('n-3', 4), W('n-4', 6), W('n-6', 3)],
    ticks: Array.from({ length: REPS_SHOWN }, (_, i) => REP_FROM() + (i * (REP_TO() - REP_FROM())) / REPS_SHOWN),
    end: END('n-6') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
