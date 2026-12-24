/**
 * SQLite schema, one entry per version. NEVER edit a shipped entry: append a new one instead
 * (MIGRATIONS[n] upgrades a database at user_version n to n + 1).
 */
export const MIGRATIONS: string[] = [
  `
  CREATE TABLE IF NOT EXISTS kv (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY NOT NULL,
    day TEXT NOT NULL,
    finished_at TEXT NOT NULL,
    duration_sec INTEGER NOT NULL,
    total_reps INTEGER NOT NULL,
    kind TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS sessions_day ON sessions (day);
  CREATE TABLE IF NOT EXISTS session_exercises (
    session_id TEXT NOT NULL REFERENCES sessions (id) ON DELETE CASCADE,
    position INTEGER NOT NULL,
    exercise_id TEXT NOT NULL,
    reps INTEGER NOT NULL,
    PRIMARY KEY (session_id, position)
  );
  CREATE TABLE IF NOT EXISTS chat_messages (
    id TEXT PRIMARY KEY NOT NULL,
    role TEXT NOT NULL,
    text TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  `,
  // 2: which 28-day plan day a workout counted for (NULL for single exercises and older workouts). The plan is gone;
  // the columns stay (a shipped migration never changes) and are no longer written or read.
  `
  ALTER TABLE sessions ADD COLUMN plan_level INTEGER;
  ALTER TABLE sessions ADD COLUMN plan_day INTEGER;
  `,
  // 3: the Coach keeps several chats (History). The one conversation so far becomes the first chat.
  `
  ALTER TABLE chat_messages ADD COLUMN chat_id TEXT;
  UPDATE chat_messages SET chat_id = 'first-chat';
  CREATE INDEX IF NOT EXISTS chat_messages_chat ON chat_messages (chat_id, created_at);
  `,
  // 4: face scans (docs/face-scan.md): how far each move rose above the relaxed face (JSON) and the progress photo's
  // file name, if one was saved. Only on this iPhone.
  `
  CREATE TABLE IF NOT EXISTS face_scans (
    id TEXT PRIMARY KEY NOT NULL,
    taken_at TEXT NOT NULL,
    day TEXT NOT NULL,
    moves TEXT NOT NULL,
    photo TEXT
  );
  CREATE INDEX IF NOT EXISTS face_scans_taken ON face_scans (taken_at);
  `,
  // 5: AI ratings (docs/face-rating.md): the scores and short texts the Worker sent (parts and tip with Premium, else
  // NULL and ''). Only on this iPhone; the photo is never kept.
  `
  CREATE TABLE IF NOT EXISTS face_ratings (
    id TEXT PRIMARY KEY NOT NULL,
    taken_at TEXT NOT NULL,
    day TEXT NOT NULL,
    overall REAL NOT NULL,
    summary TEXT NOT NULL,
    parts TEXT,
    tip TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS face_ratings_taken ON face_ratings (taken_at);
  `,
  // 6: the AI's note on the face scan's numbers, for a rating made after a full scan ('' without one).
  `
  ALTER TABLE face_ratings ADD COLUMN scan_note TEXT NOT NULL DEFAULT '';
  `,
  // 7: whether a face scan shows every score without Premium. The scans saved so far do (1); from now on a scan does when
  // it was made with Premium, and a free one shows only its lowest score (docs/face-scan.md "Free and Premium").
  `
  ALTER TABLE face_scans ADD COLUMN open INTEGER NOT NULL DEFAULT 1;
  `,
];
