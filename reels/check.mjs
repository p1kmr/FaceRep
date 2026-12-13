// Checks a reel's drawing code without Chrome (cloud sessions can't install it): runs reel.js in node on a mock
// canvas that throws where Chrome throws (a negative arc or gradient radius, a colour stop outside 0-1) and also on any
// NaN or Infinity passed to a drawing call, then prints where the words, chips and tags land next to where his face
// lands, shot by shot.
//
//   node reels/check.mjs reels/029-mewing-vs-press            every frame at 30 fps, then the shot table
//   node reels/check.mjs reels/029-mewing-vs-press --quick    each shot's first, middle and last frame only
//
// The table needs REEL.check(t) in reel.js: { shot: name, start, end, face: { eyes: [x0, y0, x1, y1], ... } } on
// screen, for the shot at t. Text boxes are measured roughly (Anton 0.47 em a letter, monospace 0.6, sans 0.56), so
// a box a few pixels off is normal. It prints:
//   - every text box (big words, chips, HUD lines, captions, tags) at the shot's first, middle and last frame;
//   - OVERLAP where a text box covers one of his face boxes (eyes, brows, mouth);
//   - LOW where a word goes below y 1600, RIGHT where one is in the right 140 px below y 1100 (the Reels buttons),
//     COVER where a word of frame 0 is outside y 280-1640 (the profile grid crops covers to 3:4).
// It can't see pictures: it checks the code and the boxes, not how the frames look.

import { register } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const folder = resolve(args.find((a) => !a.startsWith('--')) ?? '');
const quick = args.includes('--quick');
if (!existsSync(join(folder, 'reel.js'))) { console.error('usage: node reels/check.mjs reels/<NNN-name> [--quick]'); process.exit(1); }
const reels = resolve(new URL('.', import.meta.url).pathname);

// '/page/...' and '/reel.js' are the render page's own paths (render.mjs serves them): map them to files.
const hooks = `
const PAGE = ${JSON.stringify(pathToFileURL(join(reels, 'page')).href)};
const REEL = ${JSON.stringify(pathToFileURL(join(folder, 'reel.js')).href)};
export async function resolve(spec, ctx, next) {
  if (spec === '/reel.js') return { url: REEL, shortCircuit: true };
  if (spec.startsWith('/page/')) return { url: PAGE + spec.slice(5), shortCircuit: true };
  return next(spec, ctx);
}`;
register('data:text/javascript,' + encodeURIComponent(hooks));

// ---- The mock canvas ------------------------------------------------------------------------------------------------
const errors = [];
let now = 0;
const fail = (what) => { if (errors.length < 60) errors.push(`t ${now.toFixed(3)}: ${what}`); };
const bad = (name, list) => list.forEach((v, i) => {
  if (typeof v === 'number' && !Number.isFinite(v)) fail(`${name}() argument ${i + 1} is ${v}`);
});
const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3],
  a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
const apply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

function fontSize(font) { const m = /(\d+(?:\.\d+)?)px/.exec(font); return m ? +m[1] : 10; }
function em(font) { return /Anton/.test(font) ? 0.47 : /Menlo|mono/i.test(font) ? 0.6 : 0.56; }

class Gradient { addColorStop(o, col) { if (!(o >= 0 && o <= 1)) fail(`addColorStop(${o}) outside 0-1`); } }
class Ctx {
  constructor(canvas) { this.canvas = canvas; this.m = [1, 0, 0, 1, 0, 0]; this.stack = []; this.font = '10px sans-serif';
    this.textAlign = 'start'; this.textBaseline = 'alphabetic'; this.globalAlpha = 1; this.texts = []; this.boxes = []; }
  save() { this.stack.push({ m: this.m, font: this.font, textAlign: this.textAlign, textBaseline: this.textBaseline, globalAlpha: this.globalAlpha }); }
  restore() { const s = this.stack.pop(); if (s) Object.assign(this, s); }
  translate(x, y) { bad('translate', [x, y]); this.m = mul(this.m, [1, 0, 0, 1, x, y]); }
  scale(x, y) { bad('scale', [x, y]); this.m = mul(this.m, [x, 0, 0, y, 0, 0]); }
  rotate(a) { bad('rotate', [a]); const c = Math.cos(a), s = Math.sin(a); this.m = mul(this.m, [c, s, -s, c, 0, 0]); }
  transform(...v) { bad('transform', v); this.m = mul(this.m, v); }
  setTransform(...v) { if (v.length === 6) { bad('setTransform', v); this.m = v; } else this.m = [1, 0, 0, 1, 0, 0]; }
  resetTransform() { this.m = [1, 0, 0, 1, 0, 0]; }
  getTransform() { return { a: this.m[0], b: this.m[1], c: this.m[2], d: this.m[3], e: this.m[4], f: this.m[5] }; }
  arc(x, y, r, a0, a1) { bad('arc', [x, y, r, a0, a1]); if (r < 0) fail(`arc() radius ${r} < 0 (Chrome throws)`); }
  ellipse(x, y, rx, ry, ...rest) { bad('ellipse', [x, y, rx, ry, ...rest]); if (rx < 0 || ry < 0) fail(`ellipse() radius < 0 (Chrome throws)`); }
  arcTo(...v) { bad('arcTo', v); if (v[4] < 0) fail('arcTo() radius < 0'); }
  roundRect(x, y, w, h, r) { bad('roundRect', [x, y, w, h, ...[r].flat()]); if ([r].flat().some((v) => v < 0)) fail('roundRect() radius < 0 (Chrome throws)');
    if (this.globalAlpha > 0.05) this.boxes.push(this.rect(x, y, w, h)); }
  rect(x, y, w, h) { const p = [apply(this.m, x, y), apply(this.m, x + w, y), apply(this.m, x, y + h), apply(this.m, x + w, y + h)];
    return [Math.min(...p.map((q) => q[0])), Math.min(...p.map((q) => q[1])), Math.max(...p.map((q) => q[0])), Math.max(...p.map((q) => q[1]))]; }
  fillText(s, x, y, maxW) { bad('fillText', [x, y]); if (this.globalAlpha <= 0.05 || !String(s).trim()) return;
    let w = this.measureText(s).width; if (maxW !== undefined) { bad('fillText maxWidth', [maxW]); w = Math.min(w, maxW); }
    const h = fontSize(this.font);
    const x0 = this.textAlign === 'center' ? x - w / 2 : this.textAlign === 'right' || this.textAlign === 'end' ? x - w : x;
    const y0 = this.textBaseline === 'middle' ? y - h / 2 : this.textBaseline === 'top' ? y : y - h * 0.8;
    this.texts.push({ s: String(s), box: this.rect(x0, y0, w, h) }); }
  strokeText(s, x, y) { bad('strokeText', [x, y]); }
  measureText(s) { return { width: String(s).length * fontSize(this.font) * em(this.font), actualBoundingBoxAscent: fontSize(this.font) * 0.8 }; }
  createLinearGradient(...v) { bad('createLinearGradient', v); return new Gradient(); }
  createRadialGradient(x0, y0, r0, x1, y1, r1) { bad('createRadialGradient', [x0, y0, r0, x1, y1, r1]);
    if (r0 < 0 || r1 < 0) fail('createRadialGradient() radius < 0 (Chrome throws)'); return new Gradient(); }
  createConicGradient(...v) { bad('createConicGradient', v); return new Gradient(); }
  createPattern() { return {}; }
  getImageData(x, y, w, h) { bad('getImageData', [x, y, w, h]); return { data: new Uint8ClampedArray(Math.max(1, w * h * 4)).fill(128), width: w, height: h }; }
  createImageData(w, h) { return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; }
  putImageData() {}
  drawImage(im, ...v) { bad('drawImage', v); if (!im) fail('drawImage() of nothing'); }
  fillRect(...v) { bad('fillRect', v); }
  strokeRect(...v) { bad('strokeRect', v); }
  clearRect(...v) { bad('clearRect', v); }
  moveTo(...v) { bad('moveTo', v); }
  lineTo(...v) { bad('lineTo', v); }
  quadraticCurveTo(...v) { bad('quadraticCurveTo', v); }
  bezierCurveTo(...v) { bad('bezierCurveTo', v); }
  setLineDash(v) { bad('setLineDash', v); if (v.some((x) => x < 0)) fail('setLineDash() negative'); }
  getLineDash() { return []; }
  beginPath() {} closePath() {} fill() {} stroke() {} clip() {} isPointInPath() { return false; }
}
class Canvas {
  constructor() { this.width = 300; this.height = 150; this.ctx = null; }
  getContext() { return (this.ctx ??= new Ctx(this)); }
  toBlob(fn) { fn(null); }
}
class Path2D { moveTo() {} lineTo() {} closePath() {} arc() {} rect() {} roundRect() {} quadraticCurveTo() {} bezierCurveTo() {} ellipse() {} }
globalThis.Path2D = Path2D;
globalThis.document = {
  createElement: () => new Canvas(),
  fonts: { load: async () => [], add() {} },
  body: { append() {} },
};

// The reel's pictures: only their sizes (from the PNG header).
function png(path) {
  const b = readFileSync(path);
  return { naturalWidth: b.readUInt32BE(16), naturalHeight: b.readUInt32BE(20), width: b.readUInt32BE(16), height: b.readUInt32BE(20), src: path };
}

const { REEL } = await import(pathToFileURL(join(folder, 'reel.js')).href);
const img = { icon: { naturalWidth: 1024, naturalHeight: 1024, width: 1024, height: 1024 } };
for (const name of REEL.art ?? []) {
  const p = join(folder, 'art', `${name}.png`);
  if (existsSync(p)) img[name] = png(p);
  else { console.log(`MISSING art/${name}.png: checked as an 864 x 1536 picture`); img[name] = { naturalWidth: 864, naturalHeight: 1536, width: 864, height: 1536 }; }
}
for (const name of REEL.screens ?? []) img[name] = { naturalWidth: 1080, naturalHeight: 2346, width: 1080, height: 2346 };

const main = new Canvas();
main.width = 1080;
main.height = 1920;
const c = main.getContext('2d');
function draw(t) {
  now = t;
  c.texts = [];
  c.boxes = [];
  c.setTransform(1, 0, 0, 1, 0, 0);
  try { REEL.draw(c, t, img); } catch (e) { fail(`threw ${e.stack.split('\n').slice(0, 3).join(' | ')}`); }
  if (c.stack.length) { fail(`${c.stack.length} save() without restore()`); c.stack = []; }
}

const frames = Math.round(REEL.seconds * 30);
const times = new Set();
if (!quick) for (let i = 0; i < frames; i++) times.add(i / 30);
const shots = [];
for (let i = 0; i < frames; i += 3) {
  const info = REEL.check?.(i / 30);
  if (info && !shots.some((s) => s.shot === info.shot && s.start === info.start)) shots.push(info);
}
for (const s of shots) for (const t of [s.start + 0.02, (s.start + s.end) / 2, s.end - 0.04]) times.add(Math.round(t * 1000) / 1000);
for (const t of [...times].sort((a, b) => a - b)) draw(t);
console.log(`${REEL.seconds} s, ${frames} frames, ${times.size} drawn${quick ? ' (quick)' : ''}`);
console.log(errors.length ? `ERRORS (${errors.length})\n  ${errors.join('\n  ')}` : 'no errors, no NaN');

const r = (b) => `[${b.map((v) => Math.round(v)).join(', ')}]`;
const hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
let warnings = 0;
for (const s of shots) {
  console.log(`\n== ${s.shot}  ${s.start.toFixed(2)}-${s.end.toFixed(2)} s`);
  for (const t of [s.start + 0.02, (s.start + s.end) / 2, s.end - 0.04]) {
    draw(t);
    const info = REEL.check(t);
    console.log(`  t ${t.toFixed(2)}  face ${Object.entries(info.face ?? {}).map(([k, b]) => `${k} ${r(b)}`).join('  ')}`);
    for (const { s: str, box } of c.texts) {
      const notes = [];
      for (const [k, b] of Object.entries(info.face ?? {})) if (hit(box, b)) notes.push(`OVERLAP ${k}`);
      if (box[3] > 1600) notes.push('LOW');
      if (box[2] > 940 && box[3] > 1100) notes.push('RIGHT');
      if (t < 0.05 && (box[1] < 280 || box[3] > 1640)) notes.push('COVER');
      warnings += notes.length;
      console.log(`    ${str.slice(0, 34).padEnd(34)} ${r(box)}${notes.length ? '  <- ' + notes.join(', ') : ''}`);
    }
  }
}
console.log(`\n${warnings} box warnings`);
process.exit(errors.length ? 1 : 0);
