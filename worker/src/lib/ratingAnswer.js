import { FACE, PARTS } from './ratingPrompt.js';

/**
 * The model's answer as a clean AI rating (docs/face-rating.md): only the expected fields, scores within 3.0–10.0 with
 * one decimal, texts trimmed, and any text with a word the rating may never show dropped (never shown to anyone).
 */

/**
 * Surgery, fillers, injections, bone smashing, PSL, percentiles, "potential", celebrities, insults, and diagnoses
 * (palsy, paralysis, stroke, nerves: the scan note reads movement, never illness), in all app languages.
 */
const BANNED =
  /(surg|cirug|chirurg|botox|filler|rellen|preench|riempit|injec|inyec|injeç|iniez|bone ?smash|\bpsl\b|percentil|perzentil|potential|potencial|potenzial|potentiel|celebr|célèbr|berühmt|famous|famos|ugly|unattractive|\bfe[oa]s?\b|feio|hässlich|brutt|pals[iy]|paraly|parális|paralis|stroke|ictus|derrame|\bavc\b|schlaganfall|lähmung|nerv|nerf|diagnos|diagnós|整形|手術|ボトックス|フィラー|ヒアルロン酸|注射|ボーンスマッシ|骨を砕|ポテンシャル|潜在|パーセンタイル|上位|偏差値|芸能人|有名人|セレブ|ブサイク|不細工|醜い|麻痺|まひ|脳卒中|顔面神経|神経(の|が)?(麻痺|まひ|損傷|障害)|診断|성형|수술|보톡스|필러|주사|본 ?스매싱|뼈 ?부수|잠재력|포텐셜|백분위|상위|연예인|유명인|셀럽|못생|추하|추한|마비|뇌졸중|안면 ?신경|신경 ?(마비|손상|장애)|진단)/i;

export const TEXT_LIMITS = { summary: 200, note: 120, tip: 160, scan: 200 };

const clip = (v, max) =>
  typeof v === 'string'
    ? v
        .replace(/[*_#`]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, max)
        .trim()
    : '';
const safe = (text) => (BANNED.test(text) ? '' : text);

/** A score from 1 to 10 shown within 3.0–10.0 with one decimal; anything else isn't a score. */
function score(v) {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < 1 || v > 10.5) return null;
  return Math.round(Math.min(10, Math.max(3, v)) * 10) / 10;
}

/** { face: 'ok', overall, summary, parts, tip, scan }, { face } alone when no single clear face was seen, or null. */
export function cleanRating(value) {
  const v = value && typeof value === 'object' && !Array.isArray(value) ? value : null;
  if (!v || !FACE.includes(v.face)) return null;
  if (v.face !== 'ok') return { face: v.face };
  const overall = score(v.overall);
  if (overall === null) return null;
  const parts = {};
  for (const id of PARTS) {
    const s = score(v.parts?.[id]?.score);
    if (s === null) return null;
    parts[id] = { score: s, note: safe(clip(v.parts[id].note, TEXT_LIMITS.note)) };
  }
  return {
    face: 'ok',
    overall,
    summary: safe(clip(v.summary, TEXT_LIMITS.summary)),
    parts,
    tip: safe(clip(v.tip, TEXT_LIMITS.tip)),
    scan: safe(clip(v.scan, TEXT_LIMITS.scan)),
  };
}

/** The model's text (JSON, sometimes inside a code fence) as a clean rating, or null. */
export function parseRatingText(text) {
  const raw = String(text ?? '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```$/, '')
    .trim();
  try {
    return cleanRating(JSON.parse(raw));
  } catch {
    return null;
  }
}

/**
 * What the app gets: without Premium the overall score, its summary and the note on the face scan (after a full scan);
 * with Premium also every part and the tip (they come only from here).
 */
export function ratingBody(rating, premium) {
  const base = { overall: rating.overall, summary: rating.summary, ...(rating.scan ? { scan: rating.scan } : {}) };
  return premium ? { ...base, parts: rating.parts, tip: rating.tip } : base;
}
