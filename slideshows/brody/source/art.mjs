// Records the code-drawn art (Brody from reels/page/bust plus new poses and props) as JSON drawing lists.
import { writeFileSync } from 'node:fs';
const B = new URL('../../../reels/page/bust/', import.meta.url).href;
let OUT = [];
class Path2D {
  constructor(d) { this.p = d ?? null; }
  ellipse(x, y, rx, ry, rot) { this.p = ['e', x, y, rx, ry, rot]; }
  roundRect(x, y, w, h, r) { this.p = ['r', x, y, w, h, r]; }
}
globalThis.Path2D = Path2D;
const ctx = {
  globalAlpha: 1, fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, st: [],
  save() { this.st.push([this.globalAlpha, this.fillStyle, this.strokeStyle, this.lineWidth]); OUT.push(['save']); },
  restore() { [this.globalAlpha, this.fillStyle, this.strokeStyle, this.lineWidth] = this.st.pop(); OUT.push(['restore']); },
  translate(x, y) { OUT.push(['translate', x, y]); }, scale(x, y) { OUT.push(['scale', x, y ?? x]); }, rotate(a) { OUT.push(['rotate', a]); },
  fill(p) { OUT.push(['fill', p.p, this.fillStyle, this.globalAlpha]); },
  stroke(p) { OUT.push(['stroke', p.p, this.lineWidth, this.strokeStyle, this.globalAlpha]); },
  clip(p) { OUT.push(['clip', p.p]); },
};
const { use, fill, stroke, clip, ell, L, cl, LINE, sparkle } = await import(B + 'pen.js');
const { BRODY_HEAD, head, skin, ears } = await import(B + 'head.js');
const { eye, brows, nose, mouth } = await import(B + 'features.js');
const { spikyHair } = await import(B + 'spiky-hair.js');
const { TEE, HOODIE, hood, neck, shoulders, torso, phoneHand } = await import(B + 'clothes.js');
use(ctx);
const SK = { base: '#F2C4A0', shade: '#DFA07C', deep: '#C7835F', light: '#FCE0C8' };
const HAIR = { base: '#E2B556', shade: '#B8862F', light: '#F8DC92', line: '#5E4018' };
const IRIS = '#3F8FE0', BROW = '#9A6A2A';
const at = (x, y, deg, s, draw) => { ctx.save(); ctx.translate(x, y); ctx.rotate(deg * Math.PI / 180); ctx.scale(s, s); draw(); ctx.restore(); };
const rr = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };

// ---- extra mouths -------------------------------------------------------------------------------------------------
const MOUTHS = {
  // a stiff, clenched camera grin
  stiff() {
    const d = 'M -44 72 Q 0 66 44 72 Q 48 88 42 104 Q 0 112 -42 104 Q -48 88 -44 72 Z';
    fill(d, '#FFFFFF');
    clip(d, () => {
      stroke('M -60 89 Q 0 93 60 89', 3, '#B9AFA8');
      for (const x of [-33, -22, -11, 0, 11, 22, 33]) stroke(`M ${x} 60 L ${x * 0.96} 116`, 2, '#C9C0B8');
    });
    stroke(d, 3.4);
    stroke('M -56 66 Q -60 88 -54 110 M 56 66 Q 60 88 54 110', 3, SK.deep, 0.9);
  },
  // gritted teeth, pulled down at the corners
  grit() {
    const d = 'M -34 86 Q 0 66 34 86 Q 40 100 32 108 Q 0 92 -32 108 Q -40 100 -34 86 Z';
    fill(d, '#FFFFFF');
    clip(d, () => {
      stroke('M -50 98 Q 0 80 50 98', 3, '#B9AFA8');
      for (const x of [-24, -12, 0, 12, 24]) stroke(`M ${x} 60 L ${x} 116`, 2, '#C9C0B8');
    });
    stroke(d, 3.2);
  },
  // Cheek Lift with closed lips: wide, corners high
  wide() {
    fill('M -40 74 C -20 82, 20 82, 40 74 C 20 90, -20 90, -40 74 Z', '#B8706A');
    stroke('M -43 71 Q 0 98 43 71', 3.4);
    stroke('M -50 64 Q -45 70 -44 77 M 50 64 Q 45 70 44 77', 2.6, SK.deep);
    fill('M -18 91 C -8 99, 8 99, 18 91 C 8 94, -8 94, -18 91 Z', '#D68B7D');
  },
  tired() { stroke('M -18 88 Q 0 80 18 88', 3); fill('M -11 89 C -6 95, 6 95, 11 89 C 6 91, -6 91, -11 89 Z', '#D68B7D'); },
};

// Brody from the front. One face shape (k) for every slide of a deck, so nothing reads as a before and after.
function front(o = {}) {
  const k = o.k ?? 0.62, f = o.face ?? {};
  const T = o.puff ? { ...BRODY_HEAD, c2: [[126, 34], [100, 44]], j1: [[126, 78], [104, 78]], q: [[122, 116], [102, 104]], j2: [[92, 130], [84, 112]] } : BRODY_HEAD;
  const H = head(T, k, f.pinch ?? 0), sh = shoulders(k), wear = o.clothes === 'hoodie' ? HOODIE : TEE;
  if (o.clothes === 'hoodie') hood(sh.nb, sh.sh);
  if (!o.headOnly) {
    neck(H, SK, { ...sh, drop: L(16, 26, k), lines: k });
    torso(o.clothes ?? 'tee', wear, { ...sh, shrug: o.shrug ?? 0, chest: 0.6 });
    fill('M -380 470 L 380 470 L 380 1000 L -380 1000 Z', wear.base);
    fill('M 72 470 L 380 470 L 380 1000 L 20 1000 Z', wear.shade, 0.7);
  }
  ctx.save(); ctx.rotate((o.tilt ?? 0) * Math.PI / 180);
  ears(L(100, 86, k), SK);
  skin(H, SK, { dc: 0, chad: o.puff ? 0 : k * 0.8, round: o.puff ? 1 : 0, blush: f.blush ?? 0.2, pinch: f.pinch ?? 0, cheeks: f.cheeks ?? 0 });
  if (f.red) clip(H.d, () => { for (const s of [-1, 1]) fill(ell(s * 58, 40, 40, 26), '#E8452F', 0.45); fill(ell(0, -70, 80, 30), '#E8452F', 0.22); });
  for (const s of [-1, 1]) eye(s, { shape: o.puff ? 0.2 : k, iris: IRIS, lid: f.lid ?? 0, look: f.look, kind: f.eyes, bags: f.bags, skin: SK.base });
  if (f.puffEyes) for (const s of [-1, 1]) { fill(ell(s * 39, 21, 21, 8), SK.light, 0.55); stroke(`M ${s * 18} 19 Q ${s * 38} 37 ${s * 60} 17`, 3, SK.deep, 0.95); }
  nose(SK, 16);
  (MOUTHS[f.mouth] ?? (() => mouth(f.mouth ?? 'flat')))();
  brows({ shape: 0.8, mood: f.brows, color: BROW });
  if (f.crinkle) for (const s of [-1, 1]) for (const [a, b] of [[-4, -12], [4, 2], [12, 16]]) stroke(`M ${s * 65} ${a} L ${s * 80} ${b}`, 2.6, SK.deep, 0.95);
  o.under?.();
  spikyHair(HAIR, H.d, SK.shade);
  o.over?.(H);
  ctx.restore();
}

// ---- Brody from the side, facing right ----------------------------------------------------------------------------
const edge = (pts) => {
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0, b = 0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
    d += ` Q ${((x0 + x1) / 2 - (y1 - y0) * b).toFixed(1)} ${((y0 + y1) / 2 + (x1 - x0) * b).toFixed(1)} ${x1} ${y1}`;
  }
  return d + ' Z';
};
const FACE = 'M 60 -120 C 84 -96, 92 -66, 90 -40 C 90 -28, 82 -20, 83 -10 C 86 4, 104 24, 116 40 C 121 48, 112 56, 97 56 ' +
  'C 94 60, 96 64, 101 68 C 107 73, 104 80, 94 82 C 101 85, 103 92, 97 98 C 92 102, 92 106, 96 112 C 104 126, 96 144, 76 146 ' +
  'C 54 146, 20 134, -14 116 C -34 104, -40 84, -42 60 L -84 18 L -110 -80 L -40 -150 Z';
const SIDEHAIR = edge([[92, -58, -0.1], [104, -96, 0.1], [92, -118, -0.12], [124, -150, 0.1], [86, -166, -0.12], [92, -206, 0.1], [48, -196, -0.12], [32, -238, 0.1],
  [-2, -206, -0.12], [-40, -236, 0.1], [-54, -198, -0.12], [-104, -212, 0.1], [-104, -170, -0.12], [-154, -164, 0.1], [-138, -120, -0.12], [-178, -92, 0.1], [-148, -58, -0.12],
  [-172, -14, 0.1], [-136, -4, -0.12], [-142, 40, 0.1], [-112, 28, -0.1], [-100, 66, 0.1], [-78, 40, 0.06], [-62, -6, 0.05], [-44, -20, 0], [-40, 20, 0], [-28, 22, 0], [-20, -28, 0.08], [10, -66, 0.1],
  [22, -40, -0.1], [40, -84, 0.1], [58, -44, -0.1], [70, -88, 0.1]]);

// lean 0 straight, 1 far forward and down. Returns nothing; the head's joint is at the base of the skull.
function side(o = {}) {
  const f = o.lean ?? 0, dx = 118 * f, dy = 66 * f, rot = (o.look ?? 0) + 26 * f, wear = o.clothes === 'hoodie' ? HOODIE : TEE;
  // the point (x, y) of the head after the lean
  const R = rot * Math.PI / 180, J = [-30, 90];
  const HP = (x, y) => [J[0] + dx + (x - J[0]) * Math.cos(R) - (y - J[1]) * Math.sin(R), J[1] + dy + (x - J[0]) * Math.sin(R) + (y - J[1]) * Math.cos(R)];
  const q = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  const nb = HP(-88, 14), nf = HP(30, 134);
  // neck: back edge from the skull to the shoulders, front edge from under the jaw to the collar
  const nk = `M ${q(nb)} C ${nb[0] - 14 * (1 - f)} ${nb[1] + 60}, -128 ${170 + 10 * f}, -140 250 L 60 290 C ${44 + 20 * f} 250, ${nf[0] - 8} ${nf[1] + 60}, ${q(nf)} Z`;
  fill(nk, SK.base);
  clip(nk, () => { fill(`M ${q(HP(-40, 60))} L ${q(HP(80, 150))} L ${nf[0] + 30} ${nf[1] + 50} C ${nf[0] - 40} ${nf[1] + 40}, ${nb[0] + 60} ${nb[1] + 110}, ${nb[0] + 30} ${nb[1] + 70} Z`, SK.deep, 0.75); });
  stroke(nk, 3.2);
  // the tee
  const t = 'M -150 226 C -210 250, -268 300, -282 390 C -296 480, -290 600, -290 1100 L 196 1100 C 200 700, 214 520, 180 420 C 160 350, 110 290, 62 268 C 20 300, -90 280, -150 226 Z';
  if (!o.bare) fill(t, wear.base);
  if (!o.bare) clip(t, () => {
    fill('M 60 250 C 130 340, 130 700, 100 1100 L 400 1100 L 400 200 Z', wear.shade, 0.75);
    fill('M -290 470 C -260 330, -200 270, -140 250 C -190 330, -226 400, -236 520 Z', wear.light, 0.55);
    stroke('M -40 420 C -110 440, -150 520, -140 700', 5, wear.shade);
  });
  if (!o.bare) stroke(t, 3.2);
  stroke('M -150 226 C -90 280, 20 300, 62 268', 16);
  stroke('M -150 226 C -90 280, 20 300, 62 268', 11, wear.light);
  ctx.save();
  ctx.translate(J[0] + dx, J[1] + dy); ctx.rotate(R); ctx.translate(-J[0], -J[1]);
  fill(FACE, SK.base);
  clip(FACE, () => {
    fill('M -60 40 C -30 96, 10 112, 60 128 C 84 134, 100 128, 110 118 L 110 170 L -60 170 Z', SK.shade, 0.9);
    fill(ell(48, 44, 24, 13), '#F49A8E', o.blush ?? 0.3);
    fill('M 84 -20 C 92 6, 112 28, 120 46 L 96 58 C 96 40, 84 20, 78 0 Z', SK.light, 0.7);
    if (o.bunch) fill(ell(48, 150, 46, 18), SK.deep, 0.35);
  });
  stroke(FACE, 3.2);
  // ear
  const ear = 'M -26 -6 C -8 -20, 10 -6, 6 18 C 3 36, -8 52, -20 50 C -32 48, -34 10, -26 -6 Z';
  fill(ear, SK.base); fill('M -18 2 C -6 -6, 2 4, -2 20 C -6 32, -12 40, -18 38 Z', SK.shade); stroke(ear, 3); stroke('M -16 2 C -4 -2, -2 16, -12 32', 2, undefined, 0.7);
  // eye, brow, nostril, mouth
  if (o.eye === 'closed') stroke('M 50 2 Q 62 10 74 2', 3.8);
  else {
    const e = 'M 48 2 C 56 -12, 70 -14, 77 -9 C 76 2, 72 10, 66 11 C 58 11, 52 8, 48 2 Z';
    fill(e, '#FBF7F2'); clip(e, () => { fill(ell(70, 1 + (o.down ? 4 : 0), 6.5, 9), IRIS); fill(ell(72, 1 + (o.down ? 4 : 0), 3, 4.6), '#151018'); if (o.lid) fill('M 40 -30 L 90 -30 L 90 -2 L 40 1 Z', SK.base); });
    stroke(o.lid ? 'M 48 1 Q 62 -5 78 -2' : 'M 48 2 C 56 -12, 70 -14, 77 -9', 3.8);
  }
  fill('M 42 -30 C 56 -44, 74 -46, 90 -36 C 90 -30, 88 -26, 84 -24 C 70 -32, 56 -30, 42 -22 Z', BROW); 
  stroke('M 90 50 C 84 44, 88 38, 95 40', 2.4);
  if (o.smile) stroke('M 97 81 C 84 84, 74 78, 66 70', 3); else stroke('M 97 82 C 88 83, 80 83, 72 85', 3);
  clip(FACE, () => { ctx.save(); ctx.translate(3, 9); fill(SIDEHAIR, SK.shade, 0.8); ctx.restore(); });
  fill(SIDEHAIR, HAIR.base);
  clip(SIDEHAIR, () => {
    fill('M -200 60 L -200 -120 C -120 -90, -90 -40, -70 60 Z', HAIR.shade, 0.55);
    for (const [x0, y0, x1, y1] of [[-30, -170, -140, -96], [-30, -160, -148, -22], [-10, -180, -40, -226], [10, -180, 32, -228], [30, -170, 86, -200], [40, -150, 112, -148], [0, -150, 22, -52], [30, -146, 58, -54], [-40, -130, -132, 24]]) stroke(`M ${x0} ${y0} Q ${(x0 + x1) / 2} ${(y0 + y1) / 2 - 12} ${x1} ${y1}`, 2.4, HAIR.shade, 0.85);
    fill('M -120 -150 L -100 -168 L -82 -156 L -58 -178 L -38 -166 L -12 -184 L 10 -170 L 34 -182 L 56 -166 L 78 -170 L 80 -152 L 56 -148 L 34 -162 L 10 -150 L -12 -164 L -38 -146 L -58 -158 L -82 -136 L -100 -148 L -120 -132 Z', HAIR.light, 0.85);
  });
  stroke(SIDEHAIR, 3.2, HAIR.line);
  ctx.restore();
  return { ear: HP(-14, 20), jaw: HP(30, 134), chin: HP(90, 130), eye: HP(66, 0) };
}

// ---- props ---------------------------------------------------------------------------------------------------------
const drop = (x, y, s = 1, deg = 0) => at(x, y, deg, s, () => { const d = 'M 0 -22 C 10 -6, 15 2, 15 10 A'.replace(' A', '') + ' C 15 19, 8 25, 0 25 C -8 25, -15 19, -15 10 C -15 2, -10 -6, 0 -22 Z'; fill(d, '#7CC8FF'); fill(ell(-5, 9, 3.5, 6), '#FFFFFF', 0.8); stroke(d, 3, '#1D5C8C'); });
function clock(x, y, s, label = '7:00') {
  at(x, y, 0, s, () => {
    for (const k of [-1, 1]) { const d = `M ${k * 34} -84 C ${k * 40} -128, ${k * 104} -112, ${k * 92} -62 Z`; fill(d, '#E5322D'); stroke(d, 5, '#3A1512'); stroke(`M ${k * 62} 78 L ${k * 82} 106`, 13, '#3A1512'); }
    fill(ell(0, 0, 100, 100), '#E5322D'); stroke(ell(0, 0, 100, 100), 6, '#3A1512'); fill(ell(0, 0, 78, 78), '#FFFFFF'); stroke(ell(0, 0, 78, 78), 4, '#3A1512');
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; stroke(`M ${Math.sin(a) * 64} ${-Math.cos(a) * 64} L ${Math.sin(a) * (i % 3 ? 70 : 56)} ${-Math.cos(a) * (i % 3 ? 70 : 56)}`, i % 3 ? 4 : 7, '#3A1512'); }
    stroke('M 0 0 L 0 -54', 8, '#3A1512'); stroke(`M 0 0 L ${-Math.sin(Math.PI / 6) * 36} ${Math.cos(Math.PI / 6) * 36}`, 11, '#3A1512'); fill(ell(0, 0, 8, 8), '#E5322D');
    for (const k of [-1, 1]) stroke(`M ${k * 122} -92 Q ${k * 142} -70 ${k * 140} -42 M ${k * 146} -112 Q ${k * 172} -80 ${k * 168} -40`, 7, '#FFFFFF');
  });
}
function salt(x, y, s, deg) {
  at(x, y, deg, s, () => {
    const b = 'M -62 -60 L 62 -60 L 78 120 Q 78 138 60 138 L -60 138 Q -78 138 -78 120 Z', t = 'M -62 -60 C -62 -120, 62 -120, 62 -60 Z';
    fill(b, '#EAF6FF', 0.95); clip(b, () => { fill('M -90 10 L 90 -10 L 90 150 L -90 150 Z', '#FFFFFF'); fill('M 30 -70 L 100 -70 L 100 150 L 46 150 Z', '#BFD6E6', 0.6); });
    stroke(b, 6, '#24303A'); fill(t, '#B9C4CE'); fill('M 20 -104 C 50 -98, 62 -80, 62 -60 L 30 -60 Z', '#8E9AA6'); stroke(t, 6, '#24303A');
    for (const [a, c] of [[-24, -84], [0, -92], [24, -84], [-10, -74], [12, -74]]) fill(ell(a, c, 5, 5), '#24303A');
    fill(rr(-36, 40, 72, 60, 12), '#E5322D'); stroke(rr(-36, 40, 72, 60, 12), 5, '#24303A');
    stroke('M 14 56 C 4 46, -16 50, -14 62 C -12 72, 14 66, 14 80 C 14 92, -10 92, -16 82', 7, '#FFFFFF');
  });
}
const pillow = (x, y, w, h, deg, col = '#FFFFFF', sh = '#CBD6EE') => at(x, y, deg, 1, () => {
  const a = w / 2, b = h / 2, d = `M ${-a} ${-b} C ${-a * 0.5} ${-b * 0.75}, ${a * 0.5} ${-b * 0.75}, ${a} ${-b} C ${a * 0.93} ${-b * 0.4}, ${a * 0.93} ${b * 0.4}, ${a} ${b} C ${a * 0.5} ${b * 0.8}, ${-a * 0.5} ${b * 0.8}, ${-a} ${b} C ${-a * 0.93} ${b * 0.4}, ${-a * 0.93} ${-b * 0.4}, ${-a} ${-b} Z`;
  fill(d, col); clip(d, () => fill(`M ${-a} ${b * 0.1} C ${-a * 0.3} ${b * 0.5}, ${a * 0.4} ${b * 0.45}, ${a} ${-b * 0.1} L ${a} ${b + 20} L ${-a} ${b + 20} Z`, sh, 0.75)); stroke(d, 5, '#2B2550');
});
const steam = (x, y, k) => at(x, y, 0, 1, () => { stroke(`M 0 0 C ${k * 40} -18, ${k * 10} -46, ${k * 52} -64`, 10, '#FFFFFF', 0.95); stroke(`M ${k * 4} 34 C ${k * 46} 26, ${k * 40} 0, ${k * 84} -8`, 10, '#FFFFFF', 0.95); });

const A = {};
const rec = (name, draw) => { OUT = []; const r = draw(); A[name] = OUT; if (r) A[name + '.pts'] = r; };
rec('freeze', () => front({ face: { mouth: 'stiff', eyes: 'open', brows: 'flat' }, shrug: 0.5, over: () => { drop(104, -40, 0.85); } }));
rec('breathe', () => front({ face: { mouth: 'o', eyes: 'closed', brows: 'flat' } }));
rec('neutral', () => front({ face: { mouth: 'flat', eyes: 'open' } }));
rec('soft', () => front({ face: { mouth: 'smile', eyes: 'open' } }));
rec('mouthSmile', () => front({ face: { mouth: 'wide', eyes: 'open', lid: 0.24 } }));
rec('cheekSmile', () => front({ face: { mouth: 'wide', eyes: 'happy', cheeks: 1, blush: 0.35, crinkle: 1 } }));
rec('strain', () => front({ face: { mouth: 'grit', eyes: 'open', lid: 0.15, brows: 'angry', red: 1 }, shrug: 1, over: () => { drop(-112, -30, 1, 14); drop(116, 10, 0.8, -12); steam(128, -96, 1); steam(-128, -96, -1); } }));
rec('fish', () => front({ face: { mouth: 'fish', eyes: 'open', pinch: 1 } }));
rec('puffy', () => front({ k: 0.3, puff: 1, clothes: 'hoodie', face: { mouth: 'tired', eyes: 'open', lid: 0.42, brows: 'flat', puffEyes: 1, blush: 0.45 } }));
rec('awake', () => front({ k: 0.3, puff: 0, clothes: 'hoodie', face: { mouth: 'smile', eyes: 'open' } }));
rec('sideStraight', () => side({ lean: 0 }));
rec('sideLean', () => side({ lean: 1, look: 6, down: 1, lid: 1, bunch: 1 }));
rec('sideHalf', () => side({ lean: 0.55, bunch: 1 }));
rec('sideSleep', () => side({ lean: 0, eye: 'closed', clothes: 'hoodie', bare: 1 }));
rec('sidePhoto', () => side({ lean: 0.16, look: 6, smile: 1 }));
rec('phone', () => phoneHand(0, 0, SK, TEE, -14));
rec('clock', () => clock(0, 0, 1));
rec('salt', () => salt(0, 0, 1, 0));
rec('drop', () => drop(0, 0, 1));
rec('pillow', () => pillow(0, 0, 420, 150, 0));
rec('pillow2', () => pillow(0, 0, 420, 150, 0, '#FFD84A', '#E0A92B'));
rec('sparkle', () => sparkle(0, 0, 40));
writeFileSync(new URL('art.json', import.meta.url), JSON.stringify(A));
console.log(Object.keys(A).length, 'drawings');
