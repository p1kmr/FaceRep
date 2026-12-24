import { createAccessCheck, createFreeUsage, createPremiumCheck, pruneFreeUsage } from './lib/access.js';
import { CONTENT_LIMITS, createContentTokens, handleContentFile, handleContentRequest, tokenOf } from './lib/content.js';
import { createDeviceCheck } from './lib/devicecheck.js';
import { freeLimitsFor, VERSION_HEADER } from './lib/freeLimits.js';
import { chooseModels, createGemini, createModels } from './lib/gemini.js';
import { handleChat } from './lib/handler.js';
import { handleRating, RATING_LIMITS } from './lib/rating.js';
import { createRatingAccess, createRatingUsage, pruneRatingUsage } from './lib/ratingAccess.js';
import { createD1RateLimiter, pruneRateLimits } from './lib/ratelimit.js';
import { renderPage } from './pages.js';

/**
 * FaceRep API (Cloudflare Worker).
 * POST /chat → a Coach question (+ recent turns and an anonymous training context) in, an answer out.
 *   Google's Gemini API answers (GEMINI_API_KEY), Workers AI (env.AI) when it fails. With REVENUECAT_SECRET_KEY set,
 *   only Premium users get through, and apps up to 1.0.1 with free answers left (lib/freeLimits.js); the DEVICECHECK_*
 *   secrets add the iPhone check for those.
 * POST /content, GET /content/files/… → the Premium exercises, only after RevenueCat confirms Premium (lib/content.js).
 * POST /rate → the AI rating: one selfie in (after the rating's consent), the rating out (lib/rating.js). The photo
 *   goes only to Gemini and is never stored; the ratings are counted per app ID (lib/ratingAccess.js).
 * GET /privacy, /terms, /support → the public pages the App Store asks for.
 * Every request runs this code first (wrangler.jsonc assets.run_worker_first), so the Premium files are never public.
 */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/content' || url.pathname.startsWith('/content/files/')) return content(request, url, env);
    if (url.pathname === '/rate') return rate(request, env);
    if (url.pathname !== '/chat') {
      const page = request.method === 'GET' ? renderPage(url.pathname, env) : null;
      return page ?? Response.json({ error: 'notFound' }, { status: 404 });
    }

    const input = {
      method: request.method,
      rawBody: request.method === 'POST' ? await request.text() : '',
      ip: request.headers.get('CF-Connecting-IP') ?? '',
    };
    const isPremium = createPremiumCheck({ secretKey: env.REVENUECAT_SECRET_KEY });
    const result = await handleChat(input, {
      ai: createModels({ ai: env.AI, gemini: createGemini({ apiKey: env.GEMINI_API_KEY }) }),
      ...chooseModels({ model: env.AI_MODEL, fallbackModel: env.AI_FALLBACK_MODEL, geminiKey: env.GEMINI_API_KEY }),
      maxOutputTokens: Number(env.AI_MAX_OUTPUT_TOKENS) || undefined,
      appName: env.APP_NAME,
      checkRateLimit: createD1RateLimiter(env.DB, { ipSecret: env.IP_HASH_SECRET }),
      checkAccess: createAccessCheck({
        isPremium,
        freeUsage: createFreeUsage(env.DB),
        deviceCheck: createDeviceCheck({ keyP8: env.DEVICECHECK_KEY, keyId: env.DEVICECHECK_KEY_ID, teamId: env.APPLE_TEAM_ID }),
        freePerMonth: freeLimitsFor(request.headers.get(VERSION_HEADER)).answersPerMonth,
      }),
    });
    return Response.json(result.body, { status: result.status, headers: { 'Cache-Control': 'no-store' } });
  },

  // Daily cleanup of old counters (see "triggers" in wrangler.jsonc).
  async scheduled(_event, env) {
    await pruneRateLimits(env.DB);
    await pruneFreeUsage(env.DB);
    // Before `npm run db:migrate` has created its table this fails; the other counters are pruned anyway.
    await pruneRatingUsage(env.DB).catch(() => console.error('rating usage: prune failed'));
  },
};

/** POST /rate (lib/rating.js). */
async function rate(request, env) {
  const result = await handleRating(
    { method: request.method, rawBody: request.method === 'POST' ? await request.text() : '', ip: request.headers.get('CF-Connecting-IP') ?? '' },
    {
      gemini: env.GEMINI_API_KEY ? createGemini({ apiKey: env.GEMINI_API_KEY }) : null,
      model: env.RATING_MODEL,
      appName: env.APP_NAME,
      checkRateLimit: createD1RateLimiter(env.DB, { ipSecret: env.IP_HASH_SECRET, prefix: 'rate:', limits: RATING_LIMITS }),
      checkAccess: createRatingAccess({
        isPremium: createPremiumCheck({ secretKey: env.REVENUECAT_SECRET_KEY }),
        usage: env.DB ? createRatingUsage(env.DB) : null,
        deviceCheck: createDeviceCheck({ keyP8: env.DEVICECHECK_KEY, keyId: env.DEVICECHECK_KEY_ID, teamId: env.APPLE_TEAM_ID }),
        freeRatings: freeLimitsFor(request.headers.get(VERSION_HEADER)).ratings,
      }),
    },
  );
  return Response.json(result.body, { status: result.status, headers: { 'Cache-Control': 'no-store' } });
}

const asset = (env, path) => env.CONTENT.fetch(`https://assets.local/${path}`);

async function readPack(env) {
  const res = await asset(env, 'pack.json');
  return res.ok ? res.text() : null;
}

/** The file path after /content/files/, or '' when it isn't valid URL encoding. */
function filePath(url) {
  try {
    return decodeURIComponent(url.pathname.slice('/content/files/'.length));
  } catch {
    return '';
  }
}

async function content(request, url, env) {
  const noStore = { 'Cache-Control': 'no-store' };
  const tokens = createContentTokens(env.REVENUECAT_SECRET_KEY);
  if (url.pathname === '/content') {
    const result = await handleContentRequest(
      { method: request.method, rawBody: request.method === 'POST' ? await request.text() : '', ip: request.headers.get('CF-Connecting-IP') ?? '' },
      {
        checkRateLimit: createD1RateLimiter(env.DB, {
          ipSecret: env.IP_HASH_SECRET,
          prefix: 'content:',
          limits: { perUser: CONTENT_LIMITS.perUser, perIp: CONTENT_LIMITS.perIp },
        }),
        isPremium: createPremiumCheck({ secretKey: env.REVENUECAT_SECRET_KEY }),
        tokens,
        readPack: env.CONTENT ? () => readPack(env) : null,
      },
    );
    return typeof result.body === 'string'
      ? new Response(result.body, { status: result.status, headers: { 'Content-Type': 'application/json', ...noStore } })
      : Response.json(result.body, { status: result.status, headers: noStore });
  }
  const result = await handleContentFile(
    { method: request.method, path: filePath(url), token: tokenOf(request, url) },
    { tokens, fetchAsset: env.CONTENT ? (path) => asset(env, path) : null },
  );
  if (!result.asset) return Response.json(result.body, { status: result.status, headers: noStore });
  const file = new Response(result.asset.body, result.asset);
  file.headers.set('Cache-Control', 'private, no-store');
  return file;
}
