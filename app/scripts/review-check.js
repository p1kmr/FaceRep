// App Review safety net: finds words and setups that get apps rejected under Apple's App Review Guidelines
// (docs/app-review.md). `npm run review:check`; also run by `npm test` (scripts/__tests__/review-check.test.js).
// A word list can't judge meaning: the checklist in docs/app-review.md §1 still applies to every change.
// No dependencies.
const fs = require('fs');
const path = require('path');

const APP = path.join(__dirname, '..');
const REPO = path.join(APP, '..');
const read = (file) => fs.readFileSync(path.join(REPO, file), 'utf8');

// \b only knows ASCII letters, so "élimine" or "más" would never match it. B is the same boundary for every alphabet.
const B = '(?:(?<![\\p{L}\\p{N}])(?=[\\p{L}\\p{N}])|(?<=[\\p{L}\\p{N}])(?![\\p{L}\\p{N}]))';
const rule = (re, why) => ({ re: new RegExp(re.source.replaceAll('\\b', B), 'iu'), why });

const RESULT = 'result or look claim (2.3.1, 1.4.1)';
const MEDICAL = 'medical claim (1.4.1)';
const PROOF = 'proof claim nobody can back up (2.3.1)';
const RESULTS = 'question or promise about seeing results (2.3.1)';
const KIDS = '"for kids" is reserved for the Kids Category (2.3.8)';
const LOOKS = 'looks or attractiveness wording: the face scan reads movement only, the AI rating is called "AI rating" in the app (1.4.1, 2.3.1; docs/face-scan.md, docs/face-rating.md)';
const ESTIMATE = 'the AI rating is an AI\'s estimate from one photo: no accuracy, measuring, potential, ranking, celebrity or looks words (1.1.6, 2.3.1; docs/face-rating.md)';

/** Checked in every language: other platforms (2.3.10) and rank claims. */
const ANY = [
  rule(/\b(android|google play|play store)\b/, 'names another platform (2.3.10)'),
  rule(/(#1(?!\d)|\bnumber one\b|\banti[- ]?(aging|ageing|wrinkles?)\b)/, PROOF),
];

/** Per language. A new app language needs its own list (the test checks every language has one). */
const CLAIMS = {
  en: [
    rule(/\b(sharper|slimmer|thinner|younger|tighter|firmer|fuller|plumper|smoother)\b/, RESULT),
    rule(/\b(reshape[sd]?|face ?lift(ing)?|lifts? (and \w+ )?your (face|skin|jowls)|lifted (face|cheeks|skin))\b/, RESULT),
    rule(/\b(get rid of|lose|losing|eliminate|remove|reduce|burn)\b[^.?!]{0,25}\b(double chin|chin fat|face fat|wrinkles?|jowls?|fine lines|sagging)\b/, RESULT),
    rule(/\b(cures?|cured|heals?|healing|relieves?)\b/, MEDICAL),
    rule(/\b(guaranteed?|clinically|scientifically|proven|dermatologist[- ]approved|doctor[- ]approved)\b/, PROOF),
    rule(/\b(best (app|face|jawline|workout))\b/, PROOF),
    rule(/\bsee\b[^.?!]{0,20}\bresults?\b|\b(results?|difference) (in|within) (just )?\d+ (days?|weeks?)\b/, RESULTS),
    rule(/\bfor (kids|children)\b/, KIDS),
    rule(/\b(attractive(ness)?|beauty (score|rating)|looks? (score|rating)|rate (your|my) (face|looks)|face (rating|score)|golden ratio|symmetry score|facial harmony|looksmax\w*)\b/, LOOKS),
  ],
  es: [
    rule(/\b(más joven|rejuvenec\w*|antiedad|antiarrugas|adelgaz\w*|más definid[oa]s?)\b/, RESULT),
    rule(/\b(elimin\w*|quitar|perder|reduc\w*|adiós a)\b[^.?!]{0,25}\b(papada|arrugas|grasa facial|flacidez)\b/, RESULT),
    rule(/\b(curar|cura (el|la|los|las)|alivia\w*)\b/, MEDICAL),
    rule(/\b(garantiz\w*|clínicamente|científicamente|probad[oa] científicamente)\b/, PROOF),
    rule(/\bver resultados\b/, RESULTS),
    rule(/\bpara niños\b/, KIDS),
    rule(/\b(atractiv[oa]s?|puntuaci[oó]n de belleza|nota de belleza|proporci[oó]n [aá]urea|armon[ií]a facial)\b/, LOOKS),
  ],
  'pt-BR': [
    rule(/\b(mais jovem|rejuvenesc\w*|antienvelhecimento|antirrugas|emagrec\w*|mais definid[oa]s?)\b/, RESULT),
    rule(/\b(elimin\w*|perder|reduz\w*|acabar com|adeus)\b[^.?!]{0,25}\b(papada|rugas|gordura facial|flacidez)\b/, RESULT),
    rule(/\b(curar?|alivia\w*)\b/, MEDICAL),
    rule(/\b(garant\w*|clinicamente|cientificamente|comprovad[oa]s?)\b/, PROOF),
    rule(/\bver resultados\b/, RESULTS),
    rule(/\bpara crianças\b/, KIDS),
    rule(/\b(atraente|nota de beleza|propor[cç][aã]o [aá]urea|harmonia facial)\b/, LOOKS),
  ],
  de: [
    rule(/\b(jünger\w*|straffer\w*|schlanker\w*|markanter\w*|definierter\w*|vollere lippen|faltenfrei)\b/, RESULT),
    rule(/\b(reduzier\w*|beseitig\w*|entfern\w*|loswerden|los werden)\b[^.?!]{0,25}\b(doppelkinn|falten)\b|\b(doppelkinn|falten)\b[^.?!]{0,25}\b(weg|loswerden|reduzieren|beseitigen|entfernen)\b/, RESULT),
    rule(/\b(heilt|heilen|lindert|lindern)\b/, MEDICAL),
    rule(/\b(garantiert|klinisch|wissenschaftlich (bewiesen|belegt)|nachweislich)\b/, PROOF),
    rule(/\bseh\w*\b[^.?!]{0,15}\bergebnisse?\b/, RESULTS),
    rule(/\bfür kinder\b/, KIDS),
    rule(/\b(attraktiv\w*|schönheits(score|bewertung|note)|goldene[nr]? schnitt\w*|gesichtsharmonie)\b/, LOOKS),
  ],
  fr: [
    rule(/\b(plus jeune|rajeuni\w*|antiâge|anti-âge|antirides|amincir|plus nette|plus défini\w*|plus pulpeuses?)\b/, RESULT),
    rule(/\b(élimin\w*|perdre|réduire|supprimer|adieu)\b[^.?!]{0,25}\b(double menton|rides|gras du visage)\b/, RESULT),
    rule(/\b(guéri\w*|soulage\w*)\b/, MEDICAL),
    rule(/\b(garanti\w*|cliniquement|scientifiquement|prouvé\w*)\b/, PROOF),
    rule(/\bvoir des résultats\b/, RESULTS),
    rule(/\bpour (les )?enfants\b/, KIDS),
    rule(/\b(attirant\w*|séduisant\w*|note de beauté|nombre d['’]or|harmonie du visage)\b/, LOOKS),
  ],
  it: [
    rule(/\b(più giovane|ringiovan\w*|antietà|anti-età|antirughe|snell\w*|più definit[oa])\b/, RESULT),
    rule(/\b(elimin\w*|perdere|ridurre|addio)\b[^.?!]{0,25}\b(doppio mento|rughe|grasso del viso)\b/, RESULT),
    rule(/\b(guarisc\w*|curare|allevia\w*)\b/, MEDICAL),
    rule(/\b(garantit\w*|clinicamente|scientificamente|dimostrat\w*)\b/, PROOF),
    rule(/\bvedere (i )?risultati\b/, RESULTS),
    rule(/\bper bambini\b/, KIDS),
    rule(/\b(attraent[ei]|punteggio di bellezza|sezione aurea|armonia del viso)\b/, LOOKS),
  ],
  // Japanese and Korean don't separate words with spaces (Korean adds particles to nouns), so their rules match parts
  // of words, without \b.
  ja: [
    rule(/(若返|若々し|若く見え|アンチエイジング|小顔|痩せ|やせる|リフトアップ|引き締ま|シャープな|すっきり|スッキリ)/, RESULT),
    rule(/(しわ|シワ|皺|たるみ|二重あご|二重顎|ほうれい線|顔の脂肪|むくみ)(が|を|も)?[^。？！?!]{0,8}(消え|消す|消し|なくな|なくす|取れ|取る|減ら|減る|解消|改善)/, RESULT),
    rule(/(治る|治す|治療|治癒|完治|緩和|和らげ|和らぐ)/, MEDICAL),
    rule(/(保証|臨床(的|試験)|科学的に(証明|実証)|医学的に(証明|実証)|実証済|証明済|皮膚科医(が|の)?(推奨|監修|おすすめ|認定)|医師(が|の)?(推奨|監修|おすすめ)|ナンバーワン|No\.?\s?1(?!\d)|1位|最強|最高のアプリ)/, PROOF),
    rule(/(効果を実感|効果が出|効果が見え|結果が出|結果が見え|(\d+|一|二|三|数)(日|週間|か月|ヶ月)で(効果|結果|変化))/, RESULTS),
    rule(/(子供向け|子ども向け|子供用|子ども用|キッズ)/, KIDS),
    rule(/(魅力的|魅力度|イケメン度|美人度|美形|美容スコア|偏差値|黄金比|顔の調和|ルックス(スコア|評価)|顔の?(採点|点数|評価|スコア)|ルックスマックス)/, LOOKS),
    rule(/(アンドロイド|グーグルプレイ)/, 'names another platform (2.3.10)'),
  ],
  ko: [
    rule(/(젊어지|젊어 보|회춘|안티에이징|작은 얼굴|소두|브이라인|v라인|갸름|날렵|리프팅|탄력 있는|탄력을 되찾)/, RESULT),
    rule(/(주름|이중턱|턱살|얼굴살|볼살|처짐|붓기|부기)[^.?!]{0,10}(없애|없어지|제거|줄여|줄이|줄어|빼|빠지|해결|개선|사라)/, RESULT),
    rule(/(치료|치유|완치|낫게|나아요|낫는|완화)/, MEDICAL),
    rule(/(보장|보증|임상|과학적으로 (입증|증명)|입증된|증명된|검증된|피부과 ?(의사|전문의)? ?(추천|인증|승인)|의사 (추천|인증|승인)|1위|넘버원|no\.?\s?1(?!\d)|최고의 (앱|얼굴|턱선|운동))/, PROOF),
    rule(/(효과를 (보|볼|확인|느끼|실감)|효과가 (나타|보이)|결과를 (보|볼|확인)|결과가 (나타|보이)|\d+ ?(일|주|개월) ?(만에|안에|이내에?) ?(효과|결과|변화))/, RESULTS),
    rule(/(어린이용|어린이를 위한|아이용|아이들을 위한|키즈)/, KIDS),
    rule(/(매력도|매력 지수|매력 점수|매력적|외모 (점수|평가|등급|지수)|얼굴 (점수|평가|등급)|미모|미남|미녀|황금 ?비율|얼굴 조화|룩스맥스)/, LOOKS),
    rule(/(안드로이드|구글 ?플레이|플레이 ?스토어)/, 'names another platform (2.3.10)'),
  ],
};

/**
 * The AI rating's own texts (locales/<lang>/rating.json), on top of CLAIMS: an AI's estimate from one photo is never
 * "accurate" or "measured", never a potential, a rank or a comparison, and never names looks. A new app language needs
 * its own list (the test checks every language has one).
 */
const RATING_CLAIMS = {
  en: [rule(/\b(accura(te|cy)|precise|objective|exact|measur\w*|potential|psl|percentile|celebrit\w*|ugly|hot|sexy|handsome|beautiful|pretty|cute)\b|\btop \d+ ?%/, ESTIMATE)],
  es: [rule(/\b(precis[oa]|exact[oa]|objetiv[oa]|medi(do|da|r|ción)|potencial|percentil|famos[oa]s?|celebridad\w*|fe[oa]s?|guap[oa]s?|bell[oa]s?|hermos[oa]s?|sexy)\b/, ESTIMATE)],
  'pt-BR': [rule(/\b(precis[oa]|exat[oa]|objetiv[oa]|medi(do|da|r|ção)|potencial|percentil|famos[oa]s?|celebridade\w*|fei[oa]s?|bonit[oa]s?|lind[oa]s?|sexy)\b/, ESTIMATE)],
  de: [rule(/\b(genau\w*|präzise?\w*|objektiv\w*|gemessen|messung\w*|potenzial\w*|perzentil\w*|promi\w*|hässlich\w*|schön\w*|hübsch\w*|sexy)\b/, ESTIMATE)],
  fr: [rule(/\b(précis\w*|exact\w*|objecti\w*|mesur\w*|potentiel\w*|percentile|célébrit\w*|laid\w*|moche\w*|beau|belle|sexy)\b/, ESTIMATE)],
  it: [rule(/\b(precis[oa]|esatt[oa]|oggettiv[oa]|misura\w*|potenziale|percentile|celebrit\w*|brutt[oa]|bell[oa]|sexy)\b/, ESTIMATE)],
  ja: [rule(/(正確|精密|精確|客観|測定|計測|測っ|測る|ポテンシャル|潜在|パーセンタイル|上位|偏差値|有名人|芸能人|セレブ|ブサイク|不細工|醜|イケメン|美人|美しい|美しく|かわい|可愛|セクシー|ハンサム|かっこい|カッコい)/, ESTIMATE)],
  ko: [rule(/(정확|정밀|객관|측정|잠재력|포텐셜|백분위|상위 ?\d+ ?%|상위권|연예인|유명인|셀럽|못생|추하|추한|잘생|예쁘|예쁜|아름다|귀엽|귀여운|섹시|핫한|훈남|미남|미녀)/, ESTIMATE)],
};

/**
 * Exact sentences that trip a rule but are fine, each with a reason. Prefer rewording; add here only when the
 * sentence is honest and can't be said another way.
 */
const ALLOWED = [
  // English (US) store name and keywords (docs/store-listing.md): "looksmax" is the word the US audience searches for
  // self-improvement, and face workouts are part of it. The description says the scan reads movement and the AI rating
  // is an AI's estimate. Change these together with docs/store-listing.md.
  'FaceRep: Looksmax Face Workout',
  'mewing,looksmaxxing,yoga,exercise,lips,cheekbone,jawline,double,chin,facial,rate,men,women,massage',
  // English (US) subtitle (1.0.1): names the AI rating (docs/face-rating.md) the way people search for it. The app calls
  // it "AI rating", and the description says what it is: an AI's estimate from one photo, not a measurement.
  'AI Face Rating, Scan & Coach',
  // Korean keywords (docs/store-listing.md): 룩스맥스 (looksmax) is searched in Korea's store, as in the US; the
  // description says the scan reads movement and the AI rating is an AI's estimate. Change them together.
  '페이스,표정근,분석,룩스맥스,글로우업,이중턱,입꼬리,마사지,자기관리',
];

/** Problems in one text, e.g. ['"sharper": result or look claim (2.3.1, 1.4.1)']; `rating`: an AI rating text. */
function findClaims(lang, text, rating = false) {
  let clean = String(text).replace(/\\n/g, ' ').replace(/\*/g, '');
  for (const ok of ALLOWED) clean = clean.split(ok).join(' ');
  return [...ANY, ...(CLAIMS[lang] ?? []), ...(rating ? (RATING_CLAIMS[lang] ?? []) : [])].flatMap(({ re, why }) => {
    const m = clean.match(re);
    return m ? [`"${m[0]}": ${why}`] : [];
  });
}

function flatten(obj, prefix = '') {
  return Object.entries(obj).reduce((out, [k, v]) => {
    if (v && typeof v === 'object') Object.assign(out, flatten(v, `${prefix}${k}.`));
    else out[`${prefix}${k}`] = String(v);
    return out;
  }, {});
}

/**
 * Every user-visible text as { where, lang, text }: app strings, the Premium exercises' texts (sent by the Worker),
 * iOS texts, store listing, screenshot words, web pages.
 */
function texts() {
  const out = [];
  const locales = 'app/src/i18n/locales';
  for (const lang of fs.readdirSync(path.join(REPO, locales)).filter((l) => !l.startsWith('.'))) {
    for (const dir of [locales, PREMIUM_LOCALES]) {
      for (const file of fs.readdirSync(path.join(REPO, dir, lang)).filter((f) => f.endsWith('.json'))) {
        const where = `${dir}/${lang}/${file}`;
        for (const [key, text] of Object.entries(flatten(JSON.parse(read(where))))) out.push({ where: `${where} "${key}"`, lang, text });
      }
    }
    const native = `app/locales-native/${lang}.json`;
    for (const [key, text] of Object.entries(JSON.parse(read(native)))) out.push({ where: `${native} "${key}"`, lang, text });
  }
  for (const s of storeSections()) out.push({ where: `docs/store-listing.md (${s.heading})`, lang: s.lang, text: s.text });
  for (const [lang, block] of Object.entries(screenshotBlocks())) out.push({ where: `store-screenshots/capture/copy.js (${lang})`, lang, text: block });
  out.push({ where: 'worker/src/pages.js', lang: 'en', text: read('worker/src/pages.js') });
  return out;
}

/** The Premium exercises' texts: never in the app, the Worker sends them after purchase (worker/scripts/content.js). */
const PREMIUM_LOCALES = 'worker/content/locales';

/** The catalog from app/src/constants/exercises.ts: every id, the free ones, and an id's i18n key. */
function catalog() {
  const source = read('app/src/constants/exercises.ts');
  const list = (re) => [...(source.match(re)?.[1] ?? '').matchAll(/'([^']+)'/g)].map((m) => m[1]);
  const ids = list(/EXERCISE_IDS = \[([\s\S]*?)\] as const/);
  const free = list(/FREE_EXERCISE_IDS[^=]*= \[([\s\S]*?)\];/);
  const keyOf = (id) => source.match(new RegExp(`'${id}': \\{[^}]*key: '(\\w+)'`))?.[1];
  return { ids, free, keyOf };
}

/** Every .ts/.tsx file under app/src, as [path, text]. */
function appSources(dir = 'app/src') {
  return fs.readdirSync(path.join(REPO, dir), { withFileTypes: true }).flatMap((entry) => {
    const file = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return entry.name === '__tests__' ? [] : appSources(file);
    return /\.tsx?$/.test(entry.name) ? [[file, read(file)]] : [];
  });
}

const STORE_LANGS = { 'English (US)': 'en', 'Spanish (es)': 'es', 'Portuguese (Brazil)': 'pt-BR', German: 'de', French: 'fr', Italian: 'it', Japanese: 'ja', Korean: 'ko' };

/** The per-language sections of docs/store-listing.md (the rules at the top quote bad examples, so they're skipped). */
function storeSections() {
  return read('docs/store-listing.md')
    .split(/^## /m)
    .slice(1)
    .map((part) => {
      const heading = part.split('\n')[0].trim();
      return { heading, lang: STORE_LANGS[heading], text: part };
    });
}

/** copy.js as raw text per language block (it's an ES module, so it's read, not imported). */
function screenshotBlocks() {
  const source = read('store-screenshots/capture/copy.js');
  const starts = [...source.matchAll(/^ {2}(?:'([\w-]+)'|(\w+)): \{$/gm)].map((m) => ({ lang: m[1] ?? m[2], at: m.index }));
  return Object.fromEntries(starts.map((s, i) => [s.lang, source.slice(s.at, starts[i + 1]?.at ?? source.length)]));
}

const number = (file, re) => Number(read(file).match(re)?.[1]);

/**
 * Premium Coach answers are sold as "unlimited". That stays true only while the Worker's daily ceiling is far above
 * what one person asks (fair use against abuse), so it may never go below this, and no text may name it.
 */
const FAIR_USE_FLOOR = 100;

/** Ad, analytics and tracking SDKs (CLAUDE.md: never; they would also change the App Privacy labels). */
const TRACKING = /(^|[@/-])(analytics|admob|google-mobile-ads|tracking-transparency|fbsdk|facebook|appsflyer|adjust|branch|amplitude|mixpanel|segment|posthog|sentry|onesignal|clevertap|braze|firebase)([/-]|$)/;
const trackingPackages = (deps) => Object.keys(deps).filter((name) => TRACKING.test(name));

/** Every problem as a sentence; empty when nothing was found. */
function check() {
  const problems = [];
  const app = 'docs/app-review.md';

  for (const { where, lang, text } of texts()) {
    if (!lang) {
      problems.push(`${where}: unknown language section; map it in STORE_LANGS (scripts/review-check.js)`);
      continue;
    }
    for (const p of findClaims(lang, text, where.includes('/rating.json '))) problems.push(`${where}: ${p}. See ${app} §1`);
  }
  for (const lang of fs.readdirSync(path.join(REPO, 'app/src/i18n/locales')).filter((l) => !l.startsWith('.'))) {
    if (!CLAIMS[lang]) problems.push(`no claim words for "${lang}" in scripts/review-check.js`);
    if (!RATING_CLAIMS[lang]) problems.push(`no AI rating words for "${lang}" in scripts/review-check.js`);
  }

  // Screenshots: no prices (2.3.7).
  for (const [lang, block] of Object.entries(screenshotBlocks())) {
    const price = block.match(/[$€£¥₹]\s?\d|\d[.,]\d{2}(?!\d)|\d\s?(usd|eur|gbp)\b/i);
    if (price) problems.push(`store-screenshots/capture/copy.js (${lang}): price "${price[0]}" in screenshot words (2.3.7)`);
  }

  // The paywall keeps everything Apple asks for before a subscription (3.1.2, Schedule 2).
  const paywall = read('app/src/components/paywall/PaywallView.tsx');
  for (const part of ["t('renewal')", 'onRestore', 'LINKS.terms', 'LINKS.privacy', 'onClose', 'card.price']) {
    if (!paywall.includes(part)) problems.push(`PaywallView.tsx no longer uses ${part}: the paywall must show price, renewal terms, Restore, Terms, Privacy and a close button (3.1.2)`);
  }
  const renewal = JSON.parse(read('app/src/i18n/locales/en/paywall.json')).renewal ?? '';
  if (!/renews automatically/i.test(renewal) || !/24 hours/.test(renewal)) {
    problems.push('en/paywall.json "renewal" must say it renews automatically unless cancelled 24 hours before the period ends (3.1.2)');
  }

  // Numbers the app promises match what the Worker enforces (2.3.1, 3.1.2(c)).
  const free = number('app/src/constants/limits.ts', /aiPerMonth:\s*(\d+)/);
  if (free !== number('worker/src/lib/access.js', /FREE_PER_MONTH\s*=\s*(\d+)/)) {
    problems.push('FREE_LIMITS.aiPerMonth (app) differs from FREE_PER_MONTH (worker/src/lib/access.js)');
  }
  const english = storeSections().find((s) => s.lang === 'en')?.text ?? '';
  if (!english.includes(`${free} free answers a month`)) problems.push(`docs/store-listing.md (English) must say "${free} free answers a month"`);
  const perUser = number('worker/src/lib/ratelimit.js', /perUser:\s*(\d+)/);
  const perIp = number('worker/src/lib/ratelimit.js', /perIp:\s*(\d+)/);
  if (!(perUser >= FAIR_USE_FLOOR && perIp > perUser)) {
    problems.push(`worker LIMITS (perUser ${perUser}, perIp ${perIp}): Premium Coach answers are sold as unlimited, so keep perUser at ${FAIR_USE_FLOOR} or more and perIp above it (2.3.1, 3.1.2(c))`);
  }
  const ceiling = new RegExp(`(?<!\\d)${perUser}\\s+(AI Coach\\s+|KI-Coach\\s+)?(answers|questions|respuestas|respostas|antworten|réponses|risposte)|(?<!\\d)${perUser}\\s*(a|per|al|por|pro|par)\\s+(day|día|dia|tag|jour|giorno)|(?<!\\d)${perUser}\\s*(件|回|個|개|번|회)?の?\\s*(回答|質問|答え|답변|질문)|(1日|一日|하루)\\s*${perUser}(?!\\d)`, 'iu');
  for (const { where, text } of texts()) {
    if (ceiling.test(text)) problems.push(`${where}: names the fair-use ceiling (${perUser} a day); the Coach is sold as unlimited, never show the number`);
  }
  // Screenshots that show something with a free limit say what's free (2.3.2), with the app's numbers.
  if (!screenshotBlocks().en?.includes(`${free} FREE ANSWERS A MONTH`)) problems.push(`copy.js (en): the Coach slide must say "${free} FREE ANSWERS A MONTH"`);
  const freeScans = number('app/src/constants/limits.ts', /scans:\s*(\d+)/);
  if (!screenshotBlocks().en?.includes(`${freeScans} FREE SCANS`)) problems.push(`copy.js (en): the face scan slide must say "${freeScans} FREE SCANS"`);

  // The Premium exercises (texts, drawings, clips) never ship in the app: only the Worker sends them, after RevenueCat
  // confirms Premium, so a patched app can't unlock them (docs/premium.md). Their words follow the same rules as above.
  const { ids, free: freeIds, keyOf } = catalog();
  if (!ids.length || !freeIds.length) problems.push('app/src/constants/exercises.ts: EXERCISE_IDS or FREE_EXERCISE_IDS not found');
  const premium = ids.filter((id) => !freeIds.includes(id));
  for (const [file, source] of appSources()) {
    for (const id of premium) {
      if (source.includes(`/exercises/${id}/`)) problems.push(`${file} bundles a picture or clip of the Premium exercise ${id}: only free exercises go into the app (npm run images)`);
    }
  }
  for (const lang of fs.readdirSync(path.join(REPO, 'app/src/i18n/locales')).filter((l) => !l.startsWith('.'))) {
    const items = JSON.parse(read(`app/src/i18n/locales/${lang}/exercises.json`)).items ?? {};
    for (const id of premium) {
      if (items[keyOf(id)]) problems.push(`app/src/i18n/locales/${lang}/exercises.json has the Premium exercise "${keyOf(id)}": its texts belong in ${PREMIUM_LOCALES}`);
    }
  }
  // The free face scans the app gives are the ones the Terms promise (2.3.1, 3.1.2).
  if (number('app/src/constants/limits.ts', /scans:\s*(\d+)/) !== number('worker/src/pages.js', /FREE_SCANS\s*=\s*(\d+)/)) {
    problems.push('FREE_LIMITS.scans (app/src/constants/limits.ts) differs from FREE_SCANS in the Terms (worker/src/pages.js)');
  }
  // The free AI rating the app offers is the one the Worker gives (the Terms import the same number).
  if (number('app/src/constants/limits.ts', /ratings:\s*(\d+)/) !== number('worker/src/lib/ratingAccess.js', /FREE_RATINGS\s*=\s*(\d+)/)) {
    problems.push('FREE_LIMITS.ratings (app/src/constants/limits.ts) differs from FREE_RATINGS (worker/src/lib/ratingAccess.js)');
  }
  // The free days the app gives are the ones the Terms promise (2.3.1).
  if (number('app/src/constants/weeks.ts', /freeDays:\s*(\d+)/) !== number('worker/src/pages.js', /FREE_DAYS\s*=\s*(\d+)/)) {
    problems.push('WEEKS.freeDays (app/src/constants/weeks.ts) differs from FREE_DAYS in the Terms (worker/src/pages.js)');
  }

  // No tracking (5.1.2, App Privacy labels).
  const pkg = JSON.parse(read('app/package.json'));
  for (const name of trackingPackages({ ...pkg.dependencies, ...pkg.devDependencies })) {
    problems.push(`app/package.json has "${name}": no ads, analytics or tracking SDKs (CLAUDE.md, 5.1.2, App Privacy)`);
  }
  const expo = JSON.parse(read('app/app.json')).expo;
  const manifest = expo.ios?.privacyManifests ?? {};
  if (manifest.NSPrivacyTracking !== false || (manifest.NSPrivacyTrackingDomains ?? []).length) {
    problems.push('app.json privacyManifests must say NSPrivacyTracking false with no tracking domains');
  }
  if (expo.ios?.infoPlist?.NSUserTrackingUsageDescription) problems.push('app.json asks for tracking (NSUserTrackingUsageDescription): FaceRep never tracks');

  return problems;
}

module.exports = { check, findClaims, trackingPackages, CLAIMS, RATING_CLAIMS };

if (require.main === module) {
  const problems = check();
  if (problems.length) {
    console.error(`App Review check: ${problems.length} problem(s)\n- ${problems.join('\n- ')}`);
    process.exit(1);
  }
  console.log('App Review check: no problems found (docs/app-review.md §1 still applies)');
}
