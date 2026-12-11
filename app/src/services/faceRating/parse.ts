import { RATING, RATING_PARTS, type RatingPartId } from '@/constants/faceRating';

import type { RatingPart, RatingReply } from './types';

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/** A score as the Worker sends it (3.0–10.0, one decimal), else null. */
function score(v: unknown): number | null {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < RATING.minScore || v > RATING.maxScore) return null;
  return Math.round(v * 10) / 10;
}

/** Every part with a score, or null (none sent, or any of them malformed). */
function parseParts(value: unknown): Record<RatingPartId, RatingPart> | null {
  if (!value || typeof value !== 'object') return null;
  const out = {} as Record<RatingPartId, RatingPart>;
  for (const id of RATING_PARTS) {
    const p = (value as Record<string, { score?: unknown; note?: unknown } | undefined>)[id];
    const s = score(p?.score);
    if (s === null) return null;
    out[id] = { score: s, note: text(p?.note, 160) };
  }
  return out;
}

/** The Worker's answer, checked like everything from the server (never show unchecked text); null when malformed. */
export function parseRatingReply(value: unknown): RatingReply | null {
  const v = value as Record<string, unknown> | null;
  if (!v || typeof v !== 'object') return null;
  const overall = score(v.overall);
  if (overall === null) return null;
  return { overall, summary: text(v.summary, 240), parts: parseParts(v.parts), tip: text(v.tip, 200), scanNote: text(v.scan, 240) };
}

/** "Your focus": the parts with the lowest scores, lowest first (ties keep the parts' order). */
export function focusParts(parts: Record<RatingPartId, RatingPart> | null, count: number = RATING.focusParts): RatingPartId[] {
  if (!parts) return [];
  return [...RATING_PARTS].sort((a, b) => parts[a].score - parts[b].score).slice(0, count);
}

/** A score as shown: always one decimal, in the app language ("7.0", "7,0"). */
export const formatScore = (value: number, locale = 'en') =>
  value.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
