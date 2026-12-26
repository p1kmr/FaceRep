// Makes the pictures, with no browser.
//   node --no-warnings render/film.mjs --stills=1.5,8 [--w=360] [--cols=5]     a sheet of moments: out/sheet.jpg
//   node --no-warnings render/film.mjs --every=0.25 --from=0 --to=8            a sheet of a stretch
//   node --no-warnings render/film.mjs --test=moods --stills=0,1,2             somebody from shots/test.js
//   node --no-warnings render/film.mjs --mp4 [--from= --to=] [--w=1080]        a silent stretch; render/join.mjs puts them together with the sound
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { start } from './march.mjs';
import { createCanvas, icon } from './page.mjs';

const args = process.argv.slice(2), flag = (n, d) => { const a = args.find((x) => x === `--${n}` || x.startsWith(`--${n}=`)); return a ? a.split('=')[1] ?? true : d; };
const out = resolve(flag('out', 'out')), test = flag('test');
const { Scene } = await import('../engine/scene.js'), { pack } = await import('../engine/pack.js'), { Pictures } = await import('../engine/pictures.js');
const film = test ? await import('../shots/test.js').then((m) => ({ draw: (S, t) => { m[test](S, t); return S; }, shotAt: () => test, over: () => {}, FPS: 30, SECONDS: 10 })) : { ...(await import('../film.js')), ...(await import('../times.js')) };
const { draw, over, shotAt, FPS, SECONDS } = film;
const mp4 = flag('mp4'), W = +flag('w', mp4 ? 1080 : 360), H = Math.round(W * +flag('tall', 16 / 9)), quality = +flag('q', 1);
mkdirSync(out, { recursive: true });
const ray = start({ threads: flag('threads') }), pics = new Pictures(createCanvas, ray.picture, ray.hair), art = { icon };

function shoot(t) {
  const name = shotAt(t), S = draw(new Scene(t, pics), t, name), before = Math.max(0, t - 1 / FPS), was = draw(new Scene(before, pics), before, name);
  if (S.empty) return { S, data: Promise.resolve(null) };
  return { S, data: ray.frame(pack(S, was, { W, H, quality, frame: Math.round(t * FPS) }), W, H) };
}
function finish(c, x, y, data, S, t) {
  if (data) { const im = c.createImageData(W, H); im.data.set(data); c.putImageData(im, x, y); } else { c.fillStyle = '#000'; c.fillRect(x, y, W, H); }
  c.save();
  c.beginPath(); c.rect(x, y, W, H); c.clip();
  c.translate(x, y);
  c.scale(W / 1080, W / 1080);
  if (!flag('bare')) over(c, t, art, S);
  c.restore();
}

if (!mp4) {
  const from = +flag('from', 0), to = +flag('to', SECONDS), every = flag('every') && +flag('every'), began = Date.now();
  const list = every ? Array.from({ length: Math.ceil((to - from) / every - 1e-6) }, (_, i) => +(from + i * every).toFixed(3)) : String(flag('stills', '1,2,3')).split(',').map(Number);
  const cols = Math.min(+flag('cols', 5), list.length), sheet = createCanvas(W * cols, H * Math.ceil(list.length / cols)), c = sheet.getContext('2d');
  for (const [i, t] of list.entries()) {
    const { S, data } = shoot(t), x = (i % cols) * W, y = Math.floor(i / cols) * H;
    finish(c, x, y, await data, S, t);
    if (flag('clean')) continue;
    c.fillStyle = '#0F0'; c.font = `700 ${Math.round(W / 22)}px Inter`; c.textAlign = 'left';
    c.fillText(String(t), x + 6, y + W / 18);
  }
  const file = join(out, flag('name', 'sheet.jpg'));
  writeFileSync(file, file.endsWith('png') ? sheet.toBuffer('image/png') : sheet.toBuffer('image/jpeg', 90));
  console.log(`${file}  ${list.length} pictures, ${((Date.now() - began) / 1000 / list.length).toFixed(2)} s each`);
} else {
  const from = +flag('from', 0), to = +flag('to', SECONDS), a = Math.round(from * FPS), b = Math.round(to * FPS), file = join(out, flag('name', 'film.mp4')), began = Date.now();
  const ff = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-framerate', String(FPS), '-i', '-',
    '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:v', 'libx264', '-preset', flag('preset', 'medium'), '-crf', flag('crf', '15'), '-movflags', '+faststart', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const closed = once(ff, 'close'), cv = createCanvas(W, H), c = cv.getContext('2d'), queue = [];
  for (let n = a; n < b; n++) {
    if (!queue.length) queue.push([n / FPS, shoot(n / FPS)]);
    if (n + 1 < b) queue.push([(n + 1) / FPS, shoot((n + 1) / FPS)]);
    const [t, { S, data }] = queue.shift();
    finish(c, 0, 0, await data, S, t);
    if (!ff.stdin.write(Buffer.from(c.getImageData(0, 0, W, H).data.buffer))) await once(ff.stdin, 'drain');
    if ((n - a) % 30 === 29) console.log(`${n - a + 1} of ${b - a} frames, ${((Date.now() - began) / 1000).toFixed(0)} s`);
  }
  ff.stdin.end();
  const [code] = await closed;
  if (code !== 0) throw new Error(`ffmpeg stopped with ${code}`);
  console.log(`OK ${file}: ${b - a} frames, ${(statSync(file).size / 1e6).toFixed(1)} MB, ${((Date.now() - began) / 1000).toFixed(0)} s`);
}
ray.close();
