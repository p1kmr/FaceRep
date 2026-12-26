import type { Point } from '@/constants/faceMarks';

/** Places on a plane: small helpers for the scan's look (marks.ts, parts.ts). */
export const plus = (a: Point, b: Point): Point => [a[0] + b[0], a[1] + b[1]];
export const minus = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]];
export const times = (a: Point, k: number): Point => [a[0] * k, a[1] * k];
export const middle = (...points: Point[]): Point => times(points.reduce(plus), 1 / points.length);
/** From `a` (0) to `b` (1). */
export const between = (a: Point, b: Point, share: number): Point => plus(a, times(minus(b, a), share));
export const distance = (a: Point, b: Point): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Turned around [0, 0] by `angle` (radians, clockwise on the screen). */
export const turned = ([x, y]: Point, angle: number): Point => [
  x * Math.cos(angle) - y * Math.sin(angle),
  x * Math.sin(angle) + y * Math.cos(angle),
];
