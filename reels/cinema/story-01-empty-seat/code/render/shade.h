// What a hit looks like: patterns, pictures, light, shadow, fog.
#pragma once
#include "shapes.h"
extern Tex TEX[MAXT];

struct Look { F3 color, emit, second; float rough, f0, mirror, sheen, wrap; F3 n; F3 along = {0, 0, 0}; float strand = 0, flesh = 0, slip = 0; };

static inline F3 texel(const Tex &t, float u, float v, float &a) {
  a = 0;
  if (u < 0 || v < 0 || u >= 1 || v >= 1 || !t.w) return {0, 0, 0};
  float x = u * t.w - 0.5f, y = v * t.h - 0.5f;
  int x0 = (int)floorf(x), y0 = (int)floorf(y);
  float fx = x - x0, fy = y - y0;
  F3 s = {0, 0, 0};
  for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) {
    int xx = x0 + i, yy = y0 + j;
    if (xx < 0 || yy < 0 || xx >= t.w || yy >= t.h) continue;
    const uint8_t *q = &t.d[(yy * t.w + xx) * 4];
    float w = (i ? fx : 1 - fx) * (j ? fy : 1 - fy) * q[3] / 255.0f;
    auto lin = [](uint8_t c) { float f = c / 255.0f; return f * f * (0.7f * f + 0.3f); };
    s = s + F3{lin(q[0]), lin(q[1]), lin(q[2])} * w;
    a += w;
  }
  return a > 0 ? s * (1 / a) : s;
}
/** Checkers whose edges blur with distance, so they never flicker. */
static inline float tri(float x, float w) { auto f = [](float v) { v = v * 0.5f; return fabsf((v - floorf(v)) * 2 - 1); }; return (f(x + w * 0.5f) - f(x - w * 0.5f)) / w; }

/** p: the place in the shape's own space. foot: how wide a pixel is there. */
static inline Look material(const Mat &m, const Prim &q, F3 p, F3 n, F3 ln, F3 look, float foot) {
  Look k{m.color, m.emit, m.second, m.rough, m.f0, m.mirror, m.sheen, m.wrap, n};
  k.flesh = m.flesh;
  auto out = [&](F3 a) { return F3{a.x * q.m[0] + a.y * q.m[3] + a.z * q.m[6], a.x * q.m[1] + a.y * q.m[4] + a.z * q.m[7], a.x * q.m[2] + a.y * q.m[5] + a.z * q.m[8]}; }; // its own direction, in the world
  switch (m.pattern) {
    case 1: { // tiles on x and z, with grout
      float x = p.x / m.scale, z = p.z / m.scale, w = foot / m.scale + 0.004f, c = 0.5f + 0.5f * tri(x, w) * tri(z, w);
      int ix = (int)floorf(x), iz = (int)floorf(z);
      float v = 0.88f + 0.24f * hashi(ix, iz, 7);
      k.color = mix3(m.second, m.color, c) * mix3({v, v, v}, {1, 1, 1}, clampf(w * 2)).x;
      float gx = fabsf(x - roundf(x)), gz = fabsf(z - roundf(z)), g = 1 - step3(m.a, m.a + 0.01f + w, gx < gz ? gx : gz);
      g *= clampf(1.2f - w * 3);
      k.color = k.color * (1 - 0.65f * g);
      k.mirror *= 1 - 0.8f * g;
      k.rough += 0.3f * g + 0.10f * noise1(p.x * 0.13f, p.z * 0.13f, 3);
      break;
    }
    case 2: { // planks along z
      float x = p.x / m.scale; int ix = (int)floorf(x);
      float z = p.z / (m.scale * m.b) + hashi(ix, 3, 1) * 7; int iz = (int)floorf(z);
      float w = foot / m.scale + 0.003f, tint = hashi(ix, iz, 5);
      float gr = noise1(p.x * 1.1f / m.scale * 9, p.z / m.scale * 0.55f, tint * 40) * 0.6f + noise1(p.x / m.scale * 34, p.z / m.scale * 1.3f, tint * 90) * 0.4f;
      gr = 0.5f + (gr - 0.5f) * clampf(1.1f - w * 4);
      k.color = mix3(m.second, m.color, clampf(0.18f + 0.64f * tint * clampf(1.2f - w) + 0.36f * (gr - 0.2f)));
      float gx = fabsf(x - roundf(x)), gz = fabsf(z - roundf(z)) * m.b, g = 1 - step3(0.006f, 0.02f + w, gx < gz ? gx : gz);
      g *= clampf(1.2f - w * 3);
      k.color = k.color * (1 - 0.72f * g);
      k.mirror *= 1 - 0.8f * g;
      k.rough += 0.18f * (gr - 0.5f) + 0.2f * g;
      break;
    }
    case 3: { // bands along y; a: how much of a turn is the second color, b: wavy
      float y = p.y / m.scale + m.b * (noise1(p.x * 0.6f, p.y * 0.3f, p.z * 0.6f) - 0.5f), f = y - floorf(y), w = foot / m.scale + 0.02f;
      k.color = mix3(m.color, m.second, step3(0, w, f) * (1 - step3(m.a, m.a + w, f)));
      break;
    }
    case 4: { // stripes of a cat, over the top and the sides
      float s = p.y * 0.0f + p.z * m.a + p.x * m.b, wob = noise1(p.x * m.scale * 0.7f, p.y * m.scale * 0.7f, p.z * m.scale * 0.7f) * 1.6f;
      float f = sinf((s) * m.scale + wob * 2.2f), top = step3(m.c, m.d, ln.y);
      k.color = mix3(m.color, m.second, step3(0.35f, 0.75f, f) * top);
      break;
    }
    case 5: { // an eye: a: iris, b: pupil, c: 1 round to 0.15 a slit, d: its glow
      F3 q = norm(p);
      if (q.z < 0) {
        float r = sqrtf(q.x * q.x + q.y * q.y), w = 0.02f + foot * 0.5f / m.scale;
        float in = 1 - step3(m.a - w, m.a + w, r), px = q.x / (m.b * m.c), py = q.y / m.b, pu = sqrtf(px * px + py * py);
        F3 iris = m.color * (0.55f + 0.75f * step3(-m.a, m.a, -q.y)) * (1 - 0.55f * step3(m.a * 0.72f, m.a, r));
        iris = iris * (0.86f + 0.28f * noise1(atan2f(q.x, q.y) * 9, 1, 1));
        float black = 1 - step3(1 - w * 5, 1 + w * 5, pu);
        k.color = mix3(m.second, mix3(iris, {0.004f, 0.004f, 0.006f}, black), in);
        k.emit = iris * (m.d * in * (1 - black)) + m.second * (m.d * 0.12f * (1 - in));
      } else k.color = m.second;
      break;
    }
    case 6: { // a pill: color over y = a, second under it, a seam between
      float s = fabsf(p.y - m.a);
      k.color = p.y > m.a ? m.color : m.second;
      k.color = k.color * (0.62f + 0.38f * step3(0.0f, m.b, s));
      break;
    }
    case 7: { // cloth
      float a = noise1(p.x * m.scale, p.y * m.scale, p.z * m.scale), b = noise1(p.x * m.scale * 3.1f, p.y * m.scale * 3.1f, p.z * m.scale * 3.1f);
      k.color = mix3(m.color, m.second, clampf(0.5f + m.a * (a * 0.6f + b * 0.4f - 0.5f) * 2));
      break;
    }
    case 9: { // hair: strands that run along the lock. scale: how many, a: how deep, b: how much their colors differ, c: root darker, d: shine
      F3 T = {0, 1, 0}, side = {1, 0, 0};
      float ang, along, seed = floorf(q.freq), piece = (q.freq - seed) * 10; // which lock, and which part of it
      if (q.type == BEZIER) {
        const float *s = q.p;
        float t = 0.5f;
        { V3 w = {V(p.x), V(p.y), V(p.z)}; t = bendAt(s, w)[0]; }
        float u = 1 - t;
        F3 c = {2 * u * t * s[0] + t * t * s[3], 2 * u * t * s[1] + t * t * s[4], 2 * u * t * s[2] + t * t * s[5]};
        T = norm(F3{2 * u * s[0] + 2 * t * (s[3] - s[0]), 2 * u * s[1] + 2 * t * (s[4] - s[1]), 2 * u * s[2] + 2 * t * (s[5] - s[2])});
        side = norm(F3{T.y, -T.x, 0});
        F3 v = p - c, up = {side.y * T.z - side.z * T.y, side.z * T.x - side.x * T.z, side.x * T.y - side.y * T.x};
        ang = atan2f(dot(v, up) * fmaxf(1, s[9]), dot(v, side));
        float half2 = roundf(piece * 2) * 0.5f; along = half2 == floorf(half2) ? t : t * 0.5f; along += half2;
      } else {
        // a cap of hair: strands run down from its crown
        float h = sqrtf(p.x * p.x + p.z * p.z) + 1e-3f;
        ang = atan2f(p.x, p.z) * 4; along = p.y * 0.12f;
        side = {p.z / h, 0, -p.x / h};
        T = norm(F3{p.x * ln.y, -h * 0.9f, p.z * ln.y});
      }
      float fine = clampf(1.35f - foot * m.scale * 0.32f), a1 = noise1(ang * m.scale * 0.5f + seed * 1.7f, along * 0.5f, seed), a2 = noise1(ang * m.scale * 1.7f, along * 0.9f, seed + 9);
      float st = 0.5f + ((a1 - 0.5f) * 0.75f + (a2 - 0.5f) * 0.6f) * fine;
      k.color = mix3(m.color, m.second, clampf(0.5f + (st - 0.5f) * 2 * m.b));
      if (m.c > 0 && q.type == BEZIER) k.color = k.color * (1 - m.c * (1 - step3(0, 0.55f, along)));
      F3 ws = out(side);
      k.n = norm(n + ws * ((st - 0.5f) * 2.2f * m.a));
      k.along = norm(out(T));
      k.strand = m.d * (0.55f + 0.9f * st);
      k.slip = (noise1(ang * m.scale * 1.1f + seed * 3.3f, along * 0.35f, seed + 4) - 0.5f) * 0.9f + (st - 0.5f) * 0.35f; // every strand shines at its own place, so the shine breaks into streaks
      break;
    }
    case 10: { // an eye that is wet and deep. color: iris round the pupil, second: iris at its edge, a: iris size, b: pupil in it, c: white's shade, d: veins of light
      F3 e = norm(p);
      float r = sqrtf(e.x * e.x + e.y * e.y), w = 0.012f + foot * 0.35f / fmaxf(q.p[0], 0.1f);
      F3 white = mix3(F3{0.90f, 0.885f, 0.87f}, F3{0.80f, 0.60f, 0.55f}, step3(0.62f, 1.0f, r) * 0.7f) * m.c;
      if (e.z >= 0) { k.color = white; k.emit = white * m.emit.x; break; }
      // the iris lies a little behind the clear front, so it slides when we look from the side
      float eta = 1 / 1.34f, ci = -dot(e, look), kk = 1 - eta * eta * (1 - ci * ci);
      F3 bent = look * eta + e * (eta * ci - sqrtf(fmaxf(kk, 0)));
      float zc = sqrtf(1 - m.a * m.a) - 0.13f, s = bent.z > 0.05f ? (-zc - e.z) / bent.z : 0;
      float x = e.x + bent.x * s, y = e.y + bent.y * s, ir = sqrtf(x * x + y * y) / m.a;
      float in = 1 - step3(m.a - w * 1.5f, m.a + w * 1.5f, r);
      float an = atan2f(x, y), fib = noise1(an * 9 + 20, ir * 1.2f, 1) * 0.6f + noise1(an * 23 + 50, ir * 2.0f, 5) * 0.4f;
      F3 iris = mix3(m.color, m.second, step3(m.b * 0.9f, 0.98f, ir));
      iris = iris * (0.62f + 0.85f * fib * m.d + 0.45f * (1 - m.d));
      iris = iris * (0.55f + 0.95f * step3(-0.7f, 0.8f, -y / m.a)); // light gathers at its lower edge
      iris = iris * (1 - 0.82f * step3(0.78f, 1.02f, ir));
      iris = iris + m.color * (0.35f * (1 - step3(0.0f, 0.16f, fabsf(ir - m.b - 0.13f))));
      float black = 1 - step3(m.b - 0.05f - w * 2, m.b + 0.05f + w * 2, ir);
      iris = mix3(iris, {0.003f, 0.003f, 0.005f}, black);
      white = white * (1 - 0.35f * (1 - step3(m.a, m.a + 0.12f, r)));
      k.color = mix3(white, iris, in);
      k.emit = k.color * m.emit.x; // an eye always finds a little light
      break;
    }
    case 11: { // knitted ribs along y. scale: how wide, a: how deep; round a ring they run across it
      float t = q.type == TORUS ? atan2f(p.x, p.y) * q.p[0] : q.type == BOX ? p.x : atan2f(p.x, p.z) * 5.0f;
      float w = foot / m.scale, f = sinf(t / m.scale * 6.2831853f), deep = m.a * clampf(1.3f - w * 2.2f);
      F3 side = q.type == TORUS ? norm(F3{p.y, -p.x, 0}) : q.type == BOX ? F3{1, 0, 0} : norm(F3{p.z, 0, -p.x});
      k.color = mix3(m.color, m.second, (0.5f - 0.5f * cosf(t / m.scale * 6.2831853f)) * clampf(1.3f - w * 2.2f) * 0.8f);
      k.n = norm(n + out(side) * (f * deep));
      break;
    }
    case 8: { // wallpaper: wide soft stripes on x
      float x = p.x / m.scale, w = foot / m.scale + 0.02f, f = x - floorf(x);
      k.color = mix3(m.color, m.second, step3(0, w, f) * (1 - step3(0.5f, 0.5f + w, f)));
      break;
    }
  }
  if (m.bump > 0) {
    float f = m.bumpFreq, a = m.bump * clampf(1.4f - foot * f * 0.8f);
    if (a > 0) k.n = norm(n + F3{noise1(p.x * f, p.y * f, p.z * f) - 0.5f, noise1(p.x * f + 31, p.y * f, p.z * f) - 0.5f, noise1(p.x * f, p.y * f + 57, p.z * f) - 0.5f} * a);
  }
  if (m.tex >= 0 && m.texMode < 4) {
    float u = -1, v = -1, a;
    if (m.texMode == 1 && p.z < 0) { u = (p.x - m.rect[0]) / m.rect[2]; v = 1 - (p.y - m.rect[1]) / m.rect[3]; }
    if (m.texMode == 2) { u = (atan2f(p.x, -p.z) - m.rect[0]) / m.rect[2]; v = 1 - (p.y - m.rect[1]) / m.rect[3]; }
    if (m.texMode == 3) { u = (p.x - m.rect[0]) / m.rect[2]; v = 1 - (p.z - m.rect[1]) / m.rect[3]; }
    F3 c = texel(TEX[m.tex], u, v, a);
    if (a > 0) {
      k.color = mix3(k.color, c, a);
      k.emit = mix3(k.emit, c * m.texEmit, a);
    }
  }
  return k;
}

/** What shines from far away in direction d: the light of the sky and the floor, and the window. */
static inline F3 around(const Frame &F, F3 d, float rough) {
  float up = d.y * 0.5f + 0.5f;
  F3 c = mix3(F.ground, F.sky, up * up * (3 - 2 * up));
  float z = dot(d, F.boxDir);
  if (z > 0.05f && F.boxW > 0) {
    float x = dot(d, F.boxRight) / z / F.boxW, y = dot(d, F.boxUp) / z / F.boxH, s = 0.06f + rough * 1.6f;
    float in = (1 - step3(1 - s, 1 + s, fabsf(x))) * (1 - step3(1 - s, 1 + s, fabsf(y)));
    float bar = clampf(1 - rough * 6);
    in *= 1 - bar * (1 - step3(0.05f, 0.09f, fabsf(x))) * 0.9f;
    in *= 1 - bar * (1 - step3(0.05f, 0.09f, fabsf(y))) * 0.9f;
    c = c + F.boxColor * (in / (1 + rough * rough * 14));
  }
  return c;
}
/** How much sun comes through the windows at p: 0 to 1. */
static inline float sunAt(const Frame &F, F3 p) {
  if (F.beams.empty()) return 1;
  float u = dot(p, F.sunU), v = dot(p, F.sunV), b = 0;
  for (const Beam &r : F.beams) {
    float s = r.soft, a = step3(r.u0 - s, r.u0 + s, u) * (1 - step3(r.u1 - s, r.u1 + s, u)) * step3(r.v0 - s, r.v0 + s, v) * (1 - step3(r.v1 - s, r.v1 + s, v)) * r.gain;
    b = b > a ? b : a;
  }
  return b;
}
static inline float falloff(const Light &l, float d) {
  float a = d / l.range, b = d / l.ref;
  if (a >= 1) return 0;
  a *= a; a = 1 - a * a;
  return a * a / (1 + b * b);
}

/** Light that the air itself sends to the eye, along ro + rd * t for `far`. */
static inline F3 air(const Frame &F, F3 ro, F3 rd, float far) {
  F3 s = {0, 0, 0};
  for (const Light &l : F.lights) {
    if (l.haze <= 0 || !l.type) continue;
    F3 v = l.pos - ro;
    float b = dot(v, rd), h2 = dot(v, v) - b * b, end = far < l.range * 3 + b ? far : l.range * 3 + b;
    if (h2 > l.range * l.range) continue;
    if (l.type == 1) {
      float q = sqrtf(l.ref * l.ref + (h2 > 0 ? h2 : 0)), i = l.ref * l.ref / q * (atanf((end - b) / q) - atanf(-b / q));
      float a = 1 - h2 / (l.range * l.range);
      s = s + l.color * (l.haze * (i > 0 ? i : 0) * a * a * 0.01f);
    } else {
      float t0 = b - l.range > 0 ? b - l.range : 0, t1 = b + l.range < far ? b + l.range : far;
      if (t1 <= t0) continue;
      const int K = 14;
      float dt = (t1 - t0) / K, sum = 0;
      for (int i = 0; i < K; i++) {
        F3 p = ro + rd * (t0 + (i + 0.5f) * dt), d = p - l.pos;
        float r = len(d), c = dot(d, l.dir) / (r + 1e-4f);
        if (c < l.outer) continue;
        float dust = 0.55f + 0.9f * noise1(p.x * 0.09f + F.time * 0.3f, p.y * 0.12f, p.z * 0.09f - F.time * 0.2f);
        sum += falloff(l, r) * step3(l.outer, l.inner, c) * dust;
      }
      s = s + l.color * (l.haze * sum * dt * 0.01f);
    }
  }
  if (F.beamHaze > 0) for (const Light &l : F.lights) { // the sun through the windows: a beam is a long box along the sun
    if (l.type || !l.cookie) continue;
    float du = dot(rd, F.sunU), dv = dot(rd, F.sunV), ou = dot(ro, F.sunU), ov = dot(ro, F.sunV), total = 0;
    for (const Beam &r : F.beams) {
      float a0 = (r.u0 - ou) / du, a1 = (r.u1 - ou) / du, b0 = (r.v0 - ov) / dv, b1 = (r.v1 - ov) / dv;
      if (a0 > a1) { float x = a0; a0 = a1; a1 = x; }
      if (b0 > b1) { float x = b0; b0 = b1; b1 = x; }
      float t0 = fmaxf(0, fmaxf(a0, b0)), t1 = fminf(far, fminf(a1, b1));
      if (t1 <= t0) continue;
      float n = 0;
      for (int i = 0; i < 3; i++) { F3 p = ro + rd * (t0 + (t1 - t0) * (i + 0.5f) / 3); n += 0.45f + 1.1f * noise1(p.x * 0.02f, p.y * 0.024f + F.time * 0.1f, p.z * 0.02f + F.time * 0.07f); }
      float w = t1 - t0, soft = clampf(w / (r.soft * 6 + 1));
      total += w * n / 3 * r.gain * soft;
    }
    float g = dot(rd, l.dir), phase = 0.35f + 0.9f * powf(clampf(0.5f - 0.5f * g), 3);
    s = s + l.color * (F.beamHaze * total * phase * 0.01f);
  }
  return s;
}
static inline F3 fogged(const Frame &F, F3 c, F3 ro, F3 rd, float t) {
  if (F.fogDensity > 0) {
    float y = ro.y + rd.y * t * 0.5f, k = F.fogFall > 0 ? expf(-fmaxf(0, y - F.fogFloor) / F.fogFall) : 1;
    c = mix3(F.fog, c, expf(-F.fogDensity * k * t));
  }
  return c + air(F, ro, rd, t);
}
