// Talks to the renderer (march.cpp): send it a frame's numbers, get the finished picture back.
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)), FILES = ['march.cpp', 'trace.h', 'shade.h', 'shapes.h', 'scene.h', 'simd.h', 'post.h', 'hair.h'];
/** Every computer calls its own processor something else: the first way that works is taken. */
function compile(out) {
  const base = ['-O3', '-ffast-math', '-std=c++20', '-pthread', '-Wno-invalid-feature-combination', '-Wno-psabi', HERE + 'march.cpp', '-o', out];
  for (const cpu of [['-march=native'], ['-mcpu=native'], []]) try { return execFileSync('clang++', [...cpu, ...base], { stdio: ['ignore', 'ignore', cpu.length ? 'ignore' : 'inherit'] }); } catch (e) { if (e.code === 'ENOENT') throw new Error('clang++ is missing. On a Mac: xcode-select --install'); if (!cpu.length) throw e; }
}
export function build() {
  const out = join(process.env.MARCH_DIR ?? tmpdir(), 'story-march');
  if (!existsSync(out) || FILES.some((f) => statSync(HERE + f).mtimeMs > statSync(out).mtimeMs))
    compile(out);
  return out;
}
export function start({ threads } = {}) {
  const p = spawn(build(), [], { stdio: ['pipe', 'pipe', 'inherit'], env: { ...process.env, ...(threads ? { THREADS: String(threads) } : {}) } });
  const waiting = [];
  let have = [], size = 0;
  p.stdout.on('data', (d) => {
    have.push(d);
    size += d.length;
    while (waiting.length && size >= waiting[0].bytes) {
      const all = Buffer.concat(have), { bytes, done } = waiting.shift();
      done(all.subarray(0, bytes));
      have = [all.subarray(bytes)];
      size = have[0].length;
    }
  });
  p.on('exit', (code) => { if (code) { console.error(`renderer stopped with ${code}`); process.exit(1); } });
  p.stdin.on('error', () => {});
  const send = (...b) => b.forEach((x) => p.stdin.write(x));
  return {
    picture(slot, w, h, data) { send(Buffer.from('TEXR'), Buffer.from(Int32Array.of(slot, w, h).buffer), Buffer.from(data.buffer, data.byteOffset, data.byteLength)); },
    hair(slot, { n, P, cloudy, pos, wide, tint }) { const raw = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength); send(Buffer.from('HAIR'), Buffer.from(Int32Array.of(slot, n, P, cloudy ? 1 : 0).buffer), raw(pos), raw(wide), raw(tint)); },
    frame(numbers, W, H) { send(Buffer.from('FRAM'), Buffer.from(Int32Array.of(numbers.length).buffer), Buffer.from(numbers.buffer, numbers.byteOffset, numbers.byteLength)); return new Promise((done) => waiting.push({ bytes: W * H * 4, done })); },
    close: () => p.stdin.end(),
  };
}
