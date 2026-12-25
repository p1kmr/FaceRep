// "Take the tape off your mouth" (script.md): Cole argues back through the tape, in court and in class, and nobody understands a word. The red
// cross falls on what they told him, then the fact: little proof it helps. The blocked nose is the one serious moment. Then he rips it off.
// Cole, the 2D cartoon guy: 042's and 047's own pictures without the blue. The tape, the sheep, the rooms and the rest are drawn in code
// (/page/tape/). Only the tape is ever on his face, always below his nose, and his nose is always free.
// Render: node reels/render.mjs reels/056-mouth-tape
// Voice: voice.json (Gemini Puck), not recorded yet. WORDS are a guess at his speed, a little slower so the captions can be read; after
// reels/voice.mjs, reels/words.mjs --write puts the real times here and everything moves with them.

import { flash } from '/page/draw.js';
import { CYAN, RED_LINE, YELLOW, caption, captions, chip, clamp, endAtCuts, fontsReady, popIn, storeCard } from '/page/explain.js';
import { APP_NAME, INK, WHITE, eb, eo, mix, round2, smooth } from '/page/kit/base.js';
import { timing } from '/page/kit/timing.js';
import { slamWords } from '/page/kit/titles.js';
import { faceBoxes } from '/page/kit/spots.js';
import { looped } from '/page/kit/loop.js';
import { CALM, blueSky, camera, cole, stand } from '/page/cole/cut.js';
import { at, ink, letters, paint, pen } from '/page/cole/ink.js';
import { cross } from '/page/cole/marks.js';
import { grip, hand } from '/page/cole/hand.js';
import { RIGHT, hanging, strip } from '/page/tape/strip.js';
import { clicker, gavel, sheep } from '/page/tape/sheep.js';
import { heart, nose, paper, phone, proof, roll, study, talk, warning } from '/page/tape/things.js';
import { bedroom, bench, blanket, cuff, court as courtroom, lecture, pillow, suit } from '/page/tape/rooms.js';
import { lens, sleeve, steth } from '/page/tape/doctor.js';
import { comicSound } from '/page/comic/mix.js';

await fontsReady();

// ---- Timing -----------------------------------------------------------------------------------------------------------
const WORDS = {
  'n-1': [["Take",0.05,0.38],["the",0.38,0.57],["tape",0.57,0.91],["off",0.91,1.12],["your",1.12,1.35],["mouth.",1.35,1.64]],
  'n-2': [["Better",0.05,0.45],["sleep?",0.45,0.75]],
  'n-3': [["Better",0.05,0.45],["jaw?",0.45,0.72]],
  'n-4': [["That's",0.05,0.31],["what",0.31,0.55],["they",0.55,0.8],["told",0.8,1.03],["you.",1.03,1.24]],
  'n-5': [["Doctors",0.05,0.48],["looked",0.48,0.87],["at",0.87,1.04],["ten",1.04,1.28],["studies.",1.28,1.72]],
  'n-6': [["Little",0.05,0.45],["proof",0.45,0.74],["it",0.74,0.91],["helps.",0.91,1.2]],
  'n-7': [["And",0.05,0.24],["if",0.24,0.41],["your",0.41,0.64],["nose",0.64,0.98],["is",0.98,1.15],["blocked,",1.15,1.58],["it",1.72,1.88],["could",1.88,2.14],["be",2.14,2.32],["dangerous.",2.32,2.92]],
  'n-8': [["Snore",0.05,0.41],["a",0.41,0.55],["lot?",0.55,0.78],["Ask",1.23,1.43],["a",1.43,1.56],["doctor,",1.56,1.97],["not",2.14,2.33],["your",2.33,2.56],["feed.",2.56,2.86]],
  'n-9': [["Train",0.05,0.31],["your",0.31,0.55],["face",0.55,0.88],["while",0.88,1.22],["you're",1.22,1.5],["awake.",1.5,1.98],["That's",2.38,2.64],["FaceRep.",2.64,3.2]],
  'n-10': [["Have",0.05,0.38],["you",0.38,0.57],["tried",0.57,0.85],["it?",0.85,1.05]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-1': 0.26, 'n-2': 0.42, 'n-3': 0.42, 'n-4': 0.12, 'n-5': 0.1, 'n-6': 0.3, 'n-7': 1.36, 'n-8': 0.28 }, hold: 1.7 });
const LOOP = 0.3;

// ---- Shots ------------------------------------------------------------------------------------------------------------
const PULL = END('n-7') + 0.2, OFF = PULL + 0.56, OW = OFF + 0.14; // his hand has the tape's end; it comes off; he says so
const ASK = W('n-8', 3) - 0.06, FEED = W('n-8', 6) - 0.06, END_ = W('n-9', 6) - 0.05;
const SHOTS = [[0, hook], [V['n-2'], trial], [V['n-3'], lesson], [V['n-4'], told], [V['n-5'], ten], [V['n-6'], little], [V['n-7'], blocked], [PULL, rip], [V['n-8'], snore], [ASK, doctor], [FEED, feed], [V['n-9'], train], [END_, end]];
const shotAt = (t) => SHOTS.findLastIndex(([from]) => t >= from);
const shotEnd = (i) => SHOTS[i + 1]?.[0] ?? REEL_SECONDS;
const ring = (t, from, f = 34, d = 7) => (t < from ? 0 : Math.sin((t - from) * f) * Math.exp(-(t - from) * d)); // a spring that settles
const chat = (t) => 0.5 + 0.5 * Math.sin(t * 27) * Math.cos(t * 9.3); // how a taped mouth talks

/** Him, with the tape on (tape: options for strip) and whatever he wears (wear(c)); tip: he leans round his collar. */
function him(c, img, pic, cam, { tape = null, tip = 0, wear = null } = {}) {
  cole(c, img[pic], cam, { rot: tip });
  camera(c, cam, () => { c.fillStyle = '#1F1D1D'; c.fillRect(-222, 2080, 1308, 700); }); // his shirt goes on to the bottom of any frame
  wear?.();
  if (tape) camera(c, cam, () => { if (tip) { c.translate(433, 1240); c.rotate(tip); c.translate(-433, -1240); } strip(c, tape); });
}

// 1. The cover and hook: tape on his mouth. A finger tells him to take it off. He has a lot to say about that.
const HOOKED = (t) => stand({ eyes: 684, k: 1.05 * mix(1, 1.03, eo(t / 2)) });
const JAB = W('n-1', 2), REFUSE = W('n-1', 5) + 0.1;
function hook(c, img, t) {
  const no = t > REFUSE, tip = no ? 0.035 * Math.sin((t - REFUSE) * 19) * Math.exp(-(t - REFUSE) * 1.2) : 0;
  blueSky(c);
  him(c, img, '01-front-cut', HOOKED(t), { tip, tape: { talk: t < 0.05 ? 0.4 : t < 0.42 || no ? chat(t) : 0.1 } });
  const come = eo((t - 0.42) / 0.2) * (1 - smooth(t, REFUSE + 0.1, REFUSE + 0.35)), poke = 26 * (Math.abs(ring(t, JAB, 15, 3)) + Math.abs(ring(t, W('n-1', 5), 15, 3)));
  if (come > 0) hand(c, 'point', mix(-460, -70, come) + poke, 990, { rot: Math.PI / 2, k: 0.8 });
  const p = no ? eb((t - REFUSE) / 0.2) : 1;
  if (!no) talk(c, ['MMPH?'], 610, 1320, 1 - smooth(t, REFUSE - 0.1, REFUSE), { w: 470, h: 190, size: 128, to: [830, 1050], t });
  else talk(c, ['MMPH MMPH', 'MMPH!'], 560, 1290, p, { w: 780, h: 250, size: 116, to: [830, 1040], typed: (t - REFUSE) / 0.45, loud: 1, t });
  slamWords(c, 'TAKE THE TAPE', t, -1, { y: 342, size: 122, box: YELLOW });
  slamWords(c, 'OFF YOUR MOUTH', t, -1, { y: 488, size: 128, box: RED_LINE, color: WHITE });
}

// 2. In court: his case for better sleep. The judge is a sheep, and it is losing the will to live.
const SPEECH = (t) => stand({ x: 650, eyes: 800, k: 0.62 * mix(1, 1.03, eo((t - V['n-2']) / 1.4)) });
function trial(c, img, t) {
  const s = t - V['n-2'], cam = SPEECH(t), bang = clamp((s - 0.95) / 0.09) * (1 - smooth(s, 1.06, 1.16));
  courtroom(c);
  sheep(c, 210, 790, { k: 1.02, robe: true, wig: true, eyes: s > 0.8 ? 'sure' : 'open', look: [0.9, 0.2], arms: [null, [46, 116]], hold: [null, gavel(mix(0.4, 1.36, bang))], nod: 0.04 * ring(s, 1.04) });
  bench(c, -40, 380, 960 + 8 * ring(s, 1.04));
  him(c, img, s > 0.62 ? '04-strain-cut' : '01-front-cut', cam, { tape: { talk: chat(t) }, wear: () => suit(c, cam), tip: 0.02 * Math.sin(t * 11) });
  hand(c, 'point', 962, 1130 - 34 * Math.abs(Math.sin(t * 9)), { k: 0.62, rot: 0.1 + 0.06 * Math.sin(t * 18), arm: 300 });
  cuff(c, 962, 1130 - 34 * Math.abs(Math.sin(t * 9)), { k: 0.62, rot: 0.1 + 0.06 * Math.sin(t * 18) });
  talk(c, ['MMPH MMPH MMPH,', 'MMPH MMPH:', 'MMPH!'], 540, 1300, s / 0.18, { w: 860, h: 320, size: 90, to: [470, 1030], typed: (s - 0.06) / 0.85, loud: s > 0.62 ? 0.8 : 0, t });
  slamWords(c, 'BETTER SLEEP?', t, W('n-2', 0), { y: 262, size: 136, box: RED_LINE, color: WHITE });
}
// 3. In class: the lecture on better jaws. Everybody has learned to sleep.
const TEACH = (t) => stand({ x: 262, eyes: 760, k: 0.56 });
function lesson(c, img, t) {
  const s = t - V['n-3'], tap = Math.abs(Math.sin(s * 8.4));
  c.fillStyle = '#F3E3C3'; c.fillRect(0, 0, 1080, 1920);
  c.fillStyle = '#E2CCA2'; c.fillRect(0, 1130, 1080, 800); c.fillStyle = '#C9AE7D'; c.fillRect(0, 1130, 1080, 10);
  lecture(c, 500, 400, 540, 470, 0.2 + s / 0.8);
  him(c, img, '01-front-cut', TEACH(t), { tape: { talk: chat(t) }, wear: () => suit(c, TEACH(t), '#17A7B8', '#0F7583') });
  const hx = 520, hy = 1064, a = 0.42 + 0.07 * tap;
  at(c, hx, hy, { rot: a }, () => { pen(c, 'M0,30 V-268', 20); pen(c, 'M0,30 V-268', 9, '#A8683C'); ink(c, 'M-10,-290 H10 V-264 H-10 Z', { fill: '#E5322D', line: 6 }); });
  grip.arm(c, hx, hy, { rot: 0.18, k: 0.6, arm: 300 });
  cuff(c, hx, hy, { rot: 0.18, k: 0.6 });
  at(c, hx, hy, { rot: a - Math.PI / 2 }, () => grip.fist(c, 0, 0, { k: 0.6 }));
  talk(c, ['MMPH MMPH MMPH.', 'MMPH?'], 610, 1190, s / 0.18, { w: 800, h: 210, size: 88, to: [404, 985], typed: (s - 0.05) / 0.6, t });
  [[170, 0.02], [540, 0.35], [910, 0.2]].forEach(([x, d], i) => { // the class
    const out = smooth(s, 0.1 + d, 0.4 + d);
    sheep(c, x, 1450 + 14 * out + 4 * Math.sin(t * 3 + i), { k: 0.72, eyes: out > 0.6 ? 'sleep' : out > 0.05 ? 'tired' : 'open', nod: 0.34 * out * (i % 2 ? -1 : 1), look: [0, -0.6] });
  });
  slamWords(c, 'BETTER JAW?', t, W('n-3', 0), { y: 262, size: 136, box: RED_LINE, color: WHITE });
}

// 4. Who told him: the man of tape, on his phone. The red cross falls on "told".
const NOPE = W('n-4', 3);
const tick = (c, x, y) => { pen(c, `M${x - 20},${y} L${x - 4},${y + 18} L${x + 26},${y - 22}`, 18); pen(c, `M${x - 20},${y} L${x - 4},${y + 18} L${x + 26},${y - 22}`, 9, '#3FC27A'); };
function guru(c, t, x, y, rot, { from, bad, lines }) {
  const s = t - from;
  grip.arm(c, x + 10, y + 420, { k: 1.5, arm: 900 });
  phone(c, x, y, 560, 880, rot, () => {
    for (let i = 0; i < 12; i++) at(c, 280, 330, { rot: (i * Math.PI) / 6 + t * 0.4 }, () => paint(c, 'M0,0 L-70,-900 H70 Z', '#FFE39A'));
    at(c, 64, 96, {}, () => { ink(c, 'M-34,0 a34,34 0 1,0 68,0 a34,34 0 1,0 -68,0 Z', { fill: '#C3CBD3', line: 6 }); ink(c, 'M-15,0 a15,15 0 1,0 30,0 a15,15 0 1,0 -30,0 Z', { fill: '#FFF3D2', line: 5 }); });
    letters(c, 'TAPE GURU', 232, 98, 58, '#17110F');
    if (bad) at(c, 280, 420, { rot: 1.35 * eb(clamp((s - bad) / 0.3)) }, () => roll(c, 0, -96, { k: 1.02, mood: s > bad ? 'gasp' : 'sell', arms: [1.2, 1.2], t }));
    else roll(c, 280, 330 + 12 * Math.abs(Math.sin(t * 8)), { k: 1.04, mood: 'sell', arms: [0.9 + 0.3 * Math.sin(t * 16), 0.9 - 0.3 * Math.sin(t * 16)], t });
    lines.forEach((str, i) => { const p = eb((s - 0.04 - i * 0.12) / 0.16); if (p <= 0) return; at(c, 280, 610 + i * 100, { k: p }, () => { const q = new Path2D(); q.roundRect(-242, -42, 484, 84, 22); ink(c, q, { fill: '#FFFFFF', line: 7 }); letters(c, str, lines.length > 1 ? -26 : 0, 0, 58, '#17110F', { maxW: 370 }); if (lines.length > 1) tick(c, 196, 0); }); });
  });
  at(c, x + 304, y + 250, { rot: -Math.PI / 2 }, () => grip.fist(c, 0, 0, { k: 1.2 }));
  for (let i = 0; i < 6 && !bad; i++) { const q = (s * 1.1 + i * 0.19) % 1; heart(c, x + 330 + 44 * Math.sin(q * 7 + i), y + 330 - 640 * q, (0.7 + 0.12 * (i % 3)) * Math.min(1, q * 6, (1 - q) * 5), i % 2 ? '#FF5A4F' : '#FF8FB1'); }
}
function told(c, img, t) {
  blueSky(c);
  guru(c, t, 520, 880 + 10 * ring(t, NOPE), -0.03, { from: V['n-4'], lines: ['BETTER SLEEP', 'BETTER JAW', 'BETTER EVERYTHING'] });
  cross(c, 520, 1040, (t - NOPE) / 0.2, 190);
  slamWords(c, '"TRUST ME, BRO"', t, V['n-4'] + 0.05, { y: 262, size: 126, box: RED_LINE, color: WHITE });
}

// 5. Ten studies land on the judge's desk, one after another.
const DESK = 1240, DROP = V['n-5'] + 0.02, EACH = (W('n-5', 3) + 0.06 - DROP) / 10, PILE = [236, DESK - 6];
const READ = () => stand({ x: 560, eyes: 790, k: 0.58 });
const ruling = (c, y) => { ink(c, `M-40,${y} H1120 V2000 H-40 Z`, { fill: '#8E5329', line: 8, inside: () => { c.fillStyle = '#B56F3A'; c.fillRect(-60, y, 1240, 58); c.fillStyle = '#6E3C1A'; c.fillRect(-60, y + 58, 1240, 10); } }); };
const pile = (c, n, t, x = PILE[0], y = PILE[1]) => { for (let i = 0; i < n; i++) paper(c, x + 9 * Math.sin(i * 2.3), y - i * 21 - 2, 0.03 * Math.sin(i * 3.1) , i); };
function ten(c, img, t) {
  const n = Math.min(10, Math.max(0, Math.floor((t - DROP) / EACH)));
  courtroom(c);
  sheep(c, 916, 1096, { k: 0.86, robe: true, wig: true, specs: true, eyes: 'open', look: [-0.9, mix(-0.7, 0.7, ((t - DROP) / EACH) % 1)], mouth: 'o' });
  him(c, img, '01-front-cut', READ(), { tape: { talk: n >= 10 ? 0 : 0.35 * chat(t) }, wear: () => suit(c, READ()) });
  ruling(c, DESK);
  pile(c, n, t);
  for (let i = n; i < 10; i++) { // on their way, from the upper left
    const p = (t - DROP) / EACH - i + 1.6; if (p <= 0 || p >= 2.6) continue; const q = clamp(p / 2.6);
    study(c, mix(80 + 60 * (i % 3), PILE[0], q), mix(330, PILE[1] - i * 21 - 40, q * q), mix(0.9, 1.1, q), mix(-0.7, 0, q) * (i % 2 ? 1 : -1), i + 1);
  }
  if (t > W('n-5', 3)) slamWords(c, '10 STUDIES', t, W('n-5', 3), { y: 300, size: 144, box: YELLOW });
  chip(c, t, [[V['n-5'] + 0.3, 'PLOS ONE, 2025 · 213 PEOPLE']], { x: 540, y: 156, size: 32 });
}
// 6. Little proof: there it is, and it is very little.
const LOOK = () => stand({ x: 400, eyes: 716, k: 0.56 });
const SEEN = W('n-6', 1) - 0.12;
function little(c, img, t) {
  const s = t - SEEN, inn = eo((s + 0.06) / 0.26), gx = mix(900, 470, inn), gy = mix(1000, 1190, inn), r = 176;
  courtroom(c);
  sheep(c, 916, 1096, { k: 0.86, robe: true, wig: true, specs: true, eyes: s > 0.3 ? 'tired' : 'open', look: [-0.9, 0.6], arms: [[(gx + r + 170 - 916) / 0.86, (gy + 14 - 1096) / 0.86], null] });
  him(c, img, '01-front-cut', LOOK(), { tape: { talk: 0.1 }, wear: () => suit(c, LOOK()) });
  ruling(c, 1318);
  pile(c, 10, t, 130, 1312);
  proof(c, 470, 1300, { k: 0.3, t, wave: t * 18 });
  if (s < -0.06) for (const m of [-1, 0, 1]) pen(c, `M${470 + m * 44},${1236 - 10 * (m === 0)} L${470 + m * 66},${1200 - 24 * (m === 0)}`, 9, '#FFD233');
  if (s > -0.06) lens(c, gx, gy, r, () => { c.fillStyle = '#C98149'; c.fillRect(-r, 96, 2 * r, 200); proof(c, -6, 6, { k: 1.5, t, wave: t * 18 }); });
  if (s > -0.06) at(c, gx + r + 170, gy, {}, () => ink(c, 'M-22,-26 H18 V26 H-22 C-32,10 -32,-10 -22,-26 Z', { fill: '#4A342A', line: 6 }));
  slamWords(c, 'LITTLE', t, W('n-6', 0), { y: 178, size: 104, box: WHITE });
  slamWords(c, 'PROOF', t, W('n-6', 1), { y: 322, size: 148, box: CYAN });
}

// 7. The serious second: a blocked nose, and a plain warning. No joke here, and he isn't in it.
const DANGER = W('n-7', 9), SHUT = W('n-7', 5);
function blocked(c, img, t) {
  const d = eo((t - DANGER) / 0.2), sh = clamp((t - SHUT) / 0.14);
  c.fillStyle = '#28304C'; c.fillRect(0, 0, 1080, 1920);
  c.fillStyle = '#323B5C'; for (let i = 0; i < 9; i++) { c.save(); c.translate(540, mix(880, 800, d)); c.rotate((i * Math.PI * 2) / 9 + 0.2); c.beginPath(); c.moveTo(0, 0); c.lineTo(-170, -1500); c.lineTo(170, -1500); c.fill(); c.restore(); }
  nose(c, 540, mix(880, 706, d) + 8 * ring(t, SHUT), { k: mix(1.4, 0.98, d), shut: t < SHUT ? 0 : sh });
  warning(c, 540, 1230, d, 262);
  if (t < DANGER) slamWords(c, 'BLOCKED NOSE?', t, V['n-7'] + 0.06, { y: 262, size: 140, box: WHITE });
  else slamWords(c, 'COULD BE DANGEROUS', t, DANGER, { y: 262, size: 130, box: RED_LINE, color: WHITE });
}

// 8. That settles it. He pulls, it stretches, it comes off. OW.
const RIPPED = (t) => stand({ eyes: 684, k: 1.05 });
function rip(c, img, t) {
  const p = smooth(t, PULL, OFF - 0.12), off = t >= OFF, cam = RIPPED(t), s = t - OFF, lift = clamp(s / 0.09);
  blueSky(c);
  if (t > OFF + 0.04) for (let i = 0; i < 16; i++) at(c, 540, 690, { rot: (i * Math.PI) / 8 + 0.1 }, () => paint(c, 'M0,0 L-70,-1500 H70 Z', 'rgba(255, 255, 255, 0.5)')); // behind him
  const pull = mix(152, 236, p) + (off ? 0 : 5 * Math.sin(t * 80) * p), tip = off ? -0.05 * ring(t, OFF, 24, 5) : 0.022 * p;
  him(c, img, off ? '04-strain-cut' : '01-front-cut', cam, { tip, tape: s < 0.09 ? { pull: pull + 330 * lift, tight: p, lift: lift * 0.9 } : null });
  const at0 = [540 + (RIGHT + pull - 24 - 433) * cam.k, 684 + (830 - 578) * cam.k + 6], h = off ? [mix(at0[0], 962, eo(s / 0.16)), mix(at0[1], 700, eo(s / 0.16))] : at0;
  grip.arm(c, ...h, { rot: off ? -0.08 : -0.2, k: 0.94, arm: 1500 });
  if (s >= 0.09) at(c, h[0], h[1] + 20, {}, () => hanging(c, { len: 290, sway: 0.1 + 0.55 * ring(t, OFF + 0.05, 15, 3.2) }));
  grip.fist(c, ...h, { rot: off ? -0.08 : -0.2, k: 0.94 });
  if (t >= OW) talk(c, ['OW.'], 420, 1310, (t - OW) / 0.16, { w: 420, h: 230, size: 176, to: [270, 1070], t });
}

// 9. Snore a lot? The sheep he was counting can't sleep either.
const BED = () => stand({ x: 440, eyes: 850, k: 0.7 });
function snore(c, img, t) {
  const s = t - V['n-8'], b = 26 * (0.5 - 0.5 * Math.cos(s * 5.6)), shake = 5 * Math.sin(t * 62) * smooth(s, 0.1, 0.3) * (s % 1.12 < 0.56);
  bedroom(c, 0, t, 860, 600);
  pillow(c, 440, 800, 0.98, '#C9D3EC', '#97A6CF');
  him(c, img, '03-closed-cut', BED());
  sheep(c, 880 + shake, 1130, { k: 0.92, eyes: 'tired', muffs: true, look: [-0.8, 0], rot: 0.04, nod: 0.03 * Math.sin(t * 40) });
  blanket(c, 1225, b);
  for (let i = 0; i < 4; i++) { const q = (s * 0.85 + i * 0.25) % 1; if (q > s) continue; at(c, mix(660, 800, q) + 20 * Math.sin(q * 8), mix(760, 420, q), { rot: 0.2 * Math.sin(q * 7), k: mix(0.4, 1.5, q) }, () => { c.save(); c.globalAlpha = Math.min(1, (1 - q) * 5); c.lineJoin = 'round'; c.lineWidth = 16; c.strokeStyle = '#24140D'; c.font = '96px Anton'; c.textAlign = 'center'; c.strokeText('Z', 0, 0); c.fillStyle = WHITE; c.fillText('Z', 0, 0); c.restore(); }); }
  slamWords(c, 'SNORE A LOT?', t, V['n-8'], { y: 262, size: 140, box: YELLOW });
}
// 10. Ask a doctor. His first words without tape.
const CLINIC = () => stand({ x: 500, eyes: 790, k: 0.74 });
function doctor(c, img, t) {
  const s = t - ASK, inn = 620 * (1 - eo(s / 0.26));
  c.fillStyle = '#DDF1F0'; c.fillRect(0, 0, 1080, 1920);
  c.fillStyle = '#C6E4E3'; for (let y = 0; y < 1920; y += 160) c.fillRect(0, y, 1080, 8); for (let x = 60; x < 1080; x += 160) c.fillRect(x, 0, 8, 1920);
  him(c, img, '05-soft-smile-cut', CLINIC());
  steth(c, 640 + inn, 1370 + 4 * Math.sin(t * 9));
  at(c, 800 + inn, 1370 + 4 * Math.sin(t * 9), {}, () => { at(c, 0, 0, { rot: -Math.PI / 2 }, () => grip.arm(c, 0, 0, { arm: 300, k: 0.9 })); at(c, 96, 0, { k: 0.9 }, () => sleeve(c)); at(c, 0, 0, { rot: -Math.PI / 2 }, () => grip.fist(c, 0, 0, { k: 0.9 })); });
  talk(c, ['DOC, I SNORE'], 292, 1236, (s - 0.12) / 0.18, { w: 480, h: 150, size: 88, to: [300, 1040], typed: 1, t });
  slamWords(c, 'ASK A DOCTOR', t, W('n-8', 3), { y: 262, size: 140, box: CYAN });
}
// 11. Not the man of tape.
const NOFEED = W('n-8', 8);
function feed(c, img, t) {
  blueSky(c);
  guru(c, t, 520, 880 + 10 * ring(t, NOFEED), 0.03, { from: FEED, bad: NOFEED - FEED, lines: ['"JUST ADD MORE TAPE"'] });
  cross(c, 520, 1238, (t - NOFEED) / 0.2, 118);
  slamWords(c, 'NOT YOUR FEED', t, FEED + 0.02, { y: 262, size: 140, box: RED_LINE, color: WHITE });
}

// 12. Awake: his reps, and the sheep counts them. Fair is fair.
const MORNING = () => stand({ x: 560, eyes: 826, k: 0.76 });
const REP = (W('n-9', 6) - 0.05 - V['n-9'] - 0.1) / 3, repAt = (i) => V['n-9'] + 0.1 + (i + 0.45) * REP;
function train(c, img, t) {
  const u = (t - V['n-9'] - 0.1) / REP, i = Math.max(0, Math.floor(u)), hold = u - i > 0.12 && u - i < 0.66, n = [0, 1, 2].filter((q) => t >= repAt(q)).length, last = n ? repAt(n - 1) : 0, hop = n ? Math.abs(ring(t, last, 16, 5)) : 0;
  bedroom(c, 1, t, 900, 640);
  him(c, img, u > 0 && hold ? '05-fish-cut' : '05-soft-smile-cut', MORNING());
  sheep(c, 214, 1300 - 46 * hop, { k: 1, eyes: 'open', mouth: 'smile', look: [0.8, -0.8], arms: [null, [70, 74 - 8 * hop]], hold: [null, clicker(n)], squash: 0.05 * ring(t, last, 24, 6) });
  if (n) talk(c, [`${n}!`], 178, 950, (t - last) / 0.12, { w: 190, h: 150, size: 116, to: [214, 1080], t });
  slamWords(c, 'TRAIN YOUR FACE', t, V['n-9'], { y: 262, size: 128, box: YELLOW });
  slamWords(c, "WHILE YOU'RE AWAKE", t, W('n-9', 3), { y: 408, size: 112, box: CYAN });
}

// 13. The App Store card (021's) with Cole on it. The tape is off his mouth. It isn't off his hand. Have you tried it?
const QUESTION = V['n-10'], ONCE = END('n-10') + 0.2, STILL = ONCE + 0.55;
const CARD = () => stand({ x: 520, eyes: 772, k: 0.76 });
function end(c, img, t) {
  const g = c.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, 'rgb(211, 223, 241)'); g.addColorStop(1, 'rgb(180, 198, 227)');
  c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
  const up = eo((t - QUESTION + 0.1) / 0.24), shake = t < ONCE ? 1 : Math.exp(-(t - ONCE) * 9), w = Math.sin(t * 24) * shake;
  him(c, img, t >= ONCE ? '01-front-cut' : '05-soft-smile-cut', CARD());
  if (up > 0) { // his hand, shaking it off; it stays
    const x = 948 + 16 * w, y = mix(1500, 1110, up), rot = 0.1 + 0.16 * w, k = 0.6, tipx = x + (14 * Math.cos(rot) + 340 * Math.sin(rot)) * k, tipy = y + (14 * Math.sin(rot) - 340 * Math.cos(rot)) * k;
    hand(c, 'claw', x, y, { k, rot, arm: 1700, wiggle: 0.25 * w });
    at(c, tipx, tipy + 26, {}, () => hanging(c, { len: 210, w: 64, sway: -0.75 * Math.sin(t * 24 - 1.1) * shake + 0.12, talk: t > STILL ? chat(t) : 0 }));
  }
  c.save();
  c.translate(500, 1330); c.scale(0.92, 0.92); c.translate(-540, -1330);
  storeCard(c, img.icon, { y: 1330, pop: popIn(t, END_ + 0.08, 0.4), name: APP_NAME });
  c.restore();
  slamWords(c, 'ON THE APP STORE', t, END_ + 0.2, { y: 1160, size: 92, box: INK, color: WHITE });
  if (t >= ONCE) talk(c, ['ONCE.'], 152, 876, (t - ONCE) / 0.16, { w: 236, h: 140, size: 94, to: [322, 1006], t });
  if (t >= STILL) talk(c, ['MMPH!'], 900, 690, (t - STILL) / 0.14, { w: 230, h: 116, size: 78, to: [930, 800], loud: 0.7, t });
  if (t < QUESTION) slamWords(c, 'TRAINS YOUR FACE', t, END_ + 0.02, { y: 206, size: 112, box: CYAN });
  else slamWords(c, 'HAVE YOU TRIED IT?', t, QUESTION, { y: 206, size: 116, box: YELLOW });
}

// ---- Captions: 2-3 words, *keyword* in yellow, on the words' own times; each ends at the next cut ---------------------
const CAPS = endAtCuts(captions({
  'n-1': ['Take *the tape*', 'off *your mouth.*'],
  'n-2': ['Better *sleep?*'],
  'n-3': ['Better *jaw?*'],
  'n-4': ["That's what", '*they* told you.'],
  'n-5': ['*Doctors* looked', 'at *ten studies.*'],
  'n-6': ['*Little* proof', 'it *helps.*'],
  'n-7': ['And if *your nose*', 'is *blocked,*', 'it could be', '*dangerous.*'],
  'n-8': ['Snore *a lot?*', 'Ask *a doctor,*', 'not *your feed.*'],
  'n-9': ['*Train* your face', "while you're", '*awake.*', "That's *FaceRep.*"],
  'n-10': ['Have you', '*tried it?*'],
}, WORDS, V, 1.2), SHOTS.map(([from]) => from));
const CAPTION = { y: 1545, size: 86 };

const FLASHED = [trial, lesson, told, ten, snore, doctor, train, end];
function frame(c, t, img) {
  const i = shotAt(t), [from, shot] = SHOTS[i];
  c.fillStyle = INK;
  c.fillRect(0, 0, 1080, 1920);
  c.imageSmoothingQuality = 'high';
  shot(c, img, t);
  if (FLASHED.includes(shot)) flash(c, t - from);
  if (shot === rip && t > OFF) flash(c, t - OFF);
  caption(c, CAPS, t, CAPTION);
}

// ---- For reels/check.mjs: the shot and where his eyes, brows and mouth are on screen --------------------------------
const CAMS = new Map([[hook, HOOKED], [trial, SPEECH], [lesson, TEACH], [ten, READ], [little, LOOK], [rip, RIPPED], [snore, BED], [doctor, CLINIC], [train, MORNING], [end, CARD]]);
function check(t) {
  const i = shotAt(t), [start, shot] = SHOTS[i], cam = CAMS.get(shot);
  return { shot: shot.name, start, end: shotEnd(i), face: cam ? faceBoxes(cam(t), CALM) : {} };
}

const LAST = END('n-10') + 1;
export const REEL = {
  seconds: REEL_SECONDS,
  bpm: 120,
  screens: [],
  art: ['01-front-cut', '03-closed-cut', '04-strain-cut', '05-fish-cut', '05-soft-smile-cut'],
  stills: [0, JAB + 0.15, REFUSE + 0.35, V['n-2'] + 0.5, V['n-2'] + 1.02, V['n-3'] + 0.4, V['n-3'] + 1.1, V['n-4'] + 0.6, NOPE + 0.25, DROP + 0.5, W('n-5', 4) + 0.2, V['n-6'] + 0.2, SEEN + 0.6, SHUT - 0.1, SHUT + 0.3, DANGER + 0.4,
    PULL + 0.1, OFF - 0.05, OFF + 0.06, OW + 0.3, V['n-8'] + 0.7, ASK + 0.6, FEED + 0.25, NOFEED + 0.25, repAt(0) + 0.1, repAt(2) + 0.1, END_ + 0.5, QUESTION + 0.4, ONCE + 0.3, STILL + 0.3].map(round2),
  cues: { // for page/sound.js: the beat, the hits, the whooshes. It stops for the danger and for the rip.
    hits: [0, V['n-2'], V['n-3'], NOPE, W('n-5', 3), W('n-6', 1), V['n-8'], W('n-8', 3), NOFEED, V['n-9'], END_, QUESTION],
    cuts: [V['n-2'], V['n-3'], V['n-4'], V['n-5'], V['n-7'], ASK, FEED, V['n-9'], END_],
    dings: [SEEN + 0.3],
    ticks: [],
    scratches: [],
    quiet: [[DANGER - 0.02, V['n-8'] - 0.02]],
    end: LAST,
  },
  comic: { // for page/comic/mix.js: [effect, when, options]
    list: [
      ['mmph', 0.06, { n: 2, up: true }], ['swish', 0.4], ['mmph', REFUSE, { n: 4, up: true }],
      ['mmph', V['n-2'] + 0.04, { n: 6, gap: 0.14, up: true }], ['gavel', V['n-2'] + 1.04, { n: 2 }],
      ['mmph', V['n-3'] + 0.04, { n: 5, gap: 0.14, up: true }], ['snore', V['n-3'] + 0.75, { len: 0.6 }],
      ['ting', V['n-4'] + 0.1], ...[0, 1, 2].map((i) => ['pop', V['n-4'] + 0.04 + i * 0.12]), ['buzzer', NOPE],
      ...Array.from({ length: 10 }, (_, i) => ['thud', DROP + (i + 1) * EACH, { soft: i < 9 }]),
      ['glide', SEEN - 0.06, { len: 0.26 }], ['squeal', SEEN + 0.3, { mood: 'hi' }],
      ['hammer', SHUT + 0.1], ['buzzer', DANGER, { low: true }],
      ['stretch', PULL + 0.04, { len: 0.44 }], ['rip', OFF - 0.02, { len: 0.12 }], ['ow', OW],
      ['snore', V['n-8'] + 0.05, { len: 1.12 }], ['baa', V['n-8'] + 0.72, { f: 300, len: 0.36 }],
      ['swish', ASK], ['pop', ASK + 0.14], ['pop', FEED + 0.06], ['buzzer', NOFEED],
      ...[0, 1, 2].flatMap((i) => [['kiss', repAt(i) - 0.12], ['marker', repAt(i), { up: i * 2 }]]), ['baa', repAt(2) + 0.12, { f: 380, len: 0.3 }],
      ...[0, 1, 2].map((i) => ['swish', QUESTION + 0.1 + i * 0.27, { len: 0.14 }]), ['pop', ONCE], ['mmph', STILL, { n: 2, up: true, pan: 0.4 }],
    ],
  },
  makeSound: comicSound,
  voice: Object.entries(V).map(([id, from]) => ({ id, at: from })),
  draw: looped(frame, REEL_SECONDS, LOOP),
  check,
};
