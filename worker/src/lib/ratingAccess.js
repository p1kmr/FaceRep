/**
 * Who may get an AI rating (docs/face-rating.md), checked on the server like the Coach (access.js):
 * - without Premium: FREE_RATINGS, so none. Only apps up to 1.0.1 still get their one free rating (freeLimits.js), in
 *   all per app ID (it lives in the Keychain, so reinstalling keeps the count), only on a verified iPhone (DeviceCheck),
 *   and the answer has the overall score and its summary only;
 * - Premium (RevenueCat): PREMIUM_PER_DAY a day (UTC), with every part and the tip.
 * A rating counts only once it succeeded (commit): a photo without a face or a failed model call is never counted.
 * Counts only, never the photo or the rating.
 */

/** Free AI ratings: none, as the app says everywhere (npm run review:check). */
export const FREE_RATINGS = 0;
/** Premium: a new rating once a day, so nobody re-rates the same face over and over. */
export const PREMIUM_PER_DAY = 1;

const ALL = 'all';
const dayOf = (now) => now.toISOString().slice(0, 10);

const ADD = `INSERT INTO rating_usage (app_user_id, period, count) VALUES (?1, ?2, 1)
  ON CONFLICT (app_user_id, period) DO UPDATE SET count = count + 1`;

/** Ratings per app ID: in all ('all') and per UTC day. */
export function createRatingUsage(db) {
  return {
    async get(appUserId, period) {
      const row = await db.prepare('SELECT count FROM rating_usage WHERE app_user_id = ?1 AND period = ?2').bind(appUserId, period).first();
      return row?.count ?? 0;
    },
    /** One finished rating, counted in all and, with Premium, on its day (a free rating never uses up Premium's). */
    async add(appUserId, day) {
      const periods = day ? [ALL, day] : [ALL];
      await db.batch(periods.map((period) => db.prepare(ADD).bind(appUserId, period)));
    },
  };
}

/** Deletes the day counters from before yesterday; the 'all' counts stay (run daily by the cron trigger). */
export async function pruneRatingUsage(db, now = new Date()) {
  const cutoff = new Date(now.getTime() - 2 * 86_400_000).toISOString().slice(0, 10);
  await db.prepare("DELETE FROM rating_usage WHERE period <> 'all' AND period < ?1").bind(cutoff).run();
}

const deny = (status, error) => ({ ok: false, status, body: { error } });

/**
 * { ok: true, premium, commit } or { ok: false, status, body }: 402 freeUsed (the app opens the paywall), 429 today
 * (Premium's rating for today is done), 403 device (not a verified iPhone), 503 unavailable.
 * Without RevenueCat the route stays closed: unlike the Coach it sends a photo, so it never runs without its limits.
 */
export function createRatingAccess({ isPremium, usage, deviceCheck, freeRatings = FREE_RATINGS, perDay = PREMIUM_PER_DAY }) {
  return async function checkRatingAccess({ appUserId, deviceToken }, now = new Date()) {
    if (!isPremium || !usage) return deny(503, 'unconfigured');
    const premium = await isPremium(appUserId, now);
    if (premium === 'unavailable') return deny(503, 'unavailable');
    const day = dayOf(now);
    const commit = async () => {
      await usage.add(appUserId, premium ? day : null).catch(() => console.error('rating usage: count failed'));
    };
    try {
      if (premium) {
        if ((await usage.get(appUserId, day)) >= perDay) return deny(429, 'today');
        return { ok: true, premium: true, commit };
      }
      // Nothing free to give: Premium only, so there's no iPhone to check.
      if (freeRatings <= 0) return deny(402, 'freeUsed');
      if (deviceCheck) {
        if (!deviceToken) return deny(403, 'device');
        const device = await deviceCheck.query(deviceToken);
        if (!device.ok) return device.reason === 'invalid' ? deny(403, 'device') : deny(503, 'unavailable');
      }
      if ((await usage.get(appUserId, ALL)) >= freeRatings) return deny(402, 'freeUsed');
    } catch {
      return deny(503, 'unavailable');
    }
    return { ok: true, premium: false, commit };
  };
}
