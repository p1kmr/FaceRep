// Records a reel's canvas calls, frame by frame, as JSON lines (one line per frame) for replay.py to draw with cairo.
// Usage: node record.mjs <reels>/<NNN-name> widths.json [fps]
import { register } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const [folderArg, widthsPath, fpsArg] = process.argv.slice(2);
const folder = resolve(folderArg), reels = resolve(folder, '..'), fps = +(fpsArg ?? 30);
const WIDTHS = JSON.parse(readFileSync(widthsPath, 'utf8'));
register('data:text/javascript,' + encodeURIComponent(`
const PAGE = ${JSON.stringify(pathToFileURL(join(reels, 'page')).href)};
export async function resolve(spec, ctx, next) {
  if (spec.startsWith('/page/')) return { url: PAGE + spec.slice(5), shortCircuit: true };
  return next(spec, ctx);
}`));

let OUT = [];
let nextCanvas = 0, nextGrad = 0;
const fontKey = (f) => /Anton/.test(f) ? 'anton' : /Menlo|mono/i.test(f) ? 'mono' : /Avenir/.test(f) || /^\s*(800|900|bold)\b/.test(f) ? 'cap'
  : /^\s*(600|700)\b/.test(f) ? 'ui' : 'sans';
const size = (f) => +(/(\d+(?:\.\d+)?)px/.exec(f)?.[1] ?? 10);
const ref = (v) => v instanceof Gradient ? { g: v.id } : v;
class Gradient {
  constructor(cid, kind, args) { this.id = nextGrad++; OUT.push([cid, 'grad', this.id, kind, ...args]); this.cid = cid; }
  addColorStop(o, col) { OUT.push([this.cid, 'stop', this.id, o, col]); }
}
const PROPS = ['fillStyle', 'strokeStyle', 'lineWidth', 'lineCap', 'lineJoin', 'font', 'textAlign', 'textBaseline', 'globalAlpha',
  'shadowColor', 'shadowBlur', 'shadowOffsetX', 'shadowOffsetY', 'filter', 'globalCompositeOperation', 'lineDashOffset', 'miterLimit'];
const DEFAULTS = { fillStyle: '#000000', strokeStyle: '#000000', lineWidth: 1, lineCap: 'butt', lineJoin: 'miter', font: '10px sans-serif',
  textAlign: 'start', textBaseline: 'alphabetic', globalAlpha: 1, shadowColor: 'rgba(0, 0, 0, 0)', shadowBlur: 0, shadowOffsetX: 0,
  shadowOffsetY: 0, filter: 'none', globalCompositeOperation: 'source-over', lineDashOffset: 0, miterLimit: 10 };
class Ctx {
  constructor(canvas) { this.canvas = canvas; this.s = { ...DEFAULTS }; this.stack = []; this.dash = []; this.m = [1, 0, 0, 1, 0, 0]; }
  rec(op, ...a) { OUT.push([this.canvas.id, op, ...a]); }
  reset() { this.s = { ...DEFAULTS }; this.stack = []; this.dash = []; this.m = [1, 0, 0, 1, 0, 0]; }
  save() { this.stack.push({ s: { ...this.s }, dash: this.dash, m: this.m }); this.rec('save'); }
  restore() { const p = this.stack.pop(); if (p) { this.s = p.s; this.dash = p.dash; this.m = p.m; } this.rec('restore'); }
  measureText(str) {
    const w = WIDTHS[fontKey(this.s.font)], k = size(this.s.font) / 100;
    let t = 0; for (const ch of String(str)) t += w[ch] ?? w.M * 0.8;
    return { width: t * k, actualBoundingBoxAscent: size(this.s.font) * 0.8, actualBoundingBoxDescent: size(this.s.font) * 0.2 };
  }
  createLinearGradient(...a) { return new Gradient(this.canvas.id, 'linear', a); }
  createRadialGradient(...a) { return new Gradient(this.canvas.id, 'radial', a); }
  createPattern() { return null; }
  setLineDash(v) { this.dash = v.slice(); this.rec('setLineDash', v); }
  getLineDash() { return this.dash.slice(); }
  drawImage(im, ...a) { this.rec('drawImage', im instanceof Canvas ? { canvas: im.id } : { src: im.src }, ...a); }
  getTransform() { const [a, b, c, d, e, f] = this.m; return { a, b, c, d, e, f }; }
  isPointInPath() { return false; }
}
for (const p of PROPS) Object.defineProperty(Ctx.prototype, p, {
  get() { return this.s[p]; },
  set(v) { this.s[p] = v; this.rec('set', p, ref(v)); },
});
Object.defineProperty(Ctx.prototype, 'imageSmoothingQuality', { get() { return 'high'; }, set() {} });
Object.defineProperty(Ctx.prototype, 'imageSmoothingEnabled', { get() { return true; }, set() {} });
for (const op of ['beginPath', 'closePath', 'moveTo', 'lineTo', 'bezierCurveTo', 'quadraticCurveTo', 'arc', 'arcTo', 'ellipse', 'rect', 'roundRect',
  'fill', 'stroke', 'clip', 'fillRect', 'strokeRect', 'clearRect', 'fillText', 'strokeText', 'translate', 'scale', 'rotate', 'transform',
  'setTransform', 'resetTransform']) {
  Ctx.prototype[op] = function (...a) {
    if (op === 'setTransform' && a.length === 1) a = [a[0].a, a[0].b, a[0].c, a[0].d, a[0].e, a[0].f];
    this.rec(op, ...a);
  };
}
class Canvas {
  constructor() { this.id = nextCanvas++; this._w = 300; this._h = 150; this.ctx = null; OUT.push([this.id, 'canvas', 300, 150]); }
  get width() { return this._w; } set width(v) { this._w = v; OUT.push([this.id, 'size', this._w, this._h]); }
  get height() { return this._h; } set height(v) { this._h = v; OUT.push([this.id, 'size', this._w, this._h]); }
  getContext() { return (this.ctx ??= new Ctx(this)); }
}
globalThis.Path2D = class {};
globalThis.document = { createElement: () => new Canvas(), fonts: { load: async () => [], add() {} }, body: { append() {} } };

const main = new Canvas();
main.width = 1080; main.height = 1920;
const c = main.getContext('2d');
const { REEL } = await import(pathToFileURL(join(folder, 'reel.js')).href);
const img = { icon: { src: 'icon', naturalWidth: 1024, naturalHeight: 1024, width: 1024, height: 1024 } };
const frames = Math.round(REEL.seconds * fps);
process.stdout.write(JSON.stringify({ seconds: REEL.seconds, fps, frames, cues: REEL.cues, bpm: REEL.bpm, stills: REEL.stills }) + '\n');
for (let i = 0; i < frames; i++) {
  if (i > 0) OUT = [];
  c.reset();
  OUT.push([0, 'frame', i]);
  REEL.draw(c, i / fps, img);
  const ok = process.stdout.write(JSON.stringify(OUT) + '\n');
  if (!ok) await new Promise((r) => process.stdout.once('drain', r));
}
