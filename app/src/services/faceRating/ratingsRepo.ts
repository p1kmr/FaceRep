import { getDatabase } from '@/services/db/database';
import { isISODate } from '@/utils/dates';

import { parseRatingReply } from './parse';
import type { FaceRating } from './types';

interface RatingRow {
  id: string;
  taken_at: string;
  day: string;
  overall: number;
  summary: string;
  parts: string | null;
  tip: string;
  scan_note: string;
}

function toRating(row: RatingRow): FaceRating | null {
  let parts: unknown = null;
  try {
    parts = row.parts ? JSON.parse(row.parts) : null;
  } catch {
    parts = null;
  }
  const reply = parseRatingReply({ overall: row.overall, summary: row.summary, parts, tip: row.tip, scan: row.scan_note });
  if (!reply || !isISODate(row.day)) return null;
  return { ...reply, id: row.id, takenAt: row.taken_at, day: row.day };
}

/** Newest first. Only on this iPhone (docs/face-rating.md). */
export async function listRatings(): Promise<FaceRating[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<RatingRow>('SELECT id, taken_at, day, overall, summary, parts, tip, scan_note FROM face_ratings ORDER BY taken_at DESC');
  return rows.map(toRating).filter((r): r is FaceRating => r !== null);
}

export async function insertRating(r: FaceRating): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    'INSERT INTO face_ratings (id, taken_at, day, overall, summary, parts, tip, scan_note) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    r.id,
    r.takenAt,
    r.day,
    r.overall,
    r.summary,
    r.parts ? JSON.stringify(r.parts) : null,
    r.tip,
    r.scanNote,
  );
}

export async function deleteRatingRow(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM face_ratings WHERE id = ?', id);
}
