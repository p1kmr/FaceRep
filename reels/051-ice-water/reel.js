// "Ice water won't fix your face" (script.md): he comes out of the ice bowl as one block of ice, with the goldfish in it. Then what ice
// can do (for a while), what it can't (fat, a new jaw: both with a red cross), what never to do, and the reps. FaceRep only in the last line.
// Cole, the 2D cartoon guy: 042's, 046's and 047's own pictures; the ones that end in -cut are the same pictures without the blue behind him.
// Everything else is drawn in code: /page/cole/ (the pen, him in a scene, the hand, the crosses) and /page/ice/ (this reel's).
// Render: node reels/render.mjs reels/051-ice-water
// Voice: voice.json (Gemini Puck), not recorded yet. WORDS are a guess at his speed, a little slower so the captions can be read; after
// reels/voice.mjs, reels/words.mjs --write puts the real times here and everything moves with them.

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, chip, clamp, endAtCuts, fontsReady } from '/page/explain.js';
import { INK, WHITE, eb, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { slamWords } from '/page/kit/titles.js';
import { faceBoxes } from '/page/kit/spots.js';
import { endCard } from '/page/kit/endcard.js';
import { frost } from '/page/kit/frost.js';
import { looped } from '/page/kit/loop.js';
import { CALM, GRIN, camera, cole, facesIn, lens, stand } from '/page/cole/cut.js';
import { cross, right, wrong } from '/page/cole/marks.js';
import { hand } from '/page/cole/hand.js';
import { at, ink, letters, path, pen } from '/page/cole/ink.js';
import { HULL, block, inside, boom, cracks, iceChin, pieces, shard } from '/page/ice/block.js';
import { RIM, WATER, bowl, bubbles, counter, drips, drop, splash, wall } from '/page/ice/room.js';
import { bubble, bundle, butter, cloth, cube, fish, fishCube, timer } from '/page/ice/guests.js';
import { comicSound } from '/page/comic/mix.js';

await fontsReady();

// ---- Timing -----------------------------------------------------------------------------------------------------------
const WORDS = {
  'n-1': [["Ice",0.04,0.32],["water",0.32,0.68],["won't",0.68,0.94],["fix",0.94,1.2],["your",1.2,1.42],["face.",1.42,1.8]],
  'n-2': [["Yes,",0.04,0.28],["the",0.44,0.6],["puffiness",0.6,1.18],["can",1.18,1.4],["go",1.4,1.6],["down.",1.6,1.92]],
  'n-3': [["For",0.04,0.26],["a",0.26,0.38],["while.",0.38,0.78]],
  'n-4': [["It",0.04,0.2],["doesn't",0.2,0.52],["burn",0.52,0.78],["fat.",0.78,1.06],["It",1.72,1.88],["doesn't",1.88,2.2],["change",2.2,2.6],["your",2.6,2.8],["jaw.",2.8,3.1]],
  'n-5': [["And",0.04,0.22],["never",0.22,0.58],["hold",0.58,0.84],["ice",0.84,1.12],["right",1.12,1.4],["on",1.4,1.56],["your",1.56,1.76],["skin.",1.76,2.06],["Wrap",2.52,2.78],["it,",2.78,2.98],["and",3.16,3.34],["keep",3.34,3.6],["it",3.6,3.74],["moving.",3.74,4.16]],
  'n-6': [["Cold",0.04,0.3],["wakes",0.3,0.62],["up",0.62,0.8],["your",0.8,1],["skin.",1,1.3],["Reps",1.8,2.08],["train",2.08,2.36],["the",2.36,2.52],["muscle.",2.52,2.94]],
  'n-7': [["That's",0.04,0.32],["FaceRep.",0.32,0.86],["Would",1.44,1.68],["you",1.68,1.86],["do",1.86,2.06],["the",2.06,2.24],["ice",2.24,2.52],["bowl?",2.52,2.84]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-1': 0.62, 'n-2': 0.3, 'n-3': 0.62, 'n-4': 0.4, 'n-6': 0.12 }, hold: 1.4 });
const LOOP = 0.3;

// ---- Shots ------------------------------------------------------------------------------------------------------------
const FIX = W('n-1', 3), FACE = W('n-1', 5), BREAK = Math.ceil(END('n-1') * 2) / 2; // on the beat (120 a minute)
const FAT = V['n-4'], JAW = W('n-4', 4) - 0.1, NEVER = V['n-5'], WRAP = W('n-5', 8) - 0.06, COLD = V['n-6'], REPS = W('n-6', 5) - 0.05;
const SHOTS = [[0, hook], [V['n-2'], puff], [FAT, fat], [JAW, jaw], [NEVER, never], [WRAP, wrap], [COLD, wake], [REPS, reps], [V['n-7'], end]];
const FLASHED = [puff, fat, jaw, never, wrap, wake, reps, end];
const shotAt = (t) => SHOTS.findLastIndex(([at]) => t >= at);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;
const jolt = (t, at, px, d = 0.35) => (t < at || t > at + d ? 0 : Math.sin((t - at) * 95) * px * (1 - (t - at) / d));
const HIM = stand({ eyes: 800, k: 0.92 }); // behind the counter: his chin is at 1177
const FOOT = 1486, near = (z, x = 540, sx = x) => lens(z, x, FOOT, sx, 1478); // closer, with the bowl's foot always just above the caption
const SOURCE = 'CLEVELAND CLINIC';

// 1. The cover and hook: he has just come up out of the bowl, as one block. He blinks once; it cracks on "fix" and "face", then it goes.
const BLINK = W('n-1', 1) + 0.16;
const hookCam = (t) => { const l = near(mix(1, 1.05, eo(t / BREAK))); return { ...l, sx: l.sx + jolt(t, FIX, 9) + jolt(t, FACE, 15) + jolt(t, BREAK, 30, 0.45), sy: l.sy + jolt(t + 0.02, FACE, 10) + jolt(t + 0.02, BREAK, 22, 0.45) }; };
const rise = (t) => 30 * Math.exp(-t * 4.2) * Math.cos(t * 13) - 6; // up out of the water, and it bobs
const FISH_IN = [818, 1092];
function blinkOver(c, img, cam) { // his own closed eyes, over the same place
  camera(c, cam, () => {
    c.beginPath();
    c.rect(222, 514, 426, 128);
    c.clip();
    c.drawImage(img['03-closed-cut'], 0, 0);
  });
}
function hook(c, img, t) {
  const whole = t < BREAK, s = t - BREAK, tense = t > FACE && whole ? 5 * clamp((t - FACE) / 0.3) : 0, dy = rise(t) + tense * Math.sin(t * 83), chatter = whole ? 0 : 4 * Math.sin(t * 88);
  camera(c, hookCam(t), () => {
    wall(c);
    if (!whole) { boom(c, t, BREAK); pieces(c, t, BREAK, true); }
    const cam = { ...HIM, sx: HIM.sx + chatter, sy: HIM.sy + (whole ? dy : 0) };
    cole(c, img['02-stiff-cut'], cam);
    counter(c);
    bowl.back(c, t);
    if (whole) {
      c.save();
      c.translate(0, dy);
      c.save();
      c.clip(path(HULL));
      c.translate(0, -dy);
      c.save(); c.translate(0, dy); inside(c); c.restore();
      cole(c, img['02-stiff-cut'], cam);
      if (Math.abs(t - BLINK) < 0.07) blinkOver(c, img, cam);
      c.restore();
      block(c, t, { shine: (t - 0.25) / 0.6 });
      fish(c, FISH_IN[0], FISH_IN[1], { k: 0.7, rot: 0.12, mouth: 1, look: [t < FIX ? 0 : -0.9, t < FIX ? 0 : -0.4], blink: Math.abs(t - BLINK - 0.3) < 0.07 });
      cracks(c, t < FIX ? 0 : t < FACE ? clamp((t - FIX) / 0.1) * 0.99 : 1 + clamp((t - FACE) / 0.2));
      c.restore();
      const w = 1 + t * 1.2; // water that runs off the ice
      for (const [i, [x, y]] of [[190, 1010], [858, 760], [842, 1100], [214, 470]].entries()) { const q = (w + i * 0.37) % 1; drop(c, x, y + 260 * q * q, 0.42 * Math.min(1, q * 5) * (q > 0.85 ? (1 - q) / 0.15 : 1)); }
    } else {
      pieces(c, t, BREAK, false);
      const f = clamp(s / 0.42); // the goldfish: free, and back where it belongs
      if (f < 1) fish(c, mix(FISH_IN[0], 806, f) + 74 * Math.sin(Math.PI * f), FISH_IN[1] - 230 * Math.sin(Math.PI * f * 0.8) + (RIM - FISH_IN[1]) * f * f, { k: 0.76, rot: -1.2 * f, mouth: 1, wag: Math.sin(t * 40) });
      splash(c, t, BREAK + 0.42, 806, WATER, { w: 90, h: 100, n: 6, dur: 0.4 });
    }
    if (t < 0.75) splash(c, t, 0, 544, WATER + 6, { w: 380, h: 150, n: 16, dur: 0.95, early: 0.2 });
    bowl.front(c);
  });
  if (t < BREAK) {
    slamWords(c, 'ICE WATER', t, -1, { y: 352, size: 124, box: YELLOW });
    slamWords(c, "WON'T FIX YOUR FACE", t, t < W('n-1', 2) ? -1 : W('n-1', 2), { y: 488, size: 100, box: RED_LINE, color: WHITE });
  } else slamWords(c, 'BRRRR', t, BREAK + 0.05, { y: 424, size: 150, box: CYAN });
}

// 2. It can go down: he goes down with it. He comes up with his own cheeks, and when the timer rings they are back.
const DIVE = W('n-2', 4) - 0.04, UP = V['n-3'] - 0.1, WHILE = W('n-3', 2), DING = END('n-3') + 0.14;
const puffCam = (t) => near(mix(1.04, 1.1, eo((t - V['n-2']) / (DING - V['n-2']))));
const under = (t) => (t < DIVE ? 0 : t < UP ? eo((t - DIVE) / 0.2) : 1 - eb((t - UP) / 0.26)); // 0 up, 1 in the water
function puff(c, img, t) {
  const p = under(t), dip = t >= DIVE && t < UP + 0.26, puffy = t < UP - 0.1 || t >= DING, wet = t >= UP + 0.3 && t < DING + 0.5;
  const pop = t >= DING ? 0.06 * Math.exp(-(t - DING) * 7) * Math.cos((t - DING) * 30) : 0;
  const cam = { ...HIM, sy: HIM.sy + 690 * p, k: HIM.k * (1 + pop) };
  camera(c, puffCam(t), () => {
    wall(c);
    if (!dip) cole(c, img[puffy ? '02-puffy-cut' : '01-front-cut'], cam);
    else ink(c, `M20,1500 C40,${mix(1330, 1190, p)} 220,${mix(1280, 1050, p)} 540,${mix(1280, 1030, p)} C860,${mix(1280, 1050, p)} 1040,${mix(1330, 1190, p)} 1060,1500 Z`, { fill: '#1F1D1D', line: 7, color: '#080505' }); // his back, while he bends
    counter(c);
    bowl.back(c, t, { ice: !dip });
    if (dip) {
      c.save();
      c.beginPath(); // his head goes in behind the front rim and under the water
      c.moveTo(-200, -400); c.lineTo(1280, -400); c.lineTo(1280, 1392); c.lineTo(934, 1392); c.lineTo(934, WATER);
      c.ellipse(544, WATER, 390, 40, 0, 0, Math.PI);
      c.lineTo(154, 1392); c.lineTo(-200, 1392);
      c.clip();
      cole(c, img[p > 0.3 ? '03-closed-cut' : puffy ? '02-puffy-cut' : '01-front-cut'], cam);
      c.restore();
    }
    if (p > 0.8) bubbles(c, t, 544, WATER + 10, { n: 9, w: 320 });
    splash(c, t, DIVE + 0.1, 544, WATER + 6, { w: 380, h: 230, n: 18, dur: 0.75 });
    splash(c, t, UP, 544, WATER + 6, { w: 380, h: 180, n: 16, dur: 0.7 });
    bowl.front(c);
    if (wet) drips(c, t, [[352, 1010], [728, 1000], [420, 1140], [664, 1130]], WATER - 20);
    if (t > UP) timer(c, t, 178, 1494, { k: 0.94 * eb((t - UP) / 0.25), left: 1 - clamp((t - UP - 0.1) / (DING - UP - 0.1)), ring: t >= DING ? 1 - clamp((t - DING) / 0.7) : 0 });
  });
  if (t < UP) {
    slamWords(c, 'PUFFINESS', t, W('n-2', 2), { y: 352, size: 122, box: WHITE });
    slamWords(c, 'CAN GO DOWN', t, W('n-2', 3), { y: 492, size: 118, box: CYAN });
  } else {
    slamWords(c, 'FOR A', t, V['n-3'], { y: 352, size: 116, box: WHITE });
    slamWords(c, 'WHILE', t, WHILE, { y: 496, size: 138, box: YELLOW });
    chip(c, t, [[V['n-3'] + 0.1, SOURCE]], { x: 540, y: 248, size: 30 });
  }
}

// 3. It doesn't burn fat: the butter likes it in there.
const FAT_X = W('n-4', 3) + 0.06;
const fatCam = (t) => { const l = near(mix(1.11, 1.17, eo((t - FAT) / 1.6)), 500, 530); return { ...l, sx: l.sx + jolt(t, FAT_X, 12) }; };
function fat(c, img, t) {
  const bob = 7 * Math.sin((t - FAT) * 5);
  camera(c, fatCam(t), () => {
    wall(c);
    cole(c, img['01-front-cut'], { ...HIM, sx: 584 });
    counter(c);
    bowl.back(c, t);
    butter(c, t, 282, WATER - 24 + bob + 240 * (1 - eb((t - FAT + 0.05) / 0.28)), { k: 0.94, rot: -0.09 + 0.02 * Math.sin(t * 5), cool: (t - FAT_X - 0.14) / 0.26 });
    fish(c, 800, WATER - 34 - bob, { k: 0.66, rot: 0.2, mouth: 0.2, look: [-1, 0], wag: Math.sin(t * 12) });
    splash(c, t, FAT, 282, WATER, { w: 140, h: 110, n: 8, dur: 0.5 });
    bowl.front(c);
  });
  wrong(c, 'BURNS FAT?', t, FAT - 0.04, FAT_X, { y: 330, size: 138 });
}

// 4. It doesn't change your jaw: the big square one is ice, and it falls off.
const JAW_X = W('n-4', 8) - 0.02, DROPS = JAW_X + 0.16;
const TING = JAW + 0.34;
function twinkle(c, x, y, p) { // a hero's chin goes ting
  if (p <= 0 || p >= 1) return;
  at(c, x, y, { k: Math.sin(Math.PI * p) * 1.25, rot: 0.7 * p }, () => ink(c, 'M0,-92 C8,-20 20,-8 92,0 C20,8 8,20 0,92 C-8,20 -20,8 -92,0 C-20,-8 -8,-20 0,-92 Z', { fill: '#FFFFFF', line: 7 }));
}
const jawCam = (t) => { const l = near(mix(1.1, 1.16, eo((t - JAW) / 1.4))); return { ...l, sy: l.sy + jolt(t, JAW_X, 14) }; };
function jaw(c, img, t) {
  camera(c, jawCam(t), () => {
    wall(c);
    const up = 1 - eb((t - JAW + 0.06) / 0.26), cam = { ...HIM, sy: HIM.sy + 90 * up };
    cole(c, img['01-front-cut'], cam);
    counter(c);
    bowl.back(c, t);
    if (t < DROPS + 0.5) {
      c.save();
      c.beginPath();
      c.rect(-200, -200, 1500, WATER + 210);
      c.clip();
      camera(c, cam, () => iceChin(c, { crack: clamp((t - JAW_X) / 0.08), fall: t < DROPS ? -1 : t - DROPS }));
      c.restore();
      twinkle(c, 742, 1130 + 90 * up, (t - TING) / 0.4);
    }
    splash(c, t, JAW - 0.02, 544, WATER + 6, { w: 380, h: 130, n: 14, dur: 0.6 });
    splash(c, t, DROPS + 0.3, 544, WATER + 6, { w: 330, h: 170, n: 14, dur: 0.5 });
    bowl.front(c);
  });
  wrong(c, 'NEW JAW?', t, JAW, JAW_X, { y: 330, size: 150 });
}

// 5. Never bare ice on the skin. The cube means it; it never gets there.
const NO = W('n-5', 4) + 0.02;
const NEAR = stand({ x: 420, eyes: 745, k: 0.98 });
const HELD = [812, 1086];
const nearCam = (t, from) => lens(mix(1.02, 1.07, eo((t - from) / 2)), 540, 1000);
function never(c, img, t) {
  const close = smooth(t, NEVER + 0.1, NO), stop = eo((t - NO) / 0.2), x = HELD[0] + 90 * (1 - close) + 46 * stop, y = HELD[1] + 620 * (1 - eo((t - NEVER + 0.05) / 0.3)), shy = t < NO ? 3 * Math.sin(t * 60) : 0;
  camera(c, { ...nearCam(t, NEVER), sx: 540 + jolt(t, NO, 12) }, () => {
    wall(c);
    cole(c, img['01-front-cut'], NEAR);
    hand(c, 'claw', x, y + 152, { k: 0.86, rot: -0.06, arm: 1100 });
    cube(c, t, x + shy, y - 14, { k: 1.02, rot: -0.08 });
    for (let i = 0; i < 3; i++) { const q = ((t * 0.9 + i / 3) % 1 + 1) % 1; c.save(); c.globalAlpha = 0.75 * Math.sin(Math.PI * q); pen(c, `M${x - 60 + i * 66},${y - 122 - 56 * q} q22,-18 0,-38 q-22,-18 0,-38`, 10, '#E6F8FF'); c.restore(); }
  });
  slamWords(c, 'NEVER', t, W('n-5', 1), { y: 322, size: 142, box: RED_LINE, color: WHITE });
  slamWords(c, 'BARE ICE ON SKIN', t, W('n-5', 2), { y: 474, size: 104, box: WHITE });
  cross(c, x + 6, y - 14, (t - NO) / 0.2, 92);
}

// 6. Wrapped in a thin cloth, and always moving, in small circles beside his cheek.
const WRAPPED = W('n-5', 9) + 0.08, KEEP = W('n-5', 11);
const circle = (t) => { const a = (t - WRAPPED) * 8.2 - 0.6, r = smooth(t, WRAPPED + 0.05, WRAPPED + 0.4); return [HELD[0] + 34 * r * Math.cos(a), HELD[1] - 20 + 52 * r * Math.sin(a), a]; };
function wrap(c, img, t) {
  const [x, y, a] = circle(t), p = clamp((t - WRAP - 0.02) / (WRAPPED - WRAP - 0.02));
  camera(c, nearCam(t, WRAP), () => {
    wall(c);
    cole(c, img['05-soft-smile-cut'], NEAR);
    if (t > KEEP - 0.1) { // where it goes: round and round
      const cx = HELD[0] + 6, cy = HELD[1] - 34;
      c.save();
      c.globalAlpha = 0.95 * clamp((t - KEEP + 0.1) / 0.2);
      for (const [w, color] of [[26, '#24140D'], [14, YELLOW]]) for (const m of [0, Math.PI]) {
        const from = a + m - 1.0, to = a + m + 0.9, tip = [cx + 172 * Math.cos(to), cy + 196 * Math.sin(to)], dir = Math.atan2(196 * Math.cos(to), -172 * Math.sin(to));
        c.strokeStyle = color; c.lineWidth = w; c.lineCap = c.lineJoin = 'round';
        c.beginPath(); c.ellipse(cx, cy, 172, 196, 0, from, to); c.stroke();
        c.beginPath(); c.moveTo(tip[0] - 40 * Math.cos(dir - 0.6), tip[1] - 40 * Math.sin(dir - 0.6)); c.lineTo(...tip); c.lineTo(tip[0] - 40 * Math.cos(dir + 0.6), tip[1] - 40 * Math.sin(dir + 0.6)); c.stroke();
      }
      c.restore();
    }
    hand(c, 'claw', x, y + 152, { k: 0.86, rot: -0.06 + 0.05 * Math.cos(a), arm: 1100 });
    bundle(c, t, x, y - 14, { k: 1.02 * (t > WRAPPED ? 1 + 0.12 * Math.exp(-(t - WRAPPED) * 12) : 1), rot: 0.08 * Math.sin(a), on: t < WRAPPED ? 0 : 1 });
    cloth(c, x, y - 30, p);
  });
  slamWords(c, 'WRAP IT', t, WRAP + 0.04, { y: 322, size: 128, box: WHITE });
  slamWords(c, 'KEEP IT MOVING', t, KEEP, { y: 470, size: 112, box: CYAN });
  chip(c, t, [[WRAP + 0.2, SOURCE]], { x: 540, y: 218, size: 30 });
}

// 7. Cold wakes up your skin: the light comes on, the goldfish jumps, his eyes open.
const WOKE = W('n-6', 1) + 0.04;
const wakeCam = (t) => { const l = near(mix(1.05, 1.1, eo((t - COLD) / 1.8))); return { ...l, sy: l.sy + jolt(t, WOKE, 12) }; };
function wake(c, img, t) {
  const on = t >= WOKE, s = clamp((t - WOKE + 0.12) / 0.95), fx = mix(236, 850, s), fy = WATER - 4 * 116 * s * (1 - s) - 10;
  camera(c, wakeCam(t), () => {
    wall(c, { dim: on ? 0 : 1 });
    if (on) { const q = clamp((t - WOKE) / 0.5); c.save(); c.globalAlpha = 1 - q; let d = ''; for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, r0 = 420 + 160 * q, r1 = 500 + 330 * q; d += `M${540 + Math.cos(a) * r0},${760 + Math.sin(a) * r0 * 1.15} L${540 + Math.cos(a) * r1},${760 + Math.sin(a) * r1 * 1.15} `; } pen(c, d, 20); pen(c, d, 11, '#E6F8FF'); c.restore(); }
    cole(c, img[on ? '01-front-cut' : '03-closed-cut'], HIM);
    counter(c);
    bowl.back(c, t);
    splash(c, t, WOKE - 0.1, 236, WATER + 4, { w: 100, h: 130, n: 8, dur: 0.5 });
    splash(c, t, WOKE + 0.8, 850, WATER + 4, { w: 90, h: 120, n: 8, dur: 0.5 });
    if (s > 0 && s < 1) fish(c, fx, fy, { k: 0.7, flip: true, rot: mix(-0.55, 0.6, s), mouth: 1, wag: Math.sin(t * 40) });
    bowl.front(c);
    if (!on) { c.fillStyle = 'rgba(14, 18, 54, 0.42)'; c.fillRect(-400, 1392, 1880, 1000); }
  });
  slamWords(c, 'COLD WAKES UP', t, COLD, { y: 352, size: 112, box: WHITE });
  slamWords(c, 'YOUR SKIN', t, W('n-6', 3), { y: 490, size: 124, box: CYAN });
}

// 8. Reps train the muscle: Fish Face, one on every beat, and somebody who was born for it.
const BEATS = [0.1, 0.5, 0.9].map((d) => REPS + d), doing = (t) => BEATS.some((x) => t >= x && t < x + 0.26);
const repsCam = (t) => near(mix(1.05, 1.1, eo((t - REPS) / 1.6)), 560);
function reps(c, img, t) {
  const n = BEATS.filter((x) => t >= x).length, last = BEATS[n - 1] ?? -9, hit = Math.exp(-(t - last) * 9), hold = doing(t) || n === 3;
  camera(c, repsCam(t), () => {
    wall(c);
    cole(c, img[hold ? '05-fish-cut' : '01-front-cut'], { ...HIM, sx: 486, k: HIM.k * (1 + 0.012 * hit) });
    counter(c);
    bowl.back(c, t, { ice: false });
    fish(c, 812, WATER - 92 - 16 * hit, { k: 1.02 * (1 + 0.07 * hit), rot: 0.06, mouth: 0.1, pout: hold ? 1 : 0, band: true, wag: 0.8 * Math.sin(t * 14), look: [-0.6, 0] });
    bowl.front(c);
    at(c, 214, 1240, { k: 1 + 0.25 * hit, rot: -0.08 }, () => { ink(c, 'M-104,-62 H104 V62 H-104 Z', { fill: YELLOW }); letters(c, `REP ${Math.max(1, n)}`, 0, 0, 88, INK); });
  });
  right(c, t, ['REPS', REPS], ['TRAIN THE MUSCLE', W('n-6', 6)], { y: 330, color: YELLOW, sizes: [136, 104] });
}

// 9. The App Store card (021's), with Cole: the first time the app is seen. The goldfish has an answer. Then the frame freezes over, into the cover.
const ASK = W('n-7', 2);
function end(c, img, t) {
  endCard(c, t, img.icon, img['04-smile'], { cardAt: V['n-7'] + 0.08, wordsAt: V['n-7'] + 0.2 });
  const up = eb((t - ASK - 0.25) / 0.32);
  c.save();
  c.beginPath();
  c.rect(0, 0, 1080, 1243); // it comes up from behind the store card
  c.clip();
  if (up > 0) fishCube(c, t, 876, mix(1420, 942, up), { k: 0.86, rot: 0.06, shake: 1 });
  c.restore();
  bubble(c, 'NOPE.', 884, 690, (t - W('n-7', 7) - 0.22) / 0.2, { size: 84, tail: 0.2 });
  if (t < ASK) slamWords(c, "THAT'S FACEREP", t, V['n-7'], { y: 290, size: 112, box: CYAN });
  else { slamWords(c, 'WOULD YOU DO', t, ASK, { y: 236, size: 100 }); slamWords(c, 'THE ICE BOWL?', t, W('n-7', 5), { y: 366, size: 104, box: WHITE }); }
  frost(c, 0.9 * smooth(t, REEL_SECONDS - 0.75, REEL_SECONDS - 0.1));
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ['*Ice water*', "won't fix", 'your *face.*'],
  'n-2': ['Yes, the', '*puffiness*', 'can go *down.*'],
  'n-3': ['For a *while.*'],
  'n-4': ["It doesn't", 'burn *fat.*', "It doesn't", 'change your *jaw.*'],
  'n-5': ['And *never*', 'hold *ice*', 'right on', 'your *skin.*', '*Wrap it,*', 'and keep', 'it *moving.*'],
  'n-6': ['*Cold* wakes up', 'your *skin.*', '*Reps* train', 'the *muscle.*'],
  'n-7': ["That's *FaceRep.*", 'Would you do', 'the *ice bowl?*'],
}, WORDS, V, 0.7), SHOTS.map(([at]) => at));
const CAPTION = { y: 1545, size: 86 };

function frame(c, t, img) {
  const i = shotAt(t), [start, shot] = SHOTS[i];
  c.fillStyle = INK;
  c.fillRect(0, 0, 1080, 1920);
  c.imageSmoothingQuality = 'high';
  shot(c, img, t);
  if (FLASHED.includes(shot)) flash(c, t - start);
  if (t === BREAK || (t > BREAK && t < BREAK + 0.2)) flash(c, t - BREAK);
  caption(c, CAPS, t, CAPTION);
}

// ---- For reels/check.mjs: the shot and where his eyes, brows and mouth are on screen --------------------------------
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i];
  const face = shot === hook ? facesIn(hookCam(t), { ...HIM, sy: HIM.sy + (t < BREAK ? rise(t) : 0) }, GRIN)
    : shot === puff ? (t >= DIVE && t < UP + 0.26 ? {} : facesIn(puffCam(t), HIM, CALM))
    : shot === fat ? facesIn(fatCam(t), { ...HIM, sx: 584 }, CALM) : shot === jaw ? facesIn(jawCam(t), HIM, CALM)
    : shot === never ? facesIn(nearCam(t, NEVER), NEAR, CALM) : shot === wrap ? facesIn(nearCam(t, WRAP), NEAR, CALM)
    : shot === wake ? facesIn(wakeCam(t), HIM, CALM) : shot === reps ? facesIn(repsCam(t), { ...HIM, sx: 486 }, CALM)
    : faceBoxes({ fx: 0, fy: 0, sx: 205, sy: 230, k: 670 / 864 }, GRIN); // endCard's picture
  return { shot: shot.name, start, end: shotEnd(i), face };
}

const LAST = END('n-7') + 0.6;
export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['04-smile', '01-front-cut', '02-puffy-cut', '02-stiff-cut', '03-closed-cut', '05-fish-cut', '05-soft-smile-cut'],
  stills: [0, BLINK, FIX + 0.25, BREAK - 0.03, BREAK + 0.12, BREAK + 0.5, W('n-2', 3), DIVE + 0.12, UP - 0.2, UP + 0.1, WHILE + 0.3, DING + 0.25, FAT_X - 0.1, FAT_X + 0.6, JAW + 0.5, JAW_X + 0.12, DROPS + 0.2, JAW_X + 0.55,
    NO - 0.1, NO + 0.4, WRAP + 0.2, WRAPPED + 0.2, KEEP + 0.5, COLD + 0.2, WOKE + 0.35, BEATS[0] + 0.1, BEATS[2] + 0.3, W('n-7', 1) + 0.4, W('n-7', 7) + 0.5, REEL_SECONDS - 0.32].map(round2),
  cues: { // for page/sound.js: the beat, the hits, the whooshes
    hits: [0, FIX, FACE, BREAK, W('n-2', 3), WHILE, FAT_X, JAW_X, NO, KEEP, WOKE, ...BEATS, V['n-7'], ASK],
    cuts: SHOTS.filter(([, s]) => FLASHED.includes(s)).map(([at]) => at),
    dings: [],
    ticks: [],
    scratches: [],
    quiet: [[DIVE + 0.14, UP]], // under water there is no music
    end: LAST,
  },
  comic: { // for page/comic/mix.js: [effect, when, options]
    list: [
      ['dunk', 0.01, { out: true }], ['ting', BLINK], ['iceCrack', FIX], ['iceCrack', FACE, { big: true }], ['iceCrack', FACE + 0.26],
      ['iceBreak', BREAK], ['teeth', BREAK + 0.16, { len: V['n-2'] - BREAK - 0.2 }], ['plop', BREAK + 0.42],
      ['dunk', DIVE + 0.1], ['bubbling', DIVE + 0.36, { len: UP - DIVE - 0.4 }], ['dunk', UP, { out: true, k: 0.9 }],
      ['ticking', UP + 0.24, { len: DING - UP - 0.26 }], ['ring', DING], ['ring', DING + 0.15], ['inflate', DING - 0.02, { len: 0.34 }],
      ['plop', FAT + 0.02], ['buzzer', FAT_X], ['slide', FAT_X + 0.14, { len: 0.24 }], ['pop', FAT_X + 0.38],
      ['dunk', JAW, { out: true, k: 0.7 }], ['ting', TING + 0.12], ['buzzer', JAW_X], ['iceCrack', JAW_X + 0.02, { big: true }], ['dunk', DROPS + 0.3, { k: 0.8 }],
      ['squeak', NEVER + 0.22], ['buzzer', NO, { low: true }],
      ['swish', WRAP + 0.02, { len: WRAPPED - WRAP - 0.04 }], ['pop', WRAPPED], ...[0, 1, 2].map((i) => ['swish', KEEP + 0.02 + i * 0.38, { len: 0.2 }]),
      ['snore', COLD, { len: 0.34 }], ['dunk', WOKE - 0.08, { out: true, k: 0.7 }], ...[0, 1, 2, 3].map((i) => ['ring', WOKE + 0.04 + i * 0.13]), ['plop', WOKE + 0.8],
      ...BEATS.map((x) => ['smack', x]), ['pop', ASK + 0.3], ['teeth', ASK + 0.5, { len: 0.5 }], ['uhuh', W('n-7', 7) + 0.24], ['freeze', REEL_SECONDS - 0.78, { len: 0.7 }],
    ],
  },
  makeSound: comicSound,
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
