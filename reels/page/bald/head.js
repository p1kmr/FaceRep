// Cole without his hair, drawn in code: a smooth head over the hair of any of his front pictures, in his own skin colour, line and hard
// shadow. Only the hair, its strands on his forehead and the shaved sides are painted over: from his brows down he is his own picture.

import { LINE, SKIN, SKIN_SHADE, ink, paint, path, pen } from '/page/cole/ink.js';

// Picture px (864 x 1536). His ears start at (166, 561) and (699, 557); his brows' tops are at y 503.
export const CROWN = [433, 178];
const DOME = 'M165,566 C156,520 144,474 143,416 C139,274 262,178 433,178 C604,178 727,274 723,416 C721,474 709,520 700,562';
const SKULL = `${DOME} L686,574 C676,592 668,622 666,660 L660,600 L655,524 C640,508 610,498 560,497 L441,497 L438,511 L416,511 L403,502 L398,497 L306,497 C262,498 226,508 211,524 L204,600 L200,672 C198,630 190,594 180,576 Z`;
const HAIR = 'M60,30 L810,30 L810,420 L740,500 L699,559 L650,470 L560,470 L306,470 L216,470 L166,562 L128,500 L60,420 Z';
const KEPT = new Map();

/** His picture (a -cut one) with a bald head: made once, used like the picture itself. */
export function bald(pic) {
  if (KEPT.has(pic)) return KEPT.get(pic);
  const w = pic.naturalWidth || pic.width, h = pic.naturalHeight || pic.height;
  const out = Object.assign(document.createElement('canvas'), { width: w, height: h }), c = out.getContext('2d');
  c.drawImage(pic, 0, 0);
  c.globalCompositeOperation = 'destination-out'; // the hair goes, down to the tops of his ears; the forehead comes back below
  c.fillStyle = '#000';
  c.fill(path(HAIR));
  c.globalCompositeOperation = 'source-over';
  c.save(); // (the small step in the middle covers the tip of a strand that hangs lower in 04-smile)
  c.clip(path(SKULL));
  c.fillStyle = SKIN;
  c.fillRect(0, 0, w, 700);
  paint(c, 'M120,140 L300,140 C214,212 180,300 184,406 C186,470 196,530 206,600 L200,700 L120,700 Z', SKIN_SHADE); // the light comes from the right, as on his nose
  c.restore();
  paint(c, 'M620,494 L664,494 L662,560 L643,560 L640,530 L631,516 L620,503 Z', SKIN); // 04-strain's angry vein beside his brow
  pen(c, DOME, 6);
  KEPT.set(pic, out);
  return out;
}
/** The light on it, drawn over him in picture px. glint 0 to 1: a star that flashes on the crown. */
export function shine(c, glint = 0) {
  paint(c, 'M520,224 C590,238 646,284 668,346 C672,360 656,364 650,352 C626,300 582,266 516,250 C500,244 504,222 520,224 Z', 'rgba(255, 240, 226, 0.95)');
  paint(c, 'M673,380 C686,378 691,388 690,400 C689,412 675,412 674,400 Z', 'rgba(255, 240, 226, 0.95)');
  if (glint <= 0) return;
  const r = 130 * Math.sin(Math.PI * Math.min(1, glint)), q = r * 0.1;
  c.save();
  c.translate(628, 276);
  c.rotate(0.25 + glint * 0.5);
  ink(c, new Path2D(`M0,${-r} L${q},${-q} L${r},0 L${q},${q} L0,${r} L${-q},${q} L${-r},0 L${-q},${-q} Z`), { fill: '#FFFFFF', line: 0 });
  c.restore();
}
export { LINE };
