// What reels 025-029 share (13 Dec, round 3), so each reel.js keeps only its shots: the voice timing, the camera on a
// picture, the darker grade and vignette, titles that slam in, the hold timer or rep counter beside the title, the
// tongue inside the mouth X-ray lens (021's, on his profile), the end card (021's: ON THE APP STORE and the store
// card), the loop back into the cover, and the face boxes that reels/check.mjs compares with the words.
// Nothing here draws a person: his face always comes from his pictures.

import { words as bigWords } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, camera, clamp, easeBack, easeOut, popIn, storeCard, toScreen } from '/page/explain.js';
import { catmull } from '/page/scanfx/muscle.js';
import { rgba } from '/page/scanfx/xray.js';
import { tongueTop } from '/page/xray.js';
export { tongueTop };

export const APP_NAME = 'FaceRep: Looksmax Face Workout';
export const INK = '#0B0D10', WHITE = '#FFFFFF';
export const RED_RGB = [255, 90, 79], YELLOW_RGB = [255, 210, 51], GREY_RGB = [150, 160, 172];
export const GRADE = 'contrast(1.14) saturate(1.1) brightness(0.86)'; // scanfx's darker look, as in 021-024
export const eo = (x) => easeOut(clamp(x)), eb = (x) => easeBack(clamp(x));
export const mix = (a, b, k) => a + (b - a) * k;
export const smooth = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
export const round2 = (x) => Math.round(x * 100) / 100;

// ---- Timing ---------------------------------------------------------------------------------------------------------
// The clips one after another from `start`, `gap` apart (plus after[id] more after a clip), each clip's words from
// WORDS (reels/words.mjs). seconds: the last word, then `hold` before the loop (P: 1 to 1.5 s, so the end never
// looks cut off).
export function timing(WORDS, { start = 0.15, gap = 0.18, after = {}, hold = 1.3 } = {}) {
  const V = {};
  Object.keys(WORDS).reduce((at, id) => { V[id] = at; return at + WORDS[id].at(-1)[2] + gap + (after[id] ?? 0); }, start);
  const W = (id, i) => V[id] + WORDS[id][i][1]; // when word i of clip id starts
  const END = (id) => V[id] + WORDS[id].at(-1)[2];
  const last = Object.keys(WORDS).at(-1);
  return { V, W, END, seconds: round2(END(last) + hold) };
}

// ---- Pictures and cameras -------------------------------------------------------------------------------------------
// view(w, h, x, y, z): a w x h picture z times closer than "fills the frame", centred on its point (x, y) but never
// past its edges. sx: the frame point it centres on (270 or 810 for half a split frame).
export function view(w, h, x, y, z = 1, { sx = 540, half = 540 } = {}) {
  const k = (1080 / w) * z, hw = half / k, hh = 960 / k;
  return { fx: clamp(x, hw, w - hw), fy: clamp(y, hh, h - hh), sx, k };
}
export const picture = (c, pic, cam, filter = GRADE) => camera(c, cam, () => {
  c.filter = filter;
  c.drawImage(pic, 0, 0);
  c.filter = 'none';
});
export function vignette(c, dark = 0.55) {
  const g = c.createRadialGradient(540, 900, 420, 540, 960, 1300);
  g.addColorStop(0, 'rgba(3, 5, 9, 0)');
  g.addColorStop(1, `rgba(3, 5, 9, ${dark})`);
  c.fillStyle = g;
  c.fillRect(-300, -300, 1680, 2520); // past the frame, so a push or a tip never leaves an edge undarkened
}

// A title in a box that slams in at `at` (1.35x to 1x in 0.18 s with a small shake), tilted rot degrees
// (counterclockwise).
export function slamWords(c, str, t, at, { x = 540, y = 330, size = 118, box = YELLOW, color = INK, rot = 0, alpha = 1 } = {}) {
  if (t < at || alpha <= 0) return;
  const p = (t - at) / 0.18, jolt = p < 1 ? Math.sin((t - at) * 90) * 8 * (1 - clamp(p)) : 0;
  c.save();
  c.translate(x + jolt, y);
  c.rotate((-rot * Math.PI) / 180);
  bigWords(c, str, { x: 0, y: 0, size, color, box, pop: 1.35 - 0.35 * eo(p), alpha });
  c.restore();
}

// A dial beside the title: a dark disc, a ring that fills (fill 0 to 1), a big number and a small line under it (a
// hold timer: '12', 'HOLD'; a rep counter: '7/10', 'REPS'). A kick of scale when the number changes (changedAt) and
// one yellow burst when it is done (doneAt).
export function dial(c, t, { x = 948, y = 300, r = 82, big, small, fill, changedAt = null, doneAt = null, color = CYAN, at = -1 }) {
  if (t < at) return;
  const since = doneAt == null ? -1 : t - doneAt;
  if (since >= 0 && since < 0.45) {
    const k = easeOut(since / 0.45);
    c.save();
    c.strokeStyle = c.shadowColor = YELLOW;
    c.shadowBlur = 22;
    c.globalAlpha = 1 - k;
    c.lineWidth = 12 * (1 - k) + 2;
    c.beginPath();
    c.arc(x, y, r + 90 * k, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  }
  const kick = changedAt == null ? 0 : 1 - clamp((t - changedAt) / 0.12);
  const grow = eb((t - at) / 0.25);
  if (grow <= 0.02) return;
  c.save();
  c.translate(x, y);
  c.scale(grow * (1 + 0.08 * kick), grow * (1 + 0.08 * kick));
  c.fillStyle = 'rgba(6, 16, 28, 0.84)';
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fill();
  c.lineWidth = 12;
  c.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  c.beginPath();
  c.arc(0, 0, r - 12, 0, Math.PI * 2);
  c.stroke();
  if (fill > 0) {
    c.strokeStyle = c.shadowColor = color;
    c.shadowBlur = 14;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(0, 0, r - 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(fill));
    c.stroke();
    c.shadowBlur = 0;
  }
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = WHITE;
  c.font = `${Math.round(r * 0.78)}px Anton`;
  c.fillText(big, 0, -r * 0.12, r * 1.5);
  c.font = `bold ${Math.round(r * 0.26)}px Menlo, "SF Mono", monospace`;
  c.fillStyle = color;
  c.fillText(small, 0, r * 0.48);
  c.restore();
}
// n reps spread over [a, b]: { n: reps started (0..n), k: 0 → 1 → 0 inside the current rep, changedAt }.
export function reps(t, a, b, n) {
  const x = clamp((t - a) / (b - a)) * n, i = Math.min(n - 1, Math.floor(x));
  const started = t < a ? 0 : Math.min(n, i + 1);
  return { n: started, k: t < a || t >= b ? 0 : Math.sin(Math.PI * (x - i)), changedAt: started ? a + ((started - 1) / n) * (b - a) : null };
}

// ---- The mouth X-ray on his profile (02-straight, 720 x 1280; page/xray.js's points, 021's look) -------------------
export const MOUTH = [494, 566]; // the lens's centre
const ROOF = [[548, 553], [530, 542], [506, 534], [476, 531], [446, 535], [419, 543], [396, 555]];
const TOP_TEETH = [546, 545], LOW_TEETH = [544, 569];
const UNDER = [[390, 630], [430, 612], [465, 608], [498, 605], [523, 597], [539, 588]];
const line = (c, pts) => { c.beginPath(); c.moveTo(...pts[0]); for (const p of pts.slice(1)) c.lineTo(...p); };
// tongueTop(tip, body) is page/xray.js's: tip and body each 0 (low) to 1 (up, flat under the roof, the tip just behind
// the top teeth). tip 1 with body 0 is the tongue press: only the front up.
// The inside of the lens (P: picture px to screen, s: screen px per picture px): the tongue, red while low and cyan
// once up; edge: the colour of its top edge instead (grey for "neither moves bone"); front / back: a glow on the
// front or the back half (0 to 1); dim: everything fainter.
export function mouthInside(cc, P, s, { tip, body, front = 0, back = 0, edge = null, dim = 0 }) {
  const top = catmull(tongueTop(tip, body).map(P), 6), under = catmull(UNDER.map(P), 6), up = Math.max(tip, body);
  cc.save();
  cc.globalAlpha *= 1 - 0.55 * dim;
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
  cc.strokeStyle = edge ?? (up > 0.5 ? CYAN : RED_LINE);
  cc.lineWidth = 7 * s;
  line(cc, top);
  cc.stroke();
  for (const [part, k] of [[top.slice(0, Math.ceil(top.length / 3)), front], [top.slice(Math.floor(top.length / 2)), back]]) {
    if (k <= 0) continue;
    cc.strokeStyle = rgba(YELLOW_RGB, clamp(k));
    cc.shadowColor = YELLOW;
    cc.shadowBlur = 18;
    cc.lineWidth = 12 * s;
    line(cc, part);
    cc.stroke();
    cc.shadowBlur = 0;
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
  cc.restore();
}

// ---- The end card (021's) -------------------------------------------------------------------------------------------
// The pale blue studio gradient, his face from `pic` big and soft-edged behind, ON THE APP STORE (slams in at
// wordsAt) and the store card (pops in at cardAt), a little left of the middle and 92% size, so its GET button stays
// out of the Reels buttons on the right.
const FADED = new Map();
export function endCard(c, t, icon, pic, { cardAt, wordsAt, top = 230, words = 'ON THE APP STORE' }) {
  const g = c.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, 'rgb(211, 223, 241)');
  g.addColorStop(1, 'rgb(180, 198, 227)');
  c.fillStyle = g;
  c.fillRect(0, 0, 1080, 1920);
  if (!FADED.has(pic)) { // his picture at 62% of the frame inside a blurred oval, made once
    const pw = pic.naturalWidth || pic.width, ph = pic.naturalHeight || pic.height;
    const w = Math.round(1080 * 0.62), h = Math.round((w * ph) / pw);
    const f = Object.assign(document.createElement('canvas'), { width: w, height: h }), fc = f.getContext('2d');
    fc.drawImage(pic, 0, 0, w, h);
    const m = Object.assign(document.createElement('canvas'), { width: w, height: h }), mc = m.getContext('2d');
    mc.filter = 'blur(40px)';
    mc.fillStyle = WHITE;
    mc.beginPath();
    mc.ellipse(w / 2, (180 + h - 120) / 2, (w - 120) / 2, (h - 300) / 2, 0, 0, Math.PI * 2);
    mc.fill();
    fc.globalCompositeOperation = 'destination-in';
    fc.drawImage(m, 0, 0);
    FADED.set(pic, f);
  }
  const f = FADED.get(pic);
  c.drawImage(f, (1080 - f.width) / 2, top);
  c.save();
  c.translate(500, 1330);
  c.scale(0.92, 0.92);
  c.translate(-540, -1330);
  storeCard(c, icon, { y: 1330, pop: popIn(t, cardAt, 0.4), name: APP_NAME });
  c.restore();
  slamWords(c, words, t, wordsAt, { y: 1130, size: 96, box: INK, color: WHITE });
}

// ---- The loop -------------------------------------------------------------------------------------------------------
// Wraps a reel's frame(c, t, img): in the last `fade` seconds the frame fades into the cover (frame 0), so the replay
// starts where it ended (023's LOOP).
export function looped(frame, seconds, fade = 0.3) {
  let cover = null;
  return (c, t, img) => {
    c.save();
    frame(c, t, img);
    const back = clamp((t - (seconds - fade)) / fade);
    if (back > 0) {
      if (!cover) {
        cover = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 });
        frame(cover.getContext('2d'), 0, img);
      }
      c.globalAlpha = back;
      c.drawImage(cover, 0, 0);
    }
    c.restore();
  };
}

// ---- For reels/check.mjs --------------------------------------------------------------------------------------------
// Face boxes on screen: spots { eyes: [x0, y0, x1, y1], ... } in picture px, through the camera.
export function faceBoxes(cam, spots, suffix = '') {
  const out = {};
  for (const [k, [x0, y0, x1, y1]] of Object.entries(spots)) out[k + suffix] = [...toScreen([x0, y0], cam), ...toScreen([x1, y1], cam)];
  return out;
}
// His profile (02-straight): the eye, the brow and the lips (picture px, read off a 25 px grid).
export const PROFILE_SPOTS = { eye: [478, 412, 540, 448], brow: [462, 388, 545, 412], mouth: [528, 543, 580, 590] };
// His front picture (01-front, 864 x 1536): both eyes, both brows and the mouth.
export const FRONT_SPOTS = { eyes: [250, 535, 615, 605], brows: [205, 480, 670, 548], mouth: [330, 790, 540, 870] };
