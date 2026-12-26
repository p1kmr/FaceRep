// Turns a scene, and the same scene a moment earlier (for motion blur), into the numbers that render/scene.h reads.

import { color, cross, sub, times, unit } from './vec.js';

const flip = (R) => [R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]];

export function eye({ at, to, dir, roll = 0, f = 1, up = [0, 1, 0] }) {
  const fwd = unit(dir ?? sub(to, at)), r0 = unit(cross(up, fwd)), u0 = cross(fwd, r0), c = Math.cos(roll), s = Math.sin(roll);
  return { at, fwd, right: r0.map((v, i) => v * c + u0[i] * s), up: u0.map((v, i) => v * c - r0[i] * s), f };
}

export function pack(S, was, { W, H, y0 = 0, y1 = H, quality = 1, frame = 0 }) {
  const o = [], L = S.look, push = (...v) => { for (const x of v) o.push(+x || 0); }, list = (v) => push(...v);
  const cam = (c) => { const e = eye(c); list([...e.at, ...e.right, ...e.up, ...e.fwd, e.f]); };
  push(W, H, y0, y1);
  cam(S.camera);
  cam(was?.camera ?? S.camera);
  push(L.focus, L.lens, was ? L.shutter : 0);
  list(color(L.sky, L.skyK));
  list(color(L.ground, L.groundK));
  list(color(L.back));
  list(color(L.backTop ?? L.back));
  push(L.ao);
  list(color(L.fog));
  push(L.fogDensity, L.fogFloor, L.fogFall, L.paint, L.ink, L.exposure, L.bloom, L.streak, L.vignette, L.grain, L.saturation, ...L.lift, ...L.gain, frame % 997, L.contrast);
  const b = L.box ? eye({ at: [0, 0, 0], to: L.box.from }) : null; // the window that shines in eyes and glass: from, size, color, k
  list(b ? [...b.fwd, ...b.right, ...b.up, ...color(L.box.color, L.box.k), L.box.size[0], L.box.size[1]] : Array(14).fill(0));
  list(S.sunU ?? [1, 0, 0]);
  list(S.sunV ?? [0, 1, 0]);
  push(L.beamHaze, S.t, quality, S.prims.length, S.quads.length, S.glass.length, S.mats.length, S.lights.length, S.beams.length, S.dust.length, S.spaces.length, S.wigs.length);
  for (const kind of ['prims', 'quads', 'glass']) {
    const then = was && was[kind].length === S[kind].length ? was[kind] : S[kind];
    S[kind].forEach((q, i) => {
      const p = then[i].type === q.type ? then[i] : q;
      push(q.type, q.op, q.group, q.mat, q.k);
      list(flip(q.R));
      list(q.o);
      for (let n = 0; n < 10; n++) push(q.p[n] ?? 0);
      push(q.r);
      list(q.c);
      push(q.disp, q.fine);
      list(flip(p.R));
      list(p.o);
      push(q.ghost ? 1 : 0, q.tight);
    });
  }
  for (const m of S.mats) {
    const x = m.tex;
    push(m.pattern, m.scale, m.a, m.b);
    list(color(m.color));
    list(color(m.second));
    push(m.rough, m.shine, m.mirror);
    list(color(m.glow));
    push(m.sheen, m.wrap, m.bump, m.bumpFine, x ? S.pictures?.slot(x) ?? -1 : -1, x ? x.mode : 0, ...(x ? x.rect : [0, 0, 1, 1]), x?.glow ?? 0, m.c, m.d, m.melt, m.weight, m.flesh, m.space, m.ink);
  }
  for (const l of S.lights) push(l.type, l.shadow ? 1 : 0, l.cookie, ...l.pos, ...l.dir, ...l.color, l.ref, l.range, l.inner, l.outer, l.soft, l.haze);
  for (const v of S.beams) list(v);
  const then = was && was.dust.length === S.dust.length ? was.dust : S.dust;
  S.dust.forEach((d, i) => push(...d.at, ...then[i].at, d.r, ...d.color, d.alpha, d.soft, d.kind));
  for (const s of S.spaces) { list(flip(s.R)); list(s.o); }
  S.wigs.forEach((w, i) => {
    const p = was?.wigs[i] ?? w;
    push(S.pictures.wig(w.hair));
    list(w.R); list(w.o); list(p.R); list(p.o); // own to world, as it is
    push(w.k);
    for (const c of [w.root, w.tip, w.shineA, w.shineB]) list(color(c));
    push(w.shine, w.wide);
  });
  return Float32Array.from(o);
}
export { times };
