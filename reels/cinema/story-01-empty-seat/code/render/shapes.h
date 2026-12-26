// How far a point is from every shape, and which shapes a bundle of rays can meet at all.
#pragma once
#include "scene.h"

static inline V3 local(const float *m, const float *o, V3 p) {
  vf x = p.x - o[0], y = p.y - o[1], z = p.z - o[2];
  return {x * m[0] + y * m[1] + z * m[2], x * m[3] + y * m[4] + z * m[5], x * m[6] + y * m[7] + z * m[8]};
}
static inline vf len2(vf a, vf b) { return vsqrt(a * a + b * b); }

/** The place (0 to 1) on a bent line from 0 over s[0..2] to s[3..5] that is nearest to p. */
static inline vf bendAt(const float *s, V3 p) {
  const float bx = 2 * s[0], by = 2 * s[1], bz = 2 * s[2], ax = s[3] - bx, ay = s[4] - by, az = s[5] - bz;
  const float aa = ax * ax + ay * ay + az * az, ab = ax * bx + ay * by + az * bz, bb = bx * bx + by * by + bz * bz;
  vf ap = p.x * ax + p.y * ay + p.z * az, bp = p.x * bx + p.y * by + p.z * bz, c1 = bb - 2.0f * ap;
  vf best = V(0), t = V(0); // far from the point 0, less |p|^2
  for (float u : {0.25f, 0.5f, 0.75f, 1.0f}) { vf d = ((aa * u + 2 * ab) * u + c1) * (u * u) - bp * (2 * u); vi n = d < best; best = sel(n, d, best); t = sel(n, V(u), t); }
  for (int i = 0; i < 3; i++) {
    vf f = ((2 * aa * t + 3 * ab) * t + c1) * t - bp, g = (6 * aa * t + 6 * ab) * t + c1;
    t = clamp01(t - f / vmax(g, V(0.15f * (aa + bb) + 1e-6f)));
  }
  return t;
}
static inline vf shapeDist(const Prim &q, V3 w) {
  V3 p = local(q.m, q.o, w);
  const float *s = q.p;
  vf d;
  switch (q.type) {
    case SPHERE: d = len(p) - s[0]; break;
    case ELLIPSOID: {
      vf a = p.x / s[0], b = p.y / s[1], c = p.z / s[2], k0 = vsqrt(a * a + b * b + c * c);
      a = a / s[0]; b = b / s[1]; c = c / s[2];
      vf k1 = vsqrt(a * a + b * b + c * c);
      d = k0 * (k0 - 1.0f) / (k1 + 1e-6f);
      float m = s[0] < s[1] ? s[0] : s[1]; m = m < s[2] ? m : s[2];
      d = sel(k0 < 0.05f, V(-m), d);
      break;
    }
    case BOX: {
      vf x = vabs(p.x) - s[0] + s[3], y = vabs(p.y) - s[1] + s[3], z = vabs(p.z) - s[2] + s[3], o = V(0);
      vf ax = vmax(x, o), ay = vmax(y, o), az = vmax(z, o);
      d = vsqrt(ax * ax + ay * ay + az * az) + vmin(vmax(x, vmax(y, z)), o) - s[3];
      break;
    }
    case CONE: { // a ball of s[0] at 0 and one of s[1] at y = s[2], and the skin between them
      vf x = len2(p.x, p.z), y = p.y;
      float b = (s[0] - s[1]) / s[2], a = sqrtf(fmaxf(1e-6f, 1 - b * b));
      vf k = y * a - x * b, d0 = len2(x, y) - s[0], d1 = len2(x, y - s[2]) - s[1], d2 = x * a + y * b - s[0];
      d = sel(k < 0.0f, d0, sel(k > a * s[2], d1, d2));
      break;
    }
    case CYLINDER: {
      vf x = len2(p.x, p.z) - s[0] + s[2], y = vabs(p.y) - s[1] + s[2], o = V(0);
      d = vmin(vmax(x, y), o) + len2(vmax(x, o), vmax(y, o)) - s[2];
      break;
    }
    case TORUS: { // in its x-y plane, open at the bottom: s[2], s[3] = sine and cosine of half its arc
      vf x = vabs(p.x), l = len2(x, p.y), k = sel(x * s[3] > p.y * s[2], x * s[2] + p.y * s[3], l);
      d = vsqrt(vmax(l * l + p.z * p.z + s[0] * s[0] - 2.0f * s[0] * k, V(0))) - s[1];
      break;
    }
    case BEZIER: { // a bent line, s[6..8]: how thick it is at its start, middle and end; s[9]: how much thinner on z
      vf t = bendAt(s, p), u = 1.0f - t, r = vmax(u * u * s[6] + 2.0f * u * t * s[7] + t * t * s[8], V(0.002f));
      vf x = p.x - (2.0f * u * t * s[0] + t * t * s[3]), y = p.y - (2.0f * u * t * s[1] + t * t * s[4]), z = p.z - (2.0f * u * t * s[2] + t * t * s[5]);
      if (s[9] > 1.001f) {
        vf z1 = z * s[9], z2 = z1 * s[9], k0 = vsqrt(x * x + y * y + z1 * z1), k1 = vsqrt(x * x + y * y + z2 * z2);
        d = k0 * (k0 - r) / (k1 + 1e-6f);
        d = sel(k0 < 0.05f * r, r * (-1 / s[9]), d);
      } else d = vsqrt(x * x + y * y + z * z) - r;
      break;
    }
    case DOME: d = vmax(len(p) - s[0], s[1] - p.y); break; // the part of a ball over y = s[1]
    default: { // FRUSTUM: s[0] below, s[1] above, half height s[2], round s[3]
      vf x = len2(p.x, p.z), y = p.y;
      float r1 = s[0], r2 = s[1], h = s[2], kx = r2 - r1, ky = 2 * h;
      vf cax = x - vmin(x, sel(y < 0.0f, V(r1), V(r2))), cay = vabs(y) - h;
      vf t = clamp01(((r2 - x) * kx + (h - y) * ky) / (kx * kx + ky * ky)), cbx = x - r2 + kx * t, cby = y - h + ky * t;
      vf sg = sel((cbx < 0.0f) & (cay < 0.0f), V(-1), V(1));
      d = sg * vsqrt(vmin(cax * cax + cay * cay, cbx * cbx + cby * cby)) - s[3];
    }
  }
  if (q.disp != 0) d = d - (noise(p * V(q.freq)) + 0.5f * noise(p * V(q.freq * 2.3f)) - 0.6f) * q.disp;
  return d;
}

struct List { int n = 0; uint16_t id[MAXP]; };

static inline vf softMin(vf a, vf b, float k) { vf h = vmax(k - vabs(a - b), V(0)) / k; return vmin(a, b) - h * h * k * 0.25f; }

/** The distance to the nearest thing in the list. own: which one it is. */
template <bool WHO> static inline vf dist(const Frame &F, const List &l, V3 p, vi *own = nullptr) {
  vf best = V(1e9), g = V(1e9), near = V(1e9);
  vi who = I(-1), gw = I(-1);
  int group = -1, lock = -1; // lock: the lock of hair these pieces belong to; its own pieces join without a bulge
  vf before = V(1e9), whole = V(1e9);
  for (int n = 0; n < l.n; n++) {
    const Prim &q = F.prims[l.id[n]];
    if (q.group != group || !group) {
      lock = -1;
      if constexpr (WHO) who = (vi)sel(g < best, (vf)gw, (vf)who);
      best = vmin(best, g);
      g = near = V(1e9);
      gw = I(-1);
      group = q.group;
    }
    if (q.type != SPHERE) { // too far to matter? Then don't work out how far exactly
      vf dx = p.x - q.c.x, dy = p.y - q.c.y, dz = p.z - q.c.z, w = (q.op ? q.k - g : vmin(g, best) + q.k) + (q.tight + 0.03f);
      if (!any((w > 0.0f) & (dx * dx + dy * dy + dz * dz < w * w))) continue;
    }
    vf d = shapeDist(q, p);
    if (!q.op) {
      if constexpr (WHO) gw = (vi)sel(d < near, (vf)I(l.id[n]), (vf)gw);
      near = vmin(near, d);
      if (q.type == BEZIER && q.freq >= 100) {
        if ((int)q.freq != lock) { lock = (int)q.freq; before = g; whole = d; } else whole = vmin(whole, d);
        g = q.k > 0 ? softMin(before, whole, q.k) : vmin(before, whole);
      } else { lock = -1; g = q.k > 0 ? softMin(g, d, q.k) : vmin(g, d); }
    } else {
      if constexpr (WHO) if (q.mat >= 0) gw = (vi)sel(-d > g - 0.02f, (vf)I(l.id[n]), (vf)gw);
      g = q.k > 0 ? -softMin(-g, d, q.k) : vmax(g, -d);
    }
  }
  if constexpr (WHO) *own = (vi)sel(g < best, (vf)gw, (vf)who);
  return vmin(best, g);
}
static inline V3 normalAt(const Frame &F, const List &l, V3 p, vf e) {
  vf a = dist<false>(F, l, {p.x + e, p.y - e, p.z - e}), b = dist<false>(F, l, {p.x - e, p.y - e, p.z + e});
  vf c = dist<false>(F, l, {p.x - e, p.y + e, p.z - e}), d = dist<false>(F, l, {p.x + e, p.y + e, p.z + e});
  return norm({a - b - c + d, c + d - a - b, b + d - a - c});
}

/** The balls round every shape, sixteen at a time, for quick tests. */
struct Balls {
  int n = 0;
  vf x[MAXP / N + 1], y[MAXP / N + 1], z[MAXP / N + 1], r[MAXP / N + 1];
  void fill(const Frame &F) {
    n = (int)F.prims.size();
    for (int i = 0; i < (n + N - 1) / N * N; i++) {
      bool on = i < n;
      x[i / N][i % N] = on ? F.prims[i].c.x : 0; y[i / N][i % N] = on ? F.prims[i].c.y : 0; z[i / N][i % N] = on ? F.prims[i].c.z : 0;
      r[i / N][i % N] = on ? F.prims[i].r : -1e9f;
    }
  }
  /** Shapes that a widening bundle can meet: from the ball (c, r0) along d for `far`, growing by `grow` a unit. */
  void along(const Frame &F, List &out, F3 c, float r0, F3 d, float far, float grow, bool shadow) const {
    out.n = 0;
    for (int b = 0; b * N < n; b++) {
      vf dx = x[b] - c.x, dy = y[b] - c.y, dz = z[b] - c.z, t = vclamp(dx * d.x + dy * d.y + dz * d.z, 0, far);
      dx = dx - d.x * t; dy = dy - d.y * t; dz = dz - d.z * t;
      vf w = r[b] + r0 + t * grow;
      vi hit = (dx * dx + dy * dy + dz * dz < w * w) & (w > 0.0f);
      if (!any(hit)) continue;
      LANES if (hit[i] && !(shadow && F.prims[b * N + i].ghost)) out.id[out.n++] = (uint16_t)(b * N + i);
    }
  }
};
