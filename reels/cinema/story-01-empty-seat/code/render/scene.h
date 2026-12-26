// What a frame is made of. film/engine/scene.js writes exactly these numbers, in this order.
#pragma once
#include <vector>
#include "simd.h"

enum { SPHERE = 1, ELLIPSOID, BOX, CONE, CYLINDER, TORUS, DOME, FRUSTUM, BEZIER };
constexpr int NP = 10, MAXP = 6000, MAXQ = 48, MAXL = 12, MAXM = 512, MAXG = 3, MAXB = 40, MAXT = 64;

struct Prim {
  int type, op, group, mat; // op 0: joined, 1: cut out
  float k;                  // how softly it melts into its group
  float m[9], o[3];         // world to its own space: m * (p - o)
  float p[NP];              // its sizes
  float r;                  // a ball that holds it, round o + c
  F3 c;
  float disp, freq;         // fluff
  float pm[9], po[3];       // where it was a moment ago, for motion blur
  int ghost;                // 1: throws no shadow
  float tight;              // the ball that just holds it, without the room for melting
};
struct Mat {
  int pattern; float scale, a, b; F3 color, second; float rough, f0, mirror; F3 emit; float sheen, wrap, bump, bumpFreq;
  int tex, texMode; float rect[4], texEmit, c, d;
  float melt, weight; // how far its color runs into its neighbors in a group, and how strongly
  float flesh;        // 1: skin, light goes into it and comes out red
  int space;          // whose head a painted skin belongs to
  float ink;          // 1: small and fine, painted with a small brush
};
struct Space { float m[9], o[3]; };
struct Light { int type, shadow, cookie; F3 pos, dir, color; float ref, range, inner, outer, soft, haze; };
struct Beam { float u0, u1, v0, v1, soft, gain; };
struct Sprite { F3 pos, prev; float r; F3 color; float alpha, soft; int kind; }; // kind 0: adds light, 1: covers (smoke)
struct Cam { F3 pos, right, up, fwd; float f; };
struct Tex { int w = 0, h = 0; std::vector<uint8_t> d; };

/** One head's hair in a frame: which strands, where the head is and was, and what the hair is made of. */
struct Wig { int set; float R[9], o[3], pR[9], po[3], k; F3 root, tip, shineA, shineB; float shine, wideK; };


struct Frame {
  int W, H, y0, y1;
  Cam cam, was;
  float focus, lens, shutter;
  F3 sky, ground, back, backTop; // light from above and below; what is behind everything
  float ao;
  F3 fog; float fogDensity, fogFloor, fogFall;
  float paint, ink; // 0: a camera took it; 1: a brush did. ink: how strong the drawn lines are
  float exposure, bloom, streak, vignette, grain, saturation; F3 lift, gain; float seed, contrast;
  F3 boxDir, boxRight, boxUp, boxColor; float boxW, boxH; // a window that shines in everything glossy
  F3 sunU, sunV; float beamHaze, time;
  int quality;
  std::vector<Prim> prims, quads, glass;
  std::vector<Mat> mats;
  std::vector<Light> lights;
  std::vector<Beam> beams;
  std::vector<Sprite> sprites;
  std::vector<Space> spaces;
  std::vector<Wig> wigs;
};
