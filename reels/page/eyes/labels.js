// The words and badges of 017-hunter-eyes (reels/page/eyes): a numbered tip header, tick and cross badges, a
// checklist of green ticks, and the dark edges of the frame under the close-up face. Times are in seconds.

import { slam, words } from '/page/draw.js';
import { CYAN, YELLOW } from '/page/explain.js';

const INK = '#0B0D10', GREEN = '#2FBF71', RED = '#E5322D';

// A round badge: a green tick (ok) or a red cross, popping in with pop (slam's size; 0: not shown).
export function badge(c, x, y, ok, pop, r = 50) {
  if (pop <= 0) return;
  c.save();
  c.translate(x, y);
  c.scale(pop, pop);
  c.fillStyle = ok ? GREEN : RED;
  c.shadowColor = 'rgba(0, 0, 0, 0.45)';
  c.shadowBlur = 20;
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fill();
  c.shadowColor = 'transparent';
  c.strokeStyle = '#FFFFFF';
  c.lineWidth = r * 0.24;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.beginPath();
  if (ok) {
    c.moveTo(-r * 0.42, r * 0.02);
    c.lineTo(-r * 0.1, r * 0.34);
    c.lineTo(r * 0.45, -r * 0.3);
  } else {
    c.moveTo(-r * 0.34, -r * 0.34);
    c.lineTo(r * 0.34, r * 0.34);
    c.moveTo(r * 0.34, -r * 0.34);
    c.lineTo(-r * 0.34, r * 0.34);
  }
  c.stroke();
  c.restore();
}

// A tip's header at the top: the number in a yellow circle, then its words in a box (pop and jolt from slam/shake).
export function header(c, n, str, { y = 250, box = YELLOW, color = INK, pop = 1, jolt = 0, size = 88 } = {}) {
  if (pop <= 0) return;
  c.save();
  c.translate(130, y);
  c.scale(pop, pop);
  c.fillStyle = YELLOW;
  c.shadowColor = 'rgba(0, 0, 0, 0.5)';
  c.shadowBlur = 24;
  c.beginPath();
  c.arc(0, 0, 70, 0, Math.PI * 2);
  c.fill();
  c.shadowColor = 'transparent';
  c.fillStyle = INK;
  c.font = '104px Anton';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(n, 0, 6);
  c.restore();
  words(c, str, { x: 610, y, size, color, box, pop, shake: jolt, maxW: 790 });
}

// A word box with a badge on its left: CONFIDENT with a tick, FULL SQUINT with a cross.
export function verdict(c, t, at, str, ok, { y = 560, size = 84 } = {}) {
  const pop = slam(t, at);
  if (!pop) return;
  words(c, str, { x: 590, y, size, color: ok ? INK : '#FFFFFF', box: ok ? '#FFFFFF' : RED, pop, maxW: 760 });
  badge(c, 120, y, ok, pop, 54);
}

// A checklist that builds on its times: a green tick and Anton words on a dark pill, one row per item.
export function checks(c, t, items, { x, y }) {
  items.forEach(([at, str], i) => {
    const pop = slam(t, at);
    if (!pop) return;
    c.save();
    c.translate(x, y + i * 108);
    c.scale(pop, pop);
    c.font = '50px Anton';
    c.fillStyle = 'rgba(10, 12, 16, 0.82)';
    c.beginPath();
    c.roundRect(0, -42, c.measureText(str).width + 130, 84, 42);
    c.fill();
    c.restore();
    badge(c, x + 42 * pop, y + i * 108, true, pop, 28);
    c.save();
    c.translate(x, y + i * 108);
    c.scale(pop, pop);
    c.font = '50px Anton';
    c.fillStyle = '#FFFFFF';
    c.textBaseline = 'middle';
    c.fillText(str, 90, 3);
    c.restore();
  });
}

// A cyan bracket measuring a gap on screen at x, from y0 down to y1 (the eyelid that shows under the brow).
export function bracket(c, x, y0, y1, a = 1) {
  if (a <= 0) return;
  c.save();
  c.globalAlpha = a;
  c.strokeStyle = CYAN;
  c.shadowColor = CYAN;
  c.shadowBlur = 14;
  c.lineWidth = 6;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x - 24, y0);
  c.lineTo(x + 24, y0);
  c.moveTo(x, y0);
  c.lineTo(x, y1);
  c.moveTo(x - 24, y1);
  c.lineTo(x + 24, y1);
  c.stroke();
  c.restore();
}

// Dark edges and a dark foot under the face, so the words and captions read.
export function shade(c, dark = 0.72) {
  const v = c.createRadialGradient(540, 860, 380, 540, 900, 1250);
  v.addColorStop(0, 'rgba(4, 5, 8, 0)');
  v.addColorStop(1, `rgba(4, 5, 8, ${dark})`);
  c.fillStyle = v;
  c.fillRect(0, 0, 1080, 1920);
  const f = c.createLinearGradient(0, 1220, 0, 1700);
  f.addColorStop(0, 'rgba(4, 5, 8, 0)');
  f.addColorStop(1, 'rgba(4, 5, 8, 0.9)');
  c.fillStyle = f;
  c.fillRect(0, 1220, 1080, 700);
}
