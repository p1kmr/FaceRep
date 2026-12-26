// node render.mjs check                 every slide: nothing outside the safe box, nothing on top of anything else
// node render.mjs slides [01] [out]     the finished slides, 1080 x 1920, as <out>/<slideshow>/1.png ...
// node render.mjs sheet [out]           one overview picture per slideshow
// node render.mjs video 01 [out]        the vertical video (needs ffmpeg and sound.py's WAV, which it makes)
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { DECKS } from './decks.mjs';
import { BG, H, HERE, SAFE, W, canvasLib, load, pictures } from './kit.mjs';

const { createCanvas } = canvasLib;
const [what = 'check', ...rest] = process.argv.slice(2);
const only = rest.find((r) => /^\d\d$/.test(r)), out = resolve(rest.find((r) => !/^\d\d$/.test(r)) ?? 'out');
const decks = DECKS.filter((d) => !only || d.id.startsWith(only)).map((d) => ({ ...d, slides: d.make() }));
await load(new Set(decks.flatMap((d) => d.slides.flatMap((s) => [...s.needs]))));

function paint(slide, t = Infinity, c = createCanvas(W, H)) { const x = c.getContext('2d'); x.fillStyle = BG; x.fillRect(0, 0, W, H); x.imageSmoothingQuality = 'high'; slide.draw(x, t); return c; }

// The box a picture really fills (it is fitted into the one it was given).
function real(b) {
  if (!b.picture) return b;
  const im = pictures.get(b.picture), k = Math.min(b.w0 / im.width, b.h0 / im.height), w = im.width * k, h = im.height * k;
  return { ...b, x: b.cx - w / 2, y: b.cy - h / 2, w, h };
}
function check() {
  let bad = 0; const say = (...a) => { bad++; console.log(...a); };
  for (const d of decks) d.slides.forEach((s, n) => {
    const boxes = s.boxes.map(real), at = `${d.id} ${n + 1}`;
    for (const b of boxes) {
      const edge = b.x < SAFE.left - 20 || b.x + b.w > SAFE.right + 20 || b.y < SAFE.top || b.y + b.h > SAFE.bottom;
      if (b.name.startsWith('"') && (edge || b.x < SAFE.left || b.x + b.w > SAFE.right || (b.y + b.h > SAFE.buttonsFrom && b.x + b.w > SAFE.buttonsLeft))) say(at, 'text out of the safe box', b.name, Math.round(b.x), Math.round(b.y), Math.round(b.x + b.w), Math.round(b.y + b.h));
      else if (edge) say(at, 'picture out of the safe box', b.name, Math.round(b.x), Math.round(b.y), Math.round(b.x + b.w), Math.round(b.y + b.h));
    }
    for (let i = 0; i < boxes.length; i++) for (let k = i + 1; k < boxes.length; k++) {
      const a = boxes[i], b = boxes[k], w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (w > 3 && h > 3) say(at, 'overlap', a.name, b.name, `${Math.round(w)} x ${Math.round(h)}`);
    }
    const tiny = s.boxes.length; if (!tiny) say(at, 'empty');
  });
  console.log(bad ? `${bad} to look at` : 'OK: nothing overlaps, nothing is outside the safe box');
}

if (what === 'check') check();
if (what === 'slides') for (const d of decks) { mkdirSync(join(out, d.id), { recursive: true }); d.slides.forEach((s, i) => writeFileSync(join(out, d.id, `${i + 1}.png`), paint(s).encodeSync('png'))); console.log(d.id, d.slides.length, 'slides'); }
if (what === 'sheet') { mkdirSync(out, { recursive: true }); for (const d of decks) {
  const k = 0.36, w = Math.round(W * k), h = Math.round(H * k), c = createCanvas(d.slides.length * (w + 12) + 12, h + 24), x = c.getContext('2d'); x.fillStyle = '#8b9388'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high';
  d.slides.forEach((s, i) => x.drawImage(paint(s), 12 + i * (w + 12), 12, w, h)); writeFileSync(join(out, `${d.id}.jpg`), c.encodeSync('jpeg', 90));
} }

// The video: each slide builds up, waits, and swipes to the next, like the slideshow itself.
const FPS = 30, SWIPE = 0.3;
export function plan(d) { let t = 0; return d.slides.map((s) => { const from = t; t += s.seconds; return { s, from, to: t }; }); }
if (what === 'video') for (const d of decks) {
  const shots = plan(d), total = shots.at(-1).to, dir = join(out, d.id); mkdirSync(dir, { recursive: true });
  const cues = { seconds: total, swipes: shots.slice(1).map((p) => p.from - SWIPE / 2), pops: shots.flatMap((p) => p.s.pops().map((x) => p.from + x)) };
  writeFileSync(join(dir, 'cues.json'), JSON.stringify(cues));
  const wav = spawnSync('python3', [join(HERE, 'sound.py'), join(dir, 'cues.json'), join(dir, 'sound.wav'), d.id.slice(0, 2)], { stdio: 'inherit' }); if (wav.status) process.exit(1);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', `${FPS}`, '-i', '-', '-i', join(dir, 'sound.wav'), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '15', '-threads', '1',
    '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', join(dir, `${d.id}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
  const c = createCanvas(W, H), x = c.getContext('2d'), frames = Math.round(total * FPS), ease = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);
  let kept = null;                       // a finished slide that just stands there is drawn once
  for (let f = 0; f < frames; f++) {
    const t = f / FPS, now = shots.findIndex((p) => t >= p.from + SWIPE && t < p.to - SWIPE && p.s.still(t - p.from));
    if (now >= 0 && kept?.now === now) { if (!ff.stdin.write(kept.data)) await new Promise((r) => ff.stdin.once('drain', r)); continue; }
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.fillStyle = BG; x.fillRect(0, 0, W, H);
    shots.forEach((p, i) => {
      const inn = i ? ease(Math.max(0, Math.min(1, (t - p.from + SWIPE / 2) / SWIPE))) : 1, gone = i < shots.length - 1 ? ease(Math.max(0, Math.min(1, (t - p.to + SWIPE / 2) / SWIPE))) : 0;
      if (inn <= 0 || gone >= 1) return;
      x.save(); x.translate(W * (1 - inn) - W * gone, 0); p.s.draw(x, t - p.from); x.restore();
    });
    const data = Buffer.from(c.data()); kept = now >= 0 ? { now, data } : null;
    if (!ff.stdin.write(data)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r)); console.log(d.id, `${total.toFixed(1)} s`);
}
