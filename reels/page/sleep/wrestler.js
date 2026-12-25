// The pillow is a wrestler: his mask (also for the pillows in Cole's own pictures), and the whole champion with arms, boots and a belt. For 062.

import { clamp } from '/page/explain.js';
import { eb, mix } from '/page/kit/base.js';
import { LINE, at, ink, letters, paint, pen } from '/page/cole/ink.js';

const disc = (x, y, rx, ry = rx) => new Path2D(`M${x - rx},${y} a${rx},${ry} 0 1 0 ${2 * rx},0 a${rx},${ry} 0 1 0 ${-2 * rx},0 Z`);
/** The mask, 170 wide, its middle at (0, 0). mood: sly | angry | dazed | scared. */
export function lucha(c, t, { mood = 'sly', look = [0, 0], blink = false } = {}) {
  ink(c, 'M-80,-58 C-44,-88 44,-88 80,-58 C94,0 84,58 48,84 C20,100 -20,100 -48,84 C-84,58 -94,0 -80,-58 Z', { fill: '#E5322D', line: 7, inside: () => { paint(c, 'M34,-100 H110 V110 H10 C60,60 66,-40 34,-100 Z', '#B92522'); paint(c, 'M-12,-100 H12 L7,-30 L0,-20 L-7,-30 Z', '#FFD233'); } });
  for (const m of [-1, 1]) at(c, m * 38, -12, { kx: m, ky: 1 }, () => {
    ink(c, 'M-28,4 C-26,-24 6,-30 22,-24 L40,-44 L36,-16 L50,-10 L36,4 C30,26 -20,30 -28,4 Z', { fill: '#FFD233', line: 5 }); // the flame round his eye
    if (mood === 'dazed') { pen(c, 'M-12,-12 L14,12 M14,-12 L-12,12', 7); return; }
    if (blink) { pen(c, 'M-14,2 H16', 7); return; }
    const r = mood === 'scared' ? 17 : 15;
    ink(c, disc(2, 0, r + 2, r), { fill: '#FFFFFF', line: 4.5, inside: () => { paint(c, disc(2 + m * look[0] * 7, look[1] * 5 + 1, mood === 'scared' ? 4 : 7), LINE); if (mood === 'sly' || mood === 'angry') { paint(c, mood === 'angry' ? 'M-24,-24 H26 V-14 L-24,2 Z' : 'M-24,-24 H26 V-5 H-24 Z', '#FFD233'); } } });
    if (mood === 'sly') pen(c, 'M-15,-5 H19', 5); else if (mood === 'angry') pen(c, 'M-17,1 L19,-13', 6);
  });
  if (mood === 'sly') { ink(c, 'M-36,38 C-12,50 20,48 40,28 C38,62 -20,76 -36,38 Z', { fill: '#FFFFFF', line: 5.5, inside: () => pen(c, 'M-16,36 V70 M4,36 V70 M22,30 V66', 3.5) }); }
  else if (mood === 'angry') ink(c, 'M-32,60 C-20,34 20,34 32,60 Z', { fill: '#FFFFFF', line: 5.5, inside: () => pen(c, 'M-14,36 V64 M0,36 V64 M14,36 V64', 3.5) });
  else if (mood === 'dazed') { ink(c, 'M-24,44 C-10,36 10,52 24,42 C24,64 -24,68 -24,44 Z', { fill: '#5A1C1A', line: 5.5 }); ink(c, 'M-2,56 C0,48 22,48 22,56 V72 C22,84 -2,84 -2,72 Z', { fill: '#F07C7C', line: 5 }); }
  else ink(c, disc(0, 50, 15, 13), { fill: '#5A1C1A', line: 5.5 });
}
/** On his own bed picture (19-side, picture px): two arms of the pillow hold him down, on his shoulder and on his wrist. h: how hard. */
export function pinned(c, t, h = 0) {
  for (const [root, d, x, y, rot, col] of [['M676,382', `L716,384 C792,398 790,488 ${650 - 5 * h},${520 + 5 * h}`, 632 - 5 * h, 524 + 5 * h, 0.2, '#D3DFEE'], ['M184,404', `L142,412 C76,440 78,548 ${160 + 4 * h},${586 + 5 * h}`, 176 + 4 * h, 594 + 5 * h, -0.3, '#DCE6F3']]) {
    pen(c, new Path2D(d.replace('L', 'M')), 48); pen(c, new Path2D(root + d), 36, col); // the fill starts inside the pillow, so the arm grows out of it
    at(c, x, y, { k: 0.86 + 0.05 * h, rot }, () => { ink(c, disc(0, 0, 38, 35), { fill: '#E5322D', line: 7, inside: () => paint(c, 'M10,-50 H60 V60 H-20 C20,30 26,-10 10,-50 Z', '#B92522') }); });
  }
}
/** The champion, 330 tall, his boots at (0, 0). arms: flex | hips | up; sign: what he holds up. */
export function champ(c, t, x, y, { k = 1, mood = 'sly', look = [0, 0], arms = 'flex', belt = true, sign = null, rot = 0, squash = 0, halo = 0, kx = 1 } = {}) {
  at(c, x, y, { kx: k * (1 + squash * 0.4) * kx, ky: k * (1 - squash), rot }, () => {
    const F = '#F4F7FC', D = '#C3D0E6', p = 1 + 0.05 * Math.sin(t * 6);
    const BODY = 'M-128,-300 C-90,-318 90,-318 128,-300 C120,-220 120,-120 132,-46 C90,-30 -90,-30 -132,-46 C-120,-120 -120,-220 -128,-300 Z';
    const arm = (m) => (arms === 'hips' ? `M${m * 112},-190 L${m * 184},-140 L${m * 128},-92` : arms === 'up' ? `M${m * 112},-200 L${m * 160},-270 L${m * 92},-372` : `M${m * 112},-190 L${m * 196},-176 L${m * 182},${-268 * p}`);
    if (halo) { for (const m of [-1, 1]) pen(c, new Path2D(arm(m)), 52 + halo, '#FFFFFF'); pen(c, BODY, 8 + halo, '#FFFFFF'); }
    for (const m of [-1, 1]) { pen(c, `M${m * 58},-50 V-18`, 54); pen(c, `M${m * 58},-50 V-18`, 40, F); ink(c, `M${m * 58 - 30},-34 H${m * 58 + 30} V-4 Q${m * 58 + 30 + (m > 0 ? 18 : 0)},2 ${m * 58 + 30},4 H${m * 58 - 30} Q${m * 58 - 30 - (m < 0 ? 18 : 0)},2 ${m * 58 - 30},-4 Z`, { fill: '#E5322D', line: 7 }); }
    for (const m of [-1, 1]) { pen(c, new Path2D(arm(m)), 50); pen(c, new Path2D(arm(m)), 36, F); if (arms === 'flex') { ink(c, disc(m * 158, -204, 32, 24 * p), { fill: F, line: 0 }); pen(c, new Path2D(`M${m * 130},-212 Q${m * 156},${-240 * p} ${m * 186},-208`), 6); } }
    ink(c, BODY, { fill: F, line: 8, inside: () => { paint(c, 'M70,-330 H150 V-20 H40 C90,-100 96,-240 70,-330 Z', D); pen(c, 'M-116,-288 L-86,-262 M116,-288 L92,-264 M-118,-58 L-92,-82', 5, '#93A5C4'); } });
    if (belt) { ink(c, 'M-126,-116 C-60,-100 60,-100 126,-116 L130,-74 C60,-58 -60,-58 -130,-74 Z', { fill: '#24140D', line: 7 }); ink(c, 'M-56,-124 H56 L70,-90 L56,-54 H-56 L-70,-90 Z', { fill: '#FFD233', line: 7, inside: () => paint(c, 'M20,-130 H80 V-40 H34 Z', '#DE9A1C') }); letters(c, 'ZZZ', 0, -89, 46, LINE); }
    at(c, 0, -212, { k: 0.98 }, () => lucha(c, t, { mood, look }));
    for (const m of [-1, 1]) { const [hx, hy] = arms === 'hips' ? [128, -92] : arms === 'up' ? [92, -372] : [182, -268 * p]; ink(c, disc(m * hx, hy, 28), { fill: '#E5322D', line: 7 }); }
    if (sign) at(c, 0, -432, { rot: 0.04 * Math.sin(t * 7) }, () => { ink(c, 'M-176,-74 H176 V74 H-176 Z', { fill: '#FFF6DE', line: 8, inside: () => paint(c, 'M-180,50 H180 V80 H-180 Z', '#E6CF9C') }); sign.forEach((s, i) => letters(c, s, 0, (i - (sign.length - 1) / 2) * 62 - 6, 58, i ? '#C3251F' : LINE, { maxW: 320 })); });
  });
}
/** The referee: an alarm clock in a striped shirt, kneeling at (0, 0). down 0 to 1: his hand on the mat; n: the fingers of his other hand. */
export function referee(c, t, x, y, { k = 1, down = 0, ring = 0 } = {}) {
  at(c, x + ring * 5 * Math.sin(t * 70), y, { k }, () => {
    const a = mix(-1.9, 0.12, eb(down));
    ink(c, 'M-86,0 C-92,-90 -70,-140 0,-140 C70,-140 92,-90 86,0 Z', { fill: '#FFFFFF', line: 8, inside: () => { for (const q of [-66, -22, 22, 66]) paint(c, `M${q - 11},-150 h22 v160 h-22 Z`, '#24140D'); } });
    at(c, -64, -104, { rot: -a }, () => { pen(c, 'M0,0 L-96,52', 40); pen(c, 'M0,0 L-96,52', 27, '#FFFFFF'); pen(c, 'M-22,2 L-34,22 M-52,18 L-64,38', 10); ink(c, disc(-106, 58, 24), { fill: '#FFFFFF', line: 6.5 }); });
    at(c, 0, -212, { rot: 0.05 * Math.sin(t * 9) }, () => {
      for (const m of [-1, 1]) { ink(c, `M${m * 18},-86 C${m * 26},-128 ${m * 84},-118 ${m * 86},-66 Z`, { fill: '#FFD233', line: 7 }); }
      pen(c, 'M0,-84 V-112', 12);
      ink(c, disc(0, 0, 88), { fill: '#E5322D', line: 8 }); ink(c, disc(0, 0, 68), { fill: '#FFFDF6', line: 6 });
      for (const m of [-1, 1]) { ink(c, disc(m * 25, -14, 17), { fill: '#FFFFFF', line: 5 }); c.fillStyle = LINE; c.beginPath(); c.arc(m * 25 - 6, -9, 7, 0, 7); c.fill(); }
      ink(c, disc(-2, 30, 19, 17 * (0.5 + 0.5 * clamp(down))), { fill: '#5A1C1A', line: 5.5 });
    });
    at(c, 62, -100, { rot: 0.4 }, () => { pen(c, 'M0,0 L42,64', 38); pen(c, 'M0,0 L42,64', 25, '#FFFFFF'); ink(c, disc(46, 72, 22), { fill: '#FFFFFF', line: 6.5 }); });
  });
}
export { disc };
