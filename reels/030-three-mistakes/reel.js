// "3 looksmax mistakes" (script.md), about 25 s with the estimated voice: a 3-2-1 countdown of mistakes with face
// exercises, each fixed in the app's own words: mewing too hard (a resting position, not a hard press), brows up on
// Wide Eyes (keep the forehead still), and number one, clenching full force (about half your strength; a light burn
// is fine, pain is not, skip it if your jaw hurts or clicks).
// No AI pictures (the owner's call, 14 Dec): no picture is shown and no person is drawn. Everything is a diagram in
// code on the scan look of 021-029: 020's dot-mesh face, one cyan profile line and a jaw-bone line read off 014's
// 02-straight in its picture px (the picture itself is never loaded), 021's mouth X-ray inside a lens, the masseter
// (scanfx/muscle.js), and 017's eye and brow shapes stroked as neon lines.
// Render on the Mac: node reels/render.mjs reels/030-three-mistakes --stills
// Check here: node reels/check.mjs reels/030-three-mistakes
// Voice: voice.json (Gemini Puck), made on the Mac with reels/voice.mjs. WORDS below are ESTIMATES (about 3 words a
// second); after the voice is made, node reels/words.mjs reels/030-three-mistakes measures it: paste its lines over
// WORDS.

import { flash, slam, words as bigWords } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, chip, clamp, endAtCuts, fontsReady, guide, scanLine, toScreen } from '/page/explain.js';
import { hudTag } from '/page/scanfx/hud.js';
import { muscle } from '/page/scanfx/muscle.js';
import { lens } from '/page/scanfx/lens.js';
import { CYAN_RGB, rgba } from '/page/scanfx/xray.js';
import { numberCard, faceMesh } from '/page/signs/marks.js';
import { browLine } from '/page/eyes/brows.js';
import { lids } from '/page/eyes/eye.js';
import { INK, RED_RGB, WHITE, YELLOW_RGB, eb, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { view, vignette } from '/page/kit/camera.js';
import { slamWords } from '/page/kit/titles.js';
import { MOUTH, mouthInside } from '/page/kit/mouth.js';
import { endCard } from '/page/kit/endcard.js';
import { looped } from '/page/kit/loop.js';
import { faceBoxes } from '/page/kit/spots.js';

await fontsReady();

// ---- Timing (ESTIMATES: replace with reels/words.mjs's lines once the voice is made) ------------------------------
const WORDS = {
  'n-1': [["Three",0.06,0.39],["looksmax",0.39,0.87],["mistakes.",0.87,1.35],["Number",1.59,1.97],["one",1.97,2.2],["matters",2.2,2.63],["most.",2.63,2.91]],
  'n-2': [["Three:",0.06,0.39],["mewing",0.67,1.05],["too",1.05,1.28],["hard.",1.28,1.56],["It's",1.8,2.08],["a",2.08,2.23],["resting",2.23,2.66],["position,",2.66,3.14],["not",3.24,3.47],["a",3.47,3.62],["hard",3.62,3.9],["press.",3.9,4.23]],
  'n-3': [["Two:",0.06,0.29],["lifting",0.57,1],["your",1,1.28],["brows",1.28,1.61],["on",1.61,1.79],["Wide",1.79,2.07],["Eyes.",2.07,2.35],["Keep",2.59,2.87],["your",2.87,3.15],["forehead",3.15,3.63],["still.",3.63,3.96]],
  'n-4': [["All",0.06,0.29],["three",0.29,0.62],["are",0.62,0.85],["in",0.85,1.03],["FaceRep.",1.03,1.46]],
  'n-5': [["And",0.06,0.29],["number",0.29,0.67],["one:",0.67,0.9],["clenching",1.18,1.68],["full",1.68,1.96],["force.",1.96,2.29],["Use",2.53,2.76],["about",2.76,3.09],["half",3.09,3.37],["your",3.37,3.65],["strength.",3.65,4.13]],
  'n-6': [["A",0.06,0.21],["light",0.21,0.54],["burn",0.54,0.82],["is",0.82,1],["fine.",1,1.28],["Pain",1.52,1.8],["is",1.8,1.98],["not.",1.98,2.21],["Jaw",2.45,2.68],["hurts",2.68,3.01],["or",3.01,3.19],["clicks?",3.19,3.57],["Skip",3.81,4.09],["it.",4.09,4.27]],
  'n-7': [["Which",0.06,0.39],["one",0.39,0.62],["were",0.62,0.9],["you",0.9,1.13],["making?",1.13,1.51]],
};
// A short hold after the eyes line, so the open lids get a moment before the app shot.
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-3': 0.4 }, hold: 1.4 });
const LOOP = 0.3;

// ---- Points (no picture is shown; the points only place the drawings) ------------------------------------------------
// 020's dot-mesh face (page/signs/face.js MESH, c01-front's 864 x 1536 picture px) and where its parts are.
const MESH_SPOTS = { brows: [225, 498, 645, 550], eyes: [245, 552, 622, 614], mouth: [338, 798, 527, 858] };
const MESH_CAM = { fx: 432, fy: 724, sx: 540, sy: 960, k: 1.5 }; // cover: forehead at y 567, chin at y 1351
const APP_CAM = { fx: 432, fy: 724, sx: 540, sy: 1040, k: 1.0 }; // the app shot: smaller and lower, under the icon
const END_CAM = { fx: 0, fy: 0, sx: (1080 - 670) / 2, sy: 230, k: 670 / 864 }; // endCard's picture: 62% wide at y 230

// The side view, in 02-straight's picture px (720 x 1280, read off a 25 px grid), so page/kit/mouth.js's tongue, roof
// and teeth sit behind the lips. The profile from the brow down the nose, lips and chin to the throat.
const PROFILE = [[566, 400], [556, 425], [575, 460], [602, 490], [594, 510], [576, 522], [580, 545], [570, 562], [577, 576],
  [562, 600], [570, 630], [558, 654], [530, 662], [485, 666], [460, 680], [450, 700], [447, 735], [443, 775]];
const LIPS = [548, 538, 585, 605];
const BONE = [[560, 640], [518, 653], [458, 640], [404, 614], [388, 566], [376, 520]]; // 029's jaw bone, chin to the joint
const JOINT = [373, 506]; // the jaw joint in front of the ear
const MASSETER = [[428, 512], [424, 546], [417, 580], [409, 607]], MASSETER_W = [26, 34, 34, 24]; // cheekbone to jaw corner
// The profile cameras: 02-straight is 720 x 1280, k = 1.5 x zoom.
const mouthCam = (z) => view(720, 1280, 508, 560, z); // close on the mouth: the lens fills the middle
const jawCam = (z) => view(720, 1280, 450, 600, z); // wider: cheekbone, jaw corner and joint

// 017's eyes (page/eyes) in face units: the eye line y 0, inner corners x ±105, outer ±468. On screen at EYE_AT.
const EYE_AT = [540, 1000], ES = 0.98;
const E = ([x, y]) => [EYE_AT[0] + x * ES, EYE_AT[1] + y * ES];
const EYE_SPOTS = { brows: [...E([-482, -245]), ...E([482, -100])], eyes: [...E([-472, -140]), ...E([472, 55])] };

// ---- Shots ------------------------------------------------------------------------------------------------------------
const SHOTS = [[0, hook], [V['n-2'], card3], [W('n-2', 1), mewing], [V['n-3'], card2], [W('n-3', 1), eyes], [V['n-4'], app],
  [V['n-5'], card1], [W('n-5', 3), clench], [V['n-6'], pain], [V['n-7'], card]];
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;
const startOf = (fn) => SHOTS.find(([, f]) => f === fn)[0];

// The moments (seconds) the words, stamps and sounds hang on.
const HARD = W('n-2', 3), RESTING = W('n-2', 6), EVEN = W('n-2', 8);
const LIFT = W('n-3', 1), FOREHEAD_X = W('n-3', 3), KEEP = W('n-3', 7), OPEN = W('n-3', 9);
const ICON = V['n-4'] + 0.3, ROW1 = W('n-4', 1) + 0.1, ROW2 = W('n-4', 2) + 0.1, ROW3 = W('n-4', 4);
const FULL = W('n-5', 4), HALF = W('n-5', 7);
const BURN = W('n-6', 1), PAIN = W('n-6', 5), HURTS = W('n-6', 8), SKIP = W('n-6', 12);

// ---- Drawing helpers --------------------------------------------------------------------------------------------------
// The scan look's backdrop: ink, a navy glow in the middle and a faint cyan grid.
function backdrop(c) {
  c.fillStyle = INK;
  c.fillRect(0, 0, 1080, 1920);
  const g = c.createRadialGradient(540, 900, 0, 540, 900, 1100);
  g.addColorStop(0, 'rgba(18, 44, 78, 0.95)');
  g.addColorStop(1, 'rgba(6, 12, 24, 0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 1080, 1920);
  c.save();
  c.strokeStyle = rgba(CYAN_RGB, 0.06);
  c.lineWidth = 1;
  c.beginPath();
  for (let x = 0; x <= 1080; x += 60) { c.moveTo(x, 0); c.lineTo(x, 1920); }
  for (let y = 0; y <= 1920; y += 60) { c.moveTo(0, y); c.lineTo(1080, y); }
  c.stroke();
  c.restore();
}
// A glowing line through screen points.
function neon(c, pts, { color = CYAN, width = 6, alpha = 1, blur = 16, dash = null } = {}) {
  if (alpha <= 0 || pts.length < 2) return;
  c.save();
  c.globalAlpha *= alpha;
  c.strokeStyle = c.shadowColor = color;
  c.shadowBlur = blur;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  if (dash) c.setLineDash(dash);
  c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
  c.stroke();
  c.restore();
}
// The profile line, its white core over a cyan glow; amount (0 to 1) draws it on from the brow down.
function profileLine(c, P, s, amount = 1, alpha = 1) {
  const pts = PROFILE.map(P), n = Math.max(1, Math.round(amount * (pts.length - 1)));
  neon(c, pts.slice(0, n + 1), { width: 3.2 * s, alpha });
  neon(c, pts.slice(0, n + 1), { color: 'rgba(233, 253, 255, 0.95)', width: 1.2 * s, blur: 0, alpha });
}
// The jaw bone, grey and dashed (029's look), drawn on with amount.
function boneLine(c, P, s, amount) {
  const pts = BONE.map(P), n = Math.max(1, Math.round(clamp(amount) * (pts.length - 1)));
  neon(c, pts.slice(0, n + 1), { color: 'rgba(236, 240, 246, 0.9)', width: 3.6 * s, blur: 8, alpha: clamp(amount * 3), dash: [9 * s, 7 * s] });
}
// A pulsing red dot with a ring (the hook's three trouble spots, the jaw joint).
function redDot(c, [x, y], t, on, r = 14) {
  if (on <= 0) return;
  const ph = (((t * 1.4) % 1) + 1) % 1;
  c.save();
  c.globalAlpha = on;
  c.strokeStyle = RED_LINE;
  c.lineWidth = 5;
  c.globalAlpha = on * (1 - ph);
  c.beginPath();
  c.arc(x, y, r + 34 * ph, 0, Math.PI * 2);
  c.stroke();
  c.globalAlpha = on;
  c.fillStyle = c.shadowColor = RED_LINE;
  c.shadowBlur = 20;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
  c.restore();
}
// The app's icon, rounded, popping in (pop 0 to 1, with overshoot).
function appIcon(c, icon, x, y, size, pop) {
  if (pop <= 0.01) return;
  c.save();
  c.translate(x, y);
  c.scale(pop, pop);
  c.shadowColor = 'rgba(62, 216, 228, 0.55)';
  c.shadowBlur = 40;
  c.fillStyle = INK;
  c.beginPath();
  c.roundRect(-size / 2, -size / 2, size, size, size * 0.22);
  c.fill();
  c.shadowBlur = 0;
  c.clip();
  c.drawImage(icon, -size / 2, -size / 2, size, size);
  c.restore();
}
// A round tick (cyan) or cross (red) badge, or a grey question mark.
function badge(c, x, y, kind, pop, r = 50) {
  if (pop <= 0) return;
  c.save();
  c.translate(x, y);
  c.scale(pop, pop);
  c.fillStyle = kind === 'ok' ? CYAN : kind === 'no' ? RED_LINE : '#3A414C';
  c.shadowColor = 'rgba(0, 0, 0, 0.45)';
  c.shadowBlur = 20;
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fill();
  c.shadowColor = 'transparent';
  c.strokeStyle = kind === 'ok' ? INK : WHITE;
  c.lineWidth = r * 0.24;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.beginPath();
  if (kind === 'ok') {
    c.moveTo(-r * 0.42, r * 0.02);
    c.lineTo(-r * 0.1, r * 0.34);
    c.lineTo(r * 0.45, -r * 0.3);
    c.stroke();
  } else if (kind === 'no') {
    c.moveTo(-r * 0.34, -r * 0.34);
    c.lineTo(r * 0.34, r * 0.34);
    c.moveTo(r * 0.34, -r * 0.34);
    c.lineTo(-r * 0.34, r * 0.34);
    c.stroke();
  } else {
    c.fillStyle = WHITE;
    c.font = `${Math.round(r * 1.3)}px Anton`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('?', 0, r * 0.06);
  }
  c.restore();
}
// A verdict: a word box with a tick or cross badge on its left (017's verdict, in the reel's cyan and red), slammed in
// at `at`, gone at `out`.
function mark(c, t, at, str, ok, { y = 320, size = 80, out = Infinity } = {}) {
  if (t < at || t >= out) return;
  const pop = slam(t, at);
  bigWords(c, str, { x: 590, y, size, color: ok ? INK : WHITE, box: ok ? CYAN : RED_LINE, pop, maxW: 760 });
  badge(c, 120, y, ok ? 'ok' : 'no', pop, 54);
}
// One row of the app shot's list: a badge and Anton words on a dark pill.
function row(c, t, at, str, kind, x, y) {
  const pop = slam(t, at);
  if (!pop) return;
  c.save();
  c.translate(x, y);
  c.scale(pop, pop);
  c.font = '54px Anton';
  c.fillStyle = kind === 'q' ? 'rgba(4, 6, 10, 0.94)' : 'rgba(10, 18, 30, 0.86)';
  c.strokeStyle = kind === 'q' ? 'rgba(255, 90, 79, 0.7)' : rgba(CYAN_RGB, 0.5);
  c.lineWidth = 3;
  c.beginPath();
  c.roundRect(0, -46, c.measureText(str).width + 140, 92, 46);
  c.fill();
  c.stroke();
  c.fillStyle = kind === 'q' ? '#AEB6C2' : WHITE;
  c.textBaseline = 'middle';
  c.fillText(str, 98, 3);
  c.restore();
  badge(c, x + 46 * pop, y, kind, pop, 32);
}
// The strength meter (021's): a dark tube on the right, filled to f in color, the percent under it.
function meter(c, f, color, pop) {
  if (pop <= 0) return;
  const x0 = 920, y0 = 540, h = 300, fill = clamp(f);
  c.save();
  c.translate(x0 + 25, y0 + h / 2);
  c.scale(pop, pop);
  c.translate(-(x0 + 25), -(y0 + h / 2));
  c.fillStyle = 'rgba(4, 12, 24, 0.78)';
  c.strokeStyle = WHITE;
  c.lineWidth = 5;
  c.beginPath();
  c.roundRect(x0, y0, 50, h, 22);
  c.fill();
  c.stroke();
  if (fill > 0.02) {
    c.fillStyle = c.shadowColor = color;
    c.shadowBlur = 16;
    c.beginPath();
    c.roundRect(x0 + 9, y0 + 9 + (h - 18) * (1 - fill), 32, (h - 18) * fill, 15);
    c.fill();
    c.shadowBlur = 0;
  }
  const label = `${Math.round(fill * 100)}%`;
  c.font = '56px Anton';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineWidth = 12;
  c.lineJoin = 'round';
  c.strokeStyle = INK;
  c.strokeText(label, x0 + 25, y0 + h + 44);
  c.fillStyle = color;
  c.fillText(label, x0 + 25, y0 + h + 44);
  c.restore();
}

// ---- 1. The hook and cover --------------------------------------------------------------------------------------------
// The dot-mesh face on navy, the scan line from its nose running down (the mesh joins up above it); three red dots
// pulse on the mouth, a brow and a jaw corner. 3 LOOKSMAX / MISTAKES; #1 MATTERS MOST on "Number".
const TROUBLE = [[[432, 828], 0.05], [[565, 512], 0.3], [[272, 905], 0.55]];
function hook(c, img, t) {
  backdrop(c);
  const cam = MESH_CAM, P = (q) => toScreen(q, cam);
  const nose = P([432, 680])[1], bottom = P([432, 985])[1] + 70, y = mix(nose, bottom, eo(t / 0.9));
  faceMesh(c, cam, y);
  if (t < 1.25) scanLine(c, y, { alpha: 1 - smooth(t, 0.9, 1.25) });
  for (const [q, at] of TROUBLE) redDot(c, P(q), t - at, t < at ? 0 : clamp((t - at) / 0.2));
  vignette(c);
  appIcon(c, img.icon, 380, 1395, 64, 1);
  hudTag(c, [560, 1395], 'FACEREP SCAN', CYAN, 30);
  // The cover's words sit inside y 280-1640 (the grid crops), so a little lower than the other titles.
  slamWords(c, '3 LOOKSMAX', t, -0.3, { y: 350, size: 112 });
  slamWords(c, 'MISTAKES', t, -0.3, { y: 482, size: 100, box: WHITE });
  slamWords(c, '#1 MATTERS MOST', t, W('n-1', 3), { y: 1500, size: 76 });
}

// ---- Number cards (020's): 3 and 2 in the brand red, 1 dark -----------------------------------------------------------
function card3(c, img, t) { numberCard(c, t, V['n-2'], '3', 'MEWING TOO HARD'); }
function card2(c, img, t) { numberCard(c, t, V['n-3'], '2', 'BROWS UP ON WIDE EYES'); }
function card1(c, img, t) { numberCard(c, t, V['n-5'], '1', 'CLENCHING FULL FORCE', { dark: true }); }

// ---- 2. Mewing too hard -----------------------------------------------------------------------------------------------
// The profile line close on the mouth and a big X-ray lens: the tongue up and red, shoving into the roof (red arrows,
// a shake): HARD PRESS. On "resting" it settles flat, cyan, one even glow: RESTING POSITION, then LIGHT + EVEN.
const mewCam = (t) => mouthCam(mix(1.6, 1.72, eo((t - startOf(mewing)) / 4)));
function shoveArrows(cc, P, s, push, a) {
  for (const x of [462, 494, 526]) {
    const [ax, ay] = P([x, 592]), [bx, by] = P([x, 556 - 5 * push]);
    neon(cc, [[ax, ay], [bx, by]], { color: RED_LINE, width: 2.6 * s, alpha: a, blur: 10 });
    neon(cc, [[bx - 6 * s, by + 7 * s], [bx, by], [bx + 6 * s, by + 7 * s]], { color: RED_LINE, width: 2.6 * s, alpha: a, blur: 10 });
  }
}
function mewing(c, img, t) {
  const t0 = startOf(mewing);
  backdrop(c);
  const rest = smooth(t, RESTING, RESTING + 0.35), even = smooth(t, EVEN, EVEN + 0.4);
  const cam = { ...mewCam(t) };
  cam.sx += (1 - rest) * Math.sin(t * 70) * 7 * clamp((t - HARD + 0.3) / 0.2); // the shake while it shoves
  const s = cam.k, P = (q) => toScreen(q, cam);
  profileLine(c, P, s, eo((t - t0) / 0.35));
  const push = (1 - rest) * (0.5 + 0.5 * Math.sin((t - t0) * 18)), up = 1 + 0.1 * push;
  lens(c, P(MOUTH), 100 * s, clamp((t - t0) / 0.35), t, {
    show: (cc) => {
      cc.fillStyle = 'rgb(6, 18, 38)';
      cc.fillRect(0, 0, 1080, 1920);
      profileLine(cc, P, s, 1, 0.9);
    },
    inside: (cc) => {
      mouthInside(cc, P, s, { tip: up, body: up, edge: rest < 0.5 ? RED_LINE : null, front: 0.4 * even, back: 0.4 * even });
      shoveArrows(cc, P, s, push, 1 - rest);
    },
    ring: rest < 0.5 ? RED_RGB : CYAN_RGB,
    beam: rest >= 0.5,
  });
  vignette(c);
  mark(c, t, HARD, 'HARD PRESS', false, { out: RESTING });
  mark(c, t, RESTING, 'RESTING POSITION', true);
  slamWords(c, 'LIGHT + EVEN', t, EVEN, { x: 590, y: 455, size: 72, box: WHITE });
  chip(c, t, [[t0 + 0.3, 'MEWING · TONGUE POSTURE']], { x: 540, y: 1330 });
}

// ---- 3. Brows up on Wide Eyes -----------------------------------------------------------------------------------------
// The eye lines close: on "lifting" both brows shoot up and three red forehead lines draw on (FOREHEAD DOING THE
// WORK, FRONTALIS). On "Keep" the brows drop back and cyan brackets lock onto them; on "forehead" the upper lids open
// wide and glow cyan (BROWS STILL, EYES WIDE; WIDE EYES · UPPER EYELIDS). Two cyan dots: a fingertip on each brow.
function eyeLines(c, { brow, open, lidColor }) {
  const { u1, u2, l1, l2 } = lids({});
  for (const s of [-1, 1]) {
    const bl = browLine(s, { brow }), pts = bl.map((p) => E([p.x, p.y]));
    neon(c, pts, { color: brow > 0.3 ? RED_LINE : WHITE, width: 15 * ES, blur: 14, alpha: 0.95 });
    neon(c, pts, { color: 'rgba(255, 255, 255, 0.9)', width: 4, blur: 0 });
    // 017's lids, with `open`: the upper lid lifts as it does with raised brows, but the brows stay put.
    const I = E([105 * s, 12]), U1 = E([165 * s, u1 - 26 * open]), U2 = E([370 * s, u2 - 30 * open]), O = E([468 * s, -16]);
    const L1 = E([390 * s, l1]), L2 = E([190 * s, l2]), iris = E([289 * s, -6]);
    c.save();
    c.beginPath();
    c.moveTo(...I);
    c.bezierCurveTo(...U1, ...U2, ...O);
    c.bezierCurveTo(...L1, ...L2, ...I);
    c.closePath();
    c.save();
    c.clip();
    c.strokeStyle = 'rgba(233, 253, 255, 0.85)';
    c.lineWidth = 4;
    c.beginPath();
    c.arc(iris[0], iris[1], 60 * ES, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = 'rgba(233, 253, 255, 0.85)';
    c.beginPath();
    c.arc(iris[0], iris[1], 22 * ES, 0, Math.PI * 2);
    c.fill();
    c.restore();
    c.strokeStyle = 'rgba(233, 253, 255, 0.7)'; // the lower lid, thin
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(...O);
    c.bezierCurveTo(...L1, ...L2, ...I);
    c.stroke();
    c.strokeStyle = c.shadowColor = lidColor; // the upper lid
    c.shadowBlur = 16;
    c.lineWidth = 8;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(...I);
    c.bezierCurveTo(...U1, ...U2, ...O);
    c.stroke();
    c.restore();
  }
}
// Cyan corner brackets round each brow (at rest), locking on with k (0 to 1).
function browBrackets(c, k) {
  if (k <= 0) return;
  for (const s of [-1, 1]) {
    const pts = browLine(s, {}).map((p) => E([p.x, p.y]));
    const x0 = Math.min(...pts.map((p) => p[0])) - 26, x1 = Math.max(...pts.map((p) => p[0])) + 26;
    const y0 = Math.min(...pts.map((p) => p[1])) - 40, y1 = Math.max(...pts.map((p) => p[1])) + 36, g = 40 * (1 - eo(k)), L = 34;
    const corners = [[x0 - g, y0 - g, 1, 1], [x1 + g, y0 - g, -1, 1], [x0 - g, y1 + g, 1, -1], [x1 + g, y1 + g, -1, -1]];
    for (const [x, y, dx, dy] of corners) neon(c, [[x + dx * L, y], [x, y], [x, y + dy * L]], { width: 6, alpha: clamp(k * 2) });
  }
}
function eyes(c, img, t) {
  const t0 = startOf(eyes);
  backdrop(c);
  const drop = smooth(t, KEEP, KEEP + 0.25), brow = eb((t - LIFT) / 0.25) * (1 - drop), open = smooth(t, OPEN, OPEN + 0.3);
  const lines = clamp(1 - drop * 1.6);
  [-300, -345, -390].forEach((y, i) => guide(c, t, [-300, -200, -100, 0, 100, 200, 300].map((x) => E([x, y + 0.00035 * x * x - 10 * brow])),
    { at: LIFT + 0.15 + 0.08 * i, dur: 0.3, color: RED_LINE, width: 6, alpha: lines, dots: false }));
  eyeLines(c, { brow, open, lidColor: open > 0.3 ? CYAN : 'rgba(233, 253, 255, 0.9)' });
  browBrackets(c, clamp((t - KEEP - 0.1) / 0.3));
  if (t >= KEEP + 0.2) { // a fingertip on each brow: two dots, no hand drawn (as in 027)
    for (const s of [-1, 1]) {
      const [x, y] = E([s * 230, -150]), on = clamp((t - KEEP - 0.2) / 0.2);
      c.save();
      c.globalAlpha = on;
      c.fillStyle = c.shadowColor = CYAN;
      c.shadowBlur = 18;
      c.beginPath();
      c.arc(x, y - 6, 15, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
    hudTag(c, [540, 1150], 'FINGERTIP ON EACH BROW', CYAN, 30);
  }
  vignette(c, 0.5);
  mark(c, t, FOREHEAD_X, 'FOREHEAD DOING THE WORK', false, { out: KEEP, size: 72 });
  chip(c, t, [[FOREHEAD_X + 0.15, 'FRONTALIS']], { x: 540, y: 500, out: KEEP });
  mark(c, t, OPEN, 'BROWS STILL, EYES WIDE', true, { size: 72 });
  chip(c, t, [[OPEN + 0.1, 'WIDE EYES · UPPER EYELIDS']], { x: 540, y: 1265 });
  if (t < FOREHEAD_X) slamWords(c, 'WIDE EYES', t, t0, { y: 320, size: 100, box: WHITE });
}

// ---- 4. All three are in FaceRep --------------------------------------------------------------------------------------
// The dot mesh again, smaller, the scan line sweeping once more; the icon pops big with FACEREP, the mesh dims, and
// a list: MEWING and WIDE EYES ticked, #1 left dark with a question mark (never a lock: a lock reads as Premium).
function app(c, img, t) {
  const t0 = V['n-4'];
  backdrop(c);
  const P = (q) => toScreen(q, APP_CAM), top = P([432, 462])[1] - 70, bottom = P([432, 985])[1] + 70;
  const y = mix(top, bottom, eo((t - t0) / 0.7));
  faceMesh(c, APP_CAM, y, 1 - 0.72 * smooth(t, ICON, ICON + 0.3));
  if (t < t0 + 0.95) scanLine(c, y, { alpha: 1 - smooth(t, t0 + 0.7, t0 + 0.95) });
  vignette(c);
  appIcon(c, img.icon, 540, 410, 230, eb((t - ICON) / 0.3));
  slamWords(c, 'FACEREP', t, ICON + 0.1, { y: 640, size: 100, box: WHITE });
  row(c, t, ROW1, 'MEWING', 'ok', 300, 1150);
  row(c, t, ROW2, 'WIDE EYES', 'ok', 300, 1260);
  row(c, t, ROW3, '#1', 'q', 300, 1370);
}

// ---- 5. Clenching full force ------------------------------------------------------------------------------------------
// The profile line wider, the jaw bone and the masseter. On "full" it bunches hot red and shakes, the meter slams to
// 100% red: FULL FORCE. On "about" it drops to 50% cyan and the muscle eases: ABOUT HALF YOUR STRENGTH.
const clenchCam = (t) => jawCam(mix(1.35, 1.42, eo((t - startOf(clench)) / 3)));
const painCam = (t) => jawCam(mix(1.42, 1.5, eo((t - V['n-6']) / 4.5)));
function jaw(c, P, s, k, { on = 1, glow = 0 } = {}) {
  c.save();
  c.shadowColor = glow > 0 ? rgba(YELLOW_RGB, 0.9) : 'rgba(255, 90, 79, 0.8)';
  c.shadowBlur = 18 + 30 * glow;
  muscle(c, MASSETER.map(P), MASSETER_W.map((w) => w * s), k, { alpha: on, fibers: 8 });
  c.restore();
  if (glow > 0) { // a soft yellow warmth round the muscle: a light burn
    const [x, y] = P([420, 560]), g = c.createRadialGradient(x, y, 0, x, y, 70 * s);
    g.addColorStop(0, rgba(YELLOW_RGB, 0.38 * glow));
    g.addColorStop(1, rgba(YELLOW_RGB, 0));
    c.fillStyle = g;
    c.fillRect(x - 70 * s, y - 70 * s, 140 * s, 140 * s);
  }
}
function clench(c, img, t) {
  const t0 = startOf(clench);
  backdrop(c);
  const full = smooth(t, FULL - 0.05, FULL + 0.1), half = smooth(t, HALF, HALF + 0.3), hard = full * (1 - half);
  const cam = { ...clenchCam(t) };
  cam.sx += hard * Math.sin(t * 75) * 8;
  const s = cam.k, P = (q) => toScreen(q, cam), on = eo((t - t0) / 0.35);
  profileLine(c, P, s, 1, on);
  boneLine(c, P, s, eo((t - t0) / 0.4));
  jaw(c, P, s, mix(mix(0.2, 1, full), 0.5 + 0.06 * Math.sin((t - HALF) * 6), half), { on });
  vignette(c);
  meter(c, mix(eo((t - FULL) / 0.12), 0.5, half), half > 0.5 ? CYAN : RED_LINE, t < FULL ? 0 : eb((t - FULL) / 0.18));
  mark(c, t, FULL, 'FULL FORCE', false, { out: HALF });
  mark(c, t, HALF, 'ABOUT HALF YOUR STRENGTH', true, { size: 68 });
  chip(c, t, [[t0 + 0.25, 'JAW CLENCH · MASSETER']], { x: 540, y: 1420 });
}

// ---- 6. Light burn fine, pain not -------------------------------------------------------------------------------------
// The same jaw: a soft yellow glow (LIGHT BURN); on "Pain" the joint in front of the ear flashes red with rings (PAIN)
// as a record scratch stops the beat; JAW HURTS? (025's red box); SKIP IT and the beat comes back.
function pain(c, img, t) {
  const t0 = V['n-6'];
  backdrop(c);
  const cam = painCam(t), s = cam.k, P = (q) => toScreen(q, cam);
  const burn = smooth(t, BURN, BURN + 0.3) * (1 - smooth(t, PAIN, PAIN + 0.2));
  profileLine(c, P, s);
  boneLine(c, P, s, 1);
  jaw(c, P, s, 0.35 + 0.05 * Math.sin((t - t0) * 5), { glow: burn });
  const hit = t >= PAIN ? 1 - clamp((t - PAIN) / 0.3) : 0;
  redDot(c, P(JOINT), t - PAIN, t < PAIN ? 0 : 1, 16 + 10 * hit);
  if (hit > 0) { // one red flash on the joint
    const [x, y] = P(JOINT), g = c.createRadialGradient(x, y, 0, x, y, 180);
    g.addColorStop(0, rgba(RED_RGB, 0.55 * hit));
    g.addColorStop(1, rgba(RED_RGB, 0));
    c.fillStyle = g;
    c.fillRect(x - 180, y - 180, 360, 360);
  }
  vignette(c);
  mark(c, t, BURN, 'LIGHT BURN', true, { out: HURTS });
  mark(c, t, PAIN, 'PAIN', false, { y: 470, out: HURTS });
  slamWords(c, 'JAW HURTS?', t, HURTS, { y: 300, size: 112, box: RED_LINE, color: WHITE });
  slamWords(c, 'SKIP IT', t, SKIP, { y: 450, size: 92, box: WHITE });
  chip(c, t, [[HURTS + 0.15, 'JAW PROBLEM? ASK A DOCTOR OR DENTIST']], { x: 540, y: 1420, size: 28 });
}

// ---- 7. The end card (021's) with the dot-mesh face soft behind ------------------------------------------------------
// The mesh on a navy oval, made once at 02's size; endCard blurs its edges. The last 0.3 s fade into the cover.
let MESH_PIC = null;
function meshPic() {
  if (!MESH_PIC) {
    MESH_PIC = Object.assign(document.createElement('canvas'), { width: 864, height: 1536 });
    const mc = MESH_PIC.getContext('2d');
    mc.fillStyle = 'rgb(10, 24, 44)';
    mc.fillRect(0, 0, 864, 1536);
    faceMesh(mc, { fx: 0, fy: 0, sx: 0, sy: 0, k: 1 }, 1e9);
  }
  return MESH_PIC;
}
function card(c, img, t) {
  const t0 = V['n-7'];
  endCard(c, t, img.icon, meshPic(), { cardAt: W('n-7', 2), wordsAt: t0 + 0.4 });
  slamWords(c, 'WHICH ONE WERE YOU MAKING?', t, t0, { y: 300, size: 74 });
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
// None in the hook: the cover's title says the first line.
const CAPS = endAtCuts(captions({
  'n-2': ['*Three:*', '*mewing* too hard.', "It's a *resting*", '*position,* not a', '*hard* press.'],
  'n-3': ['*Two:*', 'lifting your', '*brows* on', '*Wide Eyes.*', 'Keep your', 'forehead *still.*'],
  'n-4': ['All three are', 'in *FaceRep.*'],
  'n-5': ['And *number one:*', 'clenching', '*full force.*', 'Use about *half*', 'your *strength.*'],
  'n-6': ['A light *burn*', 'is *fine.*', '*Pain* is not.', 'Jaw *hurts*', 'or *clicks?*', '*Skip* it.'],
  'n-7': ['Which one', 'were you *making?*'],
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

// ---- For reels/check.mjs: the shot and where the drawn face parts are on screen ---------------------------------------
function lensBox(cam) {
  const [x, y] = toScreen(MOUTH, cam), r = 100 * cam.k;
  return [x - r, y - r, x + r, y + r];
}
function jawBox(cam) {
  const pts = [...MASSETER, JOINT, BONE[3]].map((q) => toScreen(q, cam));
  return [Math.min(...pts.map((p) => p[0])) - 40, Math.min(...pts.map((p) => p[1])) - 40, Math.max(...pts.map((p) => p[0])) + 40, Math.max(...pts.map((p) => p[1])) + 40];
}
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i], end = shotEnd(i);
  let face = {};
  if (shot === hook) face = faceBoxes(MESH_CAM, MESH_SPOTS);
  else if (shot === mewing) face = { lens: lensBox(mewCam(t)), ...faceBoxes(mewCam(t), { lips: LIPS }) };
  else if (shot === eyes) face = EYE_SPOTS;
  else if (shot === app) face = t < ICON ? faceBoxes(APP_CAM, MESH_SPOTS) : {}; // dimmed under the list once the icon is in
  else if (shot === clench) face = { jaw: jawBox(clenchCam(t)), ...faceBoxes(clenchCam(t), { lips: LIPS }) };
  else if (shot === pain) face = { jaw: jawBox(painCam(t)), ...faceBoxes(painCam(t), { lips: LIPS }) };
  else if (shot === card) face = faceBoxes(END_CAM, MESH_SPOTS);
  return { shot: shot.name, start, end, face };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: [], // no pictures: everything is drawn (the icon is reels/assets/icon.png)
  stills: [0, 1.7, V['n-2'] + 0.3, HARD + 0.3, RESTING + 0.4, EVEN + 0.35, V['n-3'] + 0.3, LIFT + 0.5, FOREHEAD_X + 0.4,
    KEEP + 0.4, OPEN + 0.4, ICON + 0.2, ROW3 + 0.3, V['n-5'] + 0.4, FULL + 0.3, HALF + 0.4, BURN + 0.4, PAIN + 0.15,
    HURTS + 0.3, SKIP + 0.3, V['n-7'] + 0.3, W('n-7', 2) + 0.5, REEL_SECONDS - 0.4, REEL_SECONDS - 0.05].map(round2),
  // For page/sound.js: a hit on the cover, each number card and each red cross; a whoosh into every other cut; a ding
  // on each cyan tick, the icon and the App Store card; a record scratch on "Pain", the beat quiet until "Skip".
  cues: {
    hits: [0, V['n-2'], V['n-3'], V['n-5'], HARD, FOREHEAD_X, FULL, SKIP],
    cuts: [W('n-2', 1), W('n-3', 1), V['n-4'], W('n-5', 3), V['n-6'], V['n-7']],
    dings: [RESTING, OPEN, ICON, ROW1, ROW2, HALF, BURN, W('n-7', 2)],
    scratches: [PAIN],
    quiet: [[PAIN, SKIP]],
    end: END('n-7') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
