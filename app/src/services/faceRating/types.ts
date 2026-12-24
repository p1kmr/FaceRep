import type { RatingPartId } from '@/constants/faceRating';
import type { ScanMoveId } from '@/constants/faceScan';
import type { ISODate } from '@/utils/dates';

export interface RatingPart {
  score: number;
  note: string;
}

/** What the Worker sends: the overall score and its summary; with Premium also every part and a tip. */
export interface RatingReply {
  overall: number;
  summary: string;
  /** Null without Premium: the Worker didn't send them. */
  parts: Record<RatingPartId, RatingPart> | null;
  tip: string;
  /** The AI's note on the face scan's numbers ('' when the rating came without a full scan). */
  scanNote: string;
}

/** A full scan's numbers sent with its AI rating (services/faceRating/scanInput.ts): 0–100, null when not read. */
export interface RatingScan {
  movement: number | null;
  balance: number | null;
  moves: { id: ScanMoveId; score: number; left: number | null; right: number | null; balance: number | null }[];
}

/** A saved AI rating (docs/face-rating.md). Only on this iPhone; the photo is never kept. */
export interface FaceRating extends RatingReply {
  id: string;
  /** When it was taken (ISO timestamp) and its calendar day on this iPhone. */
  takenAt: string;
  day: ISODate;
}

/**
 * Why there's no rating. noFace / manyFaces / unclear: take another photo (not counted). freeUsed: the server
 * says this app ID has no Premium (402, the paywall). today: Premium's rating for today is done. rateLimited: too many
 * tries today. device: not a verified iPhone. notConfigured / offline / server: try later (not counted).
 */
export type RatingError =
  | 'notConfigured'
  | 'offline'
  | 'server'
  | 'freeUsed'
  | 'today'
  | 'rateLimited'
  | 'device'
  | 'noFace'
  | 'manyFaces'
  | 'unclear';

export class RatingRequestError extends Error {
  constructor(readonly kind: RatingError) {
    super(kind);
  }
}
