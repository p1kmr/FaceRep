// Part of the App Review check (review-check.js): what's free and what needs Premium is the same in the app, the Worker,
// the Terms, the store text and the screenshots (2.3.1, 2.3.2, 3.1.2(c); docs/premium.md). From version 1.0.2 the AI
// Coach and the AI rating have no free use, so no text may promise one. No dependencies.

/** "free" next to an AI answer or rating, in one sentence, in either order. */
const both = (free, ai) => {
  const gap = '[^.;:!?·•\\n。！？]{0,40}';
  return new RegExp(`(${free})${gap}(${ai})|(${ai})${gap}(${free})`, 'iu');
};
/** Per app language: a text that offers a free Coach answer or a free AI rating. */
const FREE_AI = {
  en: both('\\bfree\\b', '\\banswers?\\b|\\bcoach\\b|\\bratings?\\b'),
  es: both('gratis|gratuit[oa]s?', 'respuestas?|coach|valoraci[oó]n(es)?'),
  'pt-BR': both('gr[aá]tis|gratuit[oa]s?', 'respostas?|coach|avalia[cç](ão|ões)'),
  de: both('gratis|kostenlos\\w*|kostenfrei\\w*', 'antwort(en)?|coach|bewertung(en)?'),
  fr: both('gratuit(e|s|es|ement)?', 'réponses?|coach|évaluations?'),
  it: both('gratis|gratuit[oaie]', 'rispost[ae]|coach|valutazion[ei]'),
  ja: both('無料', '回答|コーチ|AI評価'),
  ko: both('무료', '답변|코치|AI 평가'),
};
const offersFreeAi = (lang, text) => text.match(FREE_AI[lang])?.[0] ?? null;

/** How each language's store texts and screenshots write Premium. */
const PREMIUM_WORD = { ja: /プレミアム/, ko: /프리미엄/ };
const namesPremium = (lang, text) => (PREMIUM_WORD[lang] ?? /premium/i).test(text);

/** The label (the small line above the headline) of each slide of one language in copy.js. */
const slideLabels = (block) => [...(block.match(/slides: \[([\s\S]*?)\n {4}\]/)?.[1] ?? '').matchAll(/^ {6}\[(['"])(.*?)\1,/gm)].map((m) => m[2]);
/** Slides that show something Premium: the face scan's results (3), the scan chart (4), the AI Coach (9). */
const PREMIUM_SLIDES = [3, 4, 9];

/**
 * Problems as sentences. `number(file, re)` reads a number from a repo file; `store` is docs/store-listing.md per
 * language ({ lang, text }), `texts` every user-visible text ({ where, lang, text }), `screenshots` copy.js per language.
 */
function premiumProblems({ number, store, texts, screenshots }) {
  const problems = [];

  // The Coach and the AI rating are Premium only, and the Worker is what enforces it.
  if (number('worker/src/lib/access.js', /FREE_PER_MONTH\s*=\s*(\d+)/) !== 0) {
    problems.push('FREE_PER_MONTH (worker/src/lib/access.js) must be 0: the app, the Terms and the store text say the AI Coach needs Premium');
  }
  if (number('worker/src/lib/ratingAccess.js', /FREE_RATINGS\s*=\s*(\d+)/) !== 0) {
    problems.push('FREE_RATINGS (worker/src/lib/ratingAccess.js) must be 0: the app, the Terms and the store text say the AI rating needs Premium');
  }
  for (const { where, lang, text } of texts) {
    // The web pages still describe the free uses of version 1.0.1 and earlier (worker/src/lib/freeLimits.js).
    if (where === 'worker/src/pages.js') continue;
    if (lang && !FREE_AI[lang]) problems.push(`no free-AI words for "${lang}" in scripts/review-premium.js`);
    const found = lang && FREE_AI[lang] && offersFreeAi(lang, text);
    if (found) problems.push(`${where}: "${found}" offers a free Coach answer or AI rating; both need Premium (2.3.1, 2.3.2, docs/premium.md)`);
  }
  const english = store.find((s) => s.lang === 'en')?.text ?? '';
  if (!english.includes('The AI Coach and the AI rating need Premium.')) {
    problems.push('docs/store-listing.md (English) must say "The AI Coach and the AI rating need Premium."');
  }

  // The free face scans the app gives are the ones the Terms and the store text promise.
  const freeScans = number('app/src/constants/limits.ts', /scans:\s*(\d+)/);
  if (freeScans !== number('worker/src/pages.js', /FREE_SCANS\s*=\s*(\d+)/)) {
    problems.push('FREE_LIMITS.scans (app/src/constants/limits.ts) differs from FREE_SCANS in the Terms (worker/src/pages.js)');
  }
  if (!english.includes(`${freeScans} face scan`)) problems.push(`docs/store-listing.md (English) must say "${freeScans} face scan"`);

  // Screenshots say what's free and what needs Premium (2.3.2).
  for (const [lang, block] of Object.entries(screenshots)) {
    const labels = slideLabels(block);
    for (const slide of PREMIUM_SLIDES) {
      if (!namesPremium(lang, labels[slide - 1] ?? '')) problems.push(`copy.js (${lang}): slide ${slide}'s label must name Premium, it shows something only Premium has`);
    }
    if (!new RegExp(`(?<!\\d)${freeScans}(?!\\d)`).test(labels[2] ?? '')) problems.push(`copy.js (${lang}): the face scan slide must say how many scans are free (${freeScans})`);
  }
  return problems;
}

module.exports = { premiumProblems, offersFreeAi, FREE_AI };
