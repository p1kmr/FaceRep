// "Fish face, level 2" (script.md, scripts-11-15.md script 14), about 22.6 s with the estimated voice: fish face is
// level one (suck your cheeks in, pucker, hold five); Smiling Fish is level two (keep the fish face and smile, corners
// up); that's two muscles at once, the buccinator inside the cheeks and the zygomaticus that lifts the smile.
// Two pictures, both made on the Mac on 14 Dec as edits of 01-front (prompts in script.md): 02-fish for level one, and
// 03-smiling-fish (made from that fish face) from "smile" on: a cut on the word, not a fade. Nothing is painted on his face.
// Render on the Mac: node reels/render.mjs reels/028-fish-level-2 --stills
// Check here: node reels/check.mjs reels/028-fish-level-2
// Voice: voice.json (Gemini Puck), made on the Mac. WORDS below are ESTIMATES (about 3 words a second); after the
// voice is made, node reels/words.mjs reels/028-fish-level-2 measures it: paste its lines over WORDS.

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, clamp, endAtCuts, fontsReady, toScreen } from '/page/explain.js';
import { barTimes, landmarks } from '/page/scanfx/mesh.js';
import { hudTag, readout } from '/page/scanfx/hud.js';
import { lens } from '/page/scanfx/lens.js';
import { muscle } from '/page/scanfx/muscle.js';
import { sweep } from '/page/scanfx/sweep.js';
import { rgba, xrayPicture } from '/page/scanfx/xray.js';
import { INK, WHITE, YELLOW_RGB, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { picture, view, vignette } from '/page/kit/camera.js';
import { slamWords } from '/page/kit/titles.js';
import { dial } from '/page/kit/dial.js';
import { endCard } from '/page/kit/endcard.js';
import { looped } from '/page/kit/loop.js';
import { faceBoxes, mirror } from '/page/kit/spots.js';

await fontsReady();

// ---- Timing (measured from the voice by reels/words.mjs) --------------------------------------------------------------
const WORDS = {
  'n-1': [["You",0,0.19],["know",0.19,0.4],["fish",0.4,0.62],["face.",0.62,0.93],["This",1.34,1.55],["is",1.55,1.7],["level",1.7,2.03],["two.",2.03,2.21]],
  'n-2': [["Level",0.06,0.32],["one:",0.32,0.53],["suck",0.98,1.2],["your",1.2,1.42],["cheeks",1.42,1.7],["in,",1.7,1.85],["pucker",2.02,2.32],["your",2.32,2.5],["lips.",2.5,2.67],["Hold",3.12,3.29],["five.",3.29,3.53]],
  'n-3': [["Level",0.06,0.42],["two:",0.42,0.61],["keep",0.96,1.24],["the",1.24,1.61],["fish",1.61,1.89],["face,",1.89,2.3],["and",2.3,2.54],["smile.",2.54,2.98],["Corners",3.36,3.63],["up.",3.63,3.74]],
  'n-4': [["That's",0.12,0.36],["two",0.36,0.54],["muscles",0.54,0.92],["at",0.92,1.07],["once:",1.07,1.37],["inside",1.64,2.1],["your",2.1,2.31],["cheeks,",2.31,2.58],["and",2.88,3],["the",3,3.12],["ones",3.12,3.32],["that",3.32,3.46],["lift",3.46,3.59],["your",3.59,3.73],["smile.",3.73,3.95]],
  'n-5': [["Smiling",0.06,0.42],["Fish",0.42,0.62],["is",0.62,0.76],["in",0.76,0.9],["FaceRep.",0.9,1.34],["Did",1.79,1.97],["you",1.97,2.14],["laugh",2.14,2.38],["on",2.38,2.52],["the",2.52,2.7],["first",2.7,2.93],["try?",2.93,3.11]],
};
// After "Hold five." the hold runs on 1.5 s more, so the count of 5 has room.
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-2': 1.5 }, hold: 1.3 });
const LOOP = 0.3;

// ---- Points on both pictures (864 x 1536, read off a 25 px grid on 14 Dec 2026) ------------------------------------
// 02-fish and 03-smiling-fish are edits of 01-front, so his head is the same size and in the same place on both (the
// middle of his face is x 433: mirror() from page/kit/spots.js fits both). 02-fish is 028's own fish face now, not
// 023's, so it has its own scan dots here; page/kit/spots.js FISH_LM stays 023's. The scan dots, in FISH_LM's order:
// eyes, brows, forehead, nose bridge and tip, mouth corners, upper and lower lip, chin, cheek edges, cheek hollows, jaw.
const FISH_LM_028 = [[308, 566], [558, 566], [300, 512], [565, 512], [433, 450], [433, 630], [433, 715], [352, 840],
  [516, 840], [433, 808], [433, 895], [433, 1005], [192, 760], [675, 760], [285, 800], [581, 800], [255, 905], [611, 905]];
// The buccinator (inside the cheek, from the mouth corner back) on his right side of 02-fish, and the lens on it;
// mirror() for the other side.
const BUCC_FISH = [[[350, 842], [310, 838], [270, 834], [235, 834]], [26, 34, 36, 30]];
const LENS_FISH = [290, 835];
// His eyes, brows and mouth on 02-fish, for the check.
const FISH_SPOTS = { eyes: [250, 542, 610, 595], brows: [205, 478, 660, 530], mouth: [350, 795, 519, 904] };
// 03-smiling-fish: CORNERS, his mouth corners, curving up; LM_03 the scan dots (FISH_LM's order); the buccinator and
// the zygomaticus (cheekbone down to the mouth corner) on his right side, and the lens on both.
const CORNERS = [[325, 812], [547, 812]];
const LM_03 = [[308, 568], [558, 568], [300, 512], [565, 512], [433, 450], [433, 630], [433, 715], [325, 812], [547, 812],
  [433, 800], [433, 880], [433, 1005], [192, 760], [675, 760], [270, 780], [596, 780], [255, 905], [611, 905]];
const BUCC_03 = [[[322, 814], [290, 812], [258, 812], [235, 815]], [20, 26, 27, 23]];
const ZYGO_03 = [[[240, 690], [282, 752], [320, 808]], [18, 22, 18]];
const LENS_03 = [280, 780];
const SPOTS_03 = { eyes: [250, 545, 610, 595], brows: [205, 482, 660, 530], mouth: [322, 790, 550, 888] };

// ---- Cameras (both pictures 864 wide: k = 1.25 x zoom) ---------------------------------------------------------------
// One camera for both pictures, so his face keeps its size and place across the cut on "smile".
const fish = (t0, t, z0, z1, y = 740, dur = 4) => view(864, 1536, 433, y, mix(z0, z1, eo((t - t0) / dur)));
const SMILE_AT = () => W('n-3', 7); // the cut to 03-smiling-fish, on the word smile
const CAMS = {
  hook: (t) => fish(0, t, 1.0, 1.06, 768),
  level1: (t) => fish(V['n-2'], t, 1.2, 1.28, 740, 5),
  level2: (t) => fish(V['n-3'], t, 1.2, 1.28, 740, 5), // the same move on both sides of the cut
  both: (t) => fish(V['n-4'], t, 1.2, 1.28, 740, 5),
};
// ---- Shots ----------------------------------------------------------------------------------------------------------
const SHOTS = [[0, hook], [V['n-2'], level1], [V['n-3'], level2], [V['n-4'], both], [V['n-5'], card]];
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);

// 1. The hook and cover: his fish face, the scanner bar running down with the X-ray above it; FISH FACE (yellow) and
// the LEVEL 2 badge (white, tipped). On "level two" the badge slams again and LEVEL UP types in.
const BAR = { at: -0.55, dur: 1.25, y0: -40, y1: 2000 };
function hook(c, img, t) {
  const pic = img['02-fish'], cam = CAMS.hook(t), P = (q) => toScreen(q, cam);
  picture(c, pic, cam);
  const barY = BAR.y0 + ((BAR.y1 - BAR.y0) * (t - BAR.at)) / BAR.dur, xa = 1 - smooth(t, 0.5, 1.1);
  if (xa > 0) sweep(c, barY, (cc) => { cc.globalAlpha = xa; xrayPicture(cc, pic, cam); cc.globalAlpha = 1; }, clamp(1 - (t - 0.6) / 0.2));
  const pts = FISH_LM_028.map(P);
  landmarks(c, pts, t, barTimes(pts, BAR), 0.9 * (1 - smooth(t, 2.0, 2.8)));
  vignette(c);
  slamWords(c, 'FISH FACE,', t, -0.3, { y: 345, size: 112 });
  const again = W('n-1', 6);
  slamWords(c, 'LEVEL 2', t, t < again ? -0.3 : again, { y: 482, size: 92, box: WHITE, rot: -0.06 });
  readout(c, [70, 1250], 'LEVEL UP ▶', t, again, { size: 40, cps: 30, color: YELLOW });
}

// 2. Level one: fish face with an X-ray lens on each cheek, the buccinator pulling in; the hold timer counts 1 to 5
// sped up (its speed shown under it, so it doesn't read as real seconds), the lens rings fill with it.
const HOLD_FROM = () => W('n-2', 9), HOLD_TO = () => V['n-3'] - 0.15;
function level1(c, img, t) {
  const t0 = V['n-2'], lt = t - t0, pic = img['02-fish'], cam = CAMS.level1(t), s = cam.k, P = (q) => toScreen(q, cam);
  picture(c, pic, cam);
  const a = HOLD_FROM(), b = HOLD_TO(), hold = clamp((t - a) / (b - a));
  const k = eo((t - W('n-2', 2)) / 0.4) * (0.85 + 0.15 * Math.sin(lt * 20));
  [BUCC_FISH[0], mirror(BUCC_FISH[0])].forEach((line, i) => lens(c, P(i === 0 ? LENS_FISH : mirror([LENS_FISH])[0]), 72 * s,
    clamp((lt - 0.2 - 0.1 * i) / 0.4), t + i, {
      show: (cc) => xrayPicture(cc, pic, cam),
      inside: (cc) => muscle(cc, line.map(P), BUCC_FISH[1].map((w) => w * s), k),
      progress: hold, label: null,
    }));
  vignette(c);
  if (lt > 0.6) hudTag(c, [292, 1260], 'BUCCINATOR', RED_LINE, 32);
  if (t >= W('n-2', 6)) hudTag(c, [788, 1260], 'LIPS PUCKERED', CYAN, 32);
  const per = (b - a) / 5, n = t < a ? 0 : Math.min(5, Math.floor((t - a) / per) + 1);
  if (n) dial(c, t, { big: String(n), small: `▶▶ ${(5 / (b - a)).toFixed(1)}X`, fill: hold, changedAt: a + (n - 1) * per,
    doneAt: b - 0.05, at: a - 0.05, color: YELLOW });
  slamWords(c, 'LEVEL 1', t, t0, { y: 300, size: 118 });
  slamWords(c, 'HOLD 5', t, W('n-2', 9), { y: 450, size: 84, box: WHITE });
}

// 3. Level two: keep the fish face and smile. On "smile" it cuts to the Smiling Fish picture (a white flash, no fade):
// yellow up arrows rise beside his mouth corners and the face points sit on the new picture.
function arrowsUp(c, cam, t, on) {
  if (on <= 0) return;
  c.save();
  c.strokeStyle = c.shadowColor = YELLOW;
  c.shadowBlur = 14;
  c.lineWidth = 7;
  c.lineCap = c.lineJoin = 'round';
  CORNERS.forEach(([mx, my], i) => {
    const [x, y] = toScreen([mx + (i ? 32 : -32), my], cam);
    for (let j = 0; j < 2; j++) {
      const ph = (((t * 1.4 + j / 2) % 1) + 1) % 1, yy = y - 20 - 50 * ph;
      c.globalAlpha = on * (1 - ph);
      c.beginPath();
      c.moveTo(x - 16, yy + 14);
      c.lineTo(x, yy);
      c.lineTo(x + 16, yy + 14);
      c.stroke();
    }
  });
  c.restore();
}
function level2(c, img, t) {
  const t0 = V['n-3'], cut = SMILE_AT(), smiled = t >= cut, cam = CAMS.level2(t), P = (q) => toScreen(q, cam);
  picture(c, smiled ? img['03-smiling-fish'] : img['02-fish'], cam);
  if (smiled) landmarks(c, LM_03.map(P), t, LM_03.map((_, i) => cut + i * 0.01), 0.55);
  else landmarks(c, FISH_LM_028.map(P), t, FISH_LM_028.map((_, i) => t0 + i * 0.01), 0.55);
  vignette(c);
  arrowsUp(c, cam, t, smiled ? clamp((t - cut - 0.1) / 0.2) : 0);
  if (smiled) flash(c, t - cut);
  const tag = t >= W('n-3', 8) ? 'CORNERS UP' : t >= W('n-3', 2) ? 'KEEP THE FISH FACE' : null;
  if (tag) hudTag(c, [540, 1290], tag, t >= W('n-3', 8) ? YELLOW : CYAN, 32);
  slamWords(c, 'LEVEL 2', t, t0, { y: 300, size: 118 });
  slamWords(c, 'SMILE', t, cut, { y: 450, size: 84, box: WHITE });
}

// 4. Two muscles at once: a lens on each cheek of the smiling fish face, the buccinator (red, inside the cheek) and the
// zygomaticus (yellow, up to the cheekbone) glowing together.
function both(c, img, t) {
  const t0 = V['n-4'], lt = t - t0, pic = img['03-smiling-fish'], cam = CAMS.both(t), s = cam.k;
  const P = (q) => toScreen(q, cam);
  picture(c, pic, cam);
  const bk = eo((t - W('n-4', 5)) / 0.4) * (0.85 + 0.15 * Math.sin(lt * 18));
  const zk = eo((t - W('n-4', 12)) / 0.4) * (0.85 + 0.15 * Math.sin(lt * 18 + 1));
  const glow = 0.35 + 0.65 * clamp((lt - 0.3) / 0.4);
  [0, 1].forEach((i) => {
    const side = (pts) => (i === 0 ? pts : mirror(pts));
    lens(c, P(side([LENS_03])[0]), 66 * s, clamp((lt - 0.15 - 0.1 * i) / 0.4), t + i, {
      show: (cc) => xrayPicture(cc, pic, cam),
      inside: (cc) => {
        muscle(cc, side(BUCC_03[0]).map(P), BUCC_03[1].map((w) => w * s), Math.max(bk, glow * 0.5));
        muscle(cc, side(ZYGO_03[0]).map(P), ZYGO_03[1].map((w) => w * s), Math.max(zk, glow * 0.5));
      },
      ring: i === 0 ? undefined : YELLOW_RGB,
    });
  });
  vignette(c);
  if (t >= W('n-4', 5)) hudTag(c, [300, 1260], 'INSIDE YOUR CHEEKS', RED_LINE, 32);
  if (t >= W('n-4', 12)) hudTag(c, [780, 1260], 'LIFTS YOUR SMILE', YELLOW, 32);
  slamWords(c, '2 MUSCLES', t, t0 + 0.05, { y: 300, size: 118 });
  slamWords(c, 'AT ONCE', t, W('n-4', 3), { y: 450, size: 84, box: WHITE });
}

// 5. The App Store card (021's) with the Smiling Fish picture soft behind; SMILING FISH on "Smiling". The last 0.3 s fade
// back into the cover (his fish face).
function card(c, img, t) {
  endCard(c, t, img.icon, img['03-smiling-fish'], { cardAt: W('n-5', 4), wordsAt: V['n-5'] + 0.2 });
  slamWords(c, 'SMILING FISH', t, W('n-5', 0), { y: 300, size: 104 });
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ['You know', '*fish face.*', 'This is', '*level two.*'],
  'n-2': ['*Level one:*', 'suck your', '*cheeks in,*', 'pucker your *lips.*', '*Hold five.*'],
  'n-3': ['*Level two:*', 'keep the', '*fish face,*', 'and *smile.*', '*Corners up.*'],
  'n-4': ["That's *two*", '*muscles* at once:', '*inside* your', '*cheeks,* and', 'the ones', 'that *lift*', 'your *smile.*'],
  'n-5': ['*Smiling Fish*', 'is in', '*FaceRep.*', 'Did you', '*laugh* on', 'the *first try?*'],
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
  const smiled = name === 'both' || name === 'card' || (name === 'level2' && t >= SMILE_AT());
  return { shot: name, start, end, face: faceBoxes(cam, smiled ? SPOTS_03 : FISH_SPOTS) };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['02-fish', '03-smiling-fish'],
  stills: [0, 0.5, W('n-1', 6) + 0.3, V['n-2'] + 0.5, HOLD_FROM() + 0.2, HOLD_TO() - 0.1, W('n-3', 2), SMILE_AT() + 0.15, W('n-3', 9) + 0.2,
    END('n-3'), V['n-4'] + 0.5, W('n-4', 12) + 0.3, V['n-5'] + 0.5, W('n-5', 5), REEL_SECONDS - 0.4, REEL_SECONDS - 0.05]
    .map(round2),
  // For page/sound.js: a hit on the cover and each cut with a whoosh into it; a tick on each count of the hold; a ding
  // on "smile" and on the card.
  cues: {
    hits: SHOTS.map(([at]) => at),
    cuts: SHOTS.slice(1).map(([at]) => at),
    dings: [W('n-3', 7), W('n-5', 4)],
    ticks: [0, 1, 2, 3, 4].map((j) => HOLD_FROM() + (j * (HOLD_TO() - HOLD_FROM())) / 5),
    end: END('n-5') + 0.6,
  },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
