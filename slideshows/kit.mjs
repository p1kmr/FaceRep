// Draws one slide of the statue slideshows: thin black type, one marble statue or cut-out in the middle, small objects round it.
// A slide is a list of steps, so the same code gives the finished picture (t = Infinity) and the video, where things pop in one by one.

import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const HERE = dirname(fileURLToPath(import.meta.url));
export const canvasLib = (() => {
  for (const from of ['/opt/node-tools/', import.meta.url]) { try { return createRequire(from)('@napi-rs/canvas'); } catch { /* next */ } }
  throw new Error('needs @napi-rs/canvas (npm install @napi-rs/canvas)');
})();
const { createCanvas, loadImage, GlobalFonts } = canvasLib;
for (const w of ['Light', 'Regular', 'Medium']) GlobalFonts.registerFromPath(join(HERE, 'fonts', `InterDisplay-${w}.otf`), `Tip ${w}`);

export const W = 1080, H = 1920;
export const BG = '#E3E8DF', INK = '#101311', SOFT = '#4A524B', RED = '#E5352B', GREEN = '#1E9E57';
export const TIER = { S: '#FF7F7E', A: '#FFBF7F', B: '#FFE57F', F: '#C9CEC6' };   // the usual tier list colours
// Apps cover the top, the bottom and the lower right of a post. Everything stays inside this box (see check() in render.mjs).
export const SAFE = { left: 70, right: 1010, top: 255, bottom: 1600, buttonsFrom: 1000, buttonsLeft: 960 };

const pictures = new Map();
export async function load(names) {
  for (const n of names) if (!pictures.has(n)) {
    const file = [join(HERE, 'art', `${n}.png`), join(HERE, '..', 'reels', 'screens', `${n}.jpg`), join(HERE, '..', 'reels', 'assets', `${n}.png`)].find(existsSync);
    if (!file) throw new Error(`no picture ${n}`);
    pictures.set(n, await loadImage(file));
  }
}
const small = new Map();
function sized(name, w, h) {             // a picture at the size it is shown, made once
  const key = `${name} ${w} ${h}`;
  if (!small.has(key)) { const c = createCanvas(w, h), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(pictures.get(name), 0, 0, w, h); small.set(key, c); }
  return small.get(key);
}

const probe = createCanvas(8, 8).getContext('2d');
const face = (c, size, weight) => { c.font = `${size}px "Tip ${weight}"`; c.letterSpacing = `${(-(weight === 'Light' ? 0.036 : 0.02) * size).toFixed(2)}px`; };
export function measure(str, size, weight = 'Light') { face(probe, size, weight); return probe.measureText(str).width; }
export function wrap(str, size, weight, max) {      // even lines: as narrow as the same number of lines allows, so no word is left alone
  const best = greedy(str, size, weight, max); let low = max * 0.4, high = max;
  for (let i = 0; i < 12; i++) { const mid = (low + high) / 2; if (greedy(str, size, weight, mid).length > best.length || greedy(str, size, weight, mid).some((l) => measure(l, size, weight) > mid)) low = mid; else high = mid; }
  return greedy(str, size, weight, high);
}
function greedy(str, size, weight, max) {
  const lines = [];
  for (const part of str.split('\n')) {
    let line = '';
    for (const word of part.split(' ')) { const next = line ? `${line} ${word}` : word; if (line && measure(next, size, weight) > max) { lines.push(line); line = word; } else line = next; }
    lines.push(line);
  }
  return lines;
}

export const STEP = 0.42, FIRST = 0.18, POP = 0.3;
const clamp = (v) => Math.max(0, Math.min(1, v));
const back = (p) => { const q = p - 1; return 1 + 2.1 * q * q * q + 1.1 * q * q; };

export class Slide {
  constructor({ cover = false, hold = 0, stay = 0 } = {}) { Object.assign(this, { cover, hold, stay, ops: [], boxes: [], words: 0, needs: new Set(['icon']), last: 0 }); }
  op(step, box, draw, name) { this.ops.push({ step, box, draw }); this.last = Math.max(this.last, step); if (name) this.boxes.push({ name, step, ...box }); return this; }

  // Text. y is the first line's baseline. Returns the last baseline.
  text(str, x, y, size, { weight = 'Light', color = INK, align = 'center', step = 0, max = 0, lead = 1.08, count = true } = {}) {
    const lines = max ? wrap(str, size, weight, max) : str.split('\n');
    const w = Math.max(...lines.map((l) => measure(l, size, weight))), h = (lines.length - 1) * size * lead;
    const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
    if (count) this.words += str.split(/\s+/).length;
    this.op(step, { x: left, y: y - size * 0.76, w, h: h + size * 0.98 }, (c) => {
      face(c, size, weight); c.fillStyle = color; c.textBaseline = 'alphabetic'; c.textAlign = 'left';
      lines.forEach((l, i) => { const lw = measure(l, size, weight); face(c, size, weight); c.fillText(l, align === 'center' ? x - lw / 2 : align === 'right' ? x - lw : x, y + i * size * lead); });
    }, `"${lines.join(' / ')}"`);
    return y + h;
  }

  // A picture, as big as fits in w x h round (x, y).
  pic(name, x, y, w, h, { step = 0, turn = 0, alpha = 1, float = 0, quiet = false } = {}) {
    this.needs.add(name); if (float) this.moves = true;
    const box = { x: x - w / 2, y: y - h / 2, w, h };
    const entry = { step, box, draw: (c, t) => {
      const im = pictures.get(name), k = Math.min(w / im.width, h / im.height), pw = Math.round(im.width * k), ph = Math.round(im.height * k);
      c.save(); c.globalAlpha *= alpha; c.translate(x, y + (Number.isFinite(t) ? Math.sin(t * 1.5) * float : 0)); c.rotate(turn * Math.PI / 180); c.drawImage(sized(name, pw, ph), -pw / 2, -ph / 2); c.restore();
    } };
    this.ops.push(entry); this.last = Math.max(this.last, step);
    if (!quiet) this.boxes.push({ name, step, picture: name, w0: w, h0: h, cx: x, cy: y });
    return this;
  }

  draw(c, t = Infinity) {
    for (const { step, box, draw } of this.ops) {
      const p = this.cover || !step || !Number.isFinite(t) ? 1 : clamp((t - FIRST - step * STEP) / POP);
      if (p <= 0) continue;
      c.save();
      if (p < 1) { const s = 0.86 + 0.14 * back(p), mx = box.x + box.w / 2, my = box.y + box.h / 2; c.globalAlpha = p; c.translate(mx, my); c.scale(s, s); c.translate(-mx, -my); }
      draw(c, t); c.restore();
    }
  }
  // Long enough to read it once, slowly.
  get seconds() { return this.stay || Math.max(2.4, Math.min(5.4, (this.cover ? 0.9 : 0.7 + this.last * 0.12) + this.words * 0.2)) + this.hold * 0.7; }
  still(t) { return !this.moves && t > FIRST + this.last * STEP + POP + 0.05; }      // nothing changes any more
  pops() { return this.cover ? [] : [...new Set(this.ops.map((o) => o.step))].filter(Boolean).map((s) => FIRST + s * STEP); }

  // Shapes -------------------------------------------------------------------------------------------------------------------------
  shape(step, x, y, w, h, draw) { return this.op(step, { x, y, w, h }, draw); }
  tile(letter, x, y, size, step = 0) {
    this.shape(step, x, y, size, size, (c) => { c.fillStyle = TIER[letter]; c.beginPath(); c.roundRect(x, y, size, size, size * 0.16); c.fill(); });
    const fs = size * 0.74; this.words -= 1;
    return this.text(letter, x + size / 2, y + size / 2 + fs * 0.36, fs, { step, weight: 'Regular' });
  }
  line(y, step = 0, x0 = 130, x1 = 950) { return this.shape(step, x0, y - 1, x1 - x0, 2, (c) => { c.fillStyle = '#B9C1B5'; c.fillRect(x0, y - 1, x1 - x0, 2); }); }
  mark(ok, x, y, r, step = 0) {
    return this.shape(step, x - r, y - r, 2 * r, 2 * r, (c) => {
      c.fillStyle = ok ? GREEN : RED; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = r * 0.22; c.lineCap = c.lineJoin = 'round'; c.beginPath();
      if (ok) { c.moveTo(x - r * 0.42, y + r * 0.04); c.lineTo(x - r * 0.1, y + r * 0.36); c.lineTo(x + r * 0.46, y - r * 0.32); } else { const d = r * 0.34; c.moveTo(x - d, y - d); c.lineTo(x + d, y + d); c.moveTo(x + d, y - d); c.lineTo(x - d, y + d); }
      c.stroke();
    });
  }
  glint(x, y, r, step = 0, phase = 0) {                         // a white four-pointed star of light
    this.moves = true;
    return this.shape(step, x - r, y - r, 2 * r, 2 * r, (c, t) => {
      const k = Number.isFinite(t) ? 0.62 + 0.38 * Math.sin(t * 3 + phase) : 1, q = r * k; c.save(); c.translate(x, y);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, q * 0.7); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, q * 0.7, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); c.lineTo(Math.cos(a + Math.PI / 4) * q * 0.13, Math.sin(a + Math.PI / 4) * q * 0.13); } c.closePath(); c.fill(); c.restore();
    });
  }
  arrow(x0, y0, x1, y1, bend, step = 0) {
    const mx = (x0 + x1) / 2 + bend * (y1 - y0), my = (y0 + y1) / 2 - bend * (x1 - x0), a = Math.atan2(y1 - my, x1 - mx);
    return this.shape(step, Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0) || 1, Math.abs(y1 - y0) || 1, (c) => {
      c.strokeStyle = INK; c.lineWidth = 5; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1);
      for (const d of [-0.5, 0.5]) { c.moveTo(x1, y1); c.lineTo(x1 - 30 * Math.cos(a + d), y1 - 30 * Math.sin(a + d)); }
      c.stroke();
    });
  }
  phone(screen, x, y, h, turn, step = 0) {                       // the app's own screen in a plain phone
    this.needs.add(screen); const w = h * 1080 / 2346, b = h * 0.016, r = h * 0.062;
    this.boxes.push({ name: `phone ${screen}`, step, x: x - w / 2 - b, y: y - h / 2 - b, w: w + 2 * b, h: h + 2 * b });
    return this.shape(step, x - w / 2, y - h / 2, w, h, (c) => {
      c.save(); c.translate(x, y); c.rotate(turn * Math.PI / 180); c.save(); c.shadowColor = 'rgba(20,30,20,.28)'; c.shadowBlur = 40; c.shadowOffsetY = 18; c.fillStyle = '#0D0F0E'; c.beginPath(); c.roundRect(-w / 2 - b, -h / 2 - b, w + 2 * b, h + 2 * b, r + b); c.fill(); c.restore();
      c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, r); c.clip(); c.drawImage(sized(screen, Math.round(w), Math.round(h)), -w / 2, -h / 2); c.restore();
    });
  }
  icon(x, y, size, step = 0) {
    return this.shape(step, x, y, size, size, (c) => { c.save(); c.beginPath(); c.roundRect(x, y, size, size, size * 0.225); c.clip(); c.drawImage(sized('icon', size, size), x, y); c.restore(); });
  }
}
export { pictures };
