// Sixteen rays from the eye to the color they bring back.
#pragma once
#include "shade.h"
#include "hair.h"

struct Hit16 { float col[N][3], depth[N], vel[N][2]; int id[N]; F3 n[N]; };

struct Tracer {
  const Frame &F; const Balls &balls;

  static F3 lane(const V3 &a, int i) { return {a.x[i], a.y[i], a.z[i]}; }

  /** March to the nearest shape. far: where to give up. Lanes that miss come back with who = -1. */
  vf march(const List &l, V3 ro, V3 rd, vf from, vf far, vi on, vi &who, vf pix) const {
    vf t = from;
    who = I(-1);
    if (!l.n) return far;
    vi live = on & (t < far), hit = I(0);
    vf last = V(1e9);
    for (int s = 0; s < 110 && any(live); s++) {
      vf d = dist<false>(F, l, ro + rd * t), e = 0.0025f + t * pix * 0.35f;
      vi h = live & (d < e);
      hit |= h;
      live &= ~h;
      t = sel(live, t + vmax(d * 0.94f, e * 0.6f), t);
      live &= t < far;
      last = d;
    }
    hit |= live & (last < 0.05f + t * pix * 3);
    if (any(hit)) dist<true>(F, l, ro + rd * t, &who);
    who = (vi)sel(hit, (vf)who, (vf)I(-1));
    return sel(hit, t, far);
  }
  vf flat(V3 ro, V3 rd, vf far, vi &who) const {
    vf t = far;
    who = I(-1);
    for (size_t n = 0; n < F.quads.size(); n++) {
      const Prim &q = F.quads[n];
      V3 o = local(q.m, q.o, ro);
      vf dy = rd.x * q.m[3] + rd.y * q.m[4] + rd.z * q.m[5];
      vf h = -o.y / dy;
      vi ok = (h > 0.05f) & (h < t);
      if (!any(ok)) continue;
      V3 p = local(q.m, q.o, ro + rd * h);
      if (q.p[0] > 0) ok &= (vabs(p.x) < q.p[0]) & (vabs(p.z) < q.p[1]);
      if (q.p[2] > 0) ok &= p.x * p.x + p.z * p.z < q.p[2] * q.p[2]; // a round one
      t = sel(ok, h, t);
      who = (vi)sel(ok, (vf)I(10000 + (int)n), (vf)who);
    }
    return t;
  }
  vf shadow(const List &l, V3 p, V3 d, vf far, float k) const {
    if (!l.n) return V(1);
    // every point steps at its own pace: what would be rings in a soft shadow becomes fine grain, and the brush smooths that away
    const vf dice = hash3(__builtin_convertvector(p.x * 463.0f, vi), __builtin_convertvector(p.y * 463.0f, vi), __builtin_convertvector(p.z * 463.0f, vi)), pace = 0.52f + 0.40f * dice;
    vf res = V(1), t = 0.05f + 0.07f * dice;
    for (int s = 0; s < 52; s++) {
      vf h = dist<false>(F, l, p + d * t);
      vi in = t < far;
      res = sel(in, vmin(res, h * k / t), res);
      t = t + vclamp(h, 0.05f, 40) * pace;
      if (!any((t < far) & (res > 0.004f))) break;
    }
    res = clamp01(res) * sel((t < far) & (far > 60.0f), clamp01(t * 0.05f - 0.2f), V(1)); // still stuck between things that nearly touch: dark there
    return res * res * (3.0f - 2.0f * res);
  }
  void ball(V3 p, vi on, F3 &c, float &r) const {
    F3 lo = {1e9, 1e9, 1e9}, hi = {-1e9, -1e9, -1e9};
    LANES if (on[i]) { F3 q = lane(p, i); lo = {fminf(lo.x, q.x), fminf(lo.y, q.y), fminf(lo.z, q.z)}; hi = {fmaxf(hi.x, q.x), fmaxf(hi.y, q.y), fmaxf(hi.z, q.z)}; }
    c = (lo + hi) * 0.5f;
    r = len(hi - lo) * 0.5f + 0.01f;
  }

  /** Colors run into each other inside a group (a red nose into a pale cheek), and heads have their own painted skin. */
  void paint(const List &l, V3 P, vi hit, vi who, Look *k, vf t, float pix) const {
    int done[N], nd = 0;
    LANES {
      if (!hit[i] || who[i] >= 10000) continue;
      const Prim &q = F.prims[who[i]];
      if (F.mats[q.mat].melt <= 0 || !q.group) continue;
      bool had = false; for (int j = 0; j < nd; j++) had |= done[j] == q.group;
      if (had) continue;
      done[nd++] = q.group;
      vi mine = I(0); vf dm = V(1e9);
      for (int j = 0; j < N; j++) mine[j] = hit[j] && who[j] < 10000 && F.prims[who[j]].group == q.group && F.mats[F.prims[who[j]].mat].melt > 0 ? -1 : 0;
      static thread_local vf ds[MAXP / 8]; static thread_local int id[MAXP / 8]; int n = 0;
      for (int a = 0; a < l.n && n < MAXP / 8; a++) {
        const Prim &z = F.prims[l.id[a]];
        if (z.group != q.group || z.op || z.mat < 0) continue;
        ds[n] = shapeDist(z, P); id[n] = z.mat; if (F.mats[z.mat].weight <= 1) dm = vmin(dm, ds[n]); n++;
      }
      vf r = V(0), g = V(0), b = V(0), ro = V(0), w = V(0);
      for (int a = 0; a < n; a++) {
        const Mat &m = F.mats[id[a]];
        if (m.weight > 1) continue;
        vf x = clamp01(1.0f - (ds[a] - dm) / fmaxf(m.melt, 0.01f));
        x = x * x * (3.0f - 2.0f * x) * m.weight;
        r = r + x * m.color.x; g = g + x * m.color.y; b = b + x * m.color.z; ro = ro + x * m.rough; w = w + x;
      }
      for (int j = 0; j < N; j++) if (mine[j] && w[j] > 0) { float v = 1 / w[j]; k[j].color = {r[j] * v, g[j] * v, b[j] * v}; k[j].rough = ro[j] * v; }
      vf lip = V(0); int which = -1; // lips keep their own edge: only what really is lip gets their color
      for (int a = 0; a < n; a++) if (F.mats[id[a]].weight > 1) { lip = vmax(lip, clamp01(1.0f - ds[a] / fmaxf(F.mats[id[a]].melt, 0.01f))); which = id[a]; }
      if (which >= 0) for (int j = 0; j < N; j++) if (mine[j] && lip[j] > 0) { float x = lip[j]; x = x * x * (3 - 2 * x); k[j].color = mix3(k[j].color, F.mats[which].color, x); k[j].rough += (F.mats[which].rough - k[j].rough) * x; }
    }
    LANES if (hit[i] && who[i] < 10000) {
      const Mat &m = F.mats[F.prims[who[i]].mat];
      if (m.tex < 0 || m.texMode != 4 || m.space < 0) continue;
      const Space &s = F.spaces[m.space];
      F3 d = lane(P, i) - F3{s.o[0], s.o[1], s.o[2]}, h = {dot(d, F3{s.m[0], s.m[1], s.m[2]}), dot(d, F3{s.m[3], s.m[4], s.m[5]}), dot(d, F3{s.m[6], s.m[7], s.m[8]})};
      float a, u = (atan2f(h.x, -h.z) - m.rect[0]) / m.rect[2], v = 1 - (atan2f(h.y, sqrtf(h.x * h.x + h.z * h.z)) - m.rect[1]) / m.rect[3];
      F3 c = texel(TEX[m.tex], u, v, a);
      if (a > 0) k[i].color = mix3(k[i].color, k[i].color * c * 1.0f, a);
    }
    (void)t; (void)pix;
  }

  /** level 0: everything. 1: what a mirror shows (no shadows, no mirrors). */
  void radiance(V3 ro, V3 rd, vi on, const List &l, int level, float pix, Hit16 &out) const {
    vi who, wq;
    vf tq = flat(ro, rd, V(6000), wq), t = march(l, ro, rd, V(0.02f), tq, on, who, V(pix));
    who = (vi)sel(who < 0, (vf)wq, (vf)who);
    vi hit = on & (who >= 0);
    V3 P = ro + rd * t, Nn = {V(0), V(1), V(0)};
    Look k[N];
    F3 em[N];
    if (any(hit)) {
      vi curved = hit & (who < 10000);
      if (any(curved)) Nn = sel3(curved, normalAt(F, l, P, 0.004f + t * pix * 0.5f), Nn);
      LANES {
        out.vel[i][0] = out.vel[i][1] = 0;
        if (!hit[i]) continue;
        const Prim &q = who[i] >= 10000 ? F.quads[who[i] - 10000] : F.prims[who[i]];
        F3 p = lane(P, i), d = p - F3{q.o[0], q.o[1], q.o[2]}, lp = {dot(d, F3{q.m[0], q.m[1], q.m[2]}), dot(d, F3{q.m[3], q.m[4], q.m[5]}), dot(d, F3{q.m[6], q.m[7], q.m[8]})}, n;
        if (who[i] >= 10000) { n = {q.m[3], q.m[4], q.m[5]}; if (dot(n, lane(rd, i)) > 0) n = n * -1; } else n = lane(Nn, i);
        F3 ln = {dot(n, F3{q.m[0], q.m[1], q.m[2]}), dot(n, F3{q.m[3], q.m[4], q.m[5]}), dot(n, F3{q.m[6], q.m[7], q.m[8]})};
        float foot = t[i] * pix / fmaxf(0.12f, fabsf(dot(n, lane(rd, i))));
        F3 rv = lane(rd, i), lv = {dot(rv, F3{q.m[0], q.m[1], q.m[2]}), dot(rv, F3{q.m[3], q.m[4], q.m[5]}), dot(rv, F3{q.m[6], q.m[7], q.m[8]})};
        k[i] = material(F.mats[q.mat], q, lp, n, ln, lv, foot);
        n = k[i].n;
        Nn.x[i] = n.x; Nn.y[i] = n.y; Nn.z[i] = n.z;
        if (level == 0) { // where was it a moment ago?
          F3 w = {lp.x * q.pm[0] + lp.y * q.pm[3] + lp.z * q.pm[6] + q.po[0], lp.x * q.pm[1] + lp.y * q.pm[4] + lp.z * q.pm[7] + q.po[1], lp.x * q.pm[2] + lp.y * q.pm[5] + lp.z * q.pm[8] + q.po[2]};
          moved(p, w, out.vel[i]);
        }
      }
    }
    if (any(hit)) paint(l, P, hit, who, k, t, pix);
    if (level == 0) LANES if (on[i] && !hit[i]) { F3 p = lane(ro, i) + lane(rd, i) * 5000; moved(p, p, out.vel[i]); }

    // light, sixteen at a time
    vf R = V(0), G = V(0), B = V(0), aoc = V(1);
    if (any(hit)) {
      vf ar, ag, ab, rough, f0, wrap, sheen, flesh, strand; V3 along; bool hairy = false, meat = false;
      LANES { bool hh = hit[i]; flesh[i] = hh ? k[i].flesh : 0; strand[i] = hh ? k[i].strand : 0; along.x[i] = hh ? k[i].along.x : 0; along.y[i] = hh ? k[i].along.y : 0; along.z[i] = hh ? k[i].along.z : 0; hairy |= strand[i] > 0; meat |= flesh[i] > 0; bool h = hit[i]; ar[i] = h ? k[i].color.x : 0; ag[i] = h ? k[i].color.y : 0; ab[i] = h ? k[i].color.z : 0; rough[i] = h ? clampf(k[i].rough, 0.03f, 1) : 1; f0[i] = h ? k[i].f0 : 0; wrap[i] = h ? k[i].wrap : 0; sheen[i] = h ? k[i].sheen : 0; }
      V3 Vv = rd * V(-1);
      vf nv = vmax(dot(Nn, Vv), V(0.02f));
      F3 c; float r;
      ball(P, hit, c, r);
      static thread_local List near;
      V3 P2 = P + Nn * (0.03f + t * pix * 1.5f);
      if (F.ao > 0 && level == 0) {
        balls.along(F, near, c, r + 26, {0, 1, 0}, 0, 0, false);
        vf sum = V(0), w = V(1);
        for (float h : {0.5f, 1.6f, 4.2f, 10.0f, 22.0f}) {
          V3 q = P + Nn * V(h);
          vf d = V(1e9);
          if (near.n) d = dist<false>(F, near, q);
          for (const Prim &f : F.quads) { // walls and floors close the light in too
            V3 o = local(f.m, f.o, q);
            vf e = vabs(o.y);
            if (f.p[0] > 0) { vf ex = vmax(vabs(o.x) - f.p[0], V(0)), ez = vmax(vabs(o.z) - f.p[1], V(0)); e = vsqrt(e * e + ex * ex + ez * ez); }
            d = vmin(d, e);
          }
          sum = sum + w * clamp01((h - d) / h);
          w = w * 0.78f;
        }
        aoc = clamp01(1.0f - F.ao * sum * 0.36f);
        aoc = aoc * aoc * 0.5f + aoc * 0.5f;
        if (!F.wigs.empty()) LANES if (hit[i]) aoc[i] *= 0.25f + 0.75f * throughHair(F.wigs, lane(P2, i), lane(Nn, i), 7, 0.2f);
      }
      for (const Light &L : F.lights) {
        V3 d; vf far = V(5000), at = V(1);
        if (!L.type) {
          d = all3(-L.dir.x, -L.dir.y, -L.dir.z);
          if (L.cookie) LANES at[i] = hit[i] ? sunAt(F, lane(P, i)) : 0;
        } else {
          V3 v = all3(L.pos.x, L.pos.y, L.pos.z) - P;
          far = len(v);
          d = v * (1.0f / far);
          vf a = far / L.range; a = a * a; a = clamp01(1.0f - a * a);
          at = a * a / (1.0f + far * far / (L.ref * L.ref));
          if (L.type == 2) { vf cs = -(d.x * L.dir.x + d.y * L.dir.y + d.z * L.dir.z), s = clamp01((cs - L.outer) / (L.inner - L.outer)); at = at * s * s * (3.0f - 2.0f * s); }
        }
        vf nl = dot(Nn, d), dif = clamp01((nl + wrap) / (1.0f + wrap));
        vf dr = dif, dg = dif;
        if (meat) { vf wr = wrap + 0.34f * flesh, wg = wrap + 0.10f * flesh; dr = clamp01((nl + wr) / (1.0f + wr)); dg = clamp01((nl + wg) / (1.0f + wg)); }
        if (hairy) { vf tl = dot(along, d), sl = vsqrt(clamp01(1.0f - tl * tl)); vf h2 = dif * 0.62f + sl * 0.38f * clamp01(nl * 1.6f + 0.9f); dif = sel(strand > 0.0f, h2, dif); dr = sel(strand > 0.0f, h2, dr); dg = sel(strand > 0.0f, h2, dg); }
        vi lit = hit & (at > 0.002f) & (dr > 0.0f);
        vf ar1 = at, ag1 = at;
        if (!any(lit)) continue;
        if (L.shadow && level == 0) {
          ball(P2, lit, c, r);
          F3 to = L.type ? L.pos - c : L.dir * -1;
          float reach = L.type ? len(to) : 2500;
          if (L.type && reach < r * 3) { balls.along(F, near, c, r + reach, {0, 1, 0}, 0, 0, true); } else balls.along(F, near, c, r, norm(to), reach, L.type ? (1.0f / L.soft) : 1.0f / L.soft, true);
          vf sh = sel(lit, shadow(near, P2, d, L.haze < 0 ? vmin(far - 0.3f, V(-L.haze)) : far - 0.3f, L.soft), V(1));
          vf wig = V(1); if (!F.wigs.empty()) LANES if (lit[i] && sh[i] > 0.01f) wig[i] = throughHair(F.wigs, lane(P2, i), lane(d, i), far[i], 0.2f);
          at = at * sh; ar1 = ar1 * vmix(sh, vsqrt(sh), flesh * 0.6f); ag1 = ag1 * vmix(sh, vsqrt(sh), flesh * 0.12f) * vmix(wig, vsqrt(wig), flesh * 0.03f); ar1 = ar1 * vmix(wig, vsqrt(wig), flesh * 0.16f); at = at * wig;
        } else { ar1 = at; ag1 = at; }
        V3 h = norm(d + Vv);
        vf nh = clamp01(dot(Nn, h)), a = rough * rough, a2 = a * a + 0.0004f, q = nh * nh * (a2 - 1.0f) + 1.0f, vh = clamp01(dot(Vv, h)), fr = 1.0f - vh;
        fr = f0 + (1.0f - f0) * fr * fr * fr * fr * fr * 0.8f;
        vf sp = vmin(a2 / (q * q) * 0.25f / (0.25f + 0.75f * a), V(60)) * fr * clamp01(nl * 6.0f);
        vf rim = 1.0f - nv; rim = rim * rim * rim * sheen * clamp01(nl * 0.7f + 0.45f);
        if (hairy) { // light on hair makes two rings: a pale one near the tips and a warm one near the roots
          vf spr = V(0), spw = V(0);
          LANES if (strand[i] > 0 && lit[i]) {
            F3 T = lane(along, i), nn = lane(Nn, i), hv = lane(h, i);
            float a1 = dot(norm(T + nn * (0.10f + k[i].slip * 0.5f)), hv), a2 = dot(norm(T - nn * (0.22f - k[i].slip * 0.5f)), hv), s1 = sqrtf(fmaxf(0, 1 - a1 * a1)), s2 = sqrtf(fmaxf(0, 1 - a2 * a2)), face = clampf(nl[i] * 1.5f + 0.35f);
            spw[i] = powf(s1, 60) * 0.050f * strand[i] * face; spr[i] = powf(s2, 22) * 0.75f * strand[i] * face;
          }
          vi hm = strand > 0.0f;
          sp = sel(hm, spw, sp);
          R = R + at * L.color.x * spr * ar; G = G + at * L.color.y * spr * ag; B = B + at * L.color.z * spr * ab;
        }
        R = R + L.color.x * (ar1 * ar * dr + at * (sp + rim * (0.4f + ar))); G = G + L.color.y * (ag1 * ag * dg + at * (sp + rim * (0.4f + ag))); B = B + at * L.color.z * (ab * dif + sp + rim * (0.4f + ab));
      }
      static thread_local Hit16 mir;
      bool mirrors = false;
      vi want = I(0);
      V3 rr = rd - Nn * (2.0f * dot(rd, Nn));
      if (level == 0) LANES if (hit[i] && k[i].mirror > 0.015f) { want[i] = -1; mirrors = true; }
      if (mirrors) {
        static thread_local List seen;
        ball(P, want, c, r);
        F3 md = {0, 0, 0}; LANES if (want[i]) md = md + lane(rr, i);
        md = norm(md);
        float lo = 1; LANES if (want[i]) lo = fminf(lo, dot(md, lane(rr, i)));
        balls.along(F, seen, c, r, md, 1600, sqrtf(fmaxf(0, 1 - lo * lo)) / fmaxf(lo, 0.2f) + 0.01f, false);
        radiance(P2, rr, want, seen, 1, pix * 2.5f, mir);
      }
      LANES if (hit[i]) {
        F3 n = lane(Nn, i), v = lane(rd, i), rf = v - n * (2 * dot(v, n));
        float up = n.y * 0.5f + 0.5f, fr = powf(1 - nv[i], 5) * (1 - k[i].rough * 0.75f), f = k[i].f0 + (1 - k[i].f0) * fr, ao = aoc[i];
        F3 aoc3 = {ao, ao, ao}; if (k[i].flesh > 0) aoc3 = {powf(ao, 0.72f), ao, powf(ao, 1.12f)};
        F3 amb = mix3(F.ground, F.sky, up) * aoc3, e = around(F, rf, k[i].rough) * (0.35f + 0.65f * ao);
        float rim = powf(1 - nv[i], 3) * k[i].sheen;
        F3 col = F3{R[i], G[i], B[i]} + k[i].color * amb + e * f + mix3(F.ground, F.sky, 0.7f) * k[i].color * (rim * ao) + k[i].emit;
        if (want[i]) { float g = k[i].mirror * (0.35f + 0.65f * fr + 0.3f * powf(1 - nv[i], 2)); col = col * (1 - g * 0.5f) + F3{mir.col[i][0], mir.col[i][1], mir.col[i][2]} * g; }
        em[i] = col;
      }
    }
    LANES if (on[i]) {
      F3 d = lane(rd, i), c = hit[i] ? em[i] : mix3(F.back, F.backTop, clampf(d.y * 1.4f + 0.3f));
      c = fogged(F, c, lane(ro, i), d, hit[i] ? t[i] : 2500);
      out.col[i][0] = c.x; out.col[i][1] = c.y; out.col[i][2] = c.z;
      out.depth[i] = hit[i] ? t[i] : 6000;
      out.id[i] = hit[i] ? who[i] : -1;
      out.n[i] = hit[i] ? lane(Nn, i) : F3{0, 0, 0};
    }
  }

  void moved(F3 now, F3 then, float *v) const {
    auto at = [&](const Cam &c, F3 p, float *o) { F3 d = p - c.pos; float z = fmaxf(0.5f, dot(d, c.fwd)); o[0] = dot(d, c.right) / z * c.f * F.H; o[1] = -dot(d, c.up) / z * c.f * F.H; };
    float a[2], b[2];
    at(F.cam, now, a); at(F.was, then, b);
    v[0] = a[0] - b[0]; v[1] = a[1] - b[1];
  }

  /** From the eye, with the glass of the bottle in the way. */
  void eye(V3 ro, V3 rd, vi on, const List &l, float pix, Hit16 &out) const {
    vi glassy = I(0);
    vf tg = V(1e9);
    int which = -1;
    for (size_t n = 0; n < F.glass.size(); n++) {
      const Prim &q = F.glass[n];
      F3 c = q.c - lane(ro, 0), d = lane(rd, 7);
      float b = dot(c, d), h2 = dot(c, c) - b * b, w = q.r + b * pix * 26;
      if (len(c) < q.r * 0.5f || b < 0 || h2 > w * w) continue;
      vf t = V(fmaxf(0, b - q.r * 1.2f)); vi live = on, hit = I(0);
      for (int s = 0; s < 50 && any(live); s++) {
        vf g = shapeDist(q, ro + rd * t), e = 0.002f + t * pix * 0.3f;
        vi h = live & (g < e);
        hit |= h; live &= ~h;
        t = sel(live, t + g, t);
        live &= t < b + q.r * 1.3f;
      }
      vi nearer = hit & (t < tg);
      tg = sel(nearer, t, tg);
      glassy |= nearer;
      if (any(nearer)) which = (int)n;
    }
    if (!any(glassy)) { radiance(ro, rd, on, l, 0, pix, out); return; }
    vi who, wq;
    vf tq = flat(ro, rd, V(6000), wq), to = march(l, ro, rd, V(0.02f), tq, on, who, V(pix));
    glassy &= tg < to;
    if (!any(glassy)) { radiance(ro, rd, on, l, 0, pix, out); return; }
    const Prim &q = F.glass[which];
    const Mat &m = F.mats[q.mat];
    V3 G = ro + rd * tg;
    vf e = V(0.01f);
    auto g = [&](float a, float b, float c) { return shapeDist(q, {G.x + e * a, G.y + e * b, G.z + e * c}); };
    vf a = g(1, -1, -1), b = g(-1, -1, 1), c = g(-1, 1, -1), d = g(1, 1, 1);
    V3 n = norm({a - b - c + d, c + d - a - b, b + d - a - c});
    vf eta = V(1 / m.a), ci = -dot(n, rd), k = 1.0f - eta * eta * (1.0f - ci * ci);
    V3 bent = norm(rd * eta + n * (eta * ci - vsqrt(vmax(k, V(0)))));
    V3 r2 = sel3(glassy, G - n * V(0.02f), ro), d2 = sel3(glassy, bent, rd);
    static thread_local List wide;
    { // the bent rays leave the tile's own bundle, so look wider
      F3 ax = lane(rd, 5), o = lane(ro, 0); float far = 0; LANES if (glassy[i]) far = fmaxf(far, tg[i]);
      F3 cc; float rr; ball(G, glassy, cc, rr);
      F3 md = {0, 0, 0}; LANES if (glassy[i]) md = md + lane(bent, i);
      md = norm(md); float lo = 1; LANES if (glassy[i]) lo = fminf(lo, dot(md, lane(bent, i)));
      balls.along(F, wide, cc, rr + 0.1f, md, 2500, sqrtf(fmaxf(0, 1 - lo * lo)) / fmaxf(lo, 0.3f) + 0.004f, false);
      bool all = true; LANES if (on[i] && !glassy[i]) all = false;
      if (!all) { // both kinds in one packet: join the lists
        static thread_local uint8_t have[MAXP]; memset(have, 0, sizeof have);
        for (int i = 0; i < wide.n; i++) have[wide.id[i]] = 1;
        for (int i = 0; i < l.n; i++) have[l.id[i]] = 1;
        wide.n = 0; for (size_t i = 0; i < F.prims.size(); i++) if (have[i]) wide.id[wide.n++] = (uint16_t)i;
      }
      (void)ax; (void)o;
    }
    radiance(r2, d2, on, wide, 0, pix, out);
    // how much glass the light went through, and its shine, front and back
    vf in = V(0.05f);
    for (int s = 0; s < 26; s++) in = in + vmax(-shapeDist(q, G + bent * in), V(0.02f));
    LANES if (glassy[i]) {
      F3 v = lane(rd, i), nn = lane(n, i), rf = v - nn * (2 * dot(v, nn));
      float nv = fmaxf(0, ci[i]), fr = powf(1 - nv, 4.0f), f = 0.045f + 0.8f * fr, edge = powf(1 - nv, 2.2f);
      F3 tint = {expf(-m.second.x * (0.25f + 1.9f * edge)), expf(-m.second.y * (0.25f + 1.9f * edge)), expf(-m.second.z * (0.25f + 1.9f * edge))};
      bool inside = out.depth[i] < in[i] + 0.3f; // it stopped at somebody in the bottle; else it also went through the back
      if (!inside) tint = tint * tint;
      F3 col = F3{out.col[i][0], out.col[i][1], out.col[i][2]} * tint, sh = around(F, rf, 0.02f) * f;
      F3 pos = lane(G, i);
      for (const Light &L : F.lights) {
        F3 to = L.type ? L.pos - pos : L.dir * -5000; float dd = len(to); to = to * (1 / dd);
        float at = L.type ? falloff(L, dd) : (L.cookie ? sunAt(F, pos) : 1);
        if (L.type == 2) at *= step3(L.outer, L.inner, -dot(to, L.dir));
        F3 h = norm(to - v); float nh = clampf(dot(h, nn));
        sh = sh + L.color * (at * (powf(nh, 260) * 5.0f + powf(nh, 34) * 0.16f) * (0.15f + f));
        float thru = clampf(dot(to, v)); // light from behind makes the amber glow
        col = col + m.color * L.color * (at * (0.10f * thru * thru + 0.035f) * (0.3f + edge));
      }
      col = col + sh + m.color * mix3(F.ground, F.sky, 0.6f) * (0.10f + 0.5f * edge);
      out.col[i][0] = col.x; out.col[i][1] = col.y; out.col[i][2] = col.z;
      float dpt = tg[i] + (inside ? out.depth[i] : 0);
      const Prim &z = q; F3 p = pos, dl = p - F3{z.o[0], z.o[1], z.o[2]}, lp = {dot(dl, F3{z.m[0], z.m[1], z.m[2]}), dot(dl, F3{z.m[3], z.m[4], z.m[5]}), dot(dl, F3{z.m[6], z.m[7], z.m[8]})};
      F3 w = {lp.x * z.pm[0] + lp.y * z.pm[3] + lp.z * z.pm[6] + z.po[0], lp.x * z.pm[1] + lp.y * z.pm[4] + lp.z * z.pm[7] + z.po[1], lp.x * z.pm[2] + lp.y * z.pm[5] + lp.z * z.pm[8] + z.po[2]};
      moved(p, w, out.vel[i]);
      out.id[i] = 20000 + out.id[i];
      out.depth[i] = dpt;
      out.n[i] = nn;
    }
  }
};
