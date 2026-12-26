import { FACE_TRIANGLES, MID_MARKS, type MarkId, type MidMark, type Point, type SideMark } from '@/constants/faceMarks';

import type { FaceMarks } from './marks';

/** The lines over the face as SVG paths. */
export interface MeshPaths {
  /** Every line once. */
  lines: string;
  /** A dot on every point. */
  dots: string;
  /** The triangles in groups, each to be filled a little lighter than the one before (like a cut stone). */
  facets: string[];
}

const isMid = (name: MidMark | SideMark): name is MidMark => (MID_MARKS as readonly string[]).includes(name);

const TRIANGLES: MarkId[][] = (['L', 'R'] as const).flatMap((side) => FACE_TRIANGLES.map((t) => t.map((name): MarkId => (isMid(name) ? name : `${name}${side}`))));

const LINES: MarkId[][] = (() => {
  const lines = new Map<string, MarkId[]>();
  for (const [a, b, c] of TRIANGLES) for (const line of [[a, b], [b, c], [c, a]]) lines.set([...line].sort().join(' '), line);
  return [...lines.values()];
})();

const FACETS = 3;

const at = (p: Point) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;

/** The paths for a face's marks on the screen; `dot` is the dots' radius. */
export function meshPaths(marks: FaceMarks, dot: number): MeshPaths {
  const facets = Array.from({ length: FACETS }, () => '');
  TRIANGLES.forEach((t, i) => {
    // A fixed, uneven pattern; every fourth triangle stays clear.
    const group = (i * 7) % (FACETS + 1);
    if (group < FACETS) facets[group] += `M${at(marks[t[0]])}L${at(marks[t[1]])}L${at(marks[t[2]])}Z`;
  });
  return {
    lines: LINES.map(([a, b]) => `M${at(marks[a])}L${at(marks[b])}`).join(''),
    dots: Object.values(marks)
      .map(([x, y]) => `M${(x - dot).toFixed(1)} ${y.toFixed(1)}a${dot} ${dot} 0 1 0 ${2 * dot} 0a${dot} ${dot} 0 1 0 ${-2 * dot} 0`)
      .join(''),
    facets,
  };
}
