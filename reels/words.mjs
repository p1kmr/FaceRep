// Prints when each word is said inside each voice clip (<reel>/voice/<id>.wav, made by reels/voice.mjs), for
// captions timed to the voice: Reel Studio's estimate (lib/timings.mjs: the pauses in the sound, shared out by the
// length of each word). Times are seconds from the start of the clip. A line with no clip yet gets a guess at Puck's usual
// speed (measured on 032 to 036), so a reel can be built before its voice is recorded.
//   node reels/words.mjs reels/014-phone-neck            prints the lines for reel.js
//   node reels/words.mjs reels/014-phone-neck --write    puts them into the reel's reel.js itself (its WORDS)

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { estimateTimings, findPauses, weightOf } from './lib/timings.mjs';
import { readWav } from './lib/wav.mjs';

const args = process.argv.slice(2);
const reel = resolve(args.find((a) => !a.startsWith('--')) ?? '');
if (!existsSync(join(reel, 'voice.json'))) {
  console.log('Use: node reels/words.mjs reels/NNN-name [--write]  (needs <reel>/voice.json; <reel>/voice/<id>.wav for real times)');
  process.exit(1);
}
const { lines } = JSON.parse(readFileSync(join(reel, 'voice.json'), 'utf8'));
const r2 = (x) => Math.round(x * 100) / 100;
// No clip yet: 0.058 s for each unit of word length, 0.42 s after a sentence and 0.15 s after a comma.
function guess(text) {
  let t = 0.04;
  return text.trim().split(/\s+/).map((word) => {
    const start = t, end = start + weightOf(word) * 0.058;
    t = end + (/[.?!]$/.test(word) ? 0.42 : /,$/.test(word) ? 0.15 : 0);
    return [word, r2(start), r2(end)];
  });
}
const found = lines.map(({ id, text }) => {
  const file = join(reel, 'voice', `${id}.wav`);
  if (!existsSync(file)) return { id, note: 'no clip yet: a guess', words: guess(text) };
  const { pcm, rate } = readWav(readFileSync(file));
  const { start, end, pauses } = findPauses(pcm, rate);
  const words = estimateTimings(pcm, rate, [text]).lines[0].words.map((w) => [w.text, r2(w.start), r2(w.end)]);
  return { id, words, note: `${(pcm.length / rate).toFixed(2)} s, speech ${start.toFixed(2)}–${end.toFixed(2)} s, ` +
    `pauses ${pauses.map((p) => `${p.start.toFixed(2)}–${p.end.toFixed(2)}`).join(' ') || 'none'}` };
});
const line = ({ id, words }) => `  '${id}': ${JSON.stringify(words)},`;
if (args.includes('--write')) {
  const file = join(reel, 'reel.js');
  let code = readFileSync(file, 'utf8');
  for (const f of found) {
    const old = new RegExp(`^ {2}'${f.id}': \\[\\[.*\\]\\],$`, 'm');
    if (!old.test(code)) throw new Error(`reel.js has no WORDS line for ${f.id}`);
    code = code.replace(old, () => line(f));
    console.log(`OK ${f.id}: ${f.note}`);
  }
  writeFileSync(file, code);
} else for (const f of found) console.log(`// ${f.id}: ${f.note}\n${line(f)}`);
