// Sixteen rays at a time. Plain vector extensions, so it builds with clang on Linux and on a Mac.
#pragma once
#include <cmath>
#include <cstdint>
#ifdef __AVX512F__
#include <immintrin.h>
#endif
constexpr int N = 16;
typedef float vf __attribute__((vector_size(64)));
typedef int32_t vi __attribute__((vector_size(64)));
#define LANES for (int i = 0; i < N; i++)
static inline vf V(float x) { return x - vf{}; }
static inline vi I(int x) { return x - vi{}; }
static inline vf sel(vi m, vf a, vf b) { return (vf)((m & (vi)a) | (~m & (vi)b)); }
#ifdef __AVX512F__
static inline vf vmin(vf a, vf b) { return (vf)_mm512_min_ps((__m512)a, (__m512)b); }
static inline vf vmax(vf a, vf b) { return (vf)_mm512_max_ps((__m512)a, (__m512)b); }
static inline vf vsqrt(vf a) { return (vf)_mm512_sqrt_ps((__m512)a); }
static inline vf vfloor(vf a) { return (vf)_mm512_floor_ps((__m512)a); }
static inline bool any(vi m) { return _mm512_test_epi32_mask((__m512i)m, (__m512i)m) != 0; }
#else
static inline vf vmin(vf a, vf b) { return sel(a < b, a, b); }
static inline vf vmax(vf a, vf b) { return sel(a > b, a, b); }
static inline vf vsqrt(vf a) { vf r; LANES r[i] = sqrtf(a[i]); return r; }
static inline vf vfloor(vf a) { vf r; LANES r[i] = floorf(a[i]); return r; }
static inline bool any(vi m) { int o = 0; LANES o |= m[i]; return o != 0; }
#endif
static inline vf vabs(vf a) { return (vf)((vi)a & I(0x7fffffff)); }
static inline vf clamp01(vf a) { return vmin(vmax(a, V(0)), V(1)); }
static inline vf vclamp(vf a, float lo, float hi) { return vmin(vmax(a, V(lo)), V(hi)); }
static inline vf vmix(vf a, vf b, vf k) { return a + (b - a) * k; }

struct V3 { vf x, y, z; };
static inline V3 operator+(V3 a, V3 b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; }
static inline V3 operator-(V3 a, V3 b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
static inline V3 operator*(V3 a, vf k) { return {a.x * k, a.y * k, a.z * k}; }
static inline vf dot(V3 a, V3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline vf len(V3 a) { return vsqrt(dot(a, a)); }
static inline V3 norm(V3 a) { return a * (1.0f / vsqrt(dot(a, a) + 1e-20f)); }
static inline V3 sel3(vi m, V3 a, V3 b) { return {sel(m, a.x, b.x), sel(m, a.y, b.y), sel(m, a.z, b.z)}; }
static inline V3 all3(float x, float y, float z) { return {V(x), V(y), V(z)}; }

static inline vf hash3(vi x, vi y, vi z) {
  vi h = x * 374761393 + y * 668265263 + z * 1274126177;
  h = (h ^ ((vi)((h >> 13) & 0x7ffff))) * 1103515245;
  h = h ^ ((h >> 16) & 0xffff);
  return __builtin_convertvector(h & I(0xffffff), vf) * (1.0f / 16777216.0f);
}
/** Smooth noise, 0 to 1. */
static inline vf noise(V3 p) {
  vf fx = vfloor(p.x), fy = vfloor(p.y), fz = vfloor(p.z);
  vi x = __builtin_convertvector(fx, vi), y = __builtin_convertvector(fy, vi), z = __builtin_convertvector(fz, vi);
  vf a = p.x - fx, b = p.y - fy, c = p.z - fz;
  a = a * a * (3.0f - 2.0f * a); b = b * b * (3.0f - 2.0f * b); c = c * c * (3.0f - 2.0f * c);
  vf l0 = vmix(vmix(hash3(x, y, z), hash3(x + 1, y, z), a), vmix(hash3(x, y + 1, z), hash3(x + 1, y + 1, z), a), b);
  vf l1 = vmix(vmix(hash3(x, y, z + 1), hash3(x + 1, y, z + 1), a), vmix(hash3(x, y + 1, z + 1), hash3(x + 1, y + 1, z + 1), a), b);
  return vmix(l0, l1, c);
}

struct F3 { float x, y, z; };
static inline F3 operator+(F3 a, F3 b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; }
static inline F3 operator-(F3 a, F3 b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
static inline F3 operator*(F3 a, float k) { return {a.x * k, a.y * k, a.z * k}; }
static inline F3 operator*(F3 a, F3 b) { return {a.x * b.x, a.y * b.y, a.z * b.z}; }
static inline float dot(F3 a, F3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline float len(F3 a) { return sqrtf(dot(a, a)); }
static inline F3 norm(F3 a) { return a * (1 / (len(a) + 1e-20f)); }
static inline float clampf(float x, float a = 0, float b = 1) { return x < a ? a : x > b ? b : x; }
static inline float step3(float a, float b, float x) { x = clampf((x - a) / (b - a)); return x * x * (3 - 2 * x); }
static inline F3 mix3(F3 a, F3 b, float k) { return a + (b - a) * k; }
static inline float hashi(int x, int y, int z) {
  uint32_t h = (uint32_t)x * 374761393u + (uint32_t)y * 668265263u + (uint32_t)z * 1274126177u;
  h = (h ^ (h >> 13)) * 1103515245u;
  h ^= h >> 16;
  return (h & 0xffffff) * (1.0f / 16777216.0f);
}
static inline float noise1(float px, float py, float pz) {
  float fx = floorf(px), fy = floorf(py), fz = floorf(pz), a = px - fx, b = py - fy, c = pz - fz;
  int x = (int)fx, y = (int)fy, z = (int)fz;
  a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); c = c * c * (3 - 2 * c);
  auto l = [](float u, float v, float k) { return u + (v - u) * k; };
  float p = l(l(hashi(x, y, z), hashi(x + 1, y, z), a), l(hashi(x, y + 1, z), hashi(x + 1, y + 1, z), a), b);
  float q = l(l(hashi(x, y, z + 1), hashi(x + 1, y, z + 1), a), l(hashi(x, y + 1, z + 1), hashi(x + 1, y + 1, z + 1), a), b);
  return l(p, q, c);
}
