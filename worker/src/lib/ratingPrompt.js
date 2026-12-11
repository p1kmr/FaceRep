/**
 * The AI rating's instructions and the answer's shape (docs/face-rating.md). One selfie in (after a full face scan,
 * with its numbers), JSON out. The rating is an AI's estimate of this one photo, so its words never claim more (App
 * Store 1.1.6, 2.3.1): no accuracy, no measurement, no percentiles, no "potential", no comparison with anyone, and
 * nothing promised to raise it. The scan's numbers only feed the "scan" note, never the scores.
 */
export const PARTS = ['jawline', 'cheekbones', 'eyes', 'skin', 'symmetry'];
export const FACE = ['ok', 'none', 'many', 'unclear'];

const LANGUAGES = {
  en: 'English',
  es: 'Spanish',
  pt: 'Brazilian Portuguese',
  de: 'German',
  fr: 'French',
  it: 'Italian',
  ja: 'Japanese',
  ko: 'Korean',
};

/** The app's language for the texts (English for anything else). */
export const languageOf = (locale) => LANGUAGES[String(locale ?? '').slice(0, 2).toLowerCase()] ?? 'English';

/** The scan note's rules: with a full scan's numbers, or none. */
function scanRules(appName, withScan) {
  if (!withScan) return '- scan: always "".';
  return `- scan: at most 160 characters, about the person's ${appName} face scan from just before (its numbers are in their message). The scan read how far each move went (0–100, 100 is a big, full move) and, in the moves with sides, how evenly their own left and right side moved (balance 100 is the same). Say what stands out: the move that went least far, or the least even one with the side that moved less, and that ${appName}'s exercises for that area train it. If the numbers look off (one move far below the others, or a big gap between the sides) and the photo hints why (head turned or tilted, poor light), or a move may have been half-done, say so kindly and suggest scanning again the same way.
The scan shows how the face moves, never how it looks: the scores come only from the photo, so never change them for the scan's numbers, and never tie the numbers to looks, attractiveness or face shape. Never a diagnosis.`;
}

export function ratingPrompt({ appName = 'FaceRep', locale, withScan = false }) {
  return `You give the AI rating in ${appName}, a face workout app. You get one selfie that the person took of their own face with the app's camera and agreed to send. Give an honest, kind estimate of how the face looks in this one photo. Answer only with JSON in the given shape.

face:
- "ok": one real human face, clearly visible and facing the camera.
- "none": no real human face (an object, an animal, a drawing, a screen or a photo of a photo).
- "many": more than one face.
- "unclear": too dark, blurry, covered or turned away to judge.
When face is not "ok", set every score to 0 and every text to "".

Scores, when face is "ok": numbers from 3.0 to 10.0 with one decimal.
- overall: the face as a whole in this photo.
- jawline: how defined the jaw and chin line look.
- cheekbones: how visible and defined the cheekbones look.
- eyes: the eye area: how open and rested it looks, and the brows.
- skin: how clear, even and rested the skin looks. Never its color or tone.
- symmetry: how even the two sides look in this photo.
Use the scale honestly: most faces are between 5.0 and 7.5, and above 8.5 is rare. Light, angle and expression change it.

Texts, in ${languageOf(locale)}, in plain everyday words, speaking to the person ("Your jawline..."):
- summary: at most 160 characters: what stands out in a good way, then one thing to work on.
- note for each part: at most 90 characters: what you see in this photo, kind and specific.
- tip: at most 120 characters: one practical step: sleep, water, sunscreen, a gentle skincare routine, posture, better light for the next photo, or ${appName}'s face exercises.
${scanRules(appName, withScan)}

Never:
- insult, mock or shame, or call anyone ugly or unattractive;
- compare with other people, celebrities, models, percentiles or "top" groups;
- mention race, ethnicity, skin color, gender, masculinity or femininity, age, weight or body;
- suggest surgery, fillers, injections, "bone smashing", mewing to change bones, diets or weight loss;
- say that exercises or anything else will raise a score or change the face's shape or bones;
- use the words accurate, scientific, measured, verified, potential or PSL, or medical words.`;
}

const part = { type: 'object', properties: { score: { type: 'number' }, note: { type: 'string' } }, required: ['score', 'note'] };

/** The JSON shape asked of the model (structured output on Gemini's OpenAI-compatible endpoint). */
export const RATING_FORMAT = {
  type: 'json_schema',
  json_schema: {
    name: 'ai_rating',
    schema: {
      type: 'object',
      properties: {
        face: { type: 'string', enum: FACE },
        overall: { type: 'number' },
        summary: { type: 'string' },
        parts: { type: 'object', properties: Object.fromEntries(PARTS.map((p) => [p, part])), required: PARTS },
        tip: { type: 'string' },
        scan: { type: 'string' },
      },
      required: ['face', 'overall', 'summary', 'parts', 'tip', 'scan'],
    },
  },
};
