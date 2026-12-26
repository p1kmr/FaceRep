// A person's head, built like a sculptor builds one: skull, cheekbones, jaw, then the soft parts on top.
// 0, 0, 0 lies between the eyes, a little inside; the face looks at -z. The chin is about 12 under it, the top of the skull 12.6 over it.
// who: how they are made (leo.js, crowd.js). pose: what the face does; every number rests at 0 unless it says so.
//   look [x, y] -1 to 1      open 1: how far the eyes are open (or [left, right])      low: the lower lids push up (a real smile, a squint)
//   brow { up, sad, mad, one }      smile [left, right] -1 to 1 (left is on our left)      jaw: how open the mouth is      grin: teeth
//   pucker, puff, suck: the face workout      pupil
import { picture } from '../engine/pictures.js';
import { Scene } from '../engine/scene.js';
import { clamp, mix } from '../engine/ease.js';
import { front, toward } from '../engine/sdf.js';
import { hex, times, turned } from '../engine/vec.js';
import { MOUTH, SEAM, TEETH, TONGUE, iris, once, stuff, wigStuff } from './skin.js';
import { hairOf } from './hair.js';
import { browWig, wigOf } from './locks.js';
import { paintFace } from './paint.js';

const pair = (v, d) => (v === undefined ? [d, d] : Array.isArray(v) ? v : [v, v]);
/** The measures of a face. Everybody has these unless `who.f` says otherwise. */
export const FACE = {
  w: 1, eyeX: 3.72, eyeY: 0, eyeZ: -6.55, eyeR: 2.75, corner: 0.92, lidUp: 0.50, lidLow: 0.42, tilt: 0.07, fold: 0.26, // the eyes: where, how big, how far apart their corners, how open, how the outer corner rises
  jawW: 5.55, jawY: -6.6, jawR: 1.6, chinW: 1.15, chinY: -10.0, chinZ: -7.5, chinR: 1.45, cheekbone: 1, hollow: 0.5, ridge: 1, muzzle: 1,
  noseL: 0, noseW: 1, noseUp: 0, bridge: 0.72, mouthY: -6.75, mouthW: 2.3, lipUp: 1, lipLow: 1, browY: 0, browArch: 0.5, browThick: 1, browLong: 1, browIn: 1.45, ear: 1, neck: 4.4, neckL: 1,
};
const measures = (who) => once(`f ${who.name} ${who.look ?? ''}`, () => ({ ...FACE, ...who.f }));

/** The bare shape of the face, with nothing on it: also used to find where the skin is. */
function shape(S, M, who, p) {
  const F = measures(who), c = who.chub ?? 0, lean = 1 - c, [sl, sr] = pair(p.smile, 0), jaw = (p.jaw ?? 0) * 2.2, puff = p.puff ?? 0, suck = p.suck ?? 0, w = F.w;
  S.egg(M.skin, [0, 3.2, 1.6], [8.9 * w, 9.5, 10.5]);
  S.egg(M.skin, [0, 3.4, -2.8], [7.5 * w, 5.6, 6.3], { k: 2.0 }); // the forehead
  S.egg(M.skin, [0, -2.8, -2.2], [(7.5 + 0.4 * c) * w, 7.6, 6.9], { k: 2.4 }); // the middle of the face
  const J = (s) => [s * (F.jawW + 0.75 * c) * w, F.jawY - jaw * 0.45 - 0.5 * c, 0.2], K = (s) => [s * (F.chinW + 0.7 * c), F.chinY - jaw * 0.95 - 0.25 * c, F.chinZ + 0.3 * c + jaw * 0.35];
  S.egg(M.chin, [0, -6.6 - jaw * 0.4, -3.2], [5.6 * w, 3.6 + 0.4 * c, 5.6], { k: 2.4 });
  for (const s of [-1, 1]) {
    const up = Math.max(0, s < 0 ? sl : sr), dn = Math.min(0, s < 0 ? sl : sr), j = J(s), k = K(s);
    S.bow(M.skin, [s * 6.7 * w, -0.6, 1.2], [s * 7.0 * w, -4.5, 1.2], j, [1.7, 1.75, F.jawR + 0.5 * c], { k: 2.4 });
    S.bow(M.chin, j, [mix(j[0], k[0], 0.42), mix(j[1], k[1], 0.62), mix(j[2], k[2], 0.62)], k, [F.jawR + 0.5 * c, F.jawR + 0.85 * c, F.chinR + 0.5 * c], { k: 1.9 }); // the jaw line, from its corner under the ear to the chin
    S.bow(M.blush, [s * 3.9 * w, -2.7 + 0.35 * up, -7.1], [s * 6.9 * w, -2.2 + 0.2 * up, -6.0], [s * 7.0 * w, -0.8, -1.2], [1.3, 1.45 * F.cheekbone, 1.4], { k: 2.4 }); // the cheekbone
    S.egg(M.blush, [s * (4.1 + 0.8 * c + 0.3 * up + puff * 1.5 - suck * 0.5) * w, -4.7 - 0.5 * c + 1.15 * up + dn * 0.2 - puff * 0.6, -5.0 - 0.3 * c - 0.35 * up - puff * 0.5 + suck * 1.0], [2.7 + 1.35 * c + 0.3 * up + puff * 1.4 - suck * 0.6, 2.9 + 1.2 * c - 0.2 * up + puff * 1.3, 2.9 + 0.9 * c + 0.4 * up + puff * 1.0 - suck * 0.6], { k: 2.8 });
    if (F.hollow * lean > 0.05 || suck > 0) S.egg(M.skin, [s * 9.3 * w, -6.2, -6.8], [2.6, 3.0, 3.6], { cut: true, k: 2.0 + 1.6 * F.hollow * lean + suck });
    S.bow(M.skin, [s * 0.9, 2.6, -8.25 - 0.2 * F.ridge], [s * 5.4 * w, 3.1, -8.3], [s * 7.2 * w, 1.2, -3.4], [0.95 * F.ridge, 0.95 * F.ridge, 1.0], { k: 2.2 }); // the brow bone
  }
  S.egg(M.chin, [0, F.chinY - 0.1 - jaw * 0.95 - 0.2 * c, F.chinZ - 0.45 + 0.3 * c + jaw * 0.35], [F.chinW + 0.75, 1.45, 1.55], { k: 1.6 });
  if (c > 0.05) S.egg(M.skin, [0, -10.4 - jaw * 0.4, -2.6], [5.4 * c + 0.6, 2.7 * c + 0.3, 5.0 * c + 0.4], { k: 2.4 });
  S.egg(M.skin, [0, F.mouthY - jaw * 0.4, -6.5], [3.5 * F.muzzle, 2.7, 3.2], { k: 2.2 }); // round the mouth
}
/** A place on somebody's bare face. */
export function skinAt(who, p = {}) {
  const q = (v) => Math.round((v ?? 0) * 25) / 25, sm = pair(p.smile, 0).map(q), face = { smile: sm, jaw: q(p.jaw), puff: q(p.puff), suck: q(p.suck) }, key = `at ${who.name} ${who.look ?? ''} ${who.chub} ${JSON.stringify(face)}`;
  return once(key, () => { const S = new Scene(), M = stuff(who); S.melt(2.2, () => shape(S, M, who, face)); const known = new Map(); return (x, y) => { const k = `${x.toFixed(2)} ${y.toFixed(2)}`; if (!known.has(k)) known.set(k, front(S.prims, x, y)); return known.get(k); }; });
}
/** How far the skin is from the middle of the skull, in every direction: a round map for hair to grow on. */
export const SKULL = [0, 3.2, 1.6];
export const skullOf = (who) => once(`skull ${who.name} ${who.look ?? ''}`, () => {
  const S = new Scene(), M = stuff(who), W = 72, H = 40, map = new Float32Array((W + 1) * (H + 1));
  S.melt(2.2, () => shape(S, M, who, {}));
  for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) { const a = (i / W) * 2 * Math.PI - Math.PI, e = (j / H) * 2.8 - 1.23, d = [Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)]; map[j * (W + 1) + i] = Math.hypot(...toward(S.prims, d, SKULL).at.map((v, n) => v - SKULL[n])); }
  return (a, e) => { const x = Math.max(0, Math.min(W - 1e-3, ((a + Math.PI) / (2 * Math.PI)) * W)), y = Math.max(0, Math.min(H - 1e-3, ((e + 1.23) / 2.8) * H)), i = x | 0, j = y | 0, u = x - i, v = y - j, q = j * (W + 1) + i; return (map[q] * (1 - u) + map[q + 1] * u) * (1 - v) + (map[q + W + 1] * (1 - u) + map[q + W + 2] * u) * v; };
});
const off = ({ at, n }, d) => at.map((v, i) => v + n[i] * d);
const through = (a, m, b, dy = 0, dz = 0) => a.map((v, i) => 2 * (m[i] + (i === 1 ? dy : i === 2 ? dz : 0)) - (v + b[i]) / 2);
/** A lid is the part of a ball beyond a plane; upper and lower plane meet in the corners of the eye. rise: how far its edge is over the middle. */
function lidPlane(rise, corner) { const c = Math.cos(corner), p = Math.atan2(Math.sin(rise), Math.cos(rise) - c); return { pitch: p, cut: -c * Math.sin(p) }; }
function lids(F, p, i, s) {
  const open = pair(p.open, 1)[i], low = pair(p.low, 0)[i], sm = Math.max(0, pair(p.smile, 0)[i]), look = p.look ?? [0, 0], b = { sad: 0, mad: 0, ...p.brow };
  const up = clamp(mix(-F.lidLow - 0.02, F.lidUp, open) + look[1] * 0.16 * Math.min(1, open), -F.lidLow - 0.02, 0.86), dn = Math.min(up + 0.0, -F.lidLow + 0.26 * low + 0.14 * sm + Math.min(0, look[1]) * 0.05);
  return { up, dn, roll: s * (F.tilt - 0.16 * b.sad + 0.10 * b.mad), yaw: -s * 0.12, at: [s * F.eyeX * F.w, F.eyeY, F.eyeZ] };
}

export function head(S, who, p = {}) {
  const F = measures(who), M0 = stuff(who), space = S.space(), w = F.w, tex = paintFace(who, picture), on = (m) => ({ ...m, tex, space }), M = Object.fromEntries(Object.entries(M0).map(([n, m]) => [n, m.flesh === 1 && n !== 'nail' ? on(m) : m]));
  const at = skinAt(who, p), smile = pair(p.smile, 0), jaw = p.jaw ?? 0, grin = p.grin ?? 0, pucker = p.pucker ?? 0, puff = p.puff ?? 0;
  const lift = (smile[0] + smile[1]) / 2, glad = Math.max(0, lift), look = p.look ?? [0, 0], brow = { up: 0, sad: 0, mad: 0, one: 0, ...p.brow };
  // the mouth: two corners and a middle, on the skin
  const my = F.mouthY - 0.1 * glad, mw = F.mouthW * (1 + 0.30 * glad - 0.5 * pucker - 0.08 * jaw), out = 1.4 * pucker + 0.4 * puff;
  const corner = (s) => { const v = smile[s < 0 ? 0 : 1]; return off(at(s * (mw + 0.35 * Math.max(0, v)), my + (v > 0 ? 1.15 : 0.75) * v - 0.2 * jaw), -0.10 + out * 0.8); };
  const L = corner(-1), R = corner(1), mid = off(at((smile[1] - smile[0]) * 0.14, my), 0.02 + out);
  const gap = jaw * 2.4 + grin * 0.95, top = grin * 0.55 + jaw * 0.2;

  S.melt(2.2, () => {
    shape(S, M, who, p);
    // where the eyes sit, and their lids
    for (const s of [-1, 1]) S.egg(M.lid, [s * (F.eyeX + 0.35) * w, F.eyeY + 0.1, F.eyeZ - F.eyeR - 1.0], [F.eyeR * 0.86, F.eyeR * 0.72, 1.75], { cut: true, k: 1.7 });
    // the nose: a straight back, a tip, two wings
    const nl = F.noseL, nw = F.noseW, ny = F.noseUp;
    S.limb(M.skin, [0, 1.2, -8.6], [0, -2.95 + ny, -11.0 - nl], F.bridge, 0.80 * nw, { k: 1.2 });
    S.egg(M.skin, [0, -3.3 + ny, -8.1], [2.9 * nw, 2.7, 1.5], { k: 1.8 }); // it grows out of the cheeks
    S.ball(M.nose, [0, -3.45 + ny, -11.3 - nl], 0.95 * nw, { k: 0.8 });
    S.egg(M.nose, [0, -4.05 + ny, -10.7 - nl * 0.6], [0.52 * nw, 0.45, 1.1], { k: 0.6 });
    for (const s of [-1, 1]) S.egg(M.nose, [s * 1.05 * nw, -3.85 + ny, -10.2 - nl * 0.4], [0.68 * nw, 0.68, 1.15], { k: 0.6 });
    for (const s of [-1, 1]) S.egg(MOUTH, [s * 0.62 * nw, -4.52 + ny, -10.75 - nl * 0.5], [0.30 * nw, 0.24, 0.5], { cut: true, k: 0.35, turn: [0, 0, s * 0.5] });
    for (const [i, s] of [[0, -1], [1, 1]]) {
      const e = lids(F, p, i, s), r = F.eyeR, U = lidPlane(e.up, F.corner), D = lidPlane(-e.dn, F.corner), C = lidPlane(Math.min(1.25, e.up + F.fold), F.corner + 0.12);
      S.dome(M.lid, e.at, r + 0.17, U.cut * (r + 0.17), { turn: [U.pitch, e.yaw, e.roll], k: 0.22 });
      S.dome(M.lid, e.at, r + 0.34, C.cut * (r + 0.34), { turn: [C.pitch, e.yaw, e.roll], k: 0.6 }); // the fold over it
      S.in({ at: e.at, turn: [-D.pitch, e.yaw, e.roll] }, () => S.dome(M.lid, [0, 0, 0], r + 0.13, D.cut * (r + 0.13), { m: turned([Math.PI, 0, 0]), k: 0.75 }));
    }
    // the mouth
    const lu = F.lipUp, ll = F.lipLow, deep = through(L, mid, R, -gap * 0.40 + top * 0.35, 0.55);
    if (gap > 0.04) S.bow(MOUTH, L, deep, R, [0.2, 2.2, 0.2], { cut: true, k: 0.18, flat: 2.2 / (gap * 0.60 + 0.06), face: [0, 1, 0] });
    const flatter = 1 - 0.35 * glad, yu = mid[1] + top + 0.26 * lu, yl = mid[1] - gap * 0.92 - 0.36 * ll;
    for (const [C, s] of [[L, -1], [R, 1]]) {
      const peak = [mid[0] + s * 0.72 * (1 - pucker * 0.5), yu + 0.20 * lu * flatter, mid[2] + 0.16];
      S.bow(M.lip, C, [mix(C[0], peak[0], 0.45), mix(C[1], peak[1], 0.62), Math.min(C[2], peak[2]) - 0.02], peak, [0.05, 0.22 * lu * flatter, 0.30 * lu * flatter + 0.3 * pucker], { k: 0.3 });
    }
    S.bow(M.lip, [mid[0] - 0.75, yu + 0.18 * lu * flatter, mid[2] + 0.16], [mid[0], yu - 0.04, mid[2] + 0.06], [mid[0] + 0.75, yu + 0.18 * lu * flatter, mid[2] + 0.16], [0.28 * lu, 0.30 * lu + 0.3 * pucker, 0.28 * lu], { k: 0.3 });
    S.bow(M.lip, L, through(L, [mid[0], yl, mid[2] + 0.16 + jaw * 0.5], R), R, [0.03, 0.50 * ll * flatter + 0.35 * pucker, 0.03], { k: 0.35 });
    if (gap <= 0.04) { const on = (C) => C.map((v, i) => mix(v, mid[i], 0.04) - (i === 2 ? 0.30 : 0)), a = on(L), b = on(R); S.bow(SEAM, a, through(a, [mid[0], mid[1] - 0.03, mid[2] - 0.15 - 0.3 * pucker], b), b, [0.05, 0.42, 0.05], { cut: true, k: 0.06, flat: 6.5, face: [0, 1, 0] }); } // where the lips meet
    if (gap <= 0.04) S.egg(M.chin, [mid[0], F.mouthY - 1.65, mid[2] - 0.62], [1.9, 0.55, 0.92], { cut: true, k: 1.0 }); // the shade under the lower lip
    S.bow(M.skin, [0, -4.95 + ny * 0.5, -10.25], [0, (F.mouthY - 4.35) / 2, -10.55], [0, F.mouthY + 0.95, -10.5], [0.14, 0.16, 0.06], { cut: true, k: 0.5 }); // the groove under the nose
    // a smile folds the cheeks
    for (const [i, s] of [[0, -1], [1, 1]]) { const v = Math.max(0, smile[i]); if (v > 0.1) { const a = off(at(s * (mw + 0.55), my + 1.5 * v + 0.5), 0.3), b = off(at(s * (mw + 0.75), my - 0.35), 0.3), m = off(at(s * (mw + 1.05), my + 0.7 * v), 0.24); S.bow(M.skin, a, m, b, [0.08, 0.26 * v, 0.08], { cut: true, k: 0.8 }); } }
    ears(S, M, F, w);
    who.spots?.forEach(([x, y, r]) => S.ball(M.spot, off(at(x, y), -r * 0.74), r, { k: 0.3 }));
    const n = F.neck;
    S.limb(M.skin, [0, -7.5, 3.4], [0, -22, 4.6], n, n + 0.5, { k: 1.4 });
    for (const s of [-1, 1]) S.bow(M.skin, [s * 5.4, -6.0, 4.2], [s * 4.6, -13, 1.9], [s * 1.6, -19.0, 0.9], [1.1, 1.1, 0.7], { k: 1.3 });
    if (F.neckL) S.egg(M.skin, [0, -15.0, 4.1 - n], [0.7, 1.1, 0.6], { k: 1.2 });
  });
  if (gap > 0.04) {
    const a = L.map((v, i) => mix(v, mid[i], 0.06) + (i === 2 ? 0.55 : 0)), b = R.map((v, i) => mix(v, mid[i], 0.06) + (i === 2 ? 0.55 : 0)), h = Math.min(0.95, 0.34 + gap * 0.36), m = [mid[0], mid[1] + top - h * 0.62, mid[2] + 0.55];
    S.bow(TEETH, a, through(a, m, b), b, [0.34, h, 0.34], { flat: 2.6, face: [0, 0, 1] });
    if (jaw > 0.2) S.egg(TONGUE, [mid[0], mid[1] - gap * 1.2, mid[2] + 2.1], [mw * 0.6, 0.6 + jaw * 0.35, 1.7]);
  }
  if (who.cut) { // hair by hair
    const r = (v) => Math.round((v ?? 0) * 40) / 40, b = Object.fromEntries(Object.entries(brow).map(([k, v]) => [k, r(v)])), o = pair(p.open, 1).map(r), ways = [-1, 1].map((s, i) => brows(S, M0, F, s, at, b, o[i], true));
    S.wig(browWig(`brows ${who.name} ${who.look ?? ''} ${JSON.stringify([b, o, smile.map(r), r(jaw)])}`, at, (s, u, v) => ways[s < 0 ? 0 : 1](u, v), { n: 950 }), { ...wigStuff(who), root: hex('#2A1C13'), tip: hex('#3E2C1F'), shine: 0.12 });
  } else for (const s of [-1, 1]) brows(S, M0, F, s, at, brow, pair(p.open, 1)[s < 0 ? 0 : 1]);
  if (who.cut) S.wig(wigOf(who, who.cut), wigStuff(who)); else if (!p.bald) hairOf(S, M0, who, p);
  void look;
}
/** The eyes themselves and their lashes lie outside the skin's group. */
export function eyes(S, who, p = {}) {
  const M = stuff(who), F = measures(who), look = p.look ?? [0, 0], lash = who.lashes ?? 0, r = F.eyeR;
  for (const [i, s] of [[0, -1], [1, 1]]) {
    const e = lids(F, p, i, s), U = lidPlane(e.up, F.corner);
    S.ball(iris(M.eye, p.pupil ?? 0.40), e.at, r, { turn: [look[1] * 0.42, -look[0] * 0.48 - s * (who.aim ?? 0.15), 0] });
    const cut = U.cut * (r + 0.12), T = turned([U.pitch, e.yaw, e.roll]), R = Math.sqrt((r + 0.12) ** 2 - cut ** 2), lift = [T[1] * cut, T[4] * cut, T[7] * cut], half = Math.asin(clamp(Math.sin(F.corner) * (r + 0.12) / R, 0, 1)) * 0.97;
    S.ring(M.lash, e.at.map((v, j) => v + lift[j]), R + 0.03, 0.08 + lash * 0.11, { half, m: times(T, turned([-Math.PI / 2, 0, 0])) });
    for (let n = 0; n < Math.floor(lash * 6); n++) { // longer ones at the outer corner
      const a = s * (0.25 + n * half * 0.16), to = (q, h) => { const v = [Math.sin(a) * q, cut + h, -Math.cos(a) * q]; return e.at.map((x, j) => x + T[j * 3] * v[0] + T[j * 3 + 1] * v[1] + T[j * 3 + 2] * v[2]); };
      S.bow(M.lash, to(R + 0.02, 0), to(R + 0.5, 0.05), to(R + 0.62 + 0.05 * n, 0.45), [0.12, 0.08, 0.02]);
    }
  }
}
function brows(S, M, F, s, at, { up, sad, mad, one }, open, soft = false) {
  const k = F.browThick, y0 = F.eyeY + 2.75 + F.browY + up * 1.25 + (s > 0 ? one * 1.0 : 0) + (open - 1) * 0.5;
  const path = (u, side = 0) => { const x = s * (F.browIn - mad * 0.2 + u * 5.0 * F.browLong), arch = F.browArch * Math.sin(Math.min(1, u * 1.1) * Math.PI * 0.62); return [x * F.w, y0 + arch + sad * mix(1.15, -0.7, u) + mad * mix(-0.95, 0.4, u) - 0.75 * u * u + side * k * 0.42 * (1 - 0.65 * u)]; };
  if (soft) return path;
  const P = (u, side, d) => off(at(...path(u, side)), d);
  const hair = (u0, u1, s0, s1, r, d = 0.05) => S.bow(M.brow, P(u0, s0, -0.02), P((u0 + u1) / 2, (s0 + s1) / 2, d + 0.06), P(u1, s1, 0.0), [r * 0.3, r, 0.04], { flat: 2.6, face: at(...path((u0 + u1) / 2)).n });
  S.melt(0.12, () => {
    hair(0.02, 0.66, -0.30, 0.15, 0.40 * k); hair(0.10, 0.62, 0.25, 0.32, 0.32 * k); hair(0.3, 1.0, 0.1, 0.0, 0.44 * k);
    for (let i = 0; i < 26; i++) { const u = (i / 28) ** 1.15, v = Math.sin(i * 2.4) * 0.5, edge = Math.min(1, u * 6 + 0.45); hair(u, u + 0.15 + 0.03 * v, (-0.95 + 0.45 * u + 0.3 * v) * edge, (0.72 - 0.5 * u + 0.25 * v) * edge, (0.115 - 0.03 * u) * Math.sqrt(k) * edge, 0.09); }
  });
}
function ears(S, M, F, w) {
  for (const s of [-1, 1]) S.in({ at: [s * 8.15 * w, -0.9, 1.9], turn: [-0.14, s * 0.42, -s * 0.06], k: F.ear }, () => {
    S.egg(M.ear, [s * 0.45, 0, 0], [0.72, 3.0, 1.85], { k: 0.6 });
    S.ring(M.ear, [s * 0.85, 0.65, 0.1], 1.75, 0.36, { half: 2.3, m: turned([0, Math.PI / 2, 0]), k: 0.3 });
    S.egg(M.ear, [s * 1.15, -0.1, -0.35], [0.62, 1.6, 0.95], { cut: true, k: 0.4 });
    S.egg(M.ear, [s * 0.5, -2.35, -0.35], [0.6, 0.95, 0.95], { k: 0.5 });
  });
}
/** Head, eyes and hair in one. */
export function face(S, who, p) {
  head(S, who, p); eyes(S, who, p);
  const F = measures(who);
  if (who.glasses) { // round ones
    const g = { ink: 1, color: '#2A2320', rough: 0.3, shine: 0.05 }, z = F.eyeZ - F.eyeR - 1.1, y = F.eyeY - 0.35;
    for (const s of [-1, 1]) { S.ring(g, [s * F.eyeX * F.w * 1.06, y, z + 0.5], 3.15, 0.20, { turn: [0.05, -s * 0.16, 0] }); S.limb(g, [s * (F.eyeX * F.w * 1.06 + 3.1), y + 0.6, z + 0.6], [s * 8.6 * F.w, y + 0.6, 1.4], 0.2, 0.2); }
    S.bow(g, [-0.55, y + 0.5, z + 0.35], [0, y + 1.3, z - 0.1], [0.55, y + 0.5, z + 0.35], 0.18);
  }
  if (who.bun) { const M = stuff(who); S.melt(0.8, () => { S.egg(M.hair, [0, 9.6, 13.4], [4.4, 4.2, 4.0]); S.ring(M.hair, [0, 8.8, 11.6], 2.8, 1.2, { turn: [0.9, 0, 0] }); }); }
}
