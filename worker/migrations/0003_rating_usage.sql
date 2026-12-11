-- AI ratings used per app ID (docs/face-rating.md). Counts only: never the photo or the rating.
CREATE TABLE IF NOT EXISTS rating_usage (
  app_user_id TEXT NOT NULL,  -- the app's random ID (also its RevenueCat ID)
  period TEXT NOT NULL,       -- 'all' (every rating ever: the free one) or 'YYYY-MM-DD' (UTC, Premium's daily one)
  count INTEGER NOT NULL,
  PRIMARY KEY (app_user_id, period)
);
