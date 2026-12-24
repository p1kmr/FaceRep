const { check, findClaims, trackingPackages, offersFreeAi, CLAIMS, RATING_CLAIMS, FREE_AI } = require('../review-check');
const { SUPPORTED_LANGUAGES } = require('../../src/constants/i18n');
const { FREE_LIMITS } = require('../../src/constants/limits');

describe('App Review check (docs/app-review.md)', () => {
  it('app text, store text, screenshot words, paywall, limits and packages pass', () => {
    expect(check()).toEqual([]);
  });

  it('has claim words for every app language', () => {
    expect(Object.keys(CLAIMS).sort()).toEqual([...SUPPORTED_LANGUAGES].sort());
    expect(Object.keys(RATING_CLAIMS).sort()).toEqual([...SUPPORTED_LANGUAGES].sort());
    expect(Object.keys(FREE_AI).sort()).toEqual([...SUPPORTED_LANGUAGES].sort());
  });

  it.each([
    ['en', 'An accurate score of your face'],
    ['en', 'Your potential: 8.5'],
    ['en', "You're in the top 10% of faces"],
    ['en', 'Your face, measured by AI'],
    ['es', 'Una puntuación precisa'],
    ['pt-BR', 'Seu potencial'],
    ['de', 'Wie ein Promi'],
    ['fr', 'Une note exacte'],
    ['it', 'Il tuo potenziale'],
    ['ja', 'AIが正確に評価します'],
    ['ja', 'あなたは上位10%の顔です'],
    ['ko', '얼굴을 정확하게 측정해요'],
    ['ko', '연예인처럼 잘생긴 얼굴'],
  ])('catches in an AI rating text %s: %s', (lang, text) => {
    expect(findClaims(lang, text, true)).not.toEqual([]);
  });

  it.each([
    ['en', "The score is an AI's estimate from one photo: light, angle and expression change it."],
    ['es', 'Estimación de la IA'],
    ['de', 'Einschätzung der KI'],
    ['fr', 'Estimation de l’IA'],
    ['it', 'Stima dell’IA'],
    ['ja', 'スコアは写真1枚からのAIによる推定で、光、角度、表情で変わります。'],
    ['ko', '점수는 사진 한 장으로 AI가 추정한 값이에요.'],
  ])('leaves an honest AI rating text alone (%s): %s', (lang, text) => {
    expect(findClaims(lang, text, true)).toEqual([]);
  });

  it('the AI rating words apply only to the AI rating texts', () => {
    expect(findClaims('en', 'Hot towels and a precise routine')).toEqual([]);
  });

  it('the only free limit kept in the app is the face scan: AI has no free use', () => {
    expect(FREE_LIMITS).toEqual({ scans: 1 });
  });

  it.each([
    ['en', '3 free answers a month'],
    ['en', '1 AI rating is free'],
    ['es', '3 respuestas gratis al mes'],
    ['pt-BR', 'Uma avaliação com IA grátis'],
    ['de', '3 kostenlose Antworten im Monat'],
    ['fr', '3 réponses gratuites par mois'],
    ['it', '1 valutazione IA gratuita'],
    ['ja', 'AIコーチの無料回答は月3回'],
    ['ko', '매달 무료 답변 3개'],
  ])('catches a free AI offer (%s): %s', (lang, text) => {
    expect(offersFreeAi(lang, text)).not.toBeNull();
  });

  it.each([
    ['en', 'Days 1 to 3 are free. AI Coach with Premium.'],
    ['en', 'Your free scan shows its lowest score.'],
    ['de', 'Tag 1–3 gratis. KI-Coach mit Premium.'],
    ['ja', '1日目から3日目は無料。AIコーチはプレミアム。'],
  ])('leaves an honest free text alone (%s): %s', (lang, text) => {
    expect(offersFreeAi(lang, text)).toBeNull();
  });

  it.each([
    ['en', 'Masseter, chin and neck work for a sharper-looking jawline.'],
    ['en', 'How long until I see jawline results?'],
    ['en', 'Get rid of your double chin in 2 weeks'],
    ['en', 'Clinically proven face yoga'],
    ['en', 'Also on Android'],
    ['en', 'The #1 face app'],
    ['es', 'Una mandíbula de aspecto más definido.'],
    ['es', '¿Cuánto tardaré en ver resultados?'],
    ['pt-BR', 'Uma mandíbula de aparência mais definida.'],
    ['de', 'Für eine markanter wirkende Kieferlinie.'],
    ['de', 'Wann sehe ich Ergebnisse?'],
    ['fr', 'Élimine ton double menton'],
    ['fr', 'Pour une mâchoire à l’allure plus nette.'],
    ['it', 'Quanto ci vuole per vedere risultati?'],
    ['it', 'Per una mascella dall’aspetto più definito.'],
    ['en', 'Rate your face: get your attractiveness score'],
    ['en', 'Golden ratio face analysis'],
    ['es', 'Descubre lo atractivo que eres'],
    ['pt-BR', 'Sua nota de beleza'],
    ['de', 'Wie attraktiv bist du?'],
    ['fr', 'Ton visage et le nombre d’or'],
    ['it', 'Quanto sei attraente?'],
    ['ja', '2週間で二重あごを解消'],
    ['ja', 'アンチエイジングに効く顔ヨガ'],
    ['ja', '小顔になれる'],
    ['ja', 'あなたの顔面偏差値は？'],
    ['ko', '이중턱을 없애는 운동'],
    ['ko', '2주 만에 효과를 확인하세요'],
    ['ko', '임상적으로 입증된 얼굴 요가'],
    ['ko', 'AI 얼굴 평가'],
  ])('catches %s: %s', (lang, text) => {
    expect(findClaims(lang, text)).not.toEqual([]);
  });

  it.each([
    ['en', "Exercises can tone muscles and improve posture. They can't change bone structure, and results differ for everyone."],
    ['en', 'Smile wide with closed lips and lift your cheeks toward your eyes.'],
    ['en', 'Can exercises help a double chin?'],
    ['en', 'A light burn in the muscle is fine; pain is not.'],
    ['en', 'Best value'],
    ['en', 'Unlimited AI Coach answers on technique and routine'],
    ['de', 'Unbegrenzte Antworten mit Premium'],
    ['es', 'Los resultados varían.'],
    ['de', 'Können Übungen bei einem Doppelkinn helfen?'],
    ['fr', 'Les exercices peuvent-ils aider pour le double menton ?'],
    ['it', 'Non perdere la serie'],
    ['ja', 'エクササイズで筋肉を鍛え、姿勢をよくすることはできます。骨格を変えることはできず、結果には個人差があります。'],
    ['ja', '頭をまっすぐ後ろへ引き、小さな二重あごをつくります。'],
    ['ko', '운동은 근육을 단련하고 자세를 개선할 수 있어요. 뼈 구조는 바꿀 수 없으며, 결과는 사람마다 달라요.'],
    ['ko', '30초 동안 유지해요.'],
    ['en', 'Balance compares your left and right side in the brow raise, eye squint and smile.'],
    ['en', 'It reads movement only, not face shape, looks or age. Not a medical test.'],
  ])('leaves honest text alone (%s): %s', (lang, text) => {
    expect(findClaims(lang, text)).toEqual([]);
  });

  it('flags ad, analytics and tracking packages only', () => {
    expect(
      trackingPackages({
        'react-native-google-mobile-ads': '1',
        '@react-native-firebase/analytics': '1',
        '@sentry/react-native': '1',
        'expo-camera': '1',
        'react-native-safe-area-context': '1',
        'react-native-purchases': '1',
      }),
    ).toEqual(['react-native-google-mobile-ads', '@react-native-firebase/analytics', '@sentry/react-native']);
  });
});
