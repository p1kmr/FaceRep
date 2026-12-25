// Inside a mouth, looking out at the sky: a clean cartoon cave with big teeth that have faces, a tongue, and what gets cleaned out of it.
// Drawn in code. Scene px (1080 x 1920).

import { clamp } from '/page/explain.js';
import { eb, mix } from '/page/kit/base.js';
import { LINE, at, ink, letters, paint, path, pen, rnd } from '/page/cole/ink.js';

const ball = (c, x, y, r, fill, line = 0) => { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); if (line) { c.strokeStyle = LINE; c.lineWidth = line; c.stroke(); } };
const HOLE = 'M-60,900 C40,560 300,520 540,560 C780,520 1040,560 1140,900 C1120,1180 900,1300 540,1300 C180,1300 -40,1180 -60,900 Z';
/** The cave, and the world outside. night 0 to 1. */
export function cave(c, t, { night = 0, sunX = 800 } = {}) {
  c.fillStyle = '#A33A50';
  c.fillRect(-400, -400, 1880, 2800);
  paint(c, 'M-400,-400 H1480 V260 C900,120 200,120 -400,260 Z', '#8A2C43');
  ink(c, HOLE, { fill: '#98CDFD', line: 0, inside: () => {
    const g = c.createLinearGradient(0, 520, 0, 1300);
    g.addColorStop(0, '#98CDFD'); g.addColorStop(1, '#C9E7FC');
    c.fillStyle = g; c.fillRect(-200, 400, 1500, 1000);
    if (night > 0) { c.save(); c.globalAlpha = night; const n = c.createLinearGradient(0, 520, 0, 1300); n.addColorStop(0, '#1B2156'); n.addColorStop(1, '#4A55A0'); c.fillStyle = n; c.fillRect(-200, 400, 1500, 1000); for (let i = 0; i < 26; i++) ball(c, 1080 * rnd(i), 580 + 500 * rnd(i + 50), 3 + 3 * rnd(i + 7), '#FFFFFF'); c.restore(); }
    at(c, sunX, mix(790, 1500, night), { rot: t * 0.7 }, () => { for (let i = 0; i < 10; i++) at(c, 0, 0, { rot: (i * Math.PI) / 5 }, () => ink(c, 'M-15,-84 L0,-124 L15,-84 Z', { fill: '#FFC83A', line: 6 })); ball(c, 0, 0, 72, '#FFD95A', 7); });
    at(c, 800, mix(1500, 790, night), { k: 1.3 }, () => ink(c, 'M20,-62 C-40,-58 -66,-14 -54,24 C-42,62 6,76 44,52 C4,50 -18,24 -16,-8 C-14,-34 0,-52 20,-62 Z', { fill: '#FFF0B0', line: 6 }));
  } });
  pen(c, HOLE, 34, '#E0707E'); // the lips, from behind
  c.save(); // the upper teeth, small, far away
  c.clip(path('M-200,-200 H1300 V1400 H-200 Z'));
  for (let i = 0; i < 9; i++) { const x = 60 + i * 120, y = 640 - 86 * Math.sin((i + 0.5) / 9 * Math.PI); ink(c, new Path2D(`M${x - 58},${y - 90} H${x + 58} V${y + 40} C${x + 54},${y + 84} ${x - 54},${y + 84} ${x - 58},${y + 40} Z`), { fill: '#F2EFF7', line: 7, inside: () => paint(c, new Path2D(`M${x + 24},${y - 100} H${x + 70} V${y + 90} H${x + 10} Z`), '#CFCBE0') }); }
  c.restore();
  ink(c, 'M-200,300 V640 C60,600 240,482 540,502 C840,482 1020,600 1280,640 V300 Z', { fill: '#D9667A', line: 9 });
  paint(c, 'M-200,-200 H1280 V420 C900,300 180,300 -200,420 Z', '#A33A50');
}
/** The gum the lower teeth stand in. */
export function gum(c, y = 1390) {
  ink(c, new Path2D(`M-300,${y + 60} C-200,${y - 30} -60,${y - 20} 0,${y + 24} C60,${y - 30} 200,${y - 30} 270,${y + 24} C340,${y - 30} 480,${y - 30} 540,${y + 24} C600,${y - 30} 740,${y - 30} 810,${y + 24} C880,${y - 30} 1020,${y - 30} 1080,${y + 24} C1180,${y - 20} 1300,${y - 10} 1400,${y + 60} V2300 H-300 Z`), { fill: '#E0707E', line: 9, inside: () => { paint(c, new Path2D(`M-300,${y + 120} C100,${y + 170} 900,${y + 170} 1400,${y + 120} V2300 H-300 Z`), '#C9566A'); } });
}
/** A lower tooth with a face. (x, y) is the middle of its top edge, w its width. mood: calm | happy | shy | ow | relief. */
export function tooth(c, t, x, y, { w = 250, h = 430, mood = 'calm', look = [0, 0], dull = 0, blink = false, seed = 0, shine = 0, dy = 0, lean = 0 } = {}) {
  at(c, x + dy, y, { rot: lean }, () => {
    const r = w / 2;
    ink(c, new Path2D(`M${-r},70 C${-r - 4},10 ${-r * 0.75},-14 ${-r * 0.5},4 C${-r * 0.25},22 ${r * 0.25},22 ${r * 0.5},4 C${r * 0.75},-14 ${r + 4},10 ${r},70 C${r + 10},${h * 0.5} ${r * 0.86},${h} ${r * 0.8},${h} H${-r * 0.8} C${-r * 0.86},${h} ${-r - 10},${h * 0.5} ${-r},70 Z`), { fill: '#FFFFFF', line: 9, inside: () => {
      if (dull > 0) { c.save(); c.globalAlpha = dull; c.fillStyle = '#EFE7BE'; c.fillRect(-r - 20, -40, w + 40, h + 60); c.restore(); }
      paint(c, new Path2D(`M${r * 0.5},-40 C${r * 0.66},100 ${r * 0.6},${h * 0.6} ${r * 0.4},${h + 20} H${r + 30} V-40 Z`), dull > 0.5 ? '#D3C894' : '#D8D6EA');
      pen(c, new Path2D(`M${-r * 0.7},64 V${h * 0.34}`), 15, 'rgba(255,255,255,0.95)');
    } });
    const Y = 136, k = w / 250;
    at(c, 0, Y, { k }, () => {
      for (const m of [-1, 1]) {
        const ex = m * 45;
        if (mood === 'relief' || mood === 'happy') pen(c, new Path2D(`M${ex - 21},6 Q${ex},-20 ${ex + 21},6`), 9);
        else if (mood === 'ow') pen(c, new Path2D(`M${ex - m * -18},-14 L${ex - m * 16},0 L${ex - m * -18},14`), 9);
        else if (blink) pen(c, new Path2D(`M${ex - 21},0 q21,14 42,0`), 8);
        else { ball(c, ex, 0, 26, '#FFFFFF', 7); ball(c, ex + look[0] * 11, look[1] * 11, 12, '#1B130F'); ball(c, ex + look[0] * 11 - 4, look[1] * 11 - 4, 4, '#FFFFFF'); }
        c.fillStyle = 'rgba(255, 120, 130, 0.5)'; c.beginPath(); c.ellipse(m * 80, 44, 17, 11, 0, 0, 7); c.fill();
      }
      if (mood === 'happy') ink(c, 'M-32,34 Q0,46 32,34 Q26,78 0,78 Q-26,78 -32,34 Z', { fill: '#7E1F34', line: 7, inside: () => paint(c, 'M-20,78 Q0,50 20,78 V90 H-20 Z', '#EC8387') });
      else if (mood === 'relief') ink(c, 'M-16,46 C-18,30 18,30 16,46 C16,66 -16,66 -16,46 Z', { fill: '#7E1F34', line: 7 });
      else if (mood === 'shy' || mood === 'ow') pen(c, 'M-26,56 q13,-14 26,0 t26,0', 8);
      else pen(c, 'M-20,48 Q0,60 20,48', 8);
    });
    if (shine > 0 && shine < 1) at(c, r * 0.62, 34, { k: 1.1 * Math.sin(Math.PI * shine), rot: shine }, () => ink(c, 'M0,-62 C6,-14 14,-6 62,0 C14,6 6,14 0,62 C-6,14 -14,6 -62,0 C-14,-6 -6,-14 0,-62 Z', { fill: '#FFFFFF', line: 6 }));
  });
}
/** A toothbrush, its bristles pointing down, the middle of their ends at (x, y), its handle going off to the right. */
export function brush(c, t, x, y, { k = 1, rot = 0, paste = 0 } = {}) {
  at(c, x, y, { k, rot }, () => {
    for (let i = 0; i < 7; i++) { const bx = -138 + i * 46, l = 6 * Math.sin(t * 60 + i); ink(c, new Path2D(`M${bx - 20},-96 H${bx + 20} L${bx + 23 + l},-4 Q${bx + l},8 ${bx - 23 + l},-4 Z`), { fill: i % 2 ? '#3ED8E4' : '#FFFFFF', line: 6, inside: () => paint(c, new Path2D(`M${bx + 6},-100 H${bx + 30} V10 H${bx + 8} Z`), i % 2 ? '#22A9B8' : '#CFDCE8') }); }
    ink(c, 'M-172,-100 C-196,-150 -160,-170 -120,-168 H150 C230,-166 270,-196 340,-196 H1300 V-120 H350 C280,-120 240,-92 160,-92 H-150 C-164,-92 -170,-94 -172,-100 Z', { fill: '#FF5A4F', line: 9, inside: () => { paint(c, 'M-200,-116 H160 C240,-116 280,-146 350,-146 H1300 V-80 H-200 Z', '#C93A33'); pen(c, 'M-130,-150 H130', 8, '#FF9A92'); } });
  });
}
/** Foam: white bubbles that jump up round (x, y). */
export function foam(c, t, x, y, { n = 9, w = 150, k = 1, a = 1 } = {}) {
  c.save(); c.globalAlpha = a;
  for (let i = 0; i < n; i++) { const s = ((t * 1.9 + rnd(i)) % 1 + 1) % 1, r = (13 + 20 * rnd(i + 30)) * k * Math.sin(Math.PI * Math.min(1, s * 1.15 + 0.1)); if (r > 1) { ball(c, x + (rnd(i + 11) - 0.5) * 2 * w, y - 110 * s * k, r, '#FFFFFF', 6); ball(c, x + (rnd(i + 11) - 0.5) * 2 * w - r * 0.3, y - 110 * s * k - r * 0.3, r * 0.24, '#BDEBFA'); } }
  c.restore();
}
/** A piece of popcorn that has moved in between two teeth: sleep mask on, very comfortable. awake 0 to 1. */
export function popcorn(c, t, x, y, { k = 1, rot = 0, awake = 0 } = {}) {
  at(c, x, y, { k, rot }, () => {
    ink(c, 'M-20,70 C-70,84 -92,40 -72,16 C-108,-8 -92,-62 -52,-58 C-46,-104 16,-110 30,-74 C74,-92 108,-48 82,-16 C106,12 88,64 46,58 C30,88 -4,90 -20,70 Z', { fill: '#FFF3CF', line: 8, inside: () => { paint(c, 'M20,-110 C60,-60 60,30 0,100 H130 V-110 Z', '#F2D68B'); paint(c, 'M-40,40 C-16,30 10,34 20,52 C10,72 -20,74 -40,40 Z', '#E8A93A'); pen(c, 'M-52,-58 C-40,-60 -30,-52 -28,-42 M30,-74 C20,-70 14,-60 16,-48 M-72,16 C-60,20 -50,16 -46,8', 5, '#D9B25F'); } });
    if (awake < 0.5) { ink(c, 'M-62,-34 C-30,-44 30,-44 62,-34 C66,-8 24,2 0,-12 C-24,2 -66,-8 -62,-34 Z', { fill: '#5B6BD6', line: 6 }); pen(c, 'M-40,-24 q10,8 20,0 M20,-24 q10,8 20,0', 5, '#FFFFFF'); pen(c, 'M-10,20 Q4,30 18,18', 7); }
    else { for (const m of [-1, 1]) { ball(c, m * 26, -20, 21, '#FFFFFF', 6); ball(c, m * 26, -20, 6, '#1B130F'); } ink(c, 'M-14,22 C-16,6 20,6 18,22 C18,44 -14,44 -14,22 Z', { fill: '#7E1F34', line: 6 }); }
  });
}
export function zzz(c, t, x, y, k = 1) {
  for (let i = 0; i < 3; i++) { const s = ((t * 0.7 + i / 3) % 1 + 1) % 1; c.save(); c.globalAlpha = Math.sin(Math.PI * s); at(c, x + 70 * s * k, y - 130 * s * k, { k: k * (0.5 + 0.7 * s), rot: 0.2 }, () => { c.font = '78px Anton'; c.textAlign = 'center'; c.lineWidth = 16; c.strokeStyle = LINE; c.lineJoin = 'round'; c.strokeText('Z', 0, 0); c.fillStyle = '#FFFFFF'; c.fillText('Z', 0, 0); }); c.restore(); }
}
/** A little sign on a post, stuck in the gum: its foot at (x, y). */
export function sign(c, x, y, a, b, p, { k = 1 } = {}) {
  if (p <= 0) return;
  at(c, x, y, { k: k * eb(clamp(p)), rot: -0.06 }, () => {
    ink(c, 'M-11,-110 H11 V6 H-11 Z', { fill: '#A8703F', line: 6 });
    ink(c, 'M-150,-262 H150 V-104 H-150 Z', { fill: '#FFF6DF', line: 8, inside: () => paint(c, 'M-150,-124 H150 V-100 H-150 Z', '#D9C48F') });
    letters(c, a, 0, -222, 50, '#17110F', { maxW: 270 }); letters(c, b, 0, -158, 74, '#E5322D', { maxW: 270 });
  });
}
/** The tongue, standing up like somebody in a sleeping bag: the top of its head at (x, y). mood: ugh | tickle | happy. */
export function tongue(c, t, x, y, { mood = 'ugh', wag = 0, squash = 0 } = {}) {
  at(c, x, y, { rot: 0.05 * wag, kx: 1 + 0.06 * squash, ky: 1 - 0.05 * squash }, () => {
    ink(c, 'M-250,900 C-300,520 -300,180 -190,70 C-110,-20 110,-20 190,70 C300,180 300,520 250,900 Z', { fill: '#F48A95', line: 10, inside: () => {
      paint(c, 'M110,-40 C200,160 200,500 130,920 H400 V-40 Z', '#D9667A');
      for (let i = 0; i < 26; i++) { const px = (rnd(i) - 0.5) * 460, py = 60 + 560 * rnd(i + 40); ball(c, px, py, 8 + 5 * rnd(i + 80), px > 130 ? '#C9566A' : '#E67684'); }
      pen(c, 'M0,420 C-6,560 -4,700 0,920', 11, '#C9566A');
    } });
    for (const m of [-1, 1]) {
      const ex = m * 74;
      if (mood === 'tickle' || mood === 'happy') pen(c, new Path2D(mood === 'happy' ? `M${ex - 30},206 Q${ex},170 ${ex + 30},206` : `M${ex + m * 28},176 L${ex - m * 24},198 L${ex + m * 28},220`), 12);
      else { ball(c, ex, 196, 42, '#FFFFFF', 9); ball(c, ex, 180, 17, '#1B130F'); ball(c, ex - 6, 174, 6, '#FFFFFF'); c.save(); c.beginPath(); c.arc(ex, 196, 38, 0, 7); c.clip(); c.fillStyle = '#E67684'; c.fillRect(ex - 50, 214, 100, 40); c.restore(); }
      c.fillStyle = 'rgba(229, 50, 80, 0.4)'; c.beginPath(); c.ellipse(m * 140, 262, 30, 18, 0, 0, 7); c.fill();
    }
    if (mood === 'ugh') pen(c, 'M-44,300 q22,-24 44,0 t44,0', 12);
    else ink(c, 'M-66,262 Q0,284 66,262 Q56,360 0,360 Q-56,360 -66,262 Z', { fill: '#7E1F34', line: 10, inside: () => paint(c, 'M-60,250 H60 L56,290 Q0,304 -56,290 Z', '#FFFFFF') });
  });
}
/** A tongue cleaner: a U on a handle that goes up and out of the picture. The middle of its edge at (x, y). */
export function cleaner(c, x, y, { k = 1, rot = 0 } = {}) {
  at(c, x, y, { k, rot }, () => {
    const U = 'M0,-330 C-60,-330 -210,-250 -214,-90 C-214,0 -90,10 0,10 C90,10 214,0 214,-90 C210,-250 60,-330 0,-330';
    pen(c, U, 46); pen(c, U, 29, '#3ED8E4'); pen(c, 'M-200,-100 C-190,-220 -70,-318 0,-322', 8, '#B9F4F8');
    ink(c, 'M-30,-318 H30 L38,-1200 H-38 Z', { fill: '#3ED8E4', line: 9, inside: () => paint(c, 'M8,-300 H60 V-1210 H10 Z', '#22A9B8') });
  });
}
/** A pulled string through its points, white with a mint light. */
export function string(c, pts, wob = 0, t = 0) {
  const d = new Path2D(`M${pts.map(([x, y], i) => `${x},${y + (i && i < pts.length - 1 ? wob * Math.sin(t * 90 + i) : 0)}`).join(' L')}`);
  pen(c, d, 21); pen(c, d, 9, '#FFFFFF');
}
/** A beach towel that lies over the top of the tongue; the middle of its top at (x, y). */
export function towel(c, x, y, { k = 1, rot = 0, kx = k } = {}) {
  at(c, x, y, { kx, ky: k, rot }, () => ink(c, 'M-196,66 C-120,-26 120,-26 196,66 L214,128 C130,40 -130,40 -214,128 Z', { fill: '#FFFFFF', line: 8, inside: () => { for (const m of [-170, -90, -10, 70, 150]) paint(c, new Path2D(`M${m},-60 h42 l${m * 0.16},220 h-42 Z`), '#FF7A59'); paint(c, 'M120,-60 H260 V160 H150 Z', 'rgba(120, 40, 20, 0.2)'); } }));
}
/** A cold drink with an umbrella, its foot at (x, y). */
export function drink(c, x, y, { k = 1, rot = 0 } = {}) {
  at(c, x, y, { k, rot }, () => {
    pen(c, 'M10,-60 L34,-128', 13); pen(c, 'M10,-60 L34,-128', 5, '#FFFFFF');
    ink(c, 'M-34,-82 H34 L24,0 H-24 Z', { fill: '#FFD95A', line: 7, inside: () => { paint(c, 'M10,-90 H50 V10 H4 Z', '#E9AE2B'); paint(c, 'M-40,-90 H40 V-66 H-40 Z', '#FFFFFF'); } });
    at(c, -14, -112, { rot: -0.3 }, () => { pen(c, 'M0,0 V44', 6); ink(c, 'M-44,4 C-30,-34 30,-34 44,4 Z', { fill: '#FF4D6D', line: 6, inside: () => paint(c, 'M-12,-40 H12 V10 H-12 Z', '#FFFFFF') }); });
  });
}
