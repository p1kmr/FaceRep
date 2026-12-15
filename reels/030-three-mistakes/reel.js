// "3 looksmax mistakes" (script.md), about 25 s with the estimated voice: a 3-2-1 countdown of mistakes with face
// exercises, each fixed in the app's own words: mewing too hard (a resting position, not a hard press), brows up on
// Wide Eyes (keep the forehead still), and number one, clenching full force (about half your strength; a light burn
// is fine, pain is not, skip it if your jaw hurts or clicks).
// The person is Brody, 004-day-30's code-drawn bust (page/bust: spiky blond hair, grey hoodie), the owner's pick
// (14 Dec). No AI pictures. His face's shape never changes: every drawing of him is brody() with k 0 (BRO below), so
// only his expression moves (brows, eyes, mouth), never his jaw, cheeks or chin: no before and after.
// Each mistake is a WRONG beat (hot red, shaking, strained) that snaps to a RIGHT beat (cool cyan, calm). Code draws
// on top of him: the scan's dots, red X marks, the mouth X-ray (021's tongue in a lifted-out lens), arrows and
// brackets on his brows, the masseters (scanfx/muscle.js), the strength meter, the jaw joint's flash.
// Render: node reels/render.mjs reels/030-three-mistakes --stills (add --ffmpeg in a cloud session)
// Check: node reels/check.mjs reels/030-three-mistakes
// Voice: voice.json (Gemini Puck), made on the Mac with reels/voice.mjs on 15 Dec (n-6 and n-7 re-cut by hand from
// the same take, so "Skip it." ends n-6). WORDS below are measured by node reels/words.mjs reels/030-three-mistakes.

import { flash, slam, words as bigWords } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, chip, clamp, endAtCuts, fontsReady, scanLine, toScreen } from '/page/explain.js';
import { hudTag } from '/page/scanfx/hud.js';
import { muscle } from '/page/scanfx/muscle.js';
import { lens } from '/page/scanfx/lens.js';
import { CYAN_RGB, rgba } from '/page/scanfx/xray.js';
import { numberCard } from '/page/signs/marks.js';
import { INK, RED_RGB, WHITE, YELLOW_RGB, eb, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { vignette } from '/page/kit/camera.js';
import { slamWords } from '/page/kit/titles.js';
import { MOUTH, mouthInside } from '/page/kit/mouth.js';
import { endCard } from '/page/kit/endcard.js';
import { looped } from '/page/kit/loop.js';
import { brody, place } from '/page/bust/people.js';
import { ell, fill, stroke } from '/page/bust/pen.js';
import { backdrop, rays, repStand, sweat } from '/page/cast/stage.js';
import { use as castPen } from '/page/cast/pen.js';

await fontsReady();

// ---- Timing (measured from the voice by reels/words.mjs, 15 Dec) --------------------------------------------------
const WORDS = {
  'n-1': [["Three",0,0.28],["looksmax",0.28,0.78],["mistakes.",0.78,1.39],["Number",1.59,1.99],["one",1.99,2.29],["matters",2.29,2.72],["most.",2.72,2.95]],
  'n-2': [["Three:",0.06,0.31],["mewing",0.55,1.09],["too",1.09,1.36],["hard.",1.36,1.68],["It's",2.06,2.25],["a",2.25,2.38],["resting",2.38,2.79],["position,",2.79,3.32],["not",3.32,3.51],["a",3.51,3.64],["hard",3.64,3.86],["press.",3.86,4.11]],
  'n-3': [["Two:",0.06,0.3],["lifting",0.52,0.94],["your",0.94,1.16],["brows",1.16,1.42],["on",1.42,1.58],["Wide",1.58,1.9],["Eyes.",1.9,2.12],["Keep",2.31,2.48],["your",2.48,2.64],["forehead",2.64,3.05],["still.",3.05,3.24]],
  'n-4': [["All",0.06,0.23],["three",0.23,0.45],["are",0.45,0.7],["in",0.7,0.84],["FaceRep.",0.84,1.28]],
  'n-5': [["And",0.06,0.19],["number",0.19,0.44],["one:",0.44,0.63],["clenching",0.9,1.51],["full",1.51,1.8],["force.",1.8,2.25],["Use",2.51,2.73],["about",2.73,3],["half",3,3.17],["your",3.17,3.34],["strength.",3.34,3.61]],
  'n-6': [["A",0.06,0.17],["light",0.17,0.37],["burn",0.37,0.56],["is",0.56,0.69],["fine.",0.69,0.95],["Pain",1.31,1.63],["is",1.63,1.86],["not.",1.86,2.14],["Jaw",2.59,2.79],["hurts",2.79,3.06],["or",3.06,3.23],["clicks?",3.23,3.53],["Skip",3.79,3.99],["it.",3.99,4.13]],
  'n-7': [["Which",0.06,0.19],["one",0.19,0.33],["were",0.33,0.49],["you",0.49,0.58],["making?",0.58,0.77]],
};
// A short hold after the eyes line, so the open eyes get a moment before the app shot.
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-3': 0.4 }, hold: 1.4 });
const LOOP = 0.3;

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
const BURN = W('n-6', 1), PAIN = W('n-6', 5), HURTS = W('n-6', 8), CLICKS = W('n-6', 11), SKIP = W('n-6', 12);
// The snaps from WRONG to RIGHT (and the pain beats): a white flash and a punch-in on each.
const SNAPS = [RESTING, LIFT, KEEP, FULL, HALF, PAIN, SKIP];

// ---- Brody ------------------------------------------------------------------------------------------------------------
// One face all through: k stays 0 (004's "how it started" Brody, in the grey hoodie), set last so nothing overrides it.
// Only the expression changes. Bust units: the eye line y 0, eyes at x ±39, brows about y -38, mouth y 86, chin 146.
const BRO = { k: 0, clothes: 'hoodie' };
const S = (b, [x, y]) => [b.x + x * b.s, b.y + y * b.s]; // a bust point on screen (no tilt; shake left out)

// Draws Brody (o: x, y, s, face, shake, hand), then `over` on top in his own units: flush (red cheeks), vein (an
// anger mark), grit (clenched teeth), arrows (brows going up), brackets ({ k, lift, color }: corners round his
// brows), lids (cyan on the upper lids), dots (a fingertip on each brow), jaw ({ k, glow, alpha }: the masseters),
// joint (the jaw joint flashing red). Returns the bust's placement, for S().
function bro(c, t, o, over = {}) {
  const b = { ...o, ...BRO, t };
  brody(c, b);
  place(c, b, () => overlay(c, t, over));
  return b;
}
function overlay(c, t, o) {
  if (o.flush) for (const s of [-1, 1]) fill(ell(s * 62, 48, 36, 21), '#FF3B3B', 0.42 * o.flush);
  if (o.jaw) masseters(c, o.jaw);
  if (o.grit) {
    const d = 'M -30 78 Q 0 72 30 78 Q 32 88 28 98 Q 0 104 -28 98 Q -32 88 -30 78 Z';
    fill(d, '#FFFFFF', o.grit);
    stroke('M -30 88 Q 0 90 30 88', 2.2, undefined, o.grit);
    for (const x of [-20, -10, 0, 10, 20]) stroke(`M ${x} 77 L ${x} 100`, 1.6, undefined, 0.7 * o.grit);
    stroke(d, 2.8, undefined, o.grit);
  }
  if (o.vein) { // the anime anger mark on his temple, throbbing
    const r = 13 * (1 + 0.18 * Math.sin(t * 14)), [cx, cy] = [-86, -112];
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const d = `M ${cx + sx * r} ${cy + sy * 3} Q ${cx + sx * 3} ${cy + sy * 3} ${cx + sx * 3} ${cy + sy * r}`;
      stroke(d, 8, '#FFFFFF', o.vein);
      stroke(d, 4.5, '#E5322D', o.vein);
    }
  }
  if (o.brackets) {
    const { k, lift = 0, color } = o.brackets, g = 16 * (1 - eo(k)), L = 10;
    for (const s of [-1, 1]) {
      const x0 = s * 10, x1 = s * 76, y0 = -58 - lift - g, y1 = -18 - lift + g;
      for (const [x, y, dx, dy] of [[x0, y0, s, 1], [x1, y0, -s, 1], [x0, y1, s, -1], [x1, y1, -s, -1]]) {
        const d = `M ${x + dx * L} ${y} L ${x} ${y} L ${x} ${y + dy * L}`;
        stroke(d, 6, '#FFFFFF', clamp(k * 2));
        stroke(d, 3.4, color, clamp(k * 2));
      }
    }
  }
  if (o.arrows) for (const s of [-1, 1]) { // red arrows shooting up off the brows
    const x = s * 42, y = -60 - 8 * ((t * 3) % 1);
    for (const [w, col] of [[9, '#FFFFFF'], [5, '#E5322D']]) {
      stroke(`M ${x} ${y} L ${x} ${y - 38}`, w, col, o.arrows);
      stroke(`M ${x - 11} ${y - 26} L ${x} ${y - 40} L ${x + 11} ${y - 26}`, w, col, o.arrows);
    }
  }
  if (o.lids) for (const s of [-1, 1]) {
    c.save();
    c.shadowColor = CYAN;
    c.shadowBlur = 14;
    stroke(`M ${s * 20} 2 C ${s * 26} -17, ${s * 48} -18, ${s * 58} 0`, 4.5, CYAN, o.lids);
    c.restore();
  }
  if (o.dots) for (const s of [-1, 1]) { // a fingertip on each brow: a dot and a ring (no hand drawn, as in 027)
    const ph = (t * 1.3) % 1;
    stroke(ell(s * 42, -40, 7 + 12 * ph, 7 + 12 * ph), 2.5, CYAN, o.dots * (1 - ph));
    fill(ell(s * 42, -40, 6.5, 6.5), '#FFFFFF', o.dots);
    fill(ell(s * 42, -40, 4.5, 4.5), CYAN, o.dots);
  }
  if (o.joint) for (const s of [-1, 1]) { // the joint in front of each ear, flashing red
    const ph = (t * 2) % 1;
    stroke(ell(s * 94, 14, 8 + 16 * ph, 8 + 16 * ph), 3, '#FF2D2D', o.joint * (1 - ph));
    fill(ell(s * 94, 14, 8, 8), '#FF2D2D', o.joint);
  }
}
// The masseters (jaw muscles) under his skin at both jaw corners, X-ray style: k contracts them (0-1); glow, a warm
// yellow halo (a light burn).
function masseters(c, { k = 0, glow = 0, alpha = 1 }) {
  for (const s of [-1, 1]) {
    const pts = [[s * 93, 20], [s * 96, 48], [s * 94, 78], [s * 86, 104]];
    if (glow > 0) fill(ell(s * 92, 62, 30, 50), '#FFD233', 0.45 * glow);
    c.save();
    c.shadowColor = glow > 0 ? 'rgba(255, 210, 51, 0.9)' : 'rgba(255, 60, 60, 0.85)';
    c.shadowBlur = 16;
    muscle(c, pts, [9, 14, 14, 9], k, { fibers: 6, alpha });
    c.restore();
  }
}

// ---- Looks ------------------------------------------------------------------------------------------------------------
// Backdrops: hot (a mistake), cool (the fix), pop (the hook and the app), warm (a light burn), dark (pain).
const BG = {
  hot: ['#FF8A4C', '#D3123A'], cool: ['#63F2DA', '#1A73D1'], pop: ['#6B2BE2', '#FF3D8B'],
  warm: ['#FFE27A', '#FF8F3A'], dark: ['#8E0B22', '#260510'],
};
function stage(c, t, kind, at = [540, 980]) {
  backdrop(c, BG[kind], t);
  rays(c, at[0], at[1], t, kind === 'dark' ? 'rgba(255, 60, 60, 0.12)' : 'rgba(255, 255, 255, 0.13)');
}
// A punch-in after each snap: 1.07x back to 1x in 0.25 s.
const punch = (t) => 1 + 0.07 * Math.max(0, ...SNAPS.map((a) => (t >= a ? 1 - eo((t - a) / 0.25) : 0)));
// A shake of the whole frame for 0.3 s after FULL and PAIN.
const jolt = (t) => Math.max(0, ...[FULL, PAIN].map((a) => (t >= a && t < a + 0.3 ? 1 - (t - a) / 0.3 : 0)));

// The app's icon, rounded, popping in (pop 0 to 1, with overshoot).
function appIcon(c, icon, x, y, size, pop) {
  if (pop <= 0.01) return;
  c.save();
  c.translate(x, y);
  c.scale(pop, pop);
  c.shadowColor = 'rgba(0, 0, 0, 0.35)';
  c.shadowBlur = 24;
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
  c.strokeStyle = WHITE;
  c.lineWidth = r * 0.12;
  c.shadowColor = 'rgba(0, 0, 0, 0.4)';
  c.shadowBlur = 18;
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fill();
  c.shadowColor = 'transparent';
  c.stroke();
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
// WRONG (red, tilted left) or RIGHT (cyan, tilted right): a stamp slammed in at the top left, from `at` to `out`.
function stamp(c, t, at, ok, { out = Infinity } = {}) {
  if (t < at || t >= out) return;
  slamWords(c, ok ? 'RIGHT' : 'WRONG', t, at, { x: 300, y: 215, size: 112, rot: ok ? -4 : 6, box: ok ? CYAN : RED_LINE, color: ok ? INK : WHITE });
  badge(c, 530, 190, ok ? 'ok' : 'no', slam(t, at + 0.06), 46);
}
// The mistake or the fix in words under the stamp: a box in the reel's red or yellow, from `at` to `out`.
function mark(c, t, at, str, ok, { y = 375, size = 84, out = Infinity } = {}) {
  if (t < at || t >= out) return;
  slamWords(c, str, t, at, { y, size, box: ok ? YELLOW : INK, color: ok ? INK : WHITE });
}
// One row of the app shot's list: a badge and Anton words on a dark pill.
function row(c, t, at, str, kind, x, y) {
  const pop = slam(t, at);
  if (!pop) return;
  c.save();
  c.translate(x, y);
  c.scale(pop, pop);
  c.font = '58px Anton';
  c.fillStyle = kind === 'q' ? 'rgba(4, 6, 10, 0.92)' : 'rgba(255, 255, 255, 0.95)';
  c.shadowColor = 'rgba(0, 0, 0, 0.3)';
  c.shadowBlur = 20;
  c.beginPath();
  c.roundRect(0, -50, c.measureText(str).width + 150, 100, 50);
  c.fill();
  c.shadowColor = 'transparent';
  c.fillStyle = kind === 'q' ? '#C3CAD4' : INK;
  c.textBaseline = 'middle';
  c.fillText(str, 104, 3);
  c.restore();
  badge(c, x + 50 * pop, y, kind, pop, 36);
}
// The strength meter (021's): a tube on the right, filled to f in color, the percent under it.
function meter(c, f, color, pop) {
  if (pop <= 0) return;
  const x0 = 905, y0 = 560, h = 330, fill2 = clamp(f);
  c.save();
  c.translate(x0 + 30, y0 + h / 2);
  c.scale(pop, pop);
  c.translate(-(x0 + 30), -(y0 + h / 2));
  c.fillStyle = 'rgba(4, 12, 24, 0.82)';
  c.strokeStyle = WHITE;
  c.lineWidth = 7;
  c.beginPath();
  c.roundRect(x0, y0, 60, h, 26);
  c.fill();
  c.stroke();
  if (fill2 > 0.02) {
    c.fillStyle = c.shadowColor = color;
    c.shadowBlur = 18;
    c.beginPath();
    c.roundRect(x0 + 11, y0 + 11 + (h - 22) * (1 - fill2), 38, (h - 22) * fill2, 17);
    c.fill();
    c.shadowBlur = 0;
  }
  const label = `${Math.round(fill2 * 100)}%`;
  c.font = '64px Anton';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineWidth = 14;
  c.lineJoin = 'round';
  c.strokeStyle = INK;
  c.strokeText(label, x0 + 30, y0 + h + 52);
  c.fillStyle = color === CYAN ? CYAN : WHITE;
  c.fillText(label, x0 + 30, y0 + h + 52);
  c.restore();
}

// ---- 1. The hook and cover --------------------------------------------------------------------------------------------
// Brody on purple-pink doing all three wrong at once (brows high, eyes wide, teeth gritted, red, shaking). The scan
// line runs down his face in under a second and leaves cyan dots joined up (FACEREP SCAN); three red X marks pop on a
// brow, his mouth and a jaw corner. 3 LOOKSMAX / MISTAKES; #1 MATTERS MOST on "Number".
const HOOK = { x: 540, y: 1215, s: 2.4 };
const MESH = [[-42, -40], [42, -40], [-39, 0], [39, 0], [-100, 4], [100, 4], [0, -18], [0, 46], [-64, 48], [64, 48],
  [-22, 88], [22, 88], [-88, 116], [88, 116], [0, 146], [-48, 132], [48, 132]];
const EDGES = (() => {
  const out = new Set();
  MESH.forEach((p, i) => MESH.map((q, j) => [Math.hypot(p[0] - q[0], p[1] - q[1]), j]).filter(([, j]) => j !== i)
    .sort((a, b) => a[0] - b[0]).slice(0, 3).forEach(([, j]) => out.add(i < j ? `${i}-${j}` : `${j}-${i}`)));
  return [...out].map((e) => e.split('-').map(Number));
})();
function scanDots(c, b, y, alpha) {
  if (alpha <= 0) return;
  const pts = MESH.map((q) => S(b, q));
  c.save();
  c.globalAlpha = alpha;
  c.strokeStyle = rgba(CYAN_RGB, 0.85);
  c.lineWidth = 3;
  c.shadowColor = CYAN;
  c.shadowBlur = 10;
  c.beginPath();
  for (const [i, j] of EDGES) if (pts[i][1] < y && pts[j][1] < y) { c.moveTo(...pts[i]); c.lineTo(...pts[j]); }
  c.stroke();
  c.fillStyle = WHITE;
  for (const p of pts) if (p[1] < y) { c.beginPath(); c.arc(p[0], p[1], 7, 0, Math.PI * 2); c.fill(); }
  c.restore();
}
const TROUBLE = [[[-42, -44], 0.05], [[0, 88], 0.3], [[100, 76], 0.55]]; // a brow, his mouth, his jaw
function redX(c, [x, y], t, on) {
  if (on <= 0) return;
  const ph = (((t * 1.4) % 1) + 1) % 1;
  c.save();
  c.globalAlpha = on * (1 - ph);
  c.strokeStyle = RED_LINE;
  c.lineWidth = 7;
  c.beginPath();
  c.arc(x, y, 50 + 40 * ph, 0, Math.PI * 2);
  c.stroke();
  c.restore();
  badge(c, x, y, 'no', eb(on), 38);
}
function hook(c, img, t) {
  stage(c, t, 'pop', [540, 1000]);
  const b = bro(c, t, { ...HOOK, face: { brows: 'high', kind: 'wide', mouth: 'flat' }, shake: 3 },
    { grit: 1, flush: 0.7, vein: 1 });
  const top = S(b, [0, -240])[1], bottom = S(b, [0, 160])[1], y = mix(top, bottom, eo(t / 0.9));
  scanDots(c, b, y, 1 - smooth(t, 1.5, 1.9));
  if (t < 1.25) scanLine(c, y, { alpha: 1 - smooth(t, 0.9, 1.25) });
  for (const [q, at] of TROUBLE) redX(c, S(b, q), t - at, clamp((t - at) / 0.2));
  appIcon(c, img.icon, 360, 614, 56, 1);
  hudTag(c, [560, 614], 'FACEREP SCAN', CYAN, 30);
  // The cover's words stay inside y 280-1640 (the profile grid crops covers to 3:4).
  slamWords(c, '3 LOOKSMAX', t, -0.3, { y: 362, size: 128, rot: 3 });
  slamWords(c, 'MISTAKES', t, -0.3, { y: 506, size: 112, box: WHITE, rot: -2 });
  slamWords(c, '#1 MATTERS MOST', t, W('n-1', 3), { y: 1530, size: 70, box: RED_LINE, color: WHITE, rot: 2 });
}

// ---- Number cards (020's): 3 and 2 in the brand red, 1 dark -----------------------------------------------------------
function card3(c, img, t) { numberCard(c, t, V['n-2'], '3', 'MEWING TOO HARD'); }
function card2(c, img, t) { numberCard(c, t, V['n-3'], '2', 'BROWS UP ON WIDE EYES'); }
function card1(c, img, t) { numberCard(c, t, V['n-5'], '1', 'CLENCHING FULL FORCE', { dark: true }); }

// ---- 2. Mewing too hard -----------------------------------------------------------------------------------------------
// WRONG: hot red, Brody straining (red cheeks, the anger mark, shaking, sweat), and lifted out of his mouth an X-ray
// lens (021's tongue): the tongue shoves up into the roof, red, with red arrows: HARD PRESS. RIGHT on "resting":
// cool cyan, Brody calm, the tongue settles flat and glows even: RESTING POSITION, then LIGHT + EVEN.
// The side view in the lens: 02-straight's picture px (the picture itself is never shown), page/kit/mouth.js's
// tongue, roof and teeth, and one cyan profile line (forehead, nose, lips, chin, throat).
const PROFILE = [[566, 400], [556, 425], [575, 460], [602, 490], [594, 510], [576, 522], [580, 545], [570, 562], [577, 576],
  [562, 600], [570, 630], [558, 654], [530, 662], [485, 666], [460, 680], [450, 700], [447, 735], [443, 775]];
const LENS = [790, 745], LENS_R = 190;
function neon(c, pts, { color = CYAN, width = 6, alpha = 1, blur = 16 } = {}) {
  if (alpha <= 0 || pts.length < 2) return;
  c.save();
  c.globalAlpha *= alpha;
  c.strokeStyle = c.shadowColor = color;
  c.shadowBlur = blur;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
  c.stroke();
  c.restore();
}
function shoveArrows(cc, P, s, push, a) {
  for (const x of [462, 494, 526]) {
    const [ax, ay] = P([x, 592]), [bx, by] = P([x, 556 - 5 * push]);
    neon(cc, [[ax, ay], [bx, by]], { color: RED_LINE, width: 2.6 * s, alpha: a, blur: 10 });
    neon(cc, [[bx - 6 * s, by + 7 * s], [bx, by], [bx + 6 * s, by + 7 * s]], { color: RED_LINE, width: 2.6 * s, alpha: a, blur: 10 });
  }
}
function mouthLens(c, t, p, rest, even, from) {
  const cam = { fx: MOUTH[0] - 8, fy: MOUTH[1] - 6, sx: LENS[0], sy: LENS[1], k: LENS_R / 100 };
  const s = cam.k, P = (q) => toScreen(q, cam), push = (1 - rest) * (0.5 + 0.5 * Math.sin(t * 18)), up = 1 + 0.1 * push;
  // The leader from his mouth to the lens, white with a dot at his lips.
  c.save();
  c.globalAlpha = clamp(p * 2);
  c.strokeStyle = WHITE;
  c.lineWidth = 7;
  c.lineCap = 'round';
  c.shadowColor = 'rgba(0, 0, 0, 0.35)';
  c.shadowBlur = 12;
  const ang = Math.atan2(from[1] - LENS[1], from[0] - LENS[0]);
  c.beginPath();
  c.moveTo(...from);
  c.lineTo(LENS[0] + Math.cos(ang) * LENS_R, LENS[1] + Math.sin(ang) * LENS_R);
  c.stroke();
  c.fillStyle = WHITE;
  c.beginPath();
  c.arc(...from, 12, 0, Math.PI * 2);
  c.fill();
  c.restore();
  lens(c, LENS, LENS_R, p, t, {
    show: (cc) => {
      cc.fillStyle = 'rgb(6, 18, 38)';
      cc.fillRect(0, 0, 1080, 1920);
      neon(cc, PROFILE.map(P), { width: 3.4 * s, alpha: 0.9 });
    },
    inside: (cc) => {
      mouthInside(cc, P, s, { tip: up, body: up, edge: rest < 0.5 ? RED_LINE : null, front: 0.5 * even, back: 0.5 * even });
      shoveArrows(cc, P, s, push, 1 - rest);
    },
    ring: rest < 0.5 ? RED_RGB : CYAN_RGB,
    beam: rest >= 0.5,
  });
}
// Placed like JAW: his lower chin line stays above the captions at the punch-in (1060 + 179 x 2.25 x 1.07 = 1491).
const MEW = { x: 380, y: 1060, s: 2.25 };
function mewing(c, img, t) {
  const t0 = startOf(mewing), rest = t >= RESTING ? 1 : 0, even = smooth(t, EVEN, EVEN + 0.4);
  stage(c, t, rest ? 'cool' : 'hot', [380, 1100]);
  const k = punch(t);
  const face = rest ? { brows: 'flat', lid: 0.12, mouth: 'flat' } : { brows: 'angry', lid: 0.35, mouth: 'flat' };
  const b = bro(c, t, { ...MEW, s: MEW.s * k, face, shake: rest ? 0 : 4 }, rest ? {} : { flush: 1, vein: 1 });
  if (!rest) { castPen(c); sweat(c, b.x, b.y - 60, t, 120, 4); }
  mouthLens(c, t, eb((t - t0 - 0.1) / 0.4), rest, even, S(b, [14, 88]));
  stamp(c, t, t0, false, { out: RESTING });
  stamp(c, t, RESTING, true);
  mark(c, t, HARD, 'HARD PRESS', false, { out: RESTING });
  mark(c, t, RESTING, 'RESTING POSITION', true, { size: 80 });
  slamWords(c, 'LIGHT + EVEN', t, EVEN, { x: 790, y: 492, size: 64, box: WHITE, rot: -3 });
  chip(c, t, [[t0 + 0.3, 'MEWING · TONGUE POSTURE']], { x: 540, y: 1455 });
}

// ---- 3. Brows up on Wide Eyes -----------------------------------------------------------------------------------------
// Close on his face. WRONG on "lifting": hot red, his brows shoot up as high as they go, red arrows fly off them and red
// brackets ride up: FOREHEAD DOING THE WORK. RIGHT on "Keep": cool cyan, brows back down inside cyan brackets that lock
// on and stay still, eyes wide with the upper lids glowing cyan: BROWS STILL, EYES WIDE; a fingertip dot on each brow.
const EYES = { x: 540, y: 1000, s: 3.4 };
function eyes(c, img, t) {
  const t0 = startOf(eyes), wrong = t >= LIFT && t < KEEP, right = t >= KEEP;
  stage(c, t, wrong ? 'hot' : right ? 'cool' : 'pop', [540, 900]);
  const face = wrong ? { brows: 'high', kind: 'wide', mouth: 'o' } : right ? { brows: 'flat', kind: 'wide', mouth: 'flat' }
    : { brows: 'flat', mouth: 'flat' };
  bro(c, t, { ...EYES, s: EYES.s * punch(t), face, shake: wrong ? 2 : 0 }, {
    arrows: wrong ? 1 : 0, flush: wrong ? 0.5 : 0,
    brackets: wrong ? { k: 1, lift: 14, color: RED_LINE } : right ? { k: clamp((t - KEEP) / 0.3), color: CYAN } : null,
    lids: right ? smooth(t, OPEN - 0.3, OPEN) : 0, dots: right ? clamp((t - KEEP - 0.25) / 0.2) : 0,
  });
  if (t < LIFT) slamWords(c, 'WIDE EYES', t, t0, { y: 300, size: 110, box: WHITE });
  stamp(c, t, LIFT, false, { out: KEEP });
  stamp(c, t, KEEP, true);
  mark(c, t, FOREHEAD_X, 'FOREHEAD DOING THE WORK', false, { out: KEEP, size: 70 });
  mark(c, t, OPEN, 'BROWS STILL, EYES WIDE', true, { size: 70 });
  if (t >= KEEP + 0.3) hudTag(c, [540, 520], 'FINGERTIP ON EACH BROW', CYAN, 32);
  chip(c, t, [[FOREHEAD_X + 0.1, 'FRONTALIS']], { x: 540, y: 520, out: KEEP });
  chip(c, t, [[OPEN + 0.1, 'WIDE EYES · UPPER EYELIDS']], { x: 540, y: 1660 - 210 });
}

// ---- 4. All three are in FaceRep --------------------------------------------------------------------------------------
// Rep (the app's icon come alive) jumps in on purple-pink, the scan line sweeps over him once more (the rulebook's
// rule 4), FACEREP, and a list: MEWING and WIDE EYES ticked, #1 left dark with a question mark (never a lock: a lock
// reads as Premium).
function app(c, img, t) {
  const t0 = V['n-4'];
  stage(c, t, 'pop', [540, 560]);
  castPen(c);
  const k = clamp((t - t0) / 0.3), hop = Math.abs(Math.sin((t - t0) * 2 * Math.PI)) * 36;
  repStand(c, { x: 540, y: 560 - hop, size: 330 * eb(k), eyes: 'open', arms: 'up', legs: 'jump' });
  const y = mix(330, 800, eo((t - ICON) / 0.6));
  if (t >= ICON && t < ICON + 0.85) scanLine(c, y, { alpha: 1 - smooth(t, ICON + 0.6, ICON + 0.85) });
  slamWords(c, 'FACEREP', t, ICON + 0.1, { y: 880, size: 120, box: WHITE });
  row(c, t, ROW1, 'MEWING', 'ok', 290, 1060);
  row(c, t, ROW2, 'WIDE EYES', 'ok', 290, 1180);
  row(c, t, ROW3, '#1', 'q', 290, 1300);
  appIcon(c, img.icon, 360, 1430, 56, eb((t - ICON) / 0.3));
  if (t >= ICON) hudTag(c, [560, 1430], 'FACEREP SCAN', CYAN, 30);
}

// ---- 5. Clenching full force ------------------------------------------------------------------------------------------
// WRONG on "full": hot red, Brody grits his teeth, red, the anger mark, a hard shake and sweat; his masseters bunch up
// hot red at both jaw corners and the meter slams to 100%: FULL FORCE. RIGHT on "half": cool cyan, lips closed and
// calm, the muscles ease and the meter drops to 50%: ABOUT HALF YOUR STRENGTH.
// Placed so his lower chin line (bust y 179, k 0) stays above the captions (y 1507) even at the punch-in (1.07x) and
// the shake: 1040 + 179 x 2.35 x 1.07 + 5 = 1496. At y 1135, s 2.6 it ran through them (y 1500-1601, measured).
const JAW = { x: 450, y: 1040, s: 2.35 };
function clench(c, img, t) {
  const t0 = startOf(clench), full = t >= FULL && t < HALF, half = t >= HALF;
  stage(c, t, half ? 'cool' : 'hot', [450, 1100]);
  const face = half ? { brows: 'flat', lid: 0.12, mouth: 'flat' } : { brows: 'angry', lid: full ? 0.32 : 0.15, mouth: 'flat' };
  const jk = half ? 0.5 + 0.06 * Math.sin((t - HALF) * 6) : full ? 0.85 + 0.15 * Math.sin(t * 30) : 0.3;
  const b = bro(c, t, { ...JAW, s: JAW.s * punch(t), face, shake: full ? 7 : 0 },
    { grit: half ? 0 : 1, flush: full ? 1 : 0, vein: full ? 1 : 0, jaw: { k: jk, alpha: clamp((t - t0) / 0.25) } });
  if (full) { castPen(c); sweat(c, b.x, b.y - 60, t, 130, 6); }
  meter(c, half ? mix(1, 0.5, eo((t - HALF) / 0.3)) : eo((t - FULL) / 0.12), half ? CYAN : RED_LINE, t < FULL ? 0 : eb((t - FULL) / 0.18));
  stamp(c, t, FULL, false, { out: HALF });
  stamp(c, t, HALF, true);
  if (t < FULL) slamWords(c, 'JAW CLENCH', t, t0, { y: 300, size: 110, box: WHITE });
  mark(c, t, FULL, 'FULL FORCE', false, { out: HALF, size: 96 });
  mark(c, t, HALF, 'ABOUT HALF YOUR STRENGTH', true, { size: 70 });
  chip(c, t, [[t0 + 0.25, 'JAW CLENCH · MASSETER']], { x: 540, y: 1455 });
}

// ---- 6. Light burn fine, pain not -------------------------------------------------------------------------------------
// "A light burn is fine": warm yellow, Brody steady, the masseters glow soft yellow: LIGHT BURN. "Pain is not": dark
// red, he winces (eyes shut, teeth gritted), the joints in front of his ears flash red with a jolt and a record
// scratch (the beat stops): PAIN. "Jaw hurts or clicks?": JAW HURTS?, a CLICK! burst at his jaw. "Skip it": cool cyan,
// he relaxes, a SKIP IT button slams in and the beat comes back.
function clickBurst(c, t, at, x, y) {
  if (t < at) return;
  const k = eb((t - at) / 0.2), n = 12;
  c.save();
  c.translate(x, y);
  c.rotate(-0.15);
  c.scale(k, k);
  c.beginPath();
  for (let i = 0; i <= n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? 62 : 108;
    c.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r);
  }
  c.closePath();
  c.fillStyle = YELLOW;
  c.strokeStyle = INK;
  c.lineWidth = 8;
  c.lineJoin = 'round';
  c.fill();
  c.stroke();
  c.font = '62px Anton';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = INK;
  c.fillText('CLICK!', 0, 4);
  c.restore();
}
function skipButton(c, t, at, x, y) {
  const pop = slam(t, at);
  if (!pop) return;
  c.save();
  c.translate(x, y);
  c.scale(pop, pop);
  c.font = '92px Anton';
  const w = c.measureText('SKIP IT').width + 210;
  c.fillStyle = WHITE;
  c.shadowColor = 'rgba(0, 0, 0, 0.35)';
  c.shadowBlur = 24;
  c.beginPath();
  c.roundRect(-w / 2, -66, w, 132, 66);
  c.fill();
  c.shadowColor = 'transparent';
  c.fillStyle = INK;
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText('SKIP IT', -w / 2 + 58, 5);
  const gx = w / 2 - 128; // the skip glyph: two triangles and a bar
  c.beginPath();
  for (const dx of [0, 34]) { c.moveTo(gx + dx, -30); c.lineTo(gx + dx + 34, 0); c.lineTo(gx + dx, 30); c.closePath(); }
  c.rect(gx + 70, -30, 11, 60);
  c.fill();
  c.restore();
}
function pain(c, img, t) {
  const t0 = V['n-6'], hurt = t >= PAIN && t < SKIP, skip = t >= SKIP;
  stage(c, t, skip ? 'cool' : hurt ? 'dark' : 'warm', [450, 1100]);
  const face = skip ? { brows: 'flat', mouth: 'smile', lid: 0.1 } : hurt ? { brows: 'worried', kind: 'closed', mouth: 'flat' }
    : { brows: 'flat', lid: 0.15, mouth: 'flat' };
  const burn = smooth(t, BURN, BURN + 0.3) * (hurt || skip ? 0 : 1);
  const b = bro(c, t, { ...JAW, s: JAW.s * punch(t), face, shake: hurt ? 3 + 6 * jolt(t) : 0 }, {
    grit: hurt ? 1 : 0, jaw: skip ? null : { k: hurt ? 0.7 : 0.35 + 0.05 * Math.sin((t - t0) * 5), glow: burn },
    joint: hurt ? 1 : 0,
  });
  if (hurt) { // one red flash and three bolts from the joint on "Pain"
    const [x, y] = S(b, [94, 14]), hit = 1 - clamp((t - PAIN) / 0.35), g = c.createRadialGradient(x, y, 0, x, y, 260);
    g.addColorStop(0, rgba(RED_RGB, 0.6 * hit + 0.15));
    g.addColorStop(1, rgba(RED_RGB, 0));
    c.fillStyle = g;
    c.fillRect(x - 260, y - 260, 520, 520);
    for (const a of [-0.7, 0, 0.7]) {
      const pts = [[x, y]];
      for (let i = 1; i <= 4; i++) pts.push([x + Math.cos(a) * 40 * i + (i % 2 ? 14 : -14), y + Math.sin(a) * 40 * i]);
      neon(c, pts, { color: '#FFE14D', width: 8, blur: 14, alpha: 0.5 + 0.5 * Math.abs(Math.sin(t * 25)) });
    }
  }
  if (hurt) clickBurst(c, t, CLICKS, ...S(b, [146, -52])); // up and out from his right jaw joint
  if (!skip && !hurt) stamp(c, t, BURN, true);
  if (hurt) stamp(c, t, PAIN, false);
  if (skip) stamp(c, t, SKIP, true);
  mark(c, t, BURN, 'LIGHT BURN: FINE', true, { out: PAIN, size: 84 });
  mark(c, t, PAIN, 'PAIN: NOT FINE', false, { out: HURTS, size: 84 });
  slamWords(c, 'JAW HURTS?', t, HURTS, { y: 375, size: 104, box: RED_LINE, color: WHITE, alpha: skip ? 0 : 1 });
  skipButton(c, t, SKIP, 540, 375);
  chip(c, t, [[HURTS + 0.15, 'JAW PROBLEM? ASK A DOCTOR OR DENTIST']], { x: 540, y: 1455, size: 28 });
}

// ---- 7. The end card (021's) with Brody soft behind --------------------------------------------------------------------
// Brody (k 0, smiling) drawn once into a picture-sized canvas; endCard blurs its edges. The last 0.3 s fade into the
// cover.
let BRODY_PIC = null;
function brodyPic() {
  if (!BRODY_PIC) {
    BRODY_PIC = Object.assign(document.createElement('canvas'), { width: 864, height: 1536 });
    const bc = BRODY_PIC.getContext('2d');
    brody(bc, { x: 432, y: 800, s: 2.45, face: { mouth: 'smile', brows: 'cocky', lid: 0.1 }, ...BRO });
  }
  return BRODY_PIC;
}
function card(c, img, t) {
  const t0 = V['n-7'];
  endCard(c, t, img.icon, brodyPic(), { cardAt: W('n-7', 2), wordsAt: t0 + 0.4 });
  // slamWords' slam, but popping from 1.15 instead of 1.35: the question is 888 px wide, and at 1.35 it ran past both
  // edges of the frame (1199 px); at 1.15 it's 1021 px.
  if (t < t0) return;
  const p = (t - t0) / 0.18, jolt = p < 1 ? Math.sin((t - t0) * 90) * 8 * (1 - clamp(p)) : 0;
  bigWords(c, 'WHICH ONE WERE YOU MAKING?', { x: 540 + jolt, y: 300, size: 74, color: INK, box: YELLOW, pop: 1.15 - 0.15 * eo(p) });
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
const CAPTION = { y: 1550, size: 86 };

function frame(c, t, img) {
  const i = shotAt(t), [at, shot] = SHOTS[i];
  c.fillStyle = INK;
  c.fillRect(0, 0, 1080, 1920);
  c.imageSmoothingQuality = 'high';
  castPen(c);
  const j = 14 * jolt(t);
  c.save();
  if (j) c.translate(j * Math.sin(t * 97), j * 0.7 * Math.cos(t * 83));
  shot(c, img, t);
  c.restore();
  vignette(c, 0.25);
  if (i > 0) flash(c, t - at); // a white flash on each cut, none on the cover
  const snap = SNAPS.findLast((a) => t >= a);
  if (snap !== undefined && snap > at) flash(c, t - snap); // and on each snap inside a shot
  caption(c, CAPS, t, CAPTION);
}

// ---- For reels/check.mjs: the shot and where Brody's eyes, brows and mouth are on screen ------------------------------
const PARTS = { eyes: [-62, -18, 62, 14], brows: [-74, -62, 74, -22], mouth: [-34, 72, 34, 106] };
function boxes(b, sfx = '') {
  return Object.fromEntries(Object.entries(PARTS).map(([k, [x0, y0, x1, y1]]) => [k + sfx, [...S(b, [x0, y0]), ...S(b, [x1, y1])]]));
}
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i], end = shotEnd(i), k = punch(t);
  let face = {};
  if (shot === hook) face = boxes(HOOK);
  else if (shot === mewing) face = boxes({ ...MEW, s: MEW.s * k });
  else if (shot === eyes) face = boxes({ ...EYES, s: EYES.s * k });
  else if (shot === clench || shot === pain) face = boxes({ ...JAW, s: JAW.s * k });
  else if (shot === card) face = boxes({ x: (1080 - 670) / 2 + 432 * (670 / 864), y: 230 + 800 * (670 / 864), s: 2.45 * (670 / 864) });
  return { shot: shot.name, start, end, face };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: [], // no pictures: Brody and everything else is drawn in code (the icon is reels/assets/icon.png)
  stills: [0, W('n-1', 3) + 0.3, V['n-2'] + 0.3, HARD + 0.3, RESTING + 0.4, EVEN + 0.35, V['n-3'] + 0.3, LIFT + 0.5, FOREHEAD_X + 0.4,
    KEEP + 0.4, OPEN + 0.4, ICON + 0.2, ROW3 + 0.3, V['n-5'] + 0.4, FULL + 0.3, HALF + 0.4, BURN + 0.4, PAIN + 0.15,
    CLICKS + 0.3, SKIP + 0.3, V['n-7'] + 0.3, W('n-7', 2) + 0.5, REEL_SECONDS - 0.4, REEL_SECONDS - 0.05].map(round2),
  // For page/sound.js: a hit on the cover, each number card and each WRONG; a whoosh into every other cut; a ding on
  // each RIGHT, the icon and the App Store card; a tick on "clicks"; a record scratch on "Pain", the beat quiet until
  // "Skip".
  cues: {
    hits: [0, V['n-2'], V['n-3'], V['n-5'], HARD, LIFT, FULL, SKIP],
    cuts: [W('n-2', 1), W('n-3', 1), V['n-4'], W('n-5', 3), V['n-6'], V['n-7']],
    dings: [RESTING, KEEP, ICON, ROW1, ROW2, HALF, BURN, W('n-7', 2)],
    ticks: [CLICKS],
    scratches: [PAIN],
    quiet: [[PAIN, SKIP]],
    end: END('n-7') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
