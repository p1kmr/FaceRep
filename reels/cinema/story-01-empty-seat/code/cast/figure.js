// A whole person. 0, 0, 0 is the middle of the hips, the front is -z; sitting, the head is 62 above; standing, the floor is 74 below.
// figure(S, who, clothes, { at, turn, lean, slump, head, face, hood, arms: { l, r }, legs })
//   arms.l is on our left (-x). Each: { hand: [x, y, z] in the space of the chest, fingers, palm, curl, thumb, out: how far the elbow sticks out } or null
//   legs: 'sit', 'stand', or { l: [knee?, foot], r } feet in the hips' space
import { add, cross, len, mul, sub, unit } from '../engine/vec.js';
import { face as faceOf } from './head.js';
import { handAt } from './hand.js';
import { hoodUp, sleeve, trunk } from './hoodie.js';
import { knit } from './skin.js';

export const HEAD = 62;
/** Where a joint goes when two bones have to reach from a to b; hint: the way it bends. */
export function joint(a, b, l0, l1, hint) {
  const d = sub(b, a), L = Math.min(len(d), (l0 + l1) * 0.999), u = unit(d), k = (l0 * l0 - l1 * l1 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l0 * l0 - k * k)), p = sub(hint, mul(u, hint[0] * u[0] + hint[1] * u[1] + hint[2] * u[2]));
  return add(add(a, mul(u, k)), mul(unit(p), h));
}
const reach = (a, b, l) => { const d = sub(b, a), n = len(d); return n > l ? add(a, mul(d, l / n)) : b; };

export function figure(S, who, c, p = {}) {
  const k = who.size ?? 1, slump = p.slump ?? 0, big = who.big ?? 1, hood = p.hood ?? 0, h = p.head ?? [0, 0, 0], H = HEAD - slump * 3.5 - (who.short ?? 0), fwd = slump * 5.5;
  S.in({ at: p.at, turn: [0, p.turn ?? 0, 0], k }, () => {
    legs(S, c, p.legs ?? 'stand', big);
    S.in({ turn: p.lean ?? [0, 0, 0] }, () => {
      S.in({ at: [0, H - 13, 3 - fwd * 0.6], turn: h }, () => S.in({ at: [0, 13, -3 - fwd * 0.4] }, () => {
        faceOf(S, who, { ...p.face, hood });
        if (hood) hoodUp(S, c, { w: who.wide ?? 1, open: p.hoodOpen ?? 0.4 });
        who.extra?.(S); p.onFace?.(S);
      }));
      S.in({ at: [0, H, 0] }, () => trunk(S, c, { slump, big, hood, collar: c.collar ?? 'hood', cords: c.cords ?? true, breath: p.breath ?? 0, neck: who.neckLong ?? 0, fit: who.fit ?? 0 }));
      for (const [n, s] of [['l', -1], ['r', 1]]) arm(S, who, c, p.arms?.[n], s, H, slump, big);
      p.holds?.(S);
    });
  });
}
function arm(S, who, c, a, s, H, slump, big) {
  if (a === null) return;
  const from = [s * 16.4 * big, H - 26.5 - slump * 1.5, 3.4 - slump * 0.4], o = { hand: [s * 21, H - 66, -2], fingers: [0, -1, -0.15], palm: [-s, 0, 0.2], curl: 0.35, thumb: 0.4, out: 0.4, ...a };
  const to = reach(from, o.hand, 40.5), e = joint(from, to, 21, 20.5, [s * o.out, -0.8 + (o.up ?? 0), 0.7]);
  sleeve(S, c, from, e, to, { r: (c.thick ?? 5.0) * (0.86 + 0.14 * big) });
  if (o.none) return;
  const f = unit(o.fingers), w = add(to, mul(f, 0.6));
  handAt(S, who, w, f, o.palm, { s: o.flip ? s : -s, curl: o.curl, thumb: o.thumb, fan: o.fan, k: who.handSize ?? 1 });
}
const DENIM = knit('#3E4F68', '#2C3A50', { scale: 2.4, bump: 0.16, sheen: 0.25 }), SHOE = { color: '#E9E6DF', rough: 0.55 }, SOLE = { color: '#F6F4EE', rough: 0.6 };
function legs(S, c, how, big) {
  const m = c.pants ?? DENIM, up = 35, low = 35, foot = (s) => (how === 'sit' ? [s * 9.5, -39, -33] : how === 'stand' ? [s * 8.5, -69, 0] : how[s < 0 ? 'l' : 'r']);
  for (const s of [-1, 1]) {
    const hip = [s * 7.6 * big, -3, 0.5], f = foot(s), k = how === 'sit' ? [s * 10.5, 0, -33.5] : (how.knees?.[s < 0 ? 0 : 1] ?? joint(hip, f, up, low, how.bend ?? [s * 0.12, 0, -1]));
    S.melt(2.6, () => {
      S.bend(m, [[hip, 9.6 * big], [k, 7.2], [add(f, [0, 3, 0]), 5.4]]);
      S.ball(m, add(k, [0, 1.0, 0.6]), 7.3, { k: 2 });
      S.ball(m, add(f, [0, 5.0, 0.4]), 6.0, { k: 1.4 });
      if (s < 0) S.egg(m, [0, 0.5, 1], [14.5 * big, 9.5, 10.5]);
    });
    const d = how.toes?.[s < 0 ? 0 : 1] ?? [s * 0.16, 0, -1], T = turnTo(d);
    S.in({ at: f, m: T }, () => shoe(S, c.shoe ?? SHOE, c.sole ?? SOLE));
  }
}
function turnTo(d) { const z = mul(unit(d), -1), x = unit(cross([0, 1, 0], z)), y = cross(z, x); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; }
/** A sneaker; 0, 0, 0 is the ankle, the toes point to -z. */
export function shoe(S, m, sole) {
  S.melt(1.6, () => { S.egg(m, [0, -1.0, 0.8], [4.0, 4.2, 5.6]); S.egg(m, [0, -2.6, -6.4], [4.2, 2.6, 6.4]); });
  S.melt(0.6, () => { S.box(sole, [0, -4.6, -1.0], [4.0, 0.95, 6.0], 0.9); S.egg(sole, [0, -4.6, -7.0], [4.5, 1.0, 6.2]); });
  for (let i = 0; i < 3; i++) S.bow(sole, [-2.0, -0.2 - i * 0.7, -3.4 - i * 1.9], [0, 1.1 - i * 0.8, -3.9 - i * 1.9], [2.0, -0.2 - i * 0.7, -3.4 - i * 1.9], [0.36, 0.36, 0.36]);
}
