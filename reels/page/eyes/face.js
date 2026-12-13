// The close-up face of 017-hunter-eyes, drawn in code (reels/page/eyes): the forehead, both brows, both eyes and the
// top of the nose fill the frame, the hair across the top. One face all through: only its muscles move (brows up,
// lower lids up, a squint, a blink). Face units: the eye line is y 0, x 0 between the eyes; the eyes span x ±105
// to ±468, the brows sit low at about y -140, the hairline at -560, the nose tip at 440.
//   face(c, cam, o): cam is explain.js's camera ({ fx, fy, k }). o: brow, squinch, squint, blink, look, phone
//   (eye.js), pluck, stray (brows.js), lines (0-1, the forehead's lines: as brow if left out), red (0-1, those lines
//   glow red), frown (0-1, the two lines between the brows).

import { camera } from '/page/explain.js';
import { LINE, ctx, fill, stroke, use } from '/page/bust/pen.js';
import { brows } from './brows.js';
import { eye } from './eye.js';

export const SKIN = { base: '#D9A07C', light: '#EDBD97', shade: '#B97C5C', deep: '#8E553C', blush: '#DE8E78' };
const HAIR = '#1F140E';

// A soft round glow (or shade) of colour rgb, as an ellipse rx by ry, alpha a in the middle.
function glow(x, y, rx, ry, rgb, a) {
  const G = ctx();
  G.save();
  G.translate(x, y);
  G.scale(1, ry / rx);
  const g = G.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, `rgba(${rgb}, ${a})`);
  g.addColorStop(0.55, `rgba(${rgb}, ${a * 0.45})`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  G.fillStyle = g;
  G.fillRect(-rx, -rx, rx * 2, rx * 2);
  G.restore();
}

function skin() {
  const G = ctx(), g = G.createRadialGradient(0, -160, 60, 0, -160, 980);
  g.addColorStop(0, SKIN.light);
  g.addColorStop(0.5, SKIN.base);
  g.addColorStop(1, '#A0664A');
  G.fillStyle = g;
  G.fillRect(-1400, -1800, 2800, 3600);
  glow(0, -380, 340, 230, '248, 214, 180', 0.45); // the forehead catches the light
  for (const s of [-1, 1]) {
    glow(s * 330, 200, 230, 190, '222, 142, 120', 0.22); // cheeks
    glow(s * 292, -72, 290, 92, '110, 55, 36', 0.5); // the socket under the brow: deep-set eyes
    glow(s * 96, -10, 95, 85, '110, 55, 36', 0.38); // inner corners, beside the bridge of the nose
    glow(s * 520, -40, 120, 200, '118, 60, 40', 0.22); // temples
  }
  const side = G.createLinearGradient(-700, 0, 700, 0); // the light from the left: the right side a touch darker
  side.addColorStop(0, 'rgba(255, 226, 196, 0.08)');
  side.addColorStop(1, 'rgba(80, 40, 26, 0.18)');
  G.fillStyle = side;
  G.fillRect(-1400, -1800, 2800, 3600);
}

function hair() {
  const G = ctx(), g = G.createLinearGradient(0, -620, 0, -470); // the hair's shadow on the forehead, under the hair
  g.addColorStop(0, 'rgba(70, 36, 22, 0.4)');
  g.addColorStop(1, 'rgba(70, 36, 22, 0)');
  G.fillStyle = g;
  G.fillRect(-1400, -700, 2800, 230);
  fill('M -1400 -540 L -560 -540 Q -480 -616 -400 -606 Q -200 -584 0 -574 Q 200 -584 400 -606 Q 480 -616 560 -540 L 1400 -540 L 1400 -1900 L -1400 -1900 Z', HAIR);
  glow(-160, -760, 520, 160, '92, 64, 46', 0.5); // a soft shine on the hair
}

// The forehead's lines when the brows are up (dark with a light edge), glowing red when red > 0.
function forehead(o) {
  const a = o.lines ?? o.brow ?? 0, red = o.red ?? 0;
  if (a > 0.01) {
    [[-262, 330], [-312, 300], [-362, 250], [-410, 170]].forEach(([y, w]) => {
      const d = `M ${-w} ${y} C ${-w / 2} ${y - 14}, ${-w / 6} ${y + 8}, 0 ${y - 2} C ${w / 6} ${y - 12}, ${w / 2} ${y + 10}, ${w} ${y - 4}`;
      stroke(d, 5, SKIN.deep, 0.55 * a);
      const G = ctx();
      G.save();
      G.translate(0, 7);
      stroke(d, 4, '#F3CBA6', 0.4 * a);
      G.restore();
      if (red > 0) {
        G.save();
        G.shadowColor = '#FF3B30';
        G.shadowBlur = 24;
        stroke(d, 7, '#FF5A4F', red * a);
        G.restore();
      }
    });
  }
  const f = Math.max(o.frown ?? 0, o.squint ?? 0);
  for (const s of [-1, 1]) if (f > 0) stroke(`M ${s * 16} -118 Q ${s * 22} -92 ${s * 14} -66`, 4, SKIN.deep, 0.6 * f);
}

function nose() {
  glow(0, 130, 62, 420, '243, 201, 164', 0.5); // the bridge's light
  for (const s of [-1, 1]) {
    glow(s * 98, 200, 52, 300, '150, 90, 62', 0.34); // its sides
    glow(s * 94, 470, 50, 42, '150, 90, 62', 0.5); // the wings
    stroke(`M ${s * 118} 424 Q ${s * 150} 488 ${s * 98} 512`, 3, LINE, 0.3);
    glow(s * 42, 514, 30, 13, '84, 38, 26', 0.85); // nostrils
  }
  glow(0, 432, 90, 66, '242, 200, 166', 0.7); // the tip
  glow(0, 552, 130, 28, '120, 64, 44', 0.45);
}

export function face(c, cam, o = {}) {
  use(c);
  camera(c, cam, () => {
    skin();
    hair();
    nose();
    forehead(o);
    eye(-1, o);
    eye(1, o);
    brows(o);
  });
}
