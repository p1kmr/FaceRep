// Real hair: tens of thousands of thin strands. They grow once (cast/locks.js), move with the head, and are drawn over the marched
// picture, each with its own light. A coarse cloud of how much hair is where gives the shadow in the hair and the shadow of the hair on the skin.
#pragma once
#include <algorithm>
#include "post.h"
#include "scene.h"

constexpr int MAXH = 48, CLOUD = 48;
struct HairSet {
  int n = 0, P = 0;                 // strands, places on each
  std::vector<float> pos, wide, tint; // x y z per place; how thick and how light each strand is
  F3 lo{0, 0, 0}; float cell = 1; bool cloudy = false;
  std::vector<float> mist;          // the same cloud, blurred: its shadow on the skin is soft
  std::vector<float> cloud;         // how much of the light a unit of way takes, on a grid
  std::vector<F3> out;              // which way is out of the hair, on the same grid

  void grow() {
    F3 a = {1e9, 1e9, 1e9}, b = {-1e9, -1e9, -1e9};
    for (size_t i = 0; i < pos.size(); i += 3) { a = {fminf(a.x, pos[i]), fminf(a.y, pos[i + 1]), fminf(a.z, pos[i + 2])}; b = {fmaxf(b.x, pos[i]), fmaxf(b.y, pos[i + 1]), fmaxf(b.z, pos[i + 2])}; }
    F3 s = b - a; cell = fmaxf(s.x, fmaxf(s.y, s.z)) / (CLOUD - 5); lo = (a + b) * 0.5f - F3{1, 1, 1} * (cell * CLOUD * 0.5f);
    std::vector<float> c(CLOUD * CLOUD * CLOUD, 0.0f), t;
    if (cloudy) {
      const float v = 1 / (cell * cell * cell);
      for (int i = 0; i < n; i++) for (int k = 1; k < P; k++) {
        const float *p = &pos[(i * P + k) * 3], *q = p - 3; float l = sqrtf((p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1]) + (p[2] - q[2]) * (p[2] - q[2]));
        add(c, {(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2}, l * wide[i] * v);
      }
      for (int pass = 0; pass < 1; pass++) for (int ax = 0; ax < 3; ax++) { // a little softer
        t = c; const int d = ax == 0 ? 1 : ax == 1 ? CLOUD : CLOUD * CLOUD;
        for (int i = d; i < (int)c.size() - d; i++) c[i] = t[i] * 0.5f + (t[i - d] + t[i + d]) * 0.25f;
      }
      std::vector<float> w = c; for (int pass = 0; pass < 3; pass++) for (int ax = 0; ax < 3; ax++) { t = w; const int d = ax == 0 ? 1 : ax == 1 ? CLOUD : CLOUD * CLOUD; for (int i = d; i < (int)w.size() - d; i++) w[i] = t[i] * 0.4f + (t[i - d] + t[i + d]) * 0.3f; }
      mist = w; for (int pass = 0; pass < 2; pass++) for (int ax = 0; ax < 3; ax++) { t = mist; const int d = ax == 0 ? 1 : ax == 1 ? CLOUD : CLOUD * CLOUD; for (int i = d; i < (int)w.size() - d; i++) mist[i] = t[i] * 0.4f + (t[i - d] + t[i + d]) * 0.3f; }
      out.assign(c.size(), {0, 0, 0});
      for (int z = 1; z < CLOUD - 1; z++) for (int y = 1; y < CLOUD - 1; y++) for (int x = 1; x < CLOUD - 1; x++) { int i = (z * CLOUD + y) * CLOUD + x; out[i] = {w[i - 1] - w[i + 1], w[i - CLOUD] - w[i + CLOUD], w[i - CLOUD * CLOUD] - w[i + CLOUD * CLOUD]}; }
    }
    cloud = c;
  }
  void add(std::vector<float> &c, F3 p, float v) {
    float x = (p.x - lo.x) / cell - 0.5f, y = (p.y - lo.y) / cell - 0.5f, z = (p.z - lo.z) / cell - 0.5f; int X = (int)x, Y = (int)y, Z = (int)z; x -= X; y -= Y; z -= Z;
    if (X < 0 || Y < 0 || Z < 0 || X > CLOUD - 2 || Y > CLOUD - 2 || Z > CLOUD - 2) return;
    for (int i = 0; i < 8; i++) c[((Z + (i >> 2)) * CLOUD + Y + (i >> 1 & 1)) * CLOUD + X + (i & 1)] += v * (i & 1 ? x : 1 - x) * (i & 2 ? y : 1 - y) * (i & 4 ? z : 1 - z);
  }
  float at(F3 p, bool softly = false) const {
    float x = (p.x - lo.x) / cell - 0.5f, y = (p.y - lo.y) / cell - 0.5f, z = (p.z - lo.z) / cell - 0.5f;
    if (!(x >= 0 && y >= 0 && z >= 0 && x < CLOUD - 1 && y < CLOUD - 1 && z < CLOUD - 1)) return 0;
    int X = (int)x, Y = (int)y, Z = (int)z; x -= X; y -= Y; z -= Z;
    const float *c = &(softly ? mist : cloud)[(Z * CLOUD + Y) * CLOUD + X], *d = c + CLOUD * CLOUD;
    auto four = [&](const float *q) { float a = q[0] + (q[1] - q[0]) * x, b = q[CLOUD] + (q[CLOUD + 1] - q[CLOUD]) * x; return a + (b - a) * y; };
    float a = four(c), b = four(d); return a + (b - a) * z;
  }
  F3 outward(F3 p) const { int x = (int)((p.x - lo.x) / cell), y = (int)((p.y - lo.y) / cell), z = (int)((p.z - lo.z) / cell); if (x < 0 || y < 0 || z < 0 || x >= CLOUD || y >= CLOUD || z >= CLOUD || out.empty()) return {0, 1, 0}; return out[(z * CLOUD + y) * CLOUD + x]; }
  /** How much hair lies between p and the light in direction d (its own space). */
  float between(F3 p, F3 d, float far, float from, bool softly = false) const {
    float t0 = from, t1 = far; const float size = cell * (CLOUD - 1);
    const float P3[3] = {p.x, p.y, p.z}, D[3] = {d.x, d.y, d.z}, L[3] = {lo.x + cell * 0.5f, lo.y + cell * 0.5f, lo.z + cell * 0.5f};
    for (int a = 0; a < 3; a++) { float inv = 1 / (fabsf(D[a]) < 1e-5f ? 1e-5f : D[a]), u = (L[a] - P3[a]) * inv, v = (L[a] + size - P3[a]) * inv; if (u > v) std::swap(u, v); t0 = fmaxf(t0, u); t1 = fminf(t1, v); }
    if (t1 <= t0) return 0;
    const float step = cell * 1.1f; float sum = 0;
    for (float t = t0 + step * 0.5f; t < t1; t += step) { sum += at(p + d * t, softly) * step; if (sum > 12) break; }
    return sum;
  }
};
extern HairSet HAIRS[MAXH];

struct Combed { // strands brought to the screen
  struct Dot { float x, y, z; F3 c; };
};

static inline F3 spin(const float *R, F3 v) { return {R[0] * v.x + R[1] * v.y + R[2] * v.z, R[3] * v.x + R[4] * v.y + R[5] * v.z, R[6] * v.x + R[7] * v.y + R[8] * v.z}; }
static inline F3 unspin(const float *R, F3 v) { return {R[0] * v.x + R[3] * v.y + R[6] * v.z, R[1] * v.x + R[4] * v.y + R[7] * v.z, R[2] * v.x + R[5] * v.y + R[8] * v.z}; }

/** What part of a light gets through all the hair on its way to p (in the world). */
static inline float throughHair(const std::vector<Wig> &wigs, F3 p, F3 d, float far, float from = 0.0f) {
  float sum = 0;
  for (const Wig &w : wigs) { const HairSet &h = HAIRS[w.set]; if (!h.cloudy) continue; F3 q = unspin(w.R, p - F3{w.o[0], w.o[1], w.o[2]}) * (1 / w.k); sum += h.between(q, unspin(w.R, d), far / w.k, from, true); }
  return sum <= 0 ? 1 : expf(-1.15f * sum);
}

static inline float taper(float t) { return t < 0.12f ? 0.35f + 0.65f * t / 0.12f : t < 0.55f ? 1 : 1 - 0.85f * (t - 0.55f) / 0.45f; }
static inline void put(std::vector<float> &zb, std::vector<F3> &cb, size_t s, float z, F3 a, F3 b, float t, float side) {
  if (z >= zb[s]) return;
  zb[s] = z; cb[s] = mix3(a, b, t) * (1.06f - 0.22f * side * side); // a strand is round
}
constexpr int SUB = 3; // each point of the picture has 3 x 3 places for hair
template <class PAR> static void comb(const Frame &F, const std::vector<Wig> &wigs, Picture &P, const PAR &parallel) {
  using Dot = Combed::Dot;
  const int W = F.W, H = F.H;
  for (const Wig &w : wigs) {
    const HairSet &h = HAIRS[w.set];
    if (!h.n) continue;
    // how big is it on the screen? Far away, fewer and thicker strands do the same
    F3 mid = F3{w.o[0], w.o[1], w.o[2]} - F.cam.pos; float zc = dot(mid, F.cam.fwd); if (zc < 1) continue;
    const float px = F.cam.f * H / zc * w.k; float usual = 0; for (int i = 0; i < h.n; i += 97) usual += h.wide[i]; usual /= (h.n + 96) / 97;
    const float keep = clampf(usual * w.wideK * px / 0.62f, 0.04f, 1); const int n = std::max(1, (int)(h.n * keep)), PT = h.P; const float thick = w.wideK / keep;
    std::vector<Dot> dots((size_t)n * PT);
    const F3 eyeAt = unspin(w.R, F.cam.pos - F3{w.o[0], w.o[1], w.o[2]}) * (1 / w.k);
    const int LOT = 256;
    parallel((n + LOT - 1) / LOT, [&](int b) {
      for (int i = b * LOT; i < std::min(n, (b + 1) * LOT); i++) {
        const float *q = &h.pos[(size_t)i * PT * 3];
        const float own = h.tint[i], light = 0.62f + 0.76f * own;
        for (int k = 0; k < PT; k++) {
          F3 p = {q[k * 3], q[k * 3 + 1], q[k * 3 + 2]}, a = k ? F3{q[k * 3 - 3], q[k * 3 - 2], q[k * 3 - 1]} : p, c = k < PT - 1 ? F3{q[k * 3 + 3], q[k * 3 + 4], q[k * 3 + 5]} : p;
          F3 T = norm(c - a), V = norm(eyeAt - p), world = spin(w.R, p) * w.k + F3{w.o[0], w.o[1], w.o[2]};
          float u = (float)k / (PT - 1);
          F3 N = h.cloudy ? h.outward(p) : p - F3{0, 0, 3}; float nl0 = len(N); N = nl0 > 1e-6f ? N * (1 / nl0) : V;
          F3 N1 = norm(N - T * dot(N, T)); // out, square to the strand
          F3 base = mix3(w.root, w.tip, step3(0.0f, 0.9f, u)) * light, sum = {0, 0, 0};
          float depth = h.cloudy ? h.between(p, N, 6, h.cell * 0.4f) : 0, ao = 0.16f + 0.84f * expf(-0.55f * depth);
          F3 Nw = spin(w.R, N1);
          sum = base * mix3(F.ground, F.sky, Nw.y * 0.5f + 0.5f) * (ao * 1.5f);
          for (const Light &L : F.lights) {
            F3 d; float at = 1, far = 400;
            if (!L.type) d = L.dir * -1; else { d = L.pos - world; far = len(d); d = d * (1 / far); float e = far / L.range; e = clampf(1 - e * e * e * e); at = e * e / (1 + far * far / (L.ref * L.ref)); if (L.type == 2) at *= step3(L.outer, L.inner, -dot(d, L.dir)); }
            if (at < 0.003f) continue;
            F3 l = unspin(w.R, d);
            float open = L.shadow && h.cloudy ? expf(-0.42f * h.between(p, l, far / w.k, h.cell * 0.5f)) : 1, thru = open;
            { // the skull is in the way
              F3 c0 = {0, 3.0f, 1.8f}, e = {(p.x - c0.x) / 8.7f, (p.y - c0.y) / 9.2f, (p.z - c0.z) / 10.2f}, f = {l.x / 8.7f, l.y / 9.2f, l.z / 10.2f}; float bb = dot(e, f), fl = dot(f, f), m = -bb / fl;
              if (m > 0 && h.cloudy) { F3 g = e + f * m; open *= step3(0.80f, 1.02f, len(g)); }
            }
            float tl = dot(T, l), tv = dot(T, V), sl = sqrtf(fmaxf(0, 1 - tl * tl)), nl = dot(N1, l);
            float body = sl * clampf(nl * 0.55f + 0.45f);
            F3 hv = norm(l + V); float jit = (own - 0.5f) * 0.16f;
            F3 T1 = norm(T + N1 * (0.07f + jit)), T2 = norm(T - N1 * (0.14f - jit)); float a1 = dot(T1, hv), a2 = dot(T2, hv), s1 = sqrtf(fmaxf(0, 1 - a1 * a1)), s2 = sqrtf(fmaxf(0, 1 - a2 * a2)), face = clampf(nl * 1.4f + 0.45f);
            float hi = powf(s1, 70) * face * 0.16f * w.shine, warm = powf(s2, 16) * face * 0.85f * w.shine;
            float back = powf(clampf(-dot(l, V) * 0.5f + 0.5f), 5) * sl * 0.9f; // light from behind glows in the thin edge
            (void)tv; (void)thru;
            F3 c = base * (body * 0.95f) + base * w.shineB * warm + w.shineA * hi + base * w.shineB * (back * 1.3f);
            sum = sum + c * L.color * (at * open);
          }
          F3 v = world - F.cam.pos; float z = dot(v, F.cam.fwd);
          Dot &o = dots[(size_t)i * PT + k]; o.z = z; o.c = squash(sum * F.exposure);
          if (z < 0.5f) { o.z = -1; continue; }
          o.x = (W * 0.5f + dot(v, F.cam.right) / z * F.cam.f * H) * SUB; o.y = (H * 0.5f - dot(v, F.cam.up) / z * F.cam.f * H) * SUB;
        }
      }
    });
    float x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const Dot &d : dots) if (d.z > 0) { x0 = fminf(x0, d.x); x1 = fmaxf(x1, d.x); y0 = fminf(y0, d.y); y1 = fmaxf(y1, d.y); }
    const int X0 = std::max(0, (int)floorf(x0 / SUB) - 2), X1 = std::min(W, (int)ceilf(x1 / SUB) + 3), Y0 = std::max(F.y0, (int)floorf(y0 / SUB) - 2), Y1 = std::min(F.y1, (int)ceilf(y1 / SUB) + 3);
    if (X0 >= X1 || Y0 >= Y1) continue;
    const int BAND = 32, bw = (X1 - X0) * SUB;
    parallel((Y1 - Y0 + BAND - 1) / BAND, [&](int b) {
      const int r0 = Y0 + b * BAND, r1 = std::min(Y1, r0 + BAND), s0 = r0 * SUB, s1 = r1 * SUB, xo = X0 * SUB;
      static thread_local std::vector<float> zb; static thread_local std::vector<F3> cb;
      zb.assign((size_t)bw * (s1 - s0), 1e9f); cb.resize(zb.size());
      for (int i = 0; i < n; i++) {
        const Dot *d = &dots[(size_t)i * PT];
        const float wide = h.wide[i] * thick * w.k * F.cam.f * H * SUB;
        for (int k = 1; k < PT; k++) {
          const Dot &p = d[k - 1], &q = d[k];
          if (p.z < 0 || q.z < 0) continue;
          float ya = fminf(p.y, q.y), yb = fmaxf(p.y, q.y), mt0 = (k - 1.0f) / (PT - 1), mt1 = (float)k / (PT - 1);
          float hw0 = fmaxf(0.42f, 0.5f * wide / p.z * taper(mt0)), hw1 = fmaxf(0.42f, 0.5f * wide / q.z * taper(mt1)), hm = fmaxf(hw0, hw1);
          if (yb + hm < s0 || ya - hm > s1) continue;
          float dx = q.x - p.x, dy = q.y - p.y, l = sqrtf(dx * dx + dy * dy);
          if (l < 1e-4f) continue;
          float ux = dx / l, uy = dy / l;
          if (fabsf(uy) > 0.5f) { // mostly up and down: row by row
            float inv = 1 / dy, ax = 1 / fabsf(uy);
            for (int y = std::max(s0, (int)ceilf(ya - 0.5f)); y <= std::min(s1 - 1, (int)floorf(yb - 0.5f)); y++) {
              float t = clampf((y + 0.5f - p.y) * inv), c = p.x + dx * t, hw = (hw0 + (hw1 - hw0) * t) * ax, z = p.z + (q.z - p.z) * t;
              for (int x = std::max(xo, (int)ceilf(c - hw - 0.5f)); x <= std::min(xo + bw - 1, (int)floorf(c + hw - 0.5f)); x++) put(zb, cb, (size_t)(y - s0) * bw + x - xo, z, p.c, q.c, t, (x + 0.5f - c) / hw);
            }
          } else {
            float inv = 1 / dx, ay = 1 / fabsf(ux), xa = fminf(p.x, q.x), xb = fmaxf(p.x, q.x);
            for (int x = std::max(xo, (int)ceilf(xa - 0.5f)); x <= std::min(xo + bw - 1, (int)floorf(xb - 0.5f)); x++) {
              float t = clampf((x + 0.5f - p.x) * inv), c = p.y + dy * t, hw = (hw0 + (hw1 - hw0) * t) * ay, z = p.z + (q.z - p.z) * t;
              for (int y = std::max(s0, (int)ceilf(c - hw - 0.5f)); y <= std::min(s1 - 1, (int)floorf(c + hw - 0.5f)); y++) put(zb, cb, (size_t)(y - s0) * bw + x - xo, z, p.c, q.c, t, (y + 0.5f - c) / hw);
            }
          }
        }
      }
      for (int y = r0; y < r1; y++) for (int x = X0; x < X1; x++) {
        const size_t k = (size_t)y * W + x; const bool rim = P.share[k] > 0; const float deep = (rim ? P.front[k] : P.dep[k]) + 0.12f * w.k;
        F3 sum = {0, 0, 0}; int in = 0; float z = 0;
        if (rim) { // the edge of something in front of the hair: the hair covers only the part behind it
          F3 late = {0, 0, 0}; int back = 0;
          for (int j = 0; j < SUB; j++) for (int i = 0; i < SUB; i++) { size_t s = (size_t)((y - r0) * SUB + j) * bw + (x - X0) * SUB + i; if (zb[s] < 1e8f && zb[s] >= deep) { late = late + cb[s]; back++; } }
          if (back) { const float q = 1.0f / (SUB * SUB); F3 now = squash(P.col[k] * F.exposure) - P.behind[k] + P.behind[k] * (1 - back * q) + late * (q * P.share[k]); P.behind[k] = P.behind[k] * (1 - back * q) + late * (q * P.share[k]); P.col[k] = stretch(F3{fmaxf(0, now.x), fmaxf(0, now.y), fmaxf(0, now.z)}) * (1 / F.exposure); }
        }
        for (int j = 0; j < SUB; j++) for (int i = 0; i < SUB; i++) { size_t s = (size_t)((y - r0) * SUB + j) * bw + (x - X0) * SUB + i; if (zb[s] < deep) { sum = sum + cb[s]; z += zb[s]; in++; } }
        if (!in) continue;
        const float part = in / (float)(SUB * SUB);
        P.col[k] = stretch(sum * (1.0f / (SUB * SUB)) + squash(P.col[k] * F.exposure) * (1 - part)) * (1 / F.exposure);
        if (part > 0.45f) {
          z /= in; P.dep[k] = z; P.id[k] = 30000;
          F3 wp = F.cam.pos + (F.cam.fwd + F.cam.right * ((x + 0.5f - W * 0.5f) / (F.cam.f * H)) + F.cam.up * ((H * 0.5f - y - 0.5f) / (F.cam.f * H))) * z;
          F3 own = unspin(w.R, wp - F3{w.o[0], w.o[1], w.o[2]}), was = spin(w.pR, own) + F3{w.po[0], w.po[1], w.po[2]}, e = was - F.was.pos; float ez = fmaxf(0.5f, dot(e, F.was.fwd));
          P.vx[k] = x + 0.5f - (W * 0.5f + dot(e, F.was.right) / ez * F.was.f * H); P.vy[k] = y + 0.5f - (H * 0.5f - dot(e, F.was.up) / ez * F.was.f * H);
        }
      }
    });
  }
}
