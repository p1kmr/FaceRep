/**
 * Tries the AI rating (docs/face-rating.md) on your own photos with the same prompt and settings as POST /rate, before
 * a deploy or after changing the prompt or the model. Run from worker/:
 *
 *   node scripts/rate-test.mjs photo1.jpg photo2.jpg
 *
 * - The Gemini key comes from GEMINI_API_KEY in this terminal only. It is never printed, saved or logged.
 * - Each photo is rated 3 times (--runs 3), to see whether the same photo gets the same scores.
 * - --model gemini-3.5-flash tries another model (default: RATING_MODEL in wrangler.jsonc), --locale es another language.
 * - Photos must be JPEG, at most 1440 px (like the app's). From an iPhone photo (HEIC):
 *   sips -s format jpeg -Z 1440 photo.heic --out photo.jpg
 * - Use only photos of yourself, or of adults who agreed: they go to Google like in the app.
 */
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

import { createGemini } from '../src/lib/gemini.js';
import { extractText, withTimeout } from '../src/lib/model.js';
import { PHOTO_LIMITS } from '../src/lib/rating.js';
import { parseRatingText } from '../src/lib/ratingAnswer.js';
import { PARTS, RATING_FORMAT, ratingPrompt } from '../src/lib/ratingPrompt.js';

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args.splice(i, 2)[1] : fallback;
};
const wrangler = readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8');
const model = option('model', wrangler.match(/"RATING_MODEL":\s*"([^"]+)"/)?.[1] ?? 'gemini-3.5-flash-lite');
const locale = option('locale', 'en');
const runs = Number(option('runs', '3')) || 3;
const photos = args;

if (!process.env.GEMINI_API_KEY) {
  console.error('GEMINI_API_KEY is not set in this terminal.');
  process.exit(1);
}
if (!photos.length) {
  console.error('Usage: node scripts/rate-test.mjs photo.jpg [more.jpg] [--model id] [--locale es] [--runs 3]');
  process.exit(1);
}

const gemini = createGemini({ apiKey: process.env.GEMINI_API_KEY });
const range = (values) => (values.length ? `${Math.min(...values)}–${Math.max(...values)}` : '–');

for (const file of photos) {
  const photo = readFileSync(file).toString('base64');
  if (!photo.startsWith('/9j/') || photo.length > PHOTO_LIMITS.maxChars) {
    console.log(`\n${basename(file)}: not a JPEG of at most 1440 px. Try: sips -s format jpeg -Z 1440 "${file}" --out photo.jpg`);
    continue;
  }
  console.log(`\n${basename(file)} · ${model} · ${locale}`);
  const overall = [];
  for (let run = 1; run <= runs; run++) {
    const started = Date.now();
    const messages = [
      { role: 'system', content: ratingPrompt({ appName: 'FaceRep', locale }) },
      { role: 'user', content: [{ type: 'text', text: 'Here is my photo.' }, { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${photo}` } }] },
    ];
    try {
      const result = await withTimeout(gemini.run(model, { messages, max_completion_tokens: 700, response_format: RATING_FORMAT }), 25_000);
      const rating = parseRatingText(extractText(result));
      const ms = Date.now() - started;
      if (!rating) {
        console.log(`  ${run}. no usable rating (${ms} ms): ${extractText(result).slice(0, 300)}`);
      } else if (rating.face !== 'ok') {
        console.log(`  ${run}. face: ${rating.face} (${ms} ms)`);
      } else {
        overall.push(rating.overall);
        const parts = PARTS.map((p) => `${p} ${rating.parts[p].score}`).join(' · ');
        console.log(`  ${run}. ${rating.overall}/10 (${ms} ms) · ${parts}`);
        console.log(`     ${rating.summary || '(summary dropped)'}`);
        if (run === 1) {
          for (const p of PARTS) console.log(`     ${p}: ${rating.parts[p].note || '(note dropped)'}`);
          console.log(`     tip: ${rating.tip || '(tip dropped)'}`);
        }
      }
    } catch (e) {
      console.log(`  ${run}. failed: ${String(e?.message ?? e).slice(0, 300)}`);
    }
  }
  console.log(`  overall across runs: ${range(overall)}`);
}
