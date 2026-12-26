// The film's renderer: reads frames from film/engine/render3d.mjs on stdin, writes finished RGBA pictures to stdout.
//   clang++ -O3 -march=native -ffast-math -std=c++20 -pthread march.cpp -o march
#include <atomic>
#include <chrono>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <thread>
#include "post.h"
#include "hair.h"
#include "trace.h"
Tex TEX[MAXT];
HairSet HAIRS[MAXH];

template <class T> static bool get(T *p, size_t n) { return fread(p, sizeof(T), n, stdin) == n; }
static std::vector<float> buf;
static const float *cur;
static float f1() { return *cur++; }
static F3 f3() { F3 a = {cur[0], cur[1], cur[2]}; cur += 3; return a; }

static Prim prim() {
  Prim q; q.type = (int)f1(); q.op = (int)f1(); q.group = (int)f1(); q.mat = (int)f1(); q.k = f1();
  for (float &x : q.m) x = f1(); for (float &x : q.o) x = f1(); for (float &x : q.p) x = f1();
  q.r = f1(); q.c = f3(); q.disp = f1(); q.freq = f1(); for (float &x : q.pm) x = f1(); for (float &x : q.po) x = f1(); q.ghost = (int)f1(); q.tight = f1();
  return q;
}
static Cam camera() { Cam c; c.pos = f3(); c.right = f3(); c.up = f3(); c.fwd = f3(); c.f = f1(); return c; }
static Frame frame() {
  Frame F; F.W = (int)f1(); F.H = (int)f1(); F.y0 = (int)f1(); F.y1 = (int)f1(); F.cam = camera(); F.was = camera();
  F.focus = f1(); F.lens = f1(); F.shutter = f1(); F.sky = f3(); F.ground = f3(); F.back = f3(); F.backTop = f3(); F.ao = f1();
  F.fog = f3(); F.fogDensity = f1(); F.fogFloor = f1(); F.fogFall = f1();
  F.paint = f1(); F.ink = f1();
  F.exposure = f1(); F.bloom = f1(); F.streak = f1(); F.vignette = f1(); F.grain = f1(); F.saturation = f1(); F.lift = f3(); F.gain = f3(); F.seed = f1(); F.contrast = f1();
  F.boxDir = f3(); F.boxRight = f3(); F.boxUp = f3(); F.boxColor = f3(); F.boxW = f1(); F.boxH = f1();
  F.sunU = f3(); F.sunV = f3(); F.beamHaze = f1(); F.time = f1(); F.quality = (int)f1();
  int np = (int)f1(), nq = (int)f1(), ng = (int)f1(), nm = (int)f1(), nl = (int)f1(), nb = (int)f1(), ns = (int)f1(), nh = (int)f1(), nw = (int)f1();
  for (int i = 0; i < np; i++) F.prims.push_back(prim());
  for (int i = 0; i < nq; i++) F.quads.push_back(prim());
  for (int i = 0; i < ng; i++) F.glass.push_back(prim());
  for (int i = 0; i < nm; i++) {
    Mat m; m.pattern = (int)f1(); m.scale = f1(); m.a = f1(); m.b = f1(); m.color = f3(); m.second = f3(); m.rough = f1(); m.f0 = f1(); m.mirror = f1(); m.emit = f3(); m.sheen = f1(); m.wrap = f1(); m.bump = f1(); m.bumpFreq = f1();
    m.tex = (int)f1(); m.texMode = (int)f1(); for (float &x : m.rect) x = f1(); m.texEmit = f1(); m.c = f1(); m.d = f1(); m.melt = f1(); m.weight = f1(); m.flesh = f1(); m.space = (int)f1(); m.ink = f1();
    F.mats.push_back(m);
  }
  for (int i = 0; i < nl; i++) { Light l; l.type = (int)f1(); l.shadow = (int)f1(); l.cookie = (int)f1(); l.pos = f3(); l.dir = f3(); l.color = f3(); l.ref = f1(); l.range = f1(); l.inner = f1(); l.outer = f1(); l.soft = f1(); l.haze = f1(); F.lights.push_back(l); }
  for (int i = 0; i < nb; i++) { Beam b; b.u0 = f1(); b.u1 = f1(); b.v0 = f1(); b.v1 = f1(); b.soft = f1(); b.gain = f1(); F.beams.push_back(b); }
  for (int i = 0; i < ns; i++) { Sprite s; s.pos = f3(); s.prev = f3(); s.r = f1(); s.color = f3(); s.alpha = f1(); s.soft = f1(); s.kind = (int)f1(); F.sprites.push_back(s); }
  for (int i = 0; i < nh; i++) { Space s; for (float &x : s.m) x = f1(); for (float &x : s.o) x = f1(); F.spaces.push_back(s); }
  for (int i = 0; i < nw; i++) { Wig w; w.set = (int)f1(); for (float &x : w.R) x = f1(); for (float &x : w.o) x = f1(); for (float &x : w.pR) x = f1(); for (float &x : w.po) x = f1(); w.k = f1(); w.root = f3(); w.tip = f3(); w.shineA = f3(); w.shineB = f3(); w.shine = f1(); w.wideK = f1(); F.wigs.push_back(w); }
  return F;
}

static void parallel(int n, const auto &fn) {
  static const int T = getenv("THREADS") ? atoi(getenv("THREADS")) : (int)std::thread::hardware_concurrency();
  std::atomic<int> next{0};
  std::vector<std::thread> crew;
  for (int i = 0; i < T; i++) crew.emplace_back([&] { for (int k; (k = next++) < n;) fn(k); });
  for (auto &t : crew) t.join();
}

constexpr int TILE = 16, BLOCK = 64;

static void march(const Frame &F, Picture &P) {
  Balls balls; balls.fill(F);
  Tracer T{F, balls};
  const int W = F.W, H = F.H;
  const float pix = 1 / (F.cam.f * H);
  P.size(W, H);
  auto ray = [&](float x, float y) { return norm(F.cam.fwd + F.cam.right * ((x - W * 0.5f) * pix) + F.cam.up * ((H * 0.5f - y) * pix)); };
  const int bx = (W + BLOCK - 1) / BLOCK, by = (F.y1 - F.y0 + BLOCK - 1) / BLOCK;
  struct Kept { std::vector<uint16_t> id, mask; };
  std::vector<Kept> kept(bx * by);
  parallel(bx * by, [&](int b) {
    static thread_local List coarse, l;
    const int X = b % bx * BLOCK, Y = F.y0 + b / bx * BLOCK;
    F3 ax = ray(X + BLOCK / 2, Y + BLOCK / 2);
    float lo = 1;
    for (int i = 0; i < 4; i++) lo = fminf(lo, dot(ax, ray(X + (i & 1) * BLOCK, Y + (i >> 1) * BLOCK)));
    balls.along(F, coarse, F.cam.pos, 0.01f, ax, 6000, sqrtf(1 - lo * lo) / lo * 1.02f, false);
    // which of them each of the 16 small tiles can see: a cone marched on every shape
    V3 td; vf tan;
    for (int i = 0; i < N; i++) {
      float x = X + (i % 4) * TILE, y = Y + (i / 4) * TILE; F3 d = ray(x + TILE / 2, y + TILE / 2);
      td.x[i] = d.x; td.y[i] = d.y; td.z[i] = d.z;
      float c = 1; for (int j = 0; j < 4; j++) c = fminf(c, dot(d, ray(x - 1 + (j & 1) * (TILE + 2), y - 1 + (j >> 1) * (TILE + 2))));
      tan[i] = sqrtf(1 - c * c) / c;
    }
    V3 ro = all3(F.cam.pos.x, F.cam.pos.y, F.cam.pos.z);
    static thread_local uint16_t mask[MAXP];
    for (int n = 0; n < coarse.n; n++) {
      const Prim &q = F.prims[coarse.id[n]];
      vf t = V(0); vi in = I(0), live = I(-1);
      float far = len(q.c - F.cam.pos) + q.r + 1, pad = q.k + (q.mat >= 0 ? F.mats[q.mat].melt * 0.8f : 0) + q.disp * 1.2f + 0.02f;
      for (int s = 0; s < 40 && any(live); s++) {
        vf d = shapeDist(q, ro + td * t) - pad, w = d - t * tan;
        vi h = live & (w <= 0.004f * t + 0.002f);
        in |= h; live &= ~h;
        t = t + vmax(w * 0.95f / (1.0f + tan), 0.002f + t * 0.002f);
        live &= t < far;
      }
      in |= live;
      mask[n] = 0; LANES if (in[i]) mask[n] |= 1 << i;
    }
    for (int s = 0; s < N; s++) {
      const int x0 = X + (s % 4) * TILE, y0 = Y + (s / 4) * TILE;
      if (x0 >= W || y0 >= F.y1) continue;
      l.n = 0;
      for (int n = 0; n < coarse.n; n++) if (mask[n] >> s & 1) l.id[l.n++] = coarse.id[n];
      Hit16 h;
      for (int py = y0; py < y0 + TILE && py < F.y1; py += 4) for (int px = x0; px < x0 + TILE && px < W; px += 4) {
        V3 rd; vi on;
        LANES { int x = px + i % 4, y = py + i / 4; F3 d = ray(x + 0.5f, y + 0.5f); rd.x[i] = d.x; rd.y[i] = d.y; rd.z[i] = d.z; on[i] = x < W && y < F.y1 ? -1 : 0; }
        T.eye(ro, rd, on, l, pix, h);
        LANES if (on[i]) P.put(px + i % 4, py + i / 4, h.col[i], h.depth[i], h.vel[i], h.id[i], h.n[i]);
      }
    }
    if (F.quality > 0) { kept[b].id.assign(coarse.id, coarse.id + coarse.n); kept[b].mask.assign(mask, mask + coarse.n); }
  });
  if (F.quality < 1) return;
  // edges again, with 8 (or 4) rays a pixel instead of one
  P.two = P.col;
  const int K = F.quality > 1 ? 8 : 4;
  static const float at[8][2] = {{.0625f, .4375f}, {.5625f, .0625f}, {.9375f, .5625f}, {.4375f, .9375f}, {.3125f, .1875f}, {.8125f, .3125f}, {.6875f, .8125f}, {.1875f, .6875f}};
  static const float at4[4][2] = {{.375f, .125f}, {.875f, .375f}, {.625f, .875f}, {.125f, .625f}};
  parallel(bx * by, [&](int b) {
    static thread_local List l;
    const int X = b % bx * BLOCK, Y = F.y0 + b / bx * BLOCK;
    V3 ro = all3(F.cam.pos.x, F.cam.pos.y, F.cam.pos.z);
    for (int s = 0; s < N; s++) {
      const int x0 = X + (s % 4) * TILE, y0 = Y + (s / 4) * TILE;
      if (x0 >= W || y0 >= F.y1) continue;
      int px[TILE * TILE], py[TILE * TILE], n = 0;
      for (int y = y0; y < y0 + TILE && y < F.y1; y++) for (int x = x0; x < x0 + TILE && x < W; x++) if (P.edge(x, y, F.y0, F.y1, F.exposure)) (px[n] = x, py[n++] = y);
      if (!n) continue;
      l.n = 0;
      for (size_t k = 0; k < kept[b].id.size(); k++) if (kept[b].mask[k] >> s & 1) l.id[l.n++] = kept[b].id[k];
      Hit16 h;
      F3 sum[TILE * TILE] = {}; static thread_local float ray1[TILE * TILE][8]; static thread_local F3 ray2[TILE * TILE][8];
      for (int a = 0; a < n * K; a += N) {
        V3 rd; vi on;
        LANES { int j = a + i; bool ok = j < n * K; int p = ok ? j / K : 0, q = j % K; const float *o = K == 8 ? at[q] : at4[q]; F3 d = ray(px[p] + o[0], py[p] + o[1]); rd.x[i] = d.x; rd.y[i] = d.y; rd.z[i] = d.z; on[i] = ok ? -1 : 0; }
        T.eye(ro, rd, on, l, pix, h);
        LANES if (on[i]) { F3 c = squash(F3{h.col[i][0], h.col[i][1], h.col[i][2]} * F.exposure); sum[(a + i) / K] = sum[(a + i) / K] + c; ray1[(a + i) / K][(a + i) % K] = h.depth[i]; ray2[(a + i) / K][(a + i) % K] = c; }
      }
      for (int i = 0; i < n; i++) {
        P.set(px[i], py[i], stretch(sum[i] * (1.0f / K)) * (1 / F.exposure));
        if (F.wigs.empty()) continue;
        float m = 1e9f; for (int j = 0; j < K; j++) m = fminf(m, ray1[i][j]);
        int f = 0; F3 c = {0, 0, 0}; for (int j = 0; j < K; j++) if (ray1[i][j] > m + 1.6f) { f++; c = c + ray2[i][j]; }
        size_t k = (size_t)py[i] * W + px[i]; P.share[k] = f / (float)K; P.front[k] = m; P.behind[k] = c * (1.0f / K);
      }
    }
  });
  std::swap(P.col, P.two);
}

static void render(const Frame &F, Picture &P) {
  march(F, P);
  if (!F.wigs.empty()) comb(F, F.wigs, P, [](int k, const auto &fn) { parallel(k, fn); });
}

int main() {
  setvbuf(stdin, nullptr, _IOFBF, 1 << 20);
  const bool talk = getenv("TIMES");
  Picture P;
  for (;;) {
    char tag[4];
    if (!get(tag, 4)) return 0;
    if (!memcmp(tag, "TEXR", 4)) { int32_t v[3]; if (!get(v, 3)) return 1; Tex &t = TEX[v[0]]; t.w = v[1]; t.h = v[2]; t.d.resize((size_t)v[1] * v[2] * 4); if (!get(t.d.data(), t.d.size())) return 1; continue; }
    if (!memcmp(tag, "HAIR", 4)) {
      int32_t v[4]; if (!get(v, 4)) return 1;
      HairSet &h = HAIRS[v[0]]; h.n = v[1]; h.P = v[2]; h.cloudy = v[3]; h.pos.resize((size_t)v[1] * v[2] * 3); h.wide.resize(v[1]); h.tint.resize(v[1]);
      if (!get(h.pos.data(), h.pos.size()) || !get(h.wide.data(), h.wide.size()) || !get(h.tint.data(), h.tint.size())) return 1;
      h.grow(); continue;
    }
    int32_t n; if (!get(&n, 1)) return 1;
    buf.resize(n); if (!get(buf.data(), n)) return 1;
    cur = buf.data();
    Frame F = frame();
    if (cur != buf.data() + n) { fprintf(stderr, "frame: read %ld of %d numbers\n", (long)(cur - buf.data()), n); return 1; }
    auto a = std::chrono::steady_clock::now();
    render(F, P);
    auto b = std::chrono::steady_clock::now();
    P.finish(F, [](int k, const auto &fn) { parallel(k, fn); });
    auto c = std::chrono::steady_clock::now();
    if (talk) fprintf(stderr, "rays %.0f ms, finish %.0f ms, %zu shapes, %d points mended\n", std::chrono::duration<double, std::milli>(b - a).count(), std::chrono::duration<double, std::milli>(c - b).count(), F.prims.size(), P.mended);
    P.mended = 0;
    fwrite(P.out.data(), 1, P.out.size(), stdout);
    fflush(stdout);
  }
}
