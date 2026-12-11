/**
 * A full face scan's numbers, sent with its AI rating (docs/face-rating.md): only after the rating's consent, which
 * names them. Checked strictly like everything from the app, written out as plain text for the model, never stored or
 * logged. They show how the face moves (0–100), never how it looks.
 */
export const SCAN_MOVES = ['browRaise', 'eyeSquint', 'smile', 'lipPucker', 'mouthOpen', 'cheekPuff'];

const MOVE_NAMES = {
  browRaise: 'brow raise',
  eyeSquint: 'eye squint',
  smile: 'smile',
  lipPucker: 'lip pucker',
  mouthOpen: 'mouth open',
  cheekPuff: 'cheek puff',
};

const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const isScore = (v) => Number.isInteger(v) && v >= 0 && v <= 100;
const isScoreOrNull = (v) => v === null || isScore(v);

/** The clean scan, or null when anything is off (the whole request is then refused). */
export function validateRatingScan(scan) {
  if (!isObj(scan)) return null;
  const { movement, balance, moves, ...rest } = scan;
  if (Object.keys(rest).length || !isScoreOrNull(movement) || !isScoreOrNull(balance)) return null;
  if (!Array.isArray(moves) || moves.length < 1 || moves.length > SCAN_MOVES.length) return null;
  const seen = new Set();
  const clean = [];
  for (const m of moves) {
    if (!isObj(m)) return null;
    const { id, score, left, right, balance: even, ...extra } = m;
    if (Object.keys(extra).length || !SCAN_MOVES.includes(id) || seen.has(id)) return null;
    if (!isScore(score) || !isScoreOrNull(left) || !isScoreOrNull(right) || !isScoreOrNull(even)) return null;
    seen.add(id);
    clean.push({ id, score, left, right, balance: even });
  }
  return { movement, balance, moves: clean };
}

/** The numbers as the model reads them, in the person's message (English; the model writes in the app's language). */
export function scanText(scan) {
  const moves = scan.moves.map((m) => {
    if (m.left === null || m.right === null) return `- ${MOVE_NAMES[m.id]}: ${m.score}`;
    const even = m.balance === null ? '' : `, balance ${m.balance}`;
    return `- ${MOVE_NAMES[m.id]}: ${m.score} (my left side ${m.left}, my right side ${m.right}${even})`;
  });
  const read = (v) => (v === null ? 'not read' : v);
  return [`My face scan from just now: Movement ${read(scan.movement)}, Balance ${read(scan.balance)}.`, 'Each move:', ...moves].join('\n');
}
