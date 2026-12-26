import { SCAN_OVAL } from '@/constants/faceScan';

import type { Size } from './place';

/** The oval in front of the camera, on the screen. */
export interface Oval {
  x: number;
  y: number;
  radiusX: number;
  radiusY: number;
}

export function scanOval(screen: Size): Oval {
  const radiusX = (screen.width * SCAN_OVAL.width) / 2;
  return { x: screen.width / 2, y: screen.height * SCAN_OVAL.centerY, radiusX, radiusY: radiusX * SCAN_OVAL.ratio };
}

/** The oval as a path that starts at the top and goes clockwise, so the ring fills from the top. */
export const ovalPath = (cx: number, cy: number, rx: number, ry: number) =>
  `M ${cx} ${cy - ry} A ${rx} ${ry} 0 1 1 ${cx} ${cy + ry} A ${rx} ${ry} 0 1 1 ${cx} ${cy - ry} Z`;

/** Ramanujan's formula for the perimeter of an ellipse. */
export const perimeter = (rx: number, ry: number) => Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));

/**
 * Lines around a ball as wide as the circle (radius `r`, its middle at [r, r]): seen from the front they bend like lines
 * over a face. One SVG path.
 */
export function ballGrid(r: number): string {
  let d = '';
  for (const share of [0.22, 0.45, 0.67, 0.86]) d += `M${r} 0A${(r * share).toFixed(1)} ${r} 0 0 1 ${r} ${2 * r}A${(r * share).toFixed(1)} ${r} 0 0 1 ${r} 0`;
  d += `M${r} 0V${2 * r}`;
  for (let i = -6; i <= 6; i++) {
    const y = (i / 7) * r;
    const x = Math.sqrt(r * r - y * y);
    // The further from the middle, the more a line bends, away from it.
    d += `M${(r - x).toFixed(1)} ${(r + y).toFixed(1)}Q${r} ${(r + y * 1.26).toFixed(1)} ${(r + x).toFixed(1)} ${(r + y).toFixed(1)}`;
  }
  return d;
}
