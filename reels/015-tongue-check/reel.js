// "Tongue check" (script.md), about 30 s. The explainer look of 014-phone-neck with the same guy (its AI pictures,
// copied into art/): a narrator, short captions with a yellow keyword, his profile. Code draws an X-ray window over
// his mouth: the roof of the mouth, the teeth and his tongue, which rises from low to flat against the roof (the tip
// first, then the whole tongue). Then lips, teeth and nose breathing, the desk, the app's Mewing card and the App
// Store card, then the face scan.
// Voice: Gemini (voice.json, one narrator); word times from reels/words.mjs.
//   node reels/render.mjs reels/015-tongue-check --stills

import { softBed } from '/page/bed.js';
import { grain } from '/page/cast/pen.js';
import {
  CYAN, RED_LINE, camera, caption, captions, chip, clamp, easeOut, fontsReady, popIn, sky, storeCard, toScreen,
} from '/page/explain.js';

await fontsReady();

// The App Store name on the card: 1.0.1's name (the owner's pick, 11 Dec).
const APP_NAME = 'FaceRep: Looksmax Face Workout';

// When each voice clip starts, and when each word is said inside it (node reels/words.mjs reels/015-tongue-check).
const V = { 'n-1': 0.15, 'n-2': 2.1, 'n-3': 4.75, 'n-4': 6.75, 'n-5': 10.35, 'n-6': 13.2, 'n-7': 15.0, 'n-8': 19.0, 'n-9': 22.55 };
const WORDS = {
  'n-1': [["Where's",0.01,0.26],["your",0.26,0.4],["tongue",0.4,0.64],["right",0.64,0.81],["now?",0.81,0.93],["Don't",1.38,1.5],["move",1.5,1.67],["it.",1.67,1.76]],
  'n-2': [["If",0.06,0.2],["it's",0.2,0.37],["resting",0.37,0.75],["low,",0.75,0.92],["behind",0.92,1.26],["your",1.26,1.46],["bottom",1.46,1.8],["teeth,",1.8,2.03],["try",2.03,2.2],["this.",2.2,2.4]],
  'n-3': [["Put",0.06,0.23],["the",0.23,0.39],["tip",0.39,0.56],["where",0.56,0.86],["you'd",0.86,1.06],["say",1.06,1.22],["the",1.22,1.39],["letter",1.39,1.72],["N.",1.72,1.75]],
  'n-4': [["Then",0.06,0.24],["lift",0.24,0.43],["your",0.43,0.61],["whole",0.61,0.9],["tongue",0.9,1.22],["flat",1.22,1.4],["to",1.4,1.53],["the",1.53,1.69],["roof",1.69,1.87],["of",1.87,2.01],["your",2.01,2.19],["mouth,",2.19,2.4],["back",2.73,2.95],["part",2.95,3.16],["too.",3.16,3.35]],
  'n-5': [["Lips",0.05,0.24],["closed,",0.24,0.57],["teeth",0.57,0.79],["lightly",0.79,1.15],["touching,",1.15,1.53],["breathe",1.53,1.89],["through",1.89,2.16],["your",2.16,2.36],["nose.",2.36,2.63]],
  'n-6': [["It's",0.06,0.22],["a",0.22,0.33],["resting",0.33,0.68],["spot,",0.68,0.87],["not",0.87,1.03],["a",1.03,1.14],["hard",1.14,1.33],["press.",1.33,1.55]],
  'n-7': [["In",0.06,0.19],["FaceRep",0.19,0.6],["it's",0.6,0.75],["called",0.75,1.06],["mewing:",1.06,1.37],["four",1.62,1.8],["holds",1.8,2],["of",2,2.13],["twenty",2.13,2.43],["seconds,",2.43,2.76],["in",2.76,2.89],["the",2.89,3.04],["jawline",3.04,3.44],["program.",3.44,3.77]],
  'n-8': [["Then",0.06,0.23],["try",0.23,0.38],["the",0.38,0.52],["face",0.52,0.77],["scan:",0.77,0.94],["six",1.08,1.25],["quick",1.25,1.48],["moves,",1.48,1.79],["and",1.79,1.96],["it",1.96,2.1],["charts",2.1,2.36],["how",2.36,2.53],["your",2.53,2.73],["face",2.73,3.01],["moves.",3.01,3.32]],
  'n-9': [["Comment",0.06,0.32],["where",0.32,0.53],["your",0.53,0.67],["tongue",0.67,0.9],["was.",0.9,1.02]],
};
const W = (id, i) => V[id] + WORDS[id][i][1];
const END = (id) => V[id] + WORDS[id].at(-1)[2];
const CAPS = captions({
  'n-1': ["Where's your *tongue*", '*right now?*', "Don't *move it.*"],
  'n-2': ["If it's *resting low,*", 'behind your', '*bottom teeth,*', 'try this.'],
  'n-3': ['Put the *tip*', "where you'd say", 'the letter *N.*'],
  'n-4': ['Then *lift*', 'your *whole tongue*', 'flat to the *roof*', 'of your mouth,', '*back part too.*'],
  'n-5': ['*Lips closed,*', 'teeth *lightly touching,*', 'breathe through', 'your *nose.*'],
  'n-6': ["It's a *resting spot,*", 'not a *hard press.*'],
  'n-7': ['In *FaceRep*', "it's called *mewing:*", '*four holds*', 'of *twenty seconds,*', 'in the *jawline* program.'],
  'n-8': ['Then try the *face scan:*', '*six quick moves,*', 'and it *charts*', 'how your *face moves.*'],
  'n-9': ['*Comment*', 'where your *tongue* was.'],
}, WORDS, V);
CAPS[0].from = -0.2; // the first frame is the cover: it already says "Where's your tongue"

// The pictures are 720 x 1280: view(x, y, z) is z times closer, centred on the picture's point (x, y) but never
// past its edges.
function view(x, y, z = 1) {
  const k = 1.5 * z, hw = 540 / k, hh = 960 / k;
  return { fx: clamp(x, hw, 720 - hw), fy: clamp(y, hh, 1280 - hh), k };
}
const smooth = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const picture = (c, pic, cam) => camera(c, cam, () => c.drawImage(pic, 0, 0));
const mix = (a, b, k) => a + (b - a) * k;

// Inside his mouth, in the straight picture's pixels (01-straight.png): the X-ray window, the roof of the mouth from
// behind the top teeth back, the teeth, and the tongue's top edge low (resting on the floor, its tip behind the bottom
// teeth) and up (flat under the roof, its tip just behind the top teeth). Its underside stays put.
const XRAY = { at: [494, 566], r: 104 };
const ROOF = [[548, 553], [530, 542], [506, 534], [476, 531], [446, 535], [419, 543], [396, 555]];
const TOP_TEETH = [[546, 545], [556, 546], [557, 563], [548, 564]];
const LOW_TEETH = [[544, 569], [554, 569], [552, 586], [543, 585]];
const TONGUE_LOW = [[540, 581], [528, 575], [506, 572], [478, 571], [450, 574], [423, 580], [398, 588]];
const TONGUE_UP = [[545, 556], [531, 548], [507, 540], [477, 537], [447, 541], [420, 548], [397, 559]];
const UNDER = [[390, 630], [430, 612], [465, 608], [498, 605], [523, 597], [539, 588]];
const NOSTRIL = [570, 505];

// A smooth closed or open path through points (midpoint curves).
function curve(c, pts, close = false) {
  c.moveTo(...pts[0]);
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i], [nx, ny] = pts[i + 1];
    c.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
  }
  c.lineTo(...pts.at(-1));
  if (close) c.closePath();
}

// The tongue's top edge: tip from 0 (low) to 1 (up); body likewise; the points in between follow both.
const tongueTop = (tip, body) => TONGUE_LOW.map(([x, y], i) => {
  const k = mix(tip, body, Math.min(1, i / 2));
  return [mix(x, TONGUE_UP[i][0], k), mix(y, TONGUE_UP[i][1], k)];
});

// The X-ray window over his mouth (alpha 0 to 1), drawn in picture pixels under the camera. back: the back part of
// the tongue glows (0 to 1).
function xray(c, cam, { alpha, tip, body, back = 0 }) {
  if (alpha <= 0) return;
  camera(c, cam, () => {
    const px = 1 / cam.k, [cx, cy] = XRAY.at, r = XRAY.r * (0.85 + 0.15 * easeOut(alpha));
    c.save();
    c.globalAlpha = alpha;
    c.beginPath();
    c.arc(cx, cy, r, 0, Math.PI * 2);
    c.save();
    c.clip();
    c.fillStyle = 'rgba(6, 18, 38, 0.72)';
    c.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    c.strokeStyle = 'rgba(62, 216, 228, 0.10)'; // a faint grid
    c.lineWidth = 2 * px;
    for (let g = -r; g <= r; g += 16) {
      c.beginPath(); c.moveTo(cx + g, cy - r); c.lineTo(cx + g, cy + r); c.stroke();
      c.beginPath(); c.moveTo(cx - r, cy + g); c.lineTo(cx + r, cy + g); c.stroke();
    }
    for (const tooth of [TOP_TEETH, LOW_TEETH]) {
      c.fillStyle = 'rgba(240, 246, 255, 0.92)';
      c.beginPath();
      c.roundRect(Math.min(...tooth.map((p) => p[0])), Math.min(...tooth.map((p) => p[1])), 10, 17, 4);
      c.fill();
    }
    const top = tongueTop(tip, body);
    c.beginPath();
    curve(c, [...top, ...UNDER], true);
    const up = Math.min(tip, body);
    c.fillStyle = `rgba(255, ${Math.round(mix(120, 150, up))}, ${Math.round(mix(130, 160, up))}, 0.88)`;
    c.fill();
    c.strokeStyle = up > 0.5 ? CYAN : RED_LINE;
    c.lineWidth = 6 * px;
    c.beginPath();
    curve(c, top);
    c.stroke();
    if (back > 0) { // the back part glows
      c.strokeStyle = `rgba(255, 210, 51, ${back})`;
      c.lineWidth = 12 * px;
      c.beginPath();
      curve(c, top.slice(3));
      c.stroke();
    }
    c.strokeStyle = 'rgba(255, 255, 255, 0.85)'; // the roof of the mouth
    c.lineWidth = 5 * px;
    c.setLineDash([14 * px, 10 * px]);
    c.beginPath();
    curve(c, ROOF);
    c.stroke();
    c.setLineDash([]);
    c.restore();
    c.strokeStyle = CYAN; // the ring
    c.lineWidth = 6 * px;
    c.shadowColor = CYAN;
    c.shadowBlur = 24;
    c.beginPath();
    c.arc(cx, cy, r, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  });
}

// Where the tongue's tip and the middle of its top edge are on screen.
const tipAt = (tip, body, cam) => toScreen(tongueTop(tip, body)[0], cam);
const midAt = (tip, body, cam) => toScreen(tongueTop(tip, body)[3], cam);
const CLOSE = view(480, 560, 2.4);

// 1. Hook: close on his profile, the camera creeping in toward his mouth.
function hook(c, s, img, t) {
  picture(c, img['01-straight'], view(500, 520, 1.5 + 0.25 * smooth(t, 0, W('n-1', 5))));
}

// 2. "Don't move it.": he is on his phone, like you.
function onPhone(c, s, img) {
  picture(c, img['02-phone'], view(400, 480, 1.15 + 0.03 * s));
}

// 3. The X-ray opens: his tongue lies low, its tip behind his bottom teeth.
function low(c, s, img, t) {
  const cam = view(480, 560, 2.1 + 0.3 * smooth(t, V['n-2'], END('n-2')));
  picture(c, img['01-straight'], cam);
  xray(c, cam, { alpha: smooth(t, V['n-2'], V['n-2'] + 0.5), tip: 0, body: 0 });
  chip(c, t, [[W('n-2', 2), 'TONGUE LOW']], { x: 300, y: 1560, to: midAt(0, 0, cam) });
}

// 4. The tip goes up first, to the spot behind the top teeth ("n"), then the whole tongue lies flat on the roof, and
// on "back part too" its back part glows.
function lift(c, s, img, t) {
  const cam = CLOSE;
  const tip = smooth(t, W('n-3', 2), W('n-3', 8) + 0.3);
  const body = smooth(t, W('n-4', 1), W('n-4', 8) + 0.3);
  const back = clamp((t - W('n-4', 12)) / 0.3) * (0.6 + 0.4 * Math.sin((t - W('n-4', 12)) * 9));
  picture(c, img['01-straight'], cam);
  xray(c, cam, { alpha: 1, tip, body, back: Math.max(0, back) });
  if (t < V['n-4']) chip(c, t, [[W('n-3', 2), 'TIP BEHIND TOP TEETH']], { x: 540, y: 300, to: tipAt(tip, 0, cam) });
  else chip(c, t, [[W('n-4', 3), 'WHOLE TONGUE UP'], [W('n-4', 12), 'BACK PART TOO']], { x: 540, y: 300, to: midAt(1, body, cam) });
}

// 5. Lips closed, teeth lightly touching (the X-ray shows them), then air flows in through his nose.
function breathe(c, s, img, t) {
  const cam = view(500, 550, 2.1 - 0.2 * smooth(t, V['n-5'], END('n-5')));
  picture(c, img['01-straight'], cam);
  xray(c, cam, { alpha: 1 - smooth(t, W('n-5', 5), W('n-5', 5) + 0.4), tip: 1, body: 1 });
  chip(c, t, [[W('n-5', 0), 'LIPS CLOSED'], [W('n-5', 2), 'TEETH TOUCHING'], [W('n-5', 5), 'NOSE BREATHING']], { x: 540, y: 300 });
  const flow = t - W('n-5', 5);
  if (flow > 0) { // three dashes stream into the nostril
    const [nx, ny] = toScreen(NOSTRIL, cam);
    c.save();
    c.strokeStyle = CYAN;
    c.lineCap = 'round';
    c.lineWidth = 7;
    c.globalAlpha = clamp(flow / 0.3);
    for (let i = 0; i < 3; i++) {
      const p = ((flow * 0.9 + i / 3) % 1), x = nx + 260 * (1 - p), y = ny + 70 * (1 - p) + (i - 1) * 26 * (1 - p);
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 60, y + 16);
      c.stroke();
    }
    c.restore();
  }
}

// 6. At his desk at night: a resting spot, not a hard press.
function atDesk(c, s, img, t) {
  picture(c, img['03-desk'], view(390, 540, 1.1 + 0.08 * (s / 3)));
  chip(c, t, [[W('n-6', 4), 'LIGHT, NOT HARD']], { x: 540, y: 230 });
}

// 7. The app: its Mewing card (the exercise page's words: JAWLINE, MEWING, 4 reps · hold 20s · relax 5s) and the App
// Store card, then the face scan.
function app(c, s, img, t) {
  sky(c, { glowX: 540, glowY: 800 });
  const pop = popIn(t, W('n-7', 4), 0.35), k = easeOut(pop);
  if (pop > 0) {
    c.save();
    c.translate(540, 760 + 80 * (1 - k));
    c.globalAlpha = clamp(pop * 1.6);
    c.shadowColor = 'rgba(20, 30, 60, 0.25)';
    c.shadowBlur = 40;
    c.shadowOffsetY = 14;
    c.fillStyle = '#FFFFFF';
    c.beginPath();
    c.roundRect(-430, -230, 860, 460, 56);
    c.fill();
    c.shadowColor = 'transparent';
    c.textBaseline = 'alphabetic';
    c.fillStyle = '#E5322D';
    c.font = '700 40px -apple-system, system-ui, sans-serif';
    c.fillText('JAWLINE', -370, -110);
    c.fillStyle = '#0B0D10';
    c.font = '150px Anton';
    c.fillText('MEWING', -372, 50);
    c.fillStyle = '#5B616B';
    c.font = '500 46px -apple-system, system-ui, sans-serif';
    c.fillText('4 reps · hold 20s · relax 5s', -370, 140);
    c.restore();
  }
  chip(c, t, [[W('n-7', 5), '4 x 20 S']], { x: 540, y: 330 });
  storeCard(c, img.icon, { y: 1600, pop: popIn(t, W('n-7', 1), 0.35), name: APP_NAME });
}

// 8. The face scan (docs/face-scan.md): its six moves and a chart of Movement and Balance. The lines stay level on
// purpose: the scan measures how the face moves, it promises no rise.
const SCAN_MOVES = ['Brows', 'Squint', 'Smile', 'Pucker', 'Open', 'Puff'];
function scan(c, s, img, t) {
  sky(c, { glowX: 540, glowY: 800 });
  const pop = popIn(t, W('n-8', 3), 0.35), k = easeOut(pop);
  if (pop > 0) {
    c.save();
    c.translate(540, 820 + 80 * (1 - k));
    c.globalAlpha = clamp(pop * 1.6);
    c.shadowColor = 'rgba(20, 30, 60, 0.25)';
    c.shadowBlur = 40;
    c.shadowOffsetY = 14;
    c.fillStyle = '#FFFFFF';
    c.beginPath();
    c.roundRect(-430, -400, 860, 800, 56);
    c.fill();
    c.shadowColor = 'transparent';
    c.textBaseline = 'alphabetic';
    c.fillStyle = '#E5322D';
    c.font = '700 40px -apple-system, system-ui, sans-serif';
    c.fillText('FACE SCAN', -370, -300);
    // The six moves light up one by one on "six quick moves".
    c.font = '600 38px -apple-system, system-ui, sans-serif';
    SCAN_MOVES.forEach((name, i) => {
      const on = smooth(t, W('n-8', 5) + i * 0.12, W('n-8', 5) + i * 0.12 + 0.2);
      const x = -370 + (i % 3) * 260, y = -230 + Math.floor(i / 3) * 90;
      c.fillStyle = on > 0 ? `rgba(229, 50, 45, ${0.12 * on})` : '#F1F2F4';
      c.beginPath();
      c.roundRect(x, y, 240, 70, 35);
      c.fill();
      c.fillStyle = on > 0.5 ? '#0B0D10' : '#9AA0A8';
      c.fillText(name, x + 32, y + 48);
    });
    // The chart draws itself on "charts": two level lines, Movement and Balance, scan after scan.
    const draw = smooth(t, W('n-8', 10), W('n-8', 10) + 1.0);
    const lines = [
      { name: 'Movement', color: '#E5322D', ys: [70, 52, 64, 46, 58, 50] },
      { name: 'Balance', color: '#2B7BE5', ys: [190, 176, 196, 182, 172, 186] },
    ];
    c.strokeStyle = '#E3E5E8';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(-370, 280);
    c.lineTo(370, 280);
    c.stroke();
    for (const { name, color, ys } of lines) {
      c.strokeStyle = color;
      c.fillStyle = color;
      c.lineWidth = 8;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.save();
      c.beginPath();
      c.rect(-400, -40, 800 * draw, 340);
      c.clip();
      c.beginPath();
      ys.forEach((y, i) => (i ? c.lineTo : c.moveTo).call(c, -370 + i * 148, y));
      c.stroke();
      ys.forEach((y, i) => { c.beginPath(); c.arc(-370 + i * 148, y, 12, 0, Math.PI * 2); c.fill(); });
      c.restore();
      c.globalAlpha = clamp(pop * 1.6) * draw;
      c.font = '700 34px -apple-system, system-ui, sans-serif';
      c.fillText(name, -370, ys[0] - 30);
      c.globalAlpha = clamp(pop * 1.6);
    }
    c.restore();
  }
  chip(c, t, [[W('n-8', 5), '6 MOVES']], { x: 540, y: 300 });
  storeCard(c, img.icon, { y: 1600, pop: 1, name: APP_NAME });
}

// 9. The ask: his profile, the X-ray with his tongue up, and the App Store card.
function ask(c, s, img, t) {
  const cam = view(480, 560, 1.9 + 0.08 * (s / 2.5));
  picture(c, img['01-straight'], cam);
  xray(c, cam, { alpha: smooth(t, V['n-9'], V['n-9'] + 0.4), tip: 1, body: 1 });
  storeCard(c, img.icon, { y: 1600, pop: popIn(t, V['n-9'] + 0.3, 0.35), name: APP_NAME });
}

const SHOTS = [
  [0, hook], [W('n-1', 5), onPhone], [V['n-2'], low], [V['n-3'], lift], [V['n-5'], breathe], [V['n-6'], atDesk],
  [V['n-7'], app], [V['n-8'], scan], [V['n-9'], ask],
];

let buffer = null;
export const REEL = {
  seconds: Math.ceil(END('n-9') + 1.6),
  screens: [],
  art: ['01-straight', '02-phone', '03-desk'],
  stills: [0, 1.6, 3.2, 5.9, 8.2, 10.0, 12.0, 13.8, 17.5, 20.4, 22.4, 24.5],
  makeSound: softBed,
  cues: { cuts: SHOTS.slice(1).map(([at]) => at), dings: [W('n-7', 4), W('n-8', 3)], end: END('n-9') + 0.8 },
  voice: Object.entries(V).map(([id, at]) => ({ id, at })),
  draw(c, t, img) {
    if (!buffer) buffer = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 });
    const b = buffer.getContext('2d');
    const i = SHOTS.findLastIndex(([at]) => t >= at), s = t - SHOTS[i][0];
    b.setTransform(1, 0, 0, 1, 0, 0);
    b.clearRect(0, 0, 1080, 1920);
    b.imageSmoothingQuality = 'high';
    SHOTS[i][1](b, s, img, t);
    // Every cut lands with a quick zoom and a blur that clears in 0.18 s.
    const kick = i === 0 ? 0 : 1 - clamp(s / 0.18);
    c.save();
    if (kick > 0) c.filter = `blur(${10 * kick}px)`;
    const z = 1 + 0.07 * kick * kick;
    c.translate(540, 960);
    c.scale(z, z);
    c.translate(-540, -960);
    c.drawImage(buffer, 0, 0);
    c.restore();
    caption(c, CAPS, t);
    grain(c, 0.025);
  },
};
