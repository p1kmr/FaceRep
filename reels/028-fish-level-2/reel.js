// "Fish face, level 2" (script.md, scripts-11-15.md script 14), about 22.6 s with the estimated voice: fish face is
// level one (suck your cheeks in, pucker, hold five); Smiling Fish is level two (keep the fish face and smile, corners
// up); that's two muscles at once, the buccinator inside the cheeks and the zygomaticus that lifts the smile.
// One picture: 02-fish (023's fish face). The smile is his own pixels moved (page/kit.js bumped(), 023's lift made
// general, with mouth-corner bumps here); nothing is painted on his face. If the stills show it doesn't read as a smile,
// script.md has the prompt for one new picture.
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
import {
  FISH_LM, INK, WHITE, YELLOW_RGB, bumped, dial, endCard, eo, faceBoxes, looped, mirror, mix, movedBy, picture, round2,
  slamWords, smooth, timing, view, vignette,
} from '/page/kit.js';

await fontsReady();

// ---- Timing (ESTIMATES until the Mac measures the voice) ------------------------------------------------------------
const WORDS = {
  'n-1': [["You",0.06,0.3],["know",0.3,0.6],["fish",0.6,0.91],["face.",0.91,1.21],["This",1.43,1.73],["is",1.73,1.92],["level",1.92,2.27],["two.",2.27,2.52]],
  'n-2': [["Level",0.06,0.42],["one:",0.42,0.66],["suck",0.88,1.18],["your",1.18,1.48],["cheeks",1.48,1.89],["in,",1.89,2.08],["pucker",2.2,2.61],["your",2.61,2.91],["lips.",2.91,3.21],["Hold",3.43,3.73],["five.",3.73,4.03]],
  'n-3': [["Level",0.06,0.42],["two:",0.42,0.66],["keep",0.88,1.18],["the",1.18,1.42],["fish",1.42,1.72],["face,",1.72,2.02],["and",2.15,2.39],["smile.",2.39,2.75],["Corners",2.97,3.43],["up.",3.43,3.62]],
  'n-4': [["That's",0.06,0.47],["two",0.47,0.72],["muscles",0.72,1.18],["at",1.18,1.37],["once:",1.37,1.67],["inside",1.89,2.3],["your",2.3,2.6],["cheeks,",2.6,3.01],["and",3.13,3.38],["the",3.38,3.62],["ones",3.62,3.92],["that",3.92,4.22],["lift",4.22,4.52],["your",4.52,4.82],["smile.",4.82,5.17]],
  'n-5': [["Smiling",0.06,0.53],["Fish",0.53,0.82],["is",0.82,1.01],["in",1.01,1.2],["FaceRep.",1.2,1.67],["Did",1.89,2.13],["you",2.13,2.38],["laugh",2.38,2.73],["on",2.73,2.92],["the",2.92,3.17],["first",3.17,3.52],["try?",3.52,3.77]],
};
// After "Hold five." the hold runs on 1.5 s more, so the count of 5 has room.
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-2': 1.5 }, hold: 1.3 });
const LOOP = 0.3;

// ---- His smile on the fish face: his own pixels moved (page/kit.js bumped()) ---------------------------------------
// 02-fish is 864 x 1536; his puckered lips sit at x 372-503, y 775-895, the mouth line at about y 812. Bumps: the mouth
// corners up about 30 px and a touch out, the middle of the mouth line a few px, the cheeks up a little.
const SMILE = [[372, 810, 30, 22, 8, 30], [503, 810, 30, 22, -8, 30], [437, 812, 40, 14, 0, 6],
  [300, 760, 80, 60, 0, 16], [575, 760, 80, 60, 0, 16]];
const smiling = (pic, k) => bumped(pic, SMILE, k);
const CORNERS = [[372, 812], [503, 812]];
// The buccinator (inside the cheek, from the mouth corner back; 023's) and the zygomaticus (cheekbone down to the
// mouth corner) on his right side of 02-fish; mirror() for the other side.
const BUCC_FISH = [[[345, 812], [305, 806], [265, 802], [228, 804]], [26, 34, 36, 30]];
const ZYGO_FISH = [[[240, 655], [300, 725], [362, 795]], [24, 30, 24]];
// His eyes, brows and mouth on 02-fish (picture px, read off a 25 px grid), for the check.
const FISH_SPOTS = { eyes: [255, 535, 615, 605], brows: [215, 480, 655, 548], mouth: [365, 770, 510, 900] };

// ---- Cameras (02-fish: k = 1.25 x zoom) -----------------------------------------------------------------------------
const fish = (t0, t, z0, z1, y = 740, dur = 4) => view(864, 1536, 437, y, mix(z0, z1, eo((t - t0) / dur)));
const CAMS = {
  hook: (t) => fish(0, t, 1.0, 1.06, 768),
  level1: (t) => fish(V['n-2'], t, 1.2, 1.28, 740, 5),
  level2: (t) => fish(V['n-3'], t, 1.22, 1.3),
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
  const pts = FISH_LM.map(P);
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
  [BUCC_FISH[0], mirror(BUCC_FISH[0])].forEach((line, i) => lens(c, P(i === 0 ? [282, 805] : [584, 805]), 72 * s,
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

// 3. Level two: keep the fish face and smile. On "smile" his mouth corners lift (his own pixels), yellow up arrows
// rise beside the corners, the face points ride up with them.
function arrowsUp(c, cam, t, k, on) {
  if (on <= 0) return;
  c.save();
  c.strokeStyle = c.shadowColor = YELLOW;
  c.shadowBlur = 14;
  c.lineWidth = 7;
  c.lineCap = c.lineJoin = 'round';
  CORNERS.forEach((q, i) => {
    const [mx, my] = movedBy(SMILE, q, k), [x, y] = toScreen([mx + (i ? 40 : -40), my], cam);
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
  const t0 = V['n-3'], k = smooth(t, W('n-3', 7) - 0.05, W('n-3', 9));
  const pic = smiling(img['02-fish'], k), cam = CAMS.level2(t), P = (q) => toScreen(q, cam);
  picture(c, pic, cam);
  landmarks(c, FISH_LM.map((p) => P(movedBy(SMILE, p, k))), t, FISH_LM.map((_, i) => t0 + i * 0.01), 0.55);
  vignette(c);
  arrowsUp(c, cam, t, k, clamp((t - W('n-3', 7)) / 0.2));
  const tag = t >= W('n-3', 8) ? 'CORNERS UP' : t >= W('n-3', 2) ? 'KEEP THE FISH FACE' : null;
  if (tag) hudTag(c, [540, 1290], tag, t >= W('n-3', 8) ? YELLOW : CYAN, 32);
  slamWords(c, 'LEVEL 2', t, t0, { y: 300, size: 118 });
  slamWords(c, 'SMILE', t, W('n-3', 7), { y: 450, size: 84, box: WHITE });
}

// 4. Two muscles at once: a lens on each cheek of the smiling fish face, the buccinator (red, inside the cheek) and the
// zygomaticus (yellow, up to the cheekbone) glowing together.
function both(c, img, t) {
  const t0 = V['n-4'], lt = t - t0, pic = smiling(img['02-fish'], 1), cam = CAMS.both(t), s = cam.k;
  const P = (q) => toScreen(movedBy(SMILE, q, 1), cam);
  picture(c, pic, cam);
  const bk = eo((t - W('n-4', 5)) / 0.4) * (0.85 + 0.15 * Math.sin(lt * 18));
  const zk = eo((t - W('n-4', 12)) / 0.4) * (0.85 + 0.15 * Math.sin(lt * 18 + 1));
  const glow = 0.35 + 0.65 * clamp((lt - 0.3) / 0.4);
  [0, 1].forEach((i) => {
    const side = (pts) => (i === 0 ? pts : mirror(pts));
    lens(c, P(side([[290, 760]])[0]), 82 * s, clamp((lt - 0.15 - 0.1 * i) / 0.4), t + i, {
      show: (cc) => xrayPicture(cc, pic, cam),
      inside: (cc) => {
        muscle(cc, side(BUCC_FISH[0]).map(P), BUCC_FISH[1].map((w) => w * s), Math.max(bk, glow * 0.5));
        muscle(cc, side(ZYGO_FISH[0]).map(P), ZYGO_FISH[1].map((w) => w * s), Math.max(zk, glow * 0.5));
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

// 5. The App Store card (021's) with his smiling fish face soft behind; SMILING FISH on "Smiling". The last 0.3 s fade
// back into the cover (his fish face).
function card(c, img, t) {
  endCard(c, t, img.icon, smiling(img['02-fish'], 1), { cardAt: W('n-5', 4), wordsAt: V['n-5'] + 0.2 });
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
  return { shot: name, start, end, face: faceBoxes(cam, FISH_SPOTS) };
}

export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['02-fish'],
  stills: [0, 0.5, W('n-1', 6) + 0.3, V['n-2'] + 0.5, HOLD_FROM() + 0.2, HOLD_TO() - 0.1, W('n-3', 2), W('n-3', 9) + 0.2,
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
