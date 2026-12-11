import { isGeminiModel } from './gemini.js';
import { extractText, withTimeout } from './model.js';
import { parseRatingText, ratingBody } from './ratingAnswer.js';
import { RATING_FORMAT, ratingPrompt } from './ratingPrompt.js';
import { scanText, validateRatingScan } from './ratingScan.js';

/**
 * POST /rate: the AI rating (docs/face-rating.md). One selfie from the app's camera in (after the person agreed on the
 * rating's consent screen), after a full face scan with its numbers (ratingScan.js), the rating out. Framework-neutral like handleChat: { method, rawBody, ip } in,
 * { status, body } out.
 * - The photo goes only to Google's Gemini (the consent names Google), never to the Workers AI fallback.
 * - The photo and the scan's numbers are never stored or logged; the app ID and the IP never reach the model.
 * - A rating is counted only once it succeeded (ratingAccess.js).
 */

/** Attempts a day per app ID and per IP, against abuse only. The ratings themselves are counted in ratingAccess.js. */
export const RATING_LIMITS = { perUser: 10, perIp: 30 };

/** The app sends a JPEG of at most 1440 px (about 300–600 KB, under 0.8 MB as base64). */
export const PHOTO_LIMITS = { minChars: 8_000, maxChars: 1_400_000 };
const MAX_BODY_BYTES = PHOTO_LIMITS.maxChars + 10_000;

const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const isUserId = (v) => typeof v === 'string' && /^[0-9a-f-]{36}$/.test(v);
const isLocale = (v) => typeof v === 'string' && /^[a-z]{2}(-[A-Za-z]{2,4})?$/.test(v);
const isDeviceToken = (v) => v === undefined || (typeof v === 'string' && /^[A-Za-z0-9+/=]{16,6000}$/.test(v));
/** Base64 of a JPEG: "/9j/" is how a JPEG's first bytes look in base64. */
const isPhoto = (v) =>
  typeof v === 'string' &&
  v.length >= PHOTO_LIMITS.minChars &&
  v.length <= PHOTO_LIMITS.maxChars &&
  v.startsWith('/9j/') &&
  /^[A-Za-z0-9+/]+={0,2}$/.test(v);

/** The clean request, or null: anything unexpected is rejected (a scan too, when one is sent). */
export function validateRatingRequest(body) {
  if (!isObj(body)) return null;
  const { appUserId, locale, photo, deviceToken, scan, ...rest } = body;
  if (Object.keys(rest).length) return null;
  if (!isUserId(appUserId) || !isLocale(locale) || !isDeviceToken(deviceToken) || !isPhoto(photo)) return null;
  if (scan === undefined) return { appUserId, locale, photo, deviceToken };
  const cleanScan = validateRatingScan(scan);
  return cleanScan ? { appUserId, locale, photo, deviceToken, scan: cleanScan } : null;
}

export async function handleRating({ method, rawBody, ip }, { gemini, model, appName, checkRateLimit, checkAccess, timeoutMs = 25_000 }) {
  if (method !== 'POST') return { status: 405, body: { error: 'method' } };
  if (!gemini || !isGeminiModel(model)) return { status: 503, body: { error: 'unconfigured' } };
  if (!rawBody || rawBody.length > MAX_BODY_BYTES) return { status: rawBody ? 413 : 400, body: { error: 'size' } };

  let parsed;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return { status: 400, body: { error: 'invalid' } };
  }
  const input = validateRatingRequest(parsed);
  if (!input) return { status: 400, body: { error: 'invalid' } };

  // Fail closed: without a working rate limiter, refuse (protects the bill).
  const limit = await checkRateLimit({ appUserId: input.appUserId, ip: ip || 'unknown' });
  if (limit === 'limited') return { status: 429, body: { error: 'rateLimited' } };
  if (limit !== 'ok') return { status: 503, body: { error: 'unavailable' } };

  const access = await checkAccess(input);
  if (!access.ok) return { status: access.status, body: access.body };

  const messages = [
    { role: 'system', content: ratingPrompt({ appName, locale: input.locale, withScan: !!input.scan }) },
    {
      role: 'user',
      content: [
        { type: 'text', text: input.scan ? `Here is my photo.\n\n${scanText(input.scan)}` : 'Here is my photo.' },
        { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${input.photo}` } },
      ],
    },
  ];
  const started = Date.now();
  let rating = null;
  try {
    const result = await withTimeout(gemini.run(model, { messages, max_completion_tokens: 700, response_format: RATING_FORMAT }), timeoutMs);
    rating = parseRatingText(extractText(result));
    if (!rating) console.error(`rate: ${model} gave no usable rating after ${Date.now() - started} ms (finish: ${result?.choices?.[0]?.finish_reason ?? 'none'})`);
  } catch (e) {
    console.error(`rate: ${model} failed after ${Date.now() - started} ms: ${String(e?.message ?? e).slice(0, 200)}`);
  }
  if (!rating) return { status: 502, body: { error: 'model' } };
  // No single clear face: nothing is counted, and the app asks for another photo.
  if (rating.face !== 'ok') return { status: 422, body: { error: rating.face } };
  await access.commit();
  return { status: 200, body: ratingBody(rating, access.premium === true) };
}
