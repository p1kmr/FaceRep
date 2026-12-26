// The work: short pieces, cut on the drum. Each starts at t 0 and lasts one or two beats.
import { blend, clamp, keys, mix, ramp } from '../engine/ease.js';
import { picture } from '../engine/pictures.js';
import { icon } from '../render/page.mjs';
import { dogHead, dogSits } from '../cast/dog.js';
import { FACES } from '../cast/designs.js';
import { OMAR, dressed } from '../cast/crowd.js';
import { figure } from '../cast/figure.js';
import { handAt } from '../cast/hand.js';
import { cloth, sleeve } from '../cast/hoodie.js';
import { HOODIE, MOODS, TEE, faceLight, man } from '../cast/man.js';
import { knit, ribs } from '../cast/skin.js';
import { TOWEL, bath, morningLight } from '../sets/bath.js';
import { DECK, gym, gymLight, treadmill } from '../sets/gym.js';

const GYM = { ...cloth('#4C8A78', '#386A5C'), collar: 'round', rib: ribs('#41776A', '#2E5A4E', 0.9) }, CREAM = { color: '#FFFDF6', rough: 0.45, wrap: 0.4, sheen: 0.2 }, WOOD = { color: '#A9774A', rough: 0.45, shine: 0.04 };
const mirrorCam = (S, push = 0, k = 0.95) => { S.camera = { at: [0, 139, -108 + 5 * push], to: [1, 131, 0], f: 1.30 }; Object.assign(S.look, { focus: 102 - 5 * push }); faceLight(S, [0, 135, -4], 1, { key: '#FFF6EA', k, fill: '#D6DCE4', f: 0.35, rim: '#FFD09A', r: 3.6 }); };

/** 7:00. The app calls. (The words are the app's own.) */
export function buzz(S, t) {
  morningLight(S); Object.assign(S.look, { exposure: 1.0, lens: 0.02, bloom: 0.12, sky: '#B9CBE4', skyK: 0.40 });
  const on = ramp(t, 0.10, 0.12), shake = t < 0.70 ? Math.sin(t * 150) * 0.5 * ramp(t, 0.10, 0.05) : 0, press = ramp(t, 0.72, 0.20), push = ramp(t, 0, 1.1, (k) => k);
  S.camera = { at: [0.6, 46 - 5 * push, -12], to: [0.2, 0, 1.0], f: 1.66 }; S.look.focus = 46 - 5 * push;
  S.flat(WOOD, [0, 0, 0], [80, 80]);
  for (let i = -3; i < 4; i++) S.box({ color: '#8A5C36', rough: 0.5 }, [i * 15 + 4, 0.02, 0], [0.18, 0.05, 80], 0.03);
  S.in({ at: [shake * 0.5, 1.2, 0], turn: [0, 0.06 + shake * 0.012, 0] }, () => {
    S.box({ color: '#17191D', rough: 0.3, shine: 0.05 }, [0, 0, 0], [7.3, 0.7, 15.2], 0.7);
    S.flat({ ink: 1, color: '#000000', rough: 1, shine: 0, tex: picture({ key: `lock ${on > 0.5 ? 1 : 0}`, w: 660, h: 1400, rect: [-6.9, -14.7, 13.8, 29.4], mode: 'floor', glow: 0.60, draw: (c) => lock(c, on > 0.5) }) }, [0, 0.76, 0], [6.9, 14.7]);
  });
  // beside it: his glass of water
  S.can({ color: '#DDE8EE', rough: 0.1, shine: 0.06, mirror: 0.06 }, [-15.5, 6, 10], 4.6, 6, 0.5); S.can({ color: '#9FC2D6', rough: 0.05, mirror: 0.1 }, [-15.5, 11.2, 10], 4.1, 0.9, 0.2);
  S.egg({ color: '#F2EFE6', rough: 0.4 }, [17, 2.4, -13], [5.4, 2.4, 3.2]);
  // and he takes it
  const h = [mix(26, 10.4, press), mix(13, 5.2, press), mix(-24, -8.6, press)], b = [40, 16, -42];
  sleeve(S, HOODIE, b, [h[0] + 17, h[1] + 6, h[2] - 18], [h[0] + 4, h[1] + 2.2, h[2] - 4.5], { r: 4.4 });
  handAt(S, man(0), h, [-0.55, -0.20, 0.8], [0, -1, 0.1], { s: 1, curl: [0.15, 0.55, 0.65, 0.7], thumb: 0.4 });
}
function lock(c, on) {
  const g = c.createLinearGradient(0, 0, 0, 1400); g.addColorStop(0, '#24406E'); g.addColorStop(0.55, '#6E86B4'); g.addColorStop(1, '#E8A878'); c.fillStyle = g; c.fillRect(0, 0, 660, 1400);
  c.fillStyle = 'rgba(255,255,255,0.10)'; c.beginPath(); c.arc(330, 1240, 420, 0, 7); c.fill();
  c.textAlign = 'center'; c.fillStyle = '#FFFFFF'; c.font = '600 34px Inter'; c.fillText('Monday', 330, 200); c.font = '600 176px Inter'; c.fillText('7:00', 330, 372);
  if (!on) return;
  c.fillStyle = '#E4E8EE'; c.beginPath(); c.roundRect(26, 500, 608, 236, 46); c.fill();
  c.save(); c.beginPath(); c.roundRect(56, 536, 116, 116, 28); c.clip(); c.drawImage(icon, 56, 536, 116, 116); c.restore(); c.textAlign = 'left';
  c.fillStyle = '#343A42'; c.font = '600 28px Inter'; c.fillText('FaceRep', 198, 564); c.textAlign = 'right'; c.fillText('now', 604, 564); c.textAlign = 'left';
  c.fillStyle = '#000000'; c.font = '700 30px Inter'; c.fillText('Time for your face workout', 198, 612); c.fillStyle = '#14181E'; c.font = '600 27px Inter'; c.fillText('5 minutes keeps your', 198, 652); c.fillText('streak alive.', 198, 688);
}
/** The barber. One pass of the comb, and there is a forehead. */
export function barber(S, t) {
  morningLight(S);
  Object.assign(S.look, { back: '#8A4C3C', exposure: 1.2 });
  const swipe = ramp(t, 0.30, 0.34), done = t > 0.47, push = ramp(t, 0, 1.1, (k) => k), glad = ramp(t, 0.62, 0.3);
  S.flat({ color: '#6E3B30', rough: 0.9 }, [0, 100, 150], [300, 200], { turn: [-Math.PI / 2, 0, 0] });
  S.box(WOOD, [0, 96, 146], [300, 3, 5], 1); for (const [x, c, h] of [[-62, '#4C7FA8', 12], [-46, '#E3B04E', 9], [44, '#F2EFE6', 13], [62, '#5C8A6A', 10], [78, '#D8493A', 12]]) S.can({ color: c, rough: 0.3 }, [x, 99 + h, 142], 5, h, 1.5);
  for (const x of [-78, 78]) S.ball({ color: '#FFF', glow: [2.0, 1.6, 1.1] }, [x, 178, 140], 8);
  S.camera = { at: [0, 138, -108 + 5 * push], to: [1, 133, 0], f: 1.28 }; S.look.focus = 102 - 5 * push;
  faceLight(S, [0, 133, -4], 1, { key: '#FFF3E0', k: 1.15, fill: '#C9D4E4', f: 0.45, rim: '#FFC88A', r: 3.4 });
  S.lamp({ at: [-30, 176, 96], color: '#FFC890', k: 1.05, ref: 70, range: 260, shadow: false }); S.lamp({ at: [60, 160, 96], color: '#FFC890', k: 0.7, ref: 70, range: 260, shadow: false });
  const cape = { ...cloth('#E8E6E0', '#CFCCC4'), collar: 'round', rib: ribs('#DAD7D0', '#C2BFB8', 0.9) };
  figure(S, man(0.15, done), cape, { at: [0, 72, 0], turn: -0.12, slump: 0.12, head: [-0.05, -0.20, 0.02 + 0.05 * Math.sin(swipe * Math.PI)], face: blend({ ...FACES.before, pupil: 0.38, open: 0.95, look: [0.1, 0.12], brow: { up: 0.3, sad: 0.5 } }, { ...FACES.drama, open: 1.02, smile: [0.55, 0.40], brow: { up: 0.7 }, look: [0.12, 0.05] }, glad), arms: { l: null, r: null } });
  S.melt(4, () => { S.egg(cape.main, [0, 92, 0], [33, 22, 17]); S.egg(cape.main, [0, 66, -4], [40, 30, 24]); });
  // the barber's hands: one with the comb goes across, the other holds the scissors
  const x = mix(46, -42, swipe), y = 143 + 6 * Math.sin(swipe * Math.PI), snip = 0.5 + 0.5 * Math.sin(t * 38), B = dressed('black');
  sleeve(S, B, [x + 34, y - 26, 26], [x + 26, y - 6, 0], [x + 8, y - 1, -12], { r: 4.6 });
  handAt(S, OMAR, [x + 6, y, -13], [-0.95, 0.15, -0.2], [0, 0, 1], { s: 1, curl: [0.25, 0.3, 0.35, 0.45], thumb: 0.6 });
  S.in({ at: [x - 8, y + 1.5, -14], turn: [0, 0, 0.15] }, () => { S.box({ color: '#1D2024', rough: 0.4 }, [0, 1.6, 0], [8, 1.1, 0.5], 0.4); for (let i = 0; i < 12; i++) S.box({ color: '#1D2024', rough: 0.4 }, [-7 + i * 1.27, -1.2, 0], [0.32, 2.4, 0.3], 0.2); });
  S.in({ at: [-31, 156, -4], turn: [0, 0, -0.9] }, () => { const T = { color: '#C9D0D6', rough: 0.15, shine: 0.4, mirror: 0.06 }; for (const s of [-1, 1]) S.in({ turn: [0, 0, s * (0.06 + 0.18 * snip)] }, () => { S.limb(T, [0, -4, 0], [0, 12, 0], 0.7, 0.25); S.ring(T, [s * 1.6, -7, 0], 2.2, 0.55); }); });
  if (t > 0.32) for (let i = 0; i < 34; i++) { const a = i * 2.4, q = Math.max(0, t - 0.36 - (i % 9) * 0.016), px = mix(24, -24, (i % 13) / 12) + Math.sin(a) * 4, py = 139 - 210 * q * q + (i % 4) * 3 - 12 * q; if (q > 0 && py > 84 && Math.abs(px) > 12) S.in({ at: [px, py, -16 - (i % 5)], turn: [0, 0, a + q * 9] }, () => S.bow({ color: '#3A271E', rough: 0.6 }, [-0.7, 0, 0], [0, 0.4, 0], [0.7, 0, 0], [0.06, 0.15, 0.04], { ghost: true })); }
}
/** Water and a little foam, gently. */
export function wash(S, t) {
  morningLight(S); bath(S, t, { season: 'rain', sink: false }); mirrorCam(S, t, 0.62);
  const r = t * 13, c = [Math.cos(r), Math.sin(r)];
  figure(S, man(0.25, true), TEE, { at: [0, 74, 0], turn: -0.08, slump: 0.1, head: [-0.10, -0.14, 0.03 * c[0]], face: { ...FACES.drama, open: 0, low: 0.5, smile: [0.42, 0.42], brow: { up: 0.35 } },
    arms: { l: { hand: [-12.5 + c[0] * 1.3, 48 + c[1] * 1.5, -13], fingers: [0.40, 0.9, -0.05], palm: [0.75, 0.05, 0.65], curl: 0.22, thumb: 0.1, up: 0.35, out: 0.8, fan: 0.15 }, r: { hand: [12.8 + c[0] * 1.3, 48 - c[1] * 1.5, -13], fingers: [-0.40, 0.9, -0.05], palm: [-0.75, 0.05, 0.65], curl: 0.22, thumb: 0.1, up: 0.35, out: 0.8, fan: 0.15 } },
    onFace: () => S.melt(1.0, () => { for (const [x, y, z, q] of [[-5.6, -4.4, -6.8, 2.0], [-6.6, -2.4, -5.6, 1.6], [-4.4, -6.6, -7.4, 1.7], [5.6, -4.4, -6.8, 2.0], [6.4, -2.2, -5.8, 1.6], [4.5, -6.8, -7.4, 1.7], [0.8, -9.8, -8.6, 1.8], [-1.6, -9.6, -8.4, 1.5]]) S.ball(CREAM, [x + 0.3 * Math.sin(r + y), y, z], q); for (const s of [-1, 1]) S.bow({ ink: 1, color: '#2A1812', rough: 0.7 }, [s * 3.37 - 2.1, -0.75, -8.75], [s * 3.37, -2.3, -9.95], [s * 3.37 + 2.1, -0.75, -8.75], [0.10, 0.22, 0.10], { k: 0 }); }) });
  for (let i = 0; i < 9; i++) { const q = (t * 1.6 + i * 0.137) % 1, a = i * 2.39; S.ball({ color: '#A9D2EA', rough: 0.05, shine: 0.10, wrap: 0.3, glow: [0.04, 0.08, 0.12] }, [Math.sin(a) * (9 + 22 * q), 128 + 14 * q * Math.cos(a) - 34 * q * q, -16 - 6 * Math.cos(a)], 0.35 + 0.35 * ((i * 7) % 5) / 5); }
}
/** Sunscreen. For both of them. */
export function cream(S, t) {
  morningLight(S); bath(S, t, { season: 'green', sink: false }); mirrorCam(S, t);
  S.camera = { at: [8, 136, -132 + 5 * t], to: [9, 126, 0], f: 1.18 }; S.look.focus = 124;
  const dab = keys(t, [[0, 0], [0.14, 1], [0.24, 1], [0.40, 0]]), dot = (x, y, r, k = 1) => k > 0.02 && S.in({ at: [x, y, 0] }, () => S.melt(0.5, () => { S.egg(CREAM, [0, 0, 0], [r * k, r * 0.85 * k, r * 0.7 * k]); S.ball(CREAM, [r * 0.3, r * 0.5, -r * 0.4], r * 0.45 * k); }));
  figure(S, man(0.35, true), TEE, { at: [-9, 74, 0], turn: -0.10, slump: 0.08, head: [-0.04, -0.18, 0.05], face: { ...FACES.drama, open: 1.0, smile: [0.55, 0.62], brow: { up: 0.35 }, look: [0.16 + 0.35 * ramp(t, 0.26, 0.12), -0.04] },
    arms: { l: { hand: [-19, 2, -4] }, r: { hand: [mix(17, 9.0, dab), mix(38, 50, dab), mix(-20, -20, dab)], fingers: [-0.45, 0.8, 0.45], palm: [-0.5, 0.0, 0.8], curl: [0.05, 0.75, 0.85, 0.9], thumb: 0.8, up: 0.3, out: 0.8 } },
    onFace: () => { for (const [x, y, z] of [[-5.0, -4.6, -8.2], [0.4, 5.6, -9.4], [0.2, -10.2, -9.6]]) S.in({ at: [0, 0, z] }, () => dot(x, y, 1.15)); S.in({ at: [0, 0, -8.4] }, () => dot(5.0, -4.4, 1.15, ramp(t, 0.16, 0.06))); } });
  const wag = [0, 0.16, 0.08 * Math.sin(t * 8)], looks = ramp(t, 0.26, 0.12);
  S.in({ at: [26.5, 62, -8] }, () => { // he sits there with his whole body, and has two dots of his own
    dogSits(S, { head: { at: [0, 47, -4], turn: wag, smile: 0.6, open: 0.12, look: [-0.1 - 0.4 * looks, 0.1], brow: { up: 0.7, sad: 0.2 }, lid: 0.05 }, tail: Math.sin(t * 14) });
    S.in({ at: [0, 47, -4], turn: wag }, () => { S.in({ at: [0.2, 0.6, -18.6] }, () => dot(0, 0, 1.5)); S.in({ at: [0, 9.5, -9.6] }, () => dot(-0.5, 0, 1.3)); });
  });
}
const run = (t, hz = 3.0) => { const a = t * hz * 2 * Math.PI, f = (p, s) => [s * 8, -69 + 24 * Math.max(0, Math.sin(p)), 27 * Math.cos(p)]; return { a, legs: { l: f(a, -1), r: f(a + Math.PI, 1), bend: [0, 0, -1], toes: [[0, 0.25 * Math.sin(a), -1], [0, 0.25 * Math.sin(a + Math.PI), -1]] }, arms: { l: { hand: [-13, 27 + 5 * Math.cos(a), -17 + 13 * Math.cos(a)], fingers: [0.2, 0.75, -0.6], palm: [1, 0, 0], curl: 0.92, thumb: 0.9 }, r: { hand: [13, 27 - 5 * Math.cos(a), -17 - 13 * Math.cos(a)], fingers: [-0.2, 0.75, -0.6], palm: [-1, 0, 0], curl: 0.92, thumb: 0.9 } }, up: 3.2 * Math.abs(Math.sin(a)) }; };
/** The treadmill wins the first round. */
export function falls(S, t) {
  gymLight(S); gym(S, t, { season: 'dawn' });
  const r = run(t, 3.6), slip = ramp(t, 0.40, 0.20), away = Math.max(0, t - 0.44), z = 150 * away * away * 3.2 + 40 * away, fall = ramp(t, 0.46, 0.30);
  S.camera = { at: [42, 150, -190], to: [2, 96, 0], f: 1.10, roll: 0.02 * Math.sin(t * 40) * (t > 0.7 ? Math.exp(-(t - 0.7) * 8) : 0) }; S.look.focus = 190; S.look.shutter = 0.14;
  S.in({ turn: [0, -0.16, 0] }, () => {
    treadmill(S, t * 520);
    faceLight(S, [0, 156, -4 + z], 1, { k: 1.0, f: 0.4, key: '#FFF0D8', rim: '#FFD09A' });
    figure(S, man(0.5, true), GYM, { at: [0, DECK + 72 + r.up * (1 - slip) - 62 * fall, z], turn: 0, lean: [mix(-0.16, 0.10, slip) - 0.9 * fall, 0, 0], head: [mix(0.05, 0.25, slip) + 0.35 * fall, -0.12, 0], face: blend({ ...FACES.drama, open: 1.0, low: 0.2, smile: [0.2, 0.2], jaw: 0.12, brow: { up: 0.3, sad: 0.2 }, look: [0.05, 0] }, { open: 1.25, low: 0, smile: [-0.2, -0.2], jaw: 0.75, brow: { up: 1, sad: 0.5 }, look: [0.05, -0.1], pupil: 0.34 }, slip),
      legs: slip > 0.5 ? { l: [-10, -62, 30], r: [10, -58, 38], bend: [0, 0, -1] } : r.legs, arms: slip > 0.02 ? blend(r.arms, { l: { hand: [-24, 62, -30], fingers: [-0.2, 0.9, -0.4], palm: [0, 0, -1], curl: 0.05, thumb: 0 }, r: { hand: [22, 66, -30], fingers: [0.2, 0.9, -0.4], palm: [0, 0, -1], curl: 0.05, thumb: 0 } }, slip) : r.arms });
  });
}
/** Months later it doesn't. */
export function runs(S, t) {
  gymLight(S); gym(S, t, { season: 'snow' });
  const r = run(t + 0.05, 2.7);
  S.camera = { at: [34 - 8 * t, 150, -160 + 14 * t], to: [1, 118, 0], f: 1.16 }; S.look.focus = 158 - 14 * t;
  S.in({ turn: [0, -0.16, 0] }, () => {
    treadmill(S, t * 420);
    faceLight(S, [0, 158, -6], 1, { k: 1.05, f: 0.4, key: '#FFF6EA', rim: '#FFD09A', r: 3.6 });
    figure(S, man(0.9, true), GYM, { at: [0, DECK + 72 + r.up, 0], lean: [-0.13, 0, 0], head: [0.08, -0.10, 0.02 * Math.cos(r.a)], face: { ...FACES.drama, open: 0.92, smile: [0.62, 0.42], brow: { mad: 0.10 }, look: [0.08, 0.02] }, legs: r.legs, arms: r.arms });
  });
}
/** One push-up is one push-up. The dog thinks he is a sofa. */
export function push(S, t) {
  gymLight(S); gym(S, t, { season: 'dawn' });
  const k = 0.5 - 0.5 * Math.cos((t + 0.10) * Math.PI * 2 / 0.543), y = mix(30, 41, k), shake = 0.12 * Math.sin(t * 50) * k;
  S.camera = { at: [8, 52, -158], to: [2, 62, 0], f: 1.16 }; S.look.focus = 104; S.look.lens = 0.012; S.look.shutter = 0.18;
  S.box({ color: '#3F6EA0', rough: 0.9 }, [0, 0.8, 30], [36, 0.9, 92], 0.8);
  faceLight(S, [0, y + 18, -54], 1, { k: 1.1, f: 0.5, key: '#FFF0D8', rim: '#FFD09A' });
  const pitch = -1.24;
  figure2(S, man(0.75, true), { at: [shake, y - 6, 12], pitch, k });
  S.in({ at: [4, y + 11, 10], turn: [0.0, 0.06, 0.05 * Math.sin(t * 12)] }, () => dogSits(S, { head: { at: [0, 47, -4], turn: [0, 0.10, 0.06], smile: 0.8, open: 0.25, tongue: 0.6, lid: 0.18, brow: { up: 0.5 } }, tail: Math.sin(t * 14) }));
}
function figure2(S, who, { at, pitch, k }) {
  S.in({ at, turn: [pitch, 0, 0] }, () => figure(S, who, GYM, { at: [0, 0, 0], head: [0.95, -0.10, 0.02], face: { ...FACES.drama, open: 0.9, low: 0.5, smile: [-0.1, 0.1], grin: 0.35, brow: { mad: 0.40, up: 0.1 }, look: [0.05, 0.15], puff: 0.2 }, legs: { l: [-9, -69, 3], r: [9, -69, 3], bend: [0, 0, -1] },
    arms: { l: { hand: [-22, 26, mix(-20, -35, k)], fingers: [0.1, 0.95, -0.25], palm: [0, 0, -1], curl: 0.04, thumb: 0.1, out: 1.0 }, r: { hand: [22, 26, mix(-20, -35, k)], fingers: [-0.1, 0.95, -0.25], palm: [0, 0, -1], curl: 0.04, thumb: 0.1, out: 1.0 } } }));
}
/** One evening he is back on the sofa. The phone calls again. */
export function sofa(S, t) {
  const buzzes = t > 0.30, look = ramp(t, 0.42, 0.18), sigh = ramp(t, 0.72, 0.25), tv = 0.7 + 0.3 * Math.sin(t * 23) * Math.sin(t * 7.3);
  Object.assign(S.look, { sky: '#6C80AE', ground: '#3A3448', skyK: 0.62, groundK: 0.40, back: '#2A2F40', ao: 1, exposure: 1.3, bloom: 0.7, vignette: 0.6, saturation: 1.02, contrast: 1.05, lift: [0, 0.003, 0.016], gain: [1, 1, 1.02], box: { from: [0.1, 0.1, -1], size: [0.4, 0.24], color: '#DCE6FF', k: 2.4 }, paint: 1, ink: 0.72, grain: 0.012, lens: 0.022, shutter: 0.5, focus: 146 });
  S.camera = { at: [8, 96, -150 + 6 * t], to: [8, 88, 0], f: 1.16 };
  const FAB = knit('#7A5A6E', '#5C4254', { scale: 1.4, bump: 0.3 }), WALLS = { color: '#4A5470', rough: 0.95 };
  S.flat({ color: '#5E4A40', rough: 0.8 }, [0, 0, 0], [300, 300]); S.flat(WALLS, [0, 150, 66], [300, 150], { turn: [-Math.PI / 2, 0, 0] });
  S.box({ color: '#A9774A', rough: 0.5 }, [-20, 178, 63], [26, 20, 2], 1); S.box({ color: '#D9C39A', rough: 0.8 }, [-20, 178, 61], [22, 16, 1], 0.6); S.egg({ color: '#6E8E5A', rough: 0.8 }, [-26, 170, 60], [12, 8, 1]); S.ball({ color: '#D8694A', rough: 0.8 }, [-10, 184, 60], 4);
  S.limb({ color: '#C9A35A', rough: 0.3, shine: 0.3 }, [72, 0, 48], [72, 150, 48], 1.4); S.cone({ color: '#F0D9A8', rough: 0.8, glow: [0.75, 0.52, 0.26] }, [72, 160, 48], 19, 12, 13, 1);
  S.melt(4, () => { S.box(FAB, [0, 24, 14], [84, 15, 34], 8); S.box(FAB, [0, 62, 42], [84, 34, 12], 10); for (const s of [-1, 1]) S.box(FAB, [s * 80, 38, 10], [12, 26, 38], 9); });
  for (const s of [-1, 1]) S.box(FAB, [s * 34, 44, 8], [33, 7, 30], 6);
  S.spot({ at: [-20, 80, -190], to: [0, 80, 0], color: '#9FBCF8', k: 1.0 * tv, ref: 150, range: 500, angle: 0.5, edge: 0.3, soft: 4 });
  S.lamp({ at: [70, 160, 30], color: '#FFB870', k: 1.5, ref: 70, range: 300, soft: 5 });
  faceLight(S, [-13, 110, -2], 1, { key: '#F6EADC', k: 1.0, fill: '#C9BFE0', f: 0.40, rim: '#FFC07A', r: 3.8 });
  const bite = keys(t, [[0, 1], [0.24, 0.3], [0.5, 0]]);
  figure(S, man(0.6, true), HOODIE, { at: [-13, 50, 0], turn: -0.10, legs: 'sit', slump: 0.75 - 0.3 * sigh, head: blend([-0.02, -0.06, 0.05], [-0.14, -0.42, -0.02], look), face: blend({ ...FACES.drama, open: 0.90, smile: [0, 0], puff: 0.16, look: [0.10, 0.02], brow: { sad: 0.2 } }, { ...FACES.drama, open: 1.02, low: 0.1, puff: 0.06, smile: [-0.15, -0.1], brow: { up: 0.6, sad: 0.6 }, look: [0.36, -0.10] }, look),
    arms: { r: { hand: [mix(8, 6, bite), mix(28, 47, bite), mix(-24, -20, bite)], fingers: [-0.4, 0.7, 0.2], palm: [-0.3, 0, 0.9], curl: 0.6, thumb: 0.85, up: 0.2 }, l: { hand: [-14, 16, -22], fingers: [0.9, -0.1, -0.4], palm: [0.3, 0.7, 0.4], curl: 0.4, thumb: 0.3 } },
    holds: () => { S.in({ at: [-2, 14, -24] }, () => { S.melt(0.6, () => { S.egg({ color: '#D8493A', rough: 0.3 }, [0, 0, 0], [13, 9, 13]); S.egg({ color: '#D8493A', rough: 0.3 }, [0, 5, 0], [11.4, 7.6, 11.4], { cut: true, k: 0.6 }); S.box({ color: '#D8493A' }, [0, 14, 0], [20, 10, 20], 0.5, { cut: true, k: 0.4 }); }); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 2.4 * Math.sqrt(i); S.egg({ color: i % 3 ? '#FFC24A' : '#FFD988', rough: 0.7, glow: [0.10, 0.06, 0.01] }, [Math.cos(a) * r, 3.6 + (i % 4) * 0.7, Math.sin(a) * r], [2.7, 0.5, 2.1], { turn: [0.6 * Math.sin(a * 2), 0, 0.6 * Math.cos(a)] }); } }); } });
  // the phone on the arm of the sofa
  const sh = buzzes && t < 0.95 ? Math.sin(t * 160) * 0.5 : 0;
  S.in({ at: [27 + sh, 64.5, 6], turn: [0.42, 0.10 + sh * 0.02, 0.06] }, () => { S.box({ color: '#17191D', rough: 0.3 }, [0, 0, 0], [6.4, 12.6, 0.8], 0.7); S.box({ ink: 1, color: '#000000', rough: 1, shine: 0, tex: picture({ key: `lock ${buzzes ? 1 : 0}`, w: 660, h: 1400, rect: [-6, -12.1, 12, 24.2], mode: 'front', glow: buzzes ? 0.62 : 0.18, draw: (c) => lock(c, buzzes) }) }, [0, 0, -0.75], [6, 12.1, 0.15], 0.1); });
  if (buzzes) S.lamp({ at: [24, 70, -18], color: '#D6E4FF', k: 1.0, ref: 26, range: 110, shadow: false });
  void clamp; void MOODS; void TOWEL;
}
