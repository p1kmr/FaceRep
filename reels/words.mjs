// Prints when each word is said inside each voice clip (<reel>/voice/<id>.wav, made by reels/voice.mjs), for
// captions timed to the voice: Reel Studio's estimate (lib/timings.mjs: the pauses in the sound, shared out by the
// length of each word). Times are seconds from the start of the clip. Paste them into the reel's reel.js.
//   node reels/words.mjs reels/014-phone-neck

import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { estimateTimings, findPauses } from './lib/timings.mjs';
import { readWav } from './lib/wav.mjs';

const reel = resolve(process.argv[2] ?? '');
if (!existsSync(join(reel, 'voice.json'))) {
  console.log('Use: node reels/words.mjs reels/NNN-name  (needs <reel>/voice.json and <reel>/voice/<id>.wav)');
  process.exit(1);
}
const { lines } = JSON.parse(readFileSync(join(reel, 'voice.json'), 'utf8'));
const r2 = (x) => Math.round(x * 100) / 100;
for (const { id, text } of lines) {
  const file = join(reel, 'voice', `${id}.wav`);
  if (!existsSync(file)) {
    console.log(`// ${id}: no clip yet`);
    continue;
  }
  const { pcm, rate } = readWav(readFileSync(file));
  const { start, end, pauses } = findPauses(pcm, rate);
  const words = estimateTimings(pcm, rate, [text]).lines[0].words.map((w) => [w.text, r2(w.start), r2(w.end)]);
  console.log(`// ${id}: ${(pcm.length / rate).toFixed(2)} s, speech ${start.toFixed(2)}–${end.toFixed(2)} s, ` +
    `pauses ${pauses.map((p) => `${p.start.toFixed(2)}–${p.end.toFixed(2)}`).join(' ') || 'none'}`);
  console.log(`  '${id}': ${JSON.stringify(words)},`);
}
