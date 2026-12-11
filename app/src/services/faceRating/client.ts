import { CONFIG } from '@/constants/config';
import { RATING } from '@/constants/faceRating';
import { getDeviceCheckToken } from '@/services/ai/deviceCheck';

import { parseRatingReply } from './parse';
import { RatingRequestError, type RatingError, type RatingReply, type RatingScan } from './types';

/** The Worker's 422 answers: no single clear face in the photo. */
const FACE_ERRORS: Record<string, RatingError> = { none: 'noFace', many: 'manyFaces', unclear: 'unclear' };

/**
 * POSTs the photo (a base64 JPEG), and after a full scan its numbers, to our Worker (worker/src/lib/rating.js), which
 * has Google Gemini rate it and checks Premium and the free rating itself. Only ever called after the rating's consent (5.1.2(i)). Status codes: 402 the
 * free rating is used, 429 today's rating is done (Premium) or too many tries, 403 not a verified iPhone, 422 no
 * single clear face (not counted).
 */
export async function requestRating(
  input: { appUserId: string; locale: string; photo: string; scan?: RatingScan },
  fetchImpl: typeof fetch = fetch,
): Promise<RatingReply> {
  if (!CONFIG.rateUrl) throw new RatingRequestError('notConfigured');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), RATING.requestTimeoutMs);
  let response: Response;
  try {
    // Proves to the server this is FaceRep on a real iPhone (the free rating is counted per app ID).
    const deviceToken = await getDeviceCheckToken();
    response = await fetchImpl(CONFIG.rateUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(deviceToken ? { ...input, deviceToken } : input),
      signal: controller.signal,
    });
  } catch {
    throw new RatingRequestError('offline');
  } finally {
    clearTimeout(timer);
  }
  const body = (await response.json().catch(() => null)) as { error?: unknown } | null;
  const error = typeof body?.error === 'string' ? body.error : '';
  if (response.status === 402) throw new RatingRequestError('freeUsed');
  if (response.status === 403) throw new RatingRequestError('device');
  if (response.status === 429) throw new RatingRequestError(error === 'today' ? 'today' : 'rateLimited');
  if (response.status === 422) throw new RatingRequestError(FACE_ERRORS[error] ?? 'unclear');
  if (!response.ok) throw new RatingRequestError('server');
  const reply = parseRatingReply(body);
  if (!reply) throw new RatingRequestError('server');
  return reply;
}
