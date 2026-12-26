// After the rays: the lens. Depth of field, dust and smoke, motion blur, glow, and the film's color.
#pragma once
#include <algorithm>
#include <cstring>
#include "scene.h"

static inline F3 squash(F3 c) { float m = fmaxf(c.x, fmaxf(c.y, c.z)); return c * (1 / (1 + m)); }
static inline F3 stretch(F3 c) { float m = fmaxf(c.x, fmaxf(c.y, c.z)); return c * (1 / fmaxf(0.004f, 1 - m)); }

struct Picture {
  int W = 0, H = 0;
  std::vector<F3> col, two, nor;
  std::vector<float> dep, vx, vy, coc;
  std::vector<float> share, front; std::vector<F3> behind; // at an edge: how much of the point shows what lies far behind, how near the front is, and that far part's color
  std::vector<int> id;
  std::vector<uint8_t> out;
  void size(int w, int h) {
    if (w == W && h == H) { std::fill(col.begin(), col.end(), F3{0, 0, 0}); std::fill(share.begin(), share.end(), 0.0f); return; }
    W = w; H = h; size_t n = (size_t)w * h;
    col.assign(n, {0, 0, 0}); two = nor = col; dep.assign(n, 6000); vx.assign(n, 0); vy = coc = share = front = vx; behind = col; id.assign(n, -1); out.assign(n * 4, 0);
  }
  void put(int x, int y, const float *c, float d, const float *v, int i, F3 n) { size_t k = (size_t)y * W + x; col[k] = {c[0], c[1], c[2]}; dep[k] = d; vx[k] = v[0]; vy[k] = v[1]; id[k] = i; nor[k] = n; }
  void set(int x, int y, F3 c) { two[(size_t)y * W + x] = c; }
  /** Does something end here: a shape, a color, a bend? */
  bool edge(int x, int y, int y0, int y1, float exposure) const {
    size_t k = (size_t)y * W + x;
    F3 a = squash(col[k] * exposure);
    for (int j = 0; j < 4; j++) {
      int u = x + (j == 0) - (j == 1), v = y + (j == 2) - (j == 3);
      if (u < 0 || u >= W || v < y0 || v >= y1) continue;
      size_t q = (size_t)v * W + u;
      F3 b = squash(col[q] * exposure);
      float c = fabsf(a.x - b.x) + fabsf(a.y - b.y) + fabsf(a.z - b.z);
      if (c > 0.09f) return true;
      if (c > 0.02f && (id[k] != id[q] || dot(nor[k], nor[q]) < 0.8f)) return true;
    }
    return false;
  }

  /** Paints the picture over: brush marks that follow the shapes, a few clear steps of light, and thin drawn lines where things end. */
  template <class PAR> void brush(const Frame &F, const PAR &parallel) {
    const int y0 = F.y0, y1 = F.y1, ROW = 8, rows = (y1 - y0 + ROW - 1) / ROW; const float S = W / 1080.0f;
    // how big things are here, next to the portrait he was picked from: a small face gets a small brush and thin lines, so it stays his face
    auto near = [&](size_t k) { const float q = F.cam.f * H / fmaxf(dep[k], 1) / (28.3f * S); return clampf(sqrtf(q), 0.3f, 1); };
    auto skin = [&](size_t k) { const int j = id[k]; if (j == 30000) return true; if (j < 0 || j >= (int)F.prims.size()) return false; const int m = F.prims[j].mat; return m >= 0 && F.mats[m].flesh > 0; };
    auto each = [&](const auto &fn) { parallel(rows, [&](int r) { for (int y = y0 + r * ROW; y < std::min(y1, y0 + (r + 1) * ROW); y++) fn(y); }); };
    auto at = [&](int x, int y) { return (size_t)std::clamp(y, y0, y1 - 1) * W + std::clamp(x, 0, W - 1); };
    std::vector<F3> a((size_t)W * H), b((size_t)W * H); std::vector<float> fine((size_t)W * H, 0), ftmp;
    static const auto root = [](F3 c) { c = squash(c); return F3{sqrtf(fmaxf(0, c.x)), sqrtf(fmaxf(0, c.y)), sqrtf(fmaxf(0, c.z))}; };
    // a few steps of light with soft edges between them, so that shadow and light become shapes
    each([&](int y) { for (int x = 0; x < W; x++) {
      size_t k = (size_t)y * W + x; F3 c = root(col[k] * F.exposure);
      float l = 0.3f * c.x + 0.59f * c.y + 0.11f * c.z, n = 6.5f, q = l * n, f = q - floorf(q), s = (floorf(q) + step3(0.22f, 0.78f, f)) / n, m = id[k] >= 0 && id[k] != 30000 ? (skin(k) ? 0.42f * clampf(near(k) * 2 - 1, 0.12f, 1) : 0.42f) * F.paint : 0.2f * F.paint, g = l > 1e-4f ? (l + (s - l) * m) / l : 1;
      a[k] = c * g;
      const int j = id[k]; if (j >= 0 && j < (int)F.prims.size()) { const Prim &p = F.prims[j]; if (p.mat >= 0) { const Mat &t = F.mats[p.mat]; if (t.pattern == 10 || t.weight > 1 || t.ink > 0) fine[k] = 1; } }
    } });
    { // round the eyes and the mouth the brush is small
      const int R = std::max(1, (int)(9 * S)); ftmp = fine;
      each([&](int y) { for (int x = 0; x < W; x++) { float s = 0; for (int i = -R; i <= R; i += 2) s = fmaxf(s, fine[at(x + i, y)] * (1 - fabsf((float)i) / (R + 1))); ftmp[(size_t)y * W + x] = s; } });
      each([&](int y) { for (int x = 0; x < W; x++) { float s = 0; for (int i = -R; i <= R; i += 2) s = fmaxf(s, ftmp[at(x, y + i)] * (1 - fabsf((float)i) / (R + 1))); fine[(size_t)y * W + x] = clampf(s * 1.6f); } });
    }
    // which way do the shapes run here?
    std::vector<F3> t((size_t)W * H), t2((size_t)W * H);
    each([&](int y) { for (int x = 0; x < W; x++) {
      auto g = [&](int i, int j) { return a[at(x + i, y + j)]; };
      F3 u = (g(1, -1) + g(1, 0) * 2 + g(1, 1) - g(-1, -1) - g(-1, 0) * 2 - g(-1, 1)) * 0.25f, v = (g(-1, 1) + g(0, 1) * 2 + g(1, 1) - g(-1, -1) - g(0, -1) * 2 - g(1, -1)) * 0.25f;
      t[(size_t)y * W + x] = {dot(u, u), dot(v, v), dot(u, v)};
    } });
    const int TR = std::max(2, (int)(5 * S));
    each([&](int y) { for (int x = 0; x < W; x++) { F3 s = {0, 0, 0}; float w = 0; for (int i = -TR; i <= TR; i++) { float g = expf(-2.0f * i * i / (float)(TR * TR)); s = s + t[at(x + i, y)] * g; w += g; } t2[(size_t)y * W + x] = s * (1 / w); } });
    each([&](int y) { for (int x = 0; x < W; x++) { F3 s = {0, 0, 0}; float w = 0; for (int i = -TR; i <= TR; i++) { float g = expf(-2.0f * i * i / (float)(TR * TR)); s = s + t2[at(x, y + i)] * g; w += g; } t[(size_t)y * W + x] = s * (1 / w); } });
    // every point takes the calmest of eight neighborhoods round it: that is what a brush mark is. Sixteen points at a time;
    // the neighborhoods are soft wedges made of simple polynomials (Kyprianidis and Kang), so nothing here needs an angle.
    {
      const int M = 24, PW = W + 2 * M + N, rowsAll = y1 - y0 + 2 * M; std::vector<float> pl[4], ox, oy, rad, stretchy; for (auto &q : pl) q.resize((size_t)PW * rowsAll);
      ox.resize((size_t)PW * H); oy = rad = stretchy = ox;
      each([&](int y) { for (int x = 0; x < W; x++) {
        const size_t k = (size_t)y * W + x, o = (size_t)y * PW + x; const F3 T = t[k];
        const float d = sqrtf((T.x - T.y) * (T.x - T.y) + 4 * T.z * T.z), l1 = 0.5f * (T.x + T.y + d), l2 = 0.5f * (T.x + T.y - d), an = l1 + l2 > 1e-9f ? (l1 - l2) / (l1 + l2) : 0;
        float ax = l1 - T.x, ay = -T.z, al = sqrtf(ax * ax + ay * ay); if (al < 1e-9f) { ax = 0; ay = 1; } else { ax /= al; ay /= al; } // along the shape
        ox[o] = ax; oy[o] = ay; stretchy[o] = an; rad[o] = (1 - 0.80f * fine[k]) * (id[k] < 0 ? 1.6f : skin(k) ? near(k) : 0.45f + 0.55f * near(k));
      } });
      for (int pass = 0; pass < 2; pass++) {
        const float R0 = (pass ? 4.0f : 6.0f) * S * F.paint;
        parallel((rowsAll + 15) / 16, [&](int r) { for (int y = r * 16; y < std::min(rowsAll, r * 16 + 16); y++) for (int x = 0; x < PW; x++) { const F3 c = a[at(x - M, y - M + y0)]; const size_t o = (size_t)y * PW + x; pl[0][o] = c.x; pl[1][o] = c.y; pl[2][o] = c.z; pl[3][o] = dot(c, c); } });
        each([&](int y) { for (int x = 0; x < W; x += N) {
          const size_t o = (size_t)y * PW + x; vf ax, ay, an, rf; memcpy(&ax, &ox[o], 64); memcpy(&ay, &oy[o], 64); memcpy(&an, &stretchy[o], 64); memcpy(&rf, &rad[o], 64);
          const vf R = vmax(V(1.0f), rf * R0), ra = R * (1.0f + 0.9f * an), rb = R / (1.0f + 0.6f * an), ia = 1.0f / ra, ib = 1.0f / rb;
          float most = 1; LANES most = fmaxf(most, ra[i]); const int e = std::min(M - 1, (int)ceilf(most)), step = most > 7 ? 2 : 1;
          vf m0[8] = {}, m1[8] = {}, m2[8] = {}, s2[8] = {}, w[8] = {};
          for (int j = -e; j <= e; j++) for (int i0 = -e + ((step == 2) && ((j + e) & 1)); i0 <= e; i0 += step) {
            if (i0 * i0 + j * j > (most + 0.5f) * (most + 0.5f)) continue;
            const float fi = (float)i0, fj = (float)j; const vf u = (fi * ax + fj * ay) * ia, v = (fj * ax - fi * ay) * ib, r2 = u * u + v * v; const vi in = r2 <= 1.0f; if (!any(in)) continue;
            const float *src = &pl[0][(size_t)(y - y0 + M + j) * PW + x + M + i0]; const size_t far = 0; (void)far;
            vf c0, c1, c2, c3; memcpy(&c0, src, 64); memcpy(&c1, &pl[1][(size_t)(y - y0 + M + j) * PW + x + M + i0], 64); memcpy(&c2, &pl[2][(size_t)(y - y0 + M + j) * PW + x + M + i0], 64); memcpy(&c3, &pl[3][(size_t)(y - y0 + M + j) * PW + x + M + i0], 64);
            const vf p = u * 2.2f, q = v * 2.2f, xx = 0.33f - 0.58f * p * p, yy = 0.33f - 0.58f * q * q, d0 = 0.70710678f * (p - q), d1 = 0.70710678f * (p + q), xd = 0.33f - 0.58f * d0 * d0, yd = 0.33f - 0.58f * d1 * d1;
            vf z[8] = {q + xx, d1 + xd, p + yy, d0 + yd, xx - q, xd - d1, yy - p, yd - d0}, sum = V(1e-6f);
            for (vf &a8 : z) { a8 = vmax(a8, V(0)); a8 = a8 * a8; sum += a8; }
            vf g = 1.0f - r2 * 0.72f; g = sel(in, g * g / sum, V(0));
            for (int n = 0; n < 8; n++) { const vf h = z[n] * g; m0[n] += c0 * h; m1[n] += c1 * h; m2[n] += c2 * h; s2[n] += c3 * h; w[n] += h; }
          }
          vf o0 = V(0), o1 = V(0), o2 = V(0), ow = V(0);
          for (int n = 0; n < 8; n++) { const vf iw = 1.0f / (w[n] + 1e-6f), c0 = m0[n] * iw, c1 = m1[n] * iw, c2 = m2[n] * iw; vf var = vmax(V(0), s2[n] * iw - (c0 * c0 + c1 * c1 + c2 * c2)) * 2600.0f; var = var * var; var = var * var; vf h = vmax(1.0f / (1.0f + var), V(1e-6f)); h = sel(w[n] > 1e-4f, h, V(0)); o0 += c0 * h; o1 += c1 * h; o2 += c2 * h; ow += h; }
          ow = 1.0f / (ow + 1e-9f); o0 *= ow; o1 *= ow; o2 *= ow;
          LANES if (x + i < W) b[(size_t)y * W + x + i] = {o0[i], o1[i], o2[i]};
        } });
        std::swap(a, b);
      }
    }
    // drawn lines, dark in the color of what they lie on; they swell and thin out, and are stronger on the shadow side
    each([&](int y) { for (int x = 0; x < W; x++) {
      const size_t k = (size_t)y * W + x; F3 c = a[k]; float line = 0;
      if (F.ink > 0) {
        const float n1 = noise1(x * 0.018f / S, y * 0.018f / S, 3), wide = (0.55f + 1.7f * n1) * S * (skin(k) ? 0.45f + 0.55f * near(k) : 0.7f + 0.3f * near(k)), z = dep[k];
        for (int q = 0; q < 8; q++) {
          const float an = q * 0.7853982f; const size_t p = at((int)lroundf(x + cosf(an) * wide * 1.25f), (int)lroundf(y + sinf(an) * wide * 1.25f));
          const float gap = clampf((fabsf(dep[p] - z) - 0.012f * z) / (0.02f * z)); float bend = 0;
          if (id[k] >= 0 && id[p] >= 0 && id[k] != 30000 && id[p] != 30000) bend = clampf((0.72f - dot(nor[k], nor[p])) * 2.2f);
          const bool hk = id[k] == 30000, hp = id[p] == 30000;
          line = fmaxf(line, hk || hp ? (hk && !hp ? 0.30f : 0) : fmaxf(gap, bend * 0.8f));
        }
        line *= F.ink * (0.55f + 0.6f * n1);
      }
      // the grain of the paper stands still, so that a moving picture doesn't boil
      const float g = noise1(x * 0.030f / S, y * 0.40f / S, 8) * 0.35f + noise1(x * 0.35f / S, y * 0.35f / S, 9) * 0.65f - 0.5f;
      c = c * (1 + (id[k] < 0 ? 0.022f : 0.055f) * F.paint * g * (1 - 0.7f * fine[k]));
      F3 dark = {c.x * 0.42f, c.y * 0.30f, c.z * 0.30f};
      c = mix3(c, dark, clampf(line));
      c = {clampf(c.x, 0, 0.998f), clampf(c.y, 0, 0.998f), clampf(c.z, 0, 0.998f)};
      col[k] = stretch(F3{c.x * c.x, c.y * c.y, c.z * c.z}) * (1 / F.exposure);
    } });
  }

  int mended = 0;
  template <class P> void finish(const Frame &F, const P &parallel) {
    const int y0 = F.y0, y1 = F.y1, ROW = 8, rows = (y1 - y0 + ROW - 1) / ROW;
    const float S = H / 1080.0f;
    auto each = [&](const auto &fn) { parallel(rows, [&](int r) { for (int y = y0 + r * ROW; y < std::min(y1, y0 + (r + 1) * ROW); y++) fn(y); }); };

    // 0. a point whose number broke (not a number, or without end) takes its neighbor's color: the glow would make a block of it.
    //    The bits are read as they are, because the fast math of the compiler doesn't believe in broken numbers.
    auto broken = [](float v) { uint32_t b; memcpy(&b, &v, 4); return (b & 0x7f800000u) == 0x7f800000u || (b & 0x7fffffffu) > 0x43fa0000u; }; // more than 500
    for (int y = y0; y < y1; y++) for (int x = 0; x < W; x++) {
      size_t k = (size_t)y * W + x;
      if (broken(col[k].x) || broken(col[k].y) || broken(col[k].z)) { col[k] = x ? col[k - 1] : F3{0, 0, 0}; mended++; }
      if (broken(dep[k]) && !(dep[k] > 500 && dep[k] < 1e6f)) dep[k] = x ? dep[k - 1] : 6000;
      if (broken(vx[k]) || broken(vy[k])) { vx[k] = x ? vx[k - 1] : 0; vy[k] = x ? vy[k - 1] : 0; }
    }

    // 1. out of focus
    if (F.lens > 0) {
      const float most = 30 * S;
      each([&](int y) { for (int x = 0; x < W; x++) { size_t k = (size_t)y * W + x; coc[k] = std::min(most, F.lens * H * fabsf(1 / F.focus - 1 / dep[k])); } });
      const int T = 24, tw = (W + T - 1) / T, th = (H + T - 1) / T;
      std::vector<float> top(tw * th, 0), wide(tw * th, 0);
      for (int y = y0; y < y1; y++) for (int x = 0; x < W; x++) { float &t = top[y / T * tw + x / T]; t = std::max(t, coc[(size_t)y * W + x]); }
      for (int y = 0; y < th; y++) for (int x = 0; x < tw; x++) for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) if (x + i >= 0 && x + i < tw && y + j >= 0 && y + j < th) wide[y * tw + x] = std::max(wide[y * tw + x], top[(y + j) * tw + x + i]);
      each([&](int y) {
        for (int x = 0; x < W; x++) {
          size_t k = (size_t)y * W + x;
          float m = wide[y / T * tw + x / T];
          if (m < 0.8f) { two[k] = col[k]; continue; }
          F3 sum = col[k]; float w = 1, zc = dep[k], c0 = coc[k];
          float rot = hashi(x, y, 3) * 6.2831853f;
          const int n = m > 14 * S ? 72 : m > 6 * S ? 48 : 28;
          for (int i = 0; i < n; i++) {
            float r = m * sqrtf((i + 0.5f) / n), a = rot * 0.25f + i * 2.39996323f;
            int u = (int)(x + cosf(a) * r + 0.5f), v = (int)(y + sinf(a) * r + 0.5f);
            if (u < 0 || u >= W || v < y0 || v >= y1) continue;
            size_t q = (size_t)v * W + u;
            float c = coc[q];
            if (dep[q] > zc) c = std::min(c, c0 * 2);
            float g = step3(r - 1.0f, r + 1.0f, c);
            sum = sum + mix3(sum * (1 / w), col[q], g); w += 1;
          }
          two[k] = sum * (1 / w);
        }
      });
      std::swap(col, two);
    }

    // 2. dust and smoke
    for (const Sprite &s : F.sprites) {
      auto at = [&](const Cam &c, F3 p, float *o) { F3 d = p - c.pos; float z = dot(d, c.fwd); o[2] = z; z = std::max(z, 0.5f); o[0] = W * 0.5f + dot(d, c.right) / z * c.f * H; o[1] = H * 0.5f - dot(d, c.up) / z * c.f * H; };
      float a[3], b[3];
      at(F.cam, s.pos, a); at(F.was, s.prev, b);
      if (a[2] < 1.5f) continue;
      float r = s.r / a[2] * F.cam.f * H, blur = F.lens > 0 ? std::min(34 * S, F.lens * H * fabsf(1 / F.focus - 1 / a[2])) : 0, R = std::max(0.7f * S, sqrtf(r * r + blur * blur)), k = s.kind ? 1 : std::min(1.0f, (r * r + 0.3f) / (R * R + 0.3f));
      float dx = (b[0] - a[0]) * F.shutter, dy = (b[1] - a[1]) * F.shutter, l = sqrtf(dx * dx + dy * dy), cap = 120 * S;
      if (l > cap) { dx *= cap / l; dy *= cap / l; l = cap; }
      if (!s.kind) k *= R / (R + l * 0.6f);
      int x0 = (int)std::max(0.0f, std::min(a[0], a[0] + dx) - R - 1), x1 = (int)std::min(W - 1.0f, std::max(a[0], a[0] + dx) + R + 1), v0 = (int)std::max((float)y0, std::min(a[1], a[1] + dy) - R - 1), v1 = (int)std::min(y1 - 1.0f, std::max(a[1], a[1] + dy) + R + 1);
      for (int y = v0; y <= v1; y++) for (int x = x0; x <= x1; x++) {
        size_t q = (size_t)y * W + x;
        float fade = s.kind ? clampf((dep[q] - a[2]) / (s.r * 0.8f) + 0.4f) : dep[q] > a[2] ? 1 : 0;
        if (fade <= 0) continue;
        float px = x + 0.5f - a[0], py = y + 0.5f - a[1], t = l > 0.5f ? clampf((px * dx + py * dy) / (l * l)) : 0;
        px -= dx * t; py -= dy * t;
        float d = sqrtf(px * px + py * py) / R;
        if (d >= 1) continue;
        float g = s.kind ? 1 - step3(1 - s.soft, 1, d + 0.35f * (noise1(px / R * 2.2f + s.pos.x, py / R * 2.2f + s.pos.y, s.pos.z) - 0.5f)) : (1 - step3(1 - s.soft, 1, d));
        g *= fade * s.alpha;
        if (s.kind) { float shade = 0.72f + 0.45f * clampf(0.5f - py / R * 0.5f); col[q] = mix3(col[q], s.color * shade, clampf(g)); }
        else col[q] = col[q] + s.color * (g * k);
      }
    }

    // 3. motion blur, along the way each thing (or the camera) went
    if (F.shutter > 0) {
      const int T = 20, tw = (W + T - 1) / T, th = (H + T - 1) / T;
      std::vector<float> tx(tw * th, 0), ty(tw * th, 0), nx(tw * th, 0), ny(tw * th, 0);
      const float cap = 90 * S;
      bool moves = false;
      for (int y = y0; y < y1; y++) for (int x = 0; x < W; x++) {
        size_t k = (size_t)y * W + x;
        float a = vx[k] * F.shutter, b = vy[k] * F.shutter, l = sqrtf(a * a + b * b);
        if (l > cap) { a *= cap / l; b *= cap / l; }
        vx[k] = a; vy[k] = b;
        float &u = tx[y / T * tw + x / T], &v = ty[y / T * tw + x / T];
        if (a * a + b * b > u * u + v * v) { u = a; v = b; }
        if (l > 0.8f) moves = true;
      }
      if (moves) {
        const int reach = (int)ceilf(cap / T * 0.5f) + 0;
        for (int y = 0; y < th; y++) for (int x = 0; x < tw; x++) { float m = 0; for (int j = -reach; j <= reach; j++) for (int i = -reach; i <= reach; i++) { int u = x + i, v = y + j; if (u < 0 || v < 0 || u >= tw || v >= th) continue; float a = tx[v * tw + u], b = ty[v * tw + u], l = a * a + b * b; if (l > m && l > (i * i + j * j) * T * T * 0.5f) { m = l; nx[y * tw + x] = a; ny[y * tw + x] = b; } } }
        each([&](int y) {
          for (int x = 0; x < W; x++) {
            size_t k = (size_t)y * W + x;
            float a = nx[y / T * tw + x / T], b = ny[y / T * tw + x / T], l = sqrtf(a * a + b * b);
            if (l < 0.8f) { two[k] = col[k]; continue; }
            float own = sqrtf(vx[k] * vx[k] + vy[k] * vy[k]), z = dep[k], w = 1 / std::max(1.0f, own), j0 = hashi(x, y, 11) - 0.5f;
            F3 sum = col[k] * w;
            const int n = l > 40 * S ? 23 : 15;
            for (int i = 0; i < n; i++) {
              float t = (i + 0.5f + j0 * 0.9f) / n - 0.5f; // half before, half after
              // every step asks a tile a little to the side, and every third goes this point's own way: so the tiles never show
              float a2, b2;
              if (i % 3 == 2) { a2 = vx[k]; b2 = vy[k]; } else {
                float h = i * 0.618034f + j0 + 0.5f, g2 = i * 0.754878f + hashi(x, y, 12);
                int bx = std::min(tw - 1, std::max(0, (int)floorf((x + (h - floorf(h) - 0.5f) * T * 2.4f) / T))), by = std::min(th - 1, std::max(0, (int)floorf((y + (g2 - floorf(g2) - 0.5f) * T * 2.4f) / T)));
                a2 = nx[by * tw + bx]; b2 = ny[by * tw + bx];
              }
              int u = (int)(x + a2 * t + 0.5f), v = (int)(y + b2 * t + 0.5f);
              if (u < 0 || u >= W || v < y0 || v >= y1) continue;
              size_t q = (size_t)v * W + u;
              float d = fabsf(t) * sqrtf(a2 * a2 + b2 * b2), lq = sqrtf(vx[q] * vx[q] + vy[q] * vy[q]), front = clampf(1 - (dep[q] - z) / (0.04f * z)), behind = clampf(1 - (z - dep[q]) / (0.04f * z));
              float g = front * clampf(1 - d / std::max(1.0f, lq)) + behind * clampf(1 - d / std::max(1.0f, own)) + 2 * (1 - step3(0.95f * lq, 1.05f * lq + 0.1f, d)) * (1 - step3(0.95f * own, 1.05f * own + 0.1f, d));
              sum = sum + col[q] * g; w += g;
            }
            two[k] = sum * (1 / w);
          }
        });
        std::swap(col, two);
      }
    }

    if (F.paint > 0) brush(F, parallel);

    // 4. glow, and the long streaks of a cinema lens
    const int L = 6;
    std::vector<F3> mip[L], str;
    int mw[L], mh[L];
    for (int l = 0; l < L; l++) {
      const std::vector<F3> &from = l ? mip[l - 1] : col;
      const int fw = l ? mw[l - 1] : W, fh = l ? mh[l - 1] : H;
      mw[l] = (fw + 1) / 2; mh[l] = (fh + 1) / 2;
      mip[l].resize((size_t)mw[l] * mh[l]);
      auto row = [&](int y) { for (int x = 0; x < mw[l]; x++) {
        F3 s = {0, 0, 0};
        for (int j = -1; j <= 2; j++) for (int i = -1; i <= 2; i++) { int u = std::clamp(x * 2 + i, 0, fw - 1), v = std::clamp(y * 2 + j, 0, fh - 1); F3 c = from[(size_t)v * fw + u]; if (!l) { c = c * F.exposure; float m = fmaxf(c.x, fmaxf(c.y, c.z)); c = c * (std::min(m, 24.0f) / (m + 1e-6f)) * (0.12f + 0.88f * step3(0.7f, 1.8f, m)); } float w = ((i == 0 || i == 1) ? 3 : 1) * ((j == 0 || j == 1) ? 3 : 1); s = s + c * w; }
        mip[l][(size_t)y * mw[l] + x] = s * (1 / 64.0f);
      } };
      if (l < 2) parallel(mh[l], row); else for (int y = 0; y < mh[l]; y++) row(y);
    }
    if (F.streak > 0) {
      const int w = mw[2], h = mh[2];
      str.assign((size_t)w * h, {0, 0, 0});
      const float keep = powf(0.945f, 1920.0f / W);
      for (int y = 0; y < h; y++) for (int dir = 0; dir < 2; dir++) { F3 a = {0, 0, 0}; for (int i = 0; i < w; i++) { int x = dir ? w - 1 - i : i; F3 c = mip[2][(size_t)y * w + x]; float m = fmaxf(c.x, fmaxf(c.y, c.z)); a = a * keep + c * (step3(1.2f, 4, m) * (1 - keep)); str[(size_t)y * w + x] = str[(size_t)y * w + x] + a; } }
    }
    auto soft = [&](const std::vector<F3> &m, int w, int h, float x, float y) { // a bilinear look into a small picture
      x = x * w - 0.5f; y = y * h - 0.5f;
      int a = (int)floorf(x), b = (int)floorf(y); float fx = x - a, fy = y - b;
      auto g = [&](int u, int v) { return m[(size_t)std::clamp(v, 0, h - 1) * w + std::clamp(u, 0, w - 1)]; };
      return mix3(mix3(g(a, b), g(a + 1, b), fx), mix3(g(a, b + 1), g(a + 1, b + 1), fx), fy);
    };

    // 5. the film: glow, color, curve, dark corners, grain
    std::fill(out.begin(), out.end(), 0);
    for (size_t i = 3; i < out.size(); i += 4) out[i] = 255;
    each([&](int y) {
      for (int x = 0; x < W; x++) {
        size_t k = (size_t)y * W + x;
        float u = (x + 0.5f) / W, v = (y + 0.5f) / H;
        F3 c = col[k] * F.exposure, g = {0, 0, 0};
        static const float wt[L] = {0.10f, 0.16f, 0.22f, 0.22f, 0.18f, 0.12f};
        if (F.bloom > 0) for (int l = 1; l < L; l++) g = g + soft(mip[l], mw[l], mh[l], u, v) * wt[l];
        c = c + g * F.bloom;
        if (F.streak > 0) c = c + soft(str, mw[2], mh[2], u, v) * F3{0.8f, 0.9f, 1.15f} * F.streak;
        float dx = (u - 0.5f) * 1.9f, dy = (v - 0.5f) * 1.5f, r2 = dx * dx + dy * dy;
        c = c * (1 - F.vignette * step3(0.25f, 1.5f, r2));
        c = c * F.gain;
        auto aces = [](float a) { return clampf((a * (2.51f * a + 0.03f)) / (a * (2.43f * a + 0.59f) + 0.14f)); };
        c = {aces(c.x), aces(c.y), aces(c.z)};
        float gray = 0.25f * c.x + 0.65f * c.y + 0.1f * c.z;
        c = mix3({gray, gray, gray}, c, F.saturation);
        float n = (hashi(x, y, (int)F.seed) + hashi(x + 1, y, (int)F.seed) * 0.5f - 0.75f) * F.grain * (0.35f + 0.65f * (1 - gray));
        auto end = [&](float a, float lift) { a = sqrtf(clampf(a)); a = a * 0.9f + 0.1f * clampf(a * a * (3 - 2 * a)); a += lift * (1 - a) * (1 - a) + n; a = (a - 0.5f) * F.contrast + 0.5f; return (uint8_t)clampf(a * 255 + hashi(x, y, 77) - 0.0f, 0, 255); };
        uint8_t *o = &out[k * 4];
        o[0] = end(c.x, F.lift.x); o[1] = end(c.y, F.lift.y); o[2] = end(c.z, F.lift.z);
      }
    });
  }
};
