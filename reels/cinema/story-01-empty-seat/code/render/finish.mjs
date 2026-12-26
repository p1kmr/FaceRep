// The last hand:  node render/finish.mjs parts sound.wav film.mp4
//   takes the drawn seconds (render/chunks.py), writes the words on them, and adds the sound.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createCanvas, icon } from './page.mjs';
import { words } from '../words.js';
import { FPS } from '../times.js';

const [parts, sound, out] = process.argv.slice(2).map((p) => resolve(p)), W = 1080, H = 1920, SIZE = W * H * 4;
const list = join(parts, 'list.txt'), files = readdirSync(parts).filter((f) => /^s\d+\.mp4$/.test(f)).sort();
writeFileSync(list, files.map((f) => `file '${join(parts, f)}'`).join('\n'));
const reads = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-vf', 'scale=in_color_matrix=bt709:in_range=tv:out_range=pc', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { stdio: ['ignore', 'pipe', 'inherit'] });
const writes = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-framerate', String(FPS), '-i', '-', '-i', sound,
  '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-maxrate', '24M', '-bufsize', '40M', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movflags', '+faststart', '-shortest', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const closed = once(writes, 'close'), cv = createCanvas(W, H), c = cv.getContext('2d'), im = c.createImageData(W, H), hold = Buffer.alloc(SIZE); let have = 0, n = 0;
for await (const block of reads.stdout) for (let at = 0; at < block.length;) {
  const k = Math.min(SIZE - have, block.length - at); block.copy(hold, have, at, at + k); have += k; at += k;
  if (have < SIZE) continue;
  have = 0; im.data.set(hold); c.putImageData(im, 0, 0); c.save(); words(c, n / FPS, { icon }); c.restore(); n++;
  if (!writes.stdin.write(Buffer.from(c.getImageData(0, 0, W, H).data.buffer))) await once(writes.stdin, 'drain');
}
writes.stdin.end(); const [code] = await closed; if (code) throw new Error(`ffmpeg stopped with ${code}`);
console.log(`${out}: ${n} frames from ${files.length} parts`);
