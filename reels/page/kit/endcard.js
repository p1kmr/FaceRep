// The end card (021's): ON THE APP STORE and the store card over his soft-edged picture.

import { popIn, storeCard } from '/page/explain.js';
import { APP_NAME, INK, WHITE } from '/page/kit/base.js';
import { slamWords } from '/page/kit/titles.js';

// The pale blue studio gradient, his face from `pic` big and soft-edged behind, ON THE APP STORE (slams in at
// wordsAt) and the store card (pops in at cardAt), a little left of the middle and 92% size, so its GET button stays
// out of the Reels buttons on the right.
const FADED = new Map();
export function endCard(c, t, icon, pic, { cardAt, wordsAt, top = 230, words = 'ON THE APP STORE' }) {
  const g = c.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, 'rgb(211, 223, 241)');
  g.addColorStop(1, 'rgb(180, 198, 227)');
  c.fillStyle = g;
  c.fillRect(0, 0, 1080, 1920);
  if (!FADED.has(pic)) { // his picture at 62% of the frame inside a blurred oval, made once
    const pw = pic.naturalWidth || pic.width, ph = pic.naturalHeight || pic.height;
    const w = Math.round(1080 * 0.62), h = Math.round((w * ph) / pw);
    const f = Object.assign(document.createElement('canvas'), { width: w, height: h }), fc = f.getContext('2d');
    fc.drawImage(pic, 0, 0, w, h);
    const m = Object.assign(document.createElement('canvas'), { width: w, height: h }), mc = m.getContext('2d');
    mc.filter = 'blur(40px)';
    mc.fillStyle = WHITE;
    mc.beginPath();
    mc.ellipse(w / 2, (180 + h - 120) / 2, (w - 120) / 2, (h - 300) / 2, 0, 0, Math.PI * 2);
    mc.fill();
    fc.globalCompositeOperation = 'destination-in';
    fc.drawImage(m, 0, 0);
    FADED.set(pic, f);
  }
  const f = FADED.get(pic);
  c.drawImage(f, (1080 - f.width) / 2, top);
  c.save();
  c.translate(500, 1330);
  c.scale(0.92, 0.92);
  c.translate(-540, -1330);
  storeCard(c, icon, { y: 1330, pop: popIn(t, cardAt, 0.4), name: APP_NAME });
  c.restore();
  slamWords(c, words, t, wordsAt, { y: 1130, size: 96, box: INK, color: WHITE });
}
