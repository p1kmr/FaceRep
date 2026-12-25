// The phonk beat of page/sound.js with comic sound effects over it, all made in code. A reel sets makeSound: comicSound and lists its
// effects in REEL.comic.list as [name, seconds, options]; the names are the functions in effects.js. Loudness like reel 047's.

import { makeSound } from '/page/sound.js';
import * as EFFECTS from '/page/comic/effects.js';

const PEAK = 0.9;
export async function comicSound(reel) {
  const mix = await layer(reel);
  let peak = 0;
  for (let ch = 0; ch < 2; ch++) for (const v of mix.getChannelData(ch)) peak = Math.max(peak, Math.abs(v));
  const n = mix.length, out = 0.2 * mix.sampleRate;
  for (let ch = 0; ch < 2; ch++) { const m = mix.getChannelData(ch); for (let i = 0; i < n; i++) m[i] *= (PEAK / peak) * Math.min(1, (n - 1 - i) / out); }
  return mix;
}

/** The mix before its last level; beat: 0 or effects: 0 leaves one of them out (the renderer's --balance). */
export async function layer(reel, only = {}) {
  const beat = await makeSound(reel), ctx = new OfflineAudioContext(2, beat.length, beat.sampleRate);
  const limit = ctx.createDynamicsCompressor(), music = ctx.createBufferSource(), level = ctx.createGain(), fx = ctx.createGain();
  Object.entries({ threshold: -5, knee: 2, ratio: 14, attack: 0.002, release: 0.09 }).forEach(([k, v]) => (limit[k].value = v));
  limit.connect(ctx.destination);
  music.buffer = beat;
  level.gain.value = only.beat ?? reel.comic?.beat ?? 0.78;
  fx.gain.value = only.effects ?? reel.comic?.effects ?? 1;
  music.connect(level).connect(limit);
  fx.connect(limit);
  music.start(0);
  const noise = ctx.createBuffer(1, beat.sampleRate * 2, beat.sampleRate), d = noise.getChannelData(0);
  let x = 2463;
  for (let i = 0; i < d.length; i++) { x = (Math.imul(x, 1103515245) + 12345) | 0; d[i] = ((x >>> 0) / 2 ** 32) * 2 - 1; }
  for (const [name, at, options] of reel.comic?.list ?? []) {
    if (!EFFECTS[name]) throw new Error(`no comic effect "${name}": there are ${Object.keys(EFFECTS).join(', ')}`);
    EFFECTS[name]({ ctx, out: fx, noise }, at, options ?? {});
  }
  return ctx.startRendering();
}
