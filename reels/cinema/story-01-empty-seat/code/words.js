// The few words of the film. y: the middle of the first line, on a picture of 1080 x 1920. Nothing under 1540 or beyond the right edge, where the apps put their buttons.
import { clamp, outCubic, ramp } from './engine/ease.js';
import { CUT, DRUMS, BEAT } from './times.js';
const on = (n) => DRUMS + n * BEAT;
export const WORDS = [
  { a: 0.0, b: 3.45, y: 282, size: 102, lines: ['Nobody sat', 'next to him.'], now: true },
  { a: 3.72, b: 5.02, y: 300, size: 78, lines: ['They waved him over.'], dim: 0.18 },
  { a: 5.22, b: 6.52, y: 300, size: 78, lines: ['To take the picture.'], dim: 0.18 },
  { a: 7.30, b: 8.32, y: 330, size: 78, lines: ['The menu got', 'very interesting.'] },
  { a: 8.55, b: 9.55, y: 1476, size: 78, lines: ['Nobody sat next to him.'] },
  { a: 10.15, b: 11.70, y: 1476, size: 92, lines: ['Almost nobody.'] },
  { a: 12.55, b: 13.92, y: 1370, size: 88, lines: ['So he stopped hiding.'] },
  { a: on(10) + 0.10, b: on(12) - 0.04, y: 1370, size: 92, lines: ['Not in a week.'] },
  { a: on(12) + 0.04, b: on(14) - 0.04, y: 1370, size: 92, lines: ['Not alone, either.'] },
  { a: CUT.after + 0.12, b: CUT.room - 0.05, y: 232, size: 84, lines: ['Same guy.', 'Just taken care of.'] },
  { a: CUT.room + 0.10, b: CUT.room + 0.98, y: 1370, size: 84, lines: ['Now there was room.'] },
  { a: CUT.room + 1.42, b: CUT.sits + 1.9, y: 1370, size: 92, lines: ['He knew that seat.'] },
];
export const SMALL = { a: CUT.sits + 0.3, b: CUT.sits + 1.9, text: 'A made-up story. Skin and faces differ.' };
export const CARD = CUT.sits + 2.75;

function line(c, text, x, y, size, k, font = 'Young Serif') {
  if (k < 0.02) return; // a shadow without its word would show
  c.font = `${size}px "${font}"`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.globalAlpha = k;
  c.shadowColor = 'rgba(8,10,22,0.75)'; c.shadowBlur = size * 0.32; c.shadowOffsetY = size * 0.05; c.fillStyle = '#FFF4DE'; c.fillText(text, x, y);
  c.shadowColor = 'rgba(8,10,22,0.55)'; c.shadowBlur = size * 0.10; c.fillText(text, x, y);
  c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0; c.globalAlpha = 1;
}
const veil = (c, y, h, k, dim = 0.34) => { // near the top the shade begins at the edge, so that the sky shows no stripe
  const top = y < 560, from = top ? 0 : y - h, g = c.createLinearGradient(0, from, 0, y + h), d = dim * k; g.addColorStop(0, `rgba(10,12,26,${top ? d : 0})`); if (top) g.addColorStop((y - from) / (y + h - from), `rgba(10,12,26,${d * 0.9})`); else g.addColorStop(0.5, `rgba(10,12,26,${d})`); g.addColorStop(1, 'rgba(10,12,26,0)'); c.fillStyle = g; c.fillRect(0, from, 1080, y + h - from);
};
export function words(c, t, art) {
  for (const w of WORDS) {
    if (t < w.a - 1e-6 || t >= w.b) continue;
    const up = w.now ? 1 : outCubic((t - w.a) / 0.22), out = clamp((w.b - t) / 0.12), k = Math.min(up, out), gap = w.size * 1.14, mid = w.y + ((w.lines.length - 1) * gap) / 2;
    veil(c, mid, w.size * (1.5 + 0.6 * w.lines.length), k, w.dim);
    w.lines.forEach((l, i) => line(c, l, 540, w.y + i * gap + (1 - up) * 22, w.size, k));
  }
  if (t >= SMALL.a && t < SMALL.b) small(c, 1512, ramp(t, SMALL.a, 0.3) * clamp((SMALL.b - t) / 0.15));
  if (t >= CARD) { end(c, t - CARD, art); small(c, 748, ramp(t, CARD + 0.6, 0.3)); }
}
function small(c, y, k) {
  if (k < 0.02) return;
  c.font = '500 27px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.globalAlpha = 0.94 * k; c.shadowColor = 'rgba(8,10,22,0.9)'; c.shadowBlur = 10; c.fillStyle = '#FFF8EA'; c.fillText(SMALL.text, 540, y); c.fillText(SMALL.text, 540, y); c.shadowBlur = 0; c.shadowColor = 'transparent'; c.globalAlpha = 1;
}
/** The last words, over the three of them. */
function end(c, t, { icon }) {
  const dark = ramp(t, 0, 0.35), g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, `rgba(12,14,30,${0.86 * dark})`); g.addColorStop(0.62, `rgba(12,14,30,${0.66 * dark})`); g.addColorStop(1, 'rgba(12,14,30,0)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 900);
  const k1 = outCubic((t - 0.05) / 0.3), k2 = outCubic((t - 0.45) / 0.3);
  if (k1 > 0) { line(c, 'Start for you,', 540, 262 + (1 - k1) * 22, 100, clamp(k1)); line(c, 'not for them.', 540, 376 + (1 - k1) * 22, 100, clamp(k1)); }
  if (k2 > 0) {
    c.save(); c.globalAlpha = clamp(k2); c.translate(0, (1 - k2) * 18);
    c.font = '700 62px Inter'; const w = c.measureText('FaceRep').width, x = 540 - (w + 124) / 2;
    c.save(); c.beginPath(); c.roundRect(x, 466, 98, 98, 23); c.clip(); c.drawImage(icon, x, 466, 98, 98); c.restore();
    c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#FFFFFF'; c.fillText('FaceRep', x + 124, 518);
    c.textAlign = 'center'; c.font = '500 36px Inter'; c.fillStyle = 'rgba(255,248,234,0.96)'; c.fillText('Reminders for your skin and your face reps.', 540, 622); c.fillText('On the App Store.', 540, 670);
    c.restore();
  }
}
