// Every word that is not the app's own: the slide headlines (deck.js writes them into
// ../app-store-screenshots.json), the questions the Simulator capture asks the Coach (`routine`, then `ask2`; the real
// Coach answers, sim-capture.js) and the web capture's canned chat (ask1, reply1, ask2, reply2).
// Headlines: "\n" = new line, *word* = highlighted. Keep lines to about 12 letters: the headline font is big. Plain words,
// one idea per slide, no result or health claims, no prices, no "#1", never looks or "symmetry" (the scan measures
// movement). Slides say what is free and what needs Premium (App Store 2.3.2; from 1.0.2, docs/premium.md): slide 3 (1 free
// face scan with its lowest score; every score is Premium), slide 4 (the scan chart is Premium), slide 5 (Days 1–3 free;
// the days after them are Premium) and slide 9 (the Coach is Premium). Use the app's own words
// (app/src/i18n/locales/<lang>/*.json). The first three slides show in App Store search, so their labels carry the
// search words of each language's name and keywords.
// `asc`: the App Store Connect locales that get this language's screenshots.
// `chat.routine`, `chat.ask2`: the questions sim-capture.js asks the real Coach (slide 9). `chat.before` is asked first and
// scrolls out of the picture: after one card the Coach answers with the next card alone, without a word about results.
// `scanChip`: slide 3's chip, the scan's on-device line. It was the first sentence of scan.json `intro.private` until
// 1.0.1 made that one long sentence (it now also names the AI rating), so the chip's words are kept here (art.js).

const POSTURE = { type: 'create', kind: 'posture', title: '', times: ['15:00'], days: [1, 2, 3, 4, 5] };

export const COPY = {
  en: {
    asc: ['en-US', 'en-GB', 'en-AU', 'en-CA'],
    scanChip: 'The scan runs on this iPhone',
    slides: [
      ['FACE YOGA & JAWLINE', 'Train your\n*face* like\nyour body'],
      ['FACE EXERCISES', 'See the\n*muscle*\nyou train'],
      ['FACE SCAN · 1 FREE · MORE WITH PREMIUM', 'Scan.\nMeasure.\n*Compare.*'],
      ['STREAK · SCAN CHART WITH PREMIUM', 'Track your\n*progress*'],
      ['DAILY WORKOUT · DAYS 1–3 FREE', 'A workout\n*every* day'],
      ['VOICE CUES', 'Just\n*listen*\nand follow'],
      ['CAMERA MIRROR · NOTHING RECORDED', 'Check your\nform in the\n*mirror*'],
      ['FOR MEN & WOMEN', 'For *him*.\nFor *her*.'],
      ['AI COACH · PREMIUM', 'Questions?\nAsk the\n*Coach*'],
    ],
    chat: {
      routine: 'Give me a quick face routine',
      ask1: 'How do I do the Jaw Clench right?',
      reply1: 'Bite down gently with your back teeth and hold for the count. Keep your lips soft and your shoulders down. You should feel the muscle in front of your ears tighten, never pain. If your jaw clicks or hurts, skip it and do the Jaw Release instead.',
      ask2: 'Remind me to check my posture at 3 PM on weekdays',
      reply2: 'Good idea. Here is a posture reminder for weekdays at 3 PM.',
    },
  },
  es: {
    asc: ['es-MX', 'es-ES'],
    scanChip: 'El escaneo se hace en este iPhone',
    slides: [
      ['YOGA FACIAL Y MANDÍBULA', 'Entrena tu\n*cara* como\ntu cuerpo'],
      ['EJERCICIOS FACIALES', 'Mira el\n*músculo*\nque entrenas'],
      ['ESCANEO FACIAL · 1 GRATIS · MÁS: PREMIUM', 'Escanea.\nMide.\n*Compara.*'],
      ['RACHA · GRÁFICO DE ESCANEOS: PREMIUM', 'Sigue tu\n*progreso*'],
      ['ENTRENAMIENTO DIARIO · DÍAS 1–3 GRATIS', 'Tu rutina,\n*cada* día'],
      ['GUÍA POR VOZ', 'Solo\n*escucha*\ny sigue'],
      ['ESPEJO · NO SE GRABA NADA', 'Mírate\nen el *espejo*'],
      ['HOMBRES Y MUJERES', 'Para *él*.\nPara *ella*.'],
      ['COACH CON IA · PREMIUM', '¿Dudas?\nPregunta al\n*Coach*'],
    ],
    chat: {
      routine: 'Dame 5 minutos para mi cara',
      ask1: '¿Cómo hago bien el Apretón de mandíbula?',
      reply1: 'Aprieta suavemente con las muelas y mantén durante la cuenta. Deja los labios relajados y los hombros abajo. Debes notar que se tensa el músculo delante de las orejas, nunca dolor. Si la mandíbula te cruje o te duele, sáltalo y haz la Relajación de mandíbula.',
      ask2: 'Recuérdame revisar mi postura a las 15:00 entre semana',
      reply2: 'Buena idea. Aquí tienes un recordatorio de postura de lunes a viernes a las 15:00.',
    },
  },
  'pt-BR': {
    asc: ['pt-BR'],
    scanChip: 'O escaneamento acontece neste iPhone',
    slides: [
      ['YOGA FACIAL E MAXILAR', 'Treine seu\n*rosto* como\no corpo'],
      ['EXERCÍCIOS FACIAIS', 'Veja o\n*músculo* que\nvocê treina'],
      ['ESCANEAMENTO · 1 GRÁTIS · MAIS: PREMIUM', 'Escanear.\nMedir.\n*Comparar.*'],
      ['SEQUÊNCIA · ESCANEAMENTOS: PREMIUM', 'Acompanhe\nseu\n*progresso*'],
      ['TREINO DIÁRIO · DIAS 1–3 GRÁTIS', 'Um treino\n*todo* dia'],
      ['GUIADO POR VOZ', 'É só *ouvir*\ne seguir'],
      ['ESPELHO · NADA É GRAVADO', 'Confira tudo\nno *espelho*'],
      ['HOMENS E MULHERES', 'Para *ele*.\nPara *ela*.'],
      ['COACH COM IA · PREMIUM', 'Dúvidas?\nPergunte ao\n*Coach*'],
    ],
    chat: {
      routine: 'Monte uma rotina facial rápida',
      ask1: 'Como faço a Contração da mandíbula do jeito certo?',
      reply1: 'Aperte de leve com os dentes de trás e segure durante a contagem. Deixe os lábios soltos e os ombros baixos. Você deve sentir o músculo na frente das orelhas firmar, nunca dor. Se a mandíbula estalar ou doer, pule e faça o Relaxamento da mandíbula.',
      ask2: 'Me lembre de checar minha postura às 15h nos dias úteis',
      reply2: 'Boa ideia. Aqui está um lembrete de postura de segunda a sexta às 15h.',
    },
  },
  de: {
    asc: ['de-DE'],
    scanChip: 'Der Scan läuft auf diesem iPhone',
    slides: [
      ['GESICHTSYOGA & JAWLINE', 'Trainiere\ndein *Gesicht*'],
      ['GESICHTSÜBUNGEN', 'Sieh deinen\n*Muskel*\narbeiten'],
      ['GESICHTSSCAN · 1 GRATIS · MEHR: PREMIUM', 'Scannen.\nMessen.\n*Vergleichen.*'],
      ['SERIE · SCAN-VERLAUF: PREMIUM', 'Verfolge\ndeinen\n*Fortschritt*'],
      ['TÄGLICHES TRAINING · TAG 1–3 GRATIS', 'Dein\nTraining für\n*jeden* Tag'],
      ['SPRACHANSAGEN', 'Einfach\n*zuhören* und\nmitmachen'],
      ['SPIEGEL · NICHTS WIRD AUFGENOMMEN', 'Sieh dich\nim *Spiegel*'],
      ['FÜR MÄNNER & FRAUEN', 'Für *ihn*.\nFür *sie*.'],
      ['KI-COACH · PREMIUM', 'Fragen?\nFrag den\n*Coach*'],
    ],
    chat: {
      routine: 'Stell mir eine kurze Routine fürs Gesicht zusammen',
      ask1: 'Wie mache ich „Kiefer anspannen“ richtig?',
      reply1: 'Beiß sanft mit den Backenzähnen zusammen und halte, solange gezählt wird. Lippen locker, Schultern unten. Du solltest spüren, wie sich der Muskel vor den Ohren anspannt, aber nie Schmerz. Wenn dein Kiefer knackt oder wehtut, lass die Übung aus und mach stattdessen „Kiefer lockern“.',
      ask2: 'Erinnere mich werktags um 15 Uhr an meine Haltung',
      reply2: 'Gute Idee. Hier ist eine Haltungs-Erinnerung für Montag bis Freitag um 15 Uhr.',
    },
  },
  fr: {
    asc: ['fr-FR', 'fr-CA'],
    scanChip: 'Le scan se fait sur cet iPhone',
    slides: [
      ['YOGA DU VISAGE & MÂCHOIRE', 'Entraîne\nton *visage*'],
      ['EXERCICES DU VISAGE', 'Vois ton\n*muscle*\ntravailler'],
      ['SCAN DU VISAGE · 1 GRATUIT · + PREMIUM', 'Scanne.\nMesure.\n*Compare.*'],
      ['SÉRIE · COURBE DES SCANS : PREMIUM', 'Suis tes\n*progrès*'],
      ['SÉANCE DU JOUR · JOURS 1 À 3 GRATUITS', 'Une séance\n*chaque*\njour'],
      ['GUIDAGE VOCAL', 'Il suffit\nd’*écouter*'],
      ['MIROIR · RIEN N’EST ENREGISTRÉ', 'Vérifie-toi\ndans le\n*miroir*'],
      ['HOMMES ET FEMMES', 'Pour *lui*.\nPour *elle*.'],
      ['COACH IA · PREMIUM', 'Demande\nau *Coach*'],
    ],
    chat: {
      routine: 'Prépare-moi une routine visage rapide',
      ask1: 'Comment bien faire la Mâchoire serrée ?',
      reply1: 'Serre doucement les molaires et tiens pendant le décompte. Garde les lèvres détendues et les épaules basses. Tu dois sentir le muscle devant les oreilles se contracter, jamais de douleur. Si ta mâchoire craque ou fait mal, passe cet exercice et fais plutôt la Détente de la mâchoire.',
      ask2: 'Rappelle-moi de vérifier ma posture à 15 h en semaine',
      reply2: 'Bonne idée. Voici un rappel posture du lundi au vendredi à 15 h.',
    },
  },
  it: {
    asc: ['it'],
    scanChip: 'La scansione avviene su questo iPhone',
    slides: [
      ['YOGA FACCIALE & MASCELLA', 'Allena il\n*viso* come\nil corpo'],
      ['ESERCIZI PER IL VISO', 'Vedi il\n*muscolo*\nche alleni'],
      ['SCANSIONE VISO · 1 GRATIS · PIÙ: PREMIUM', 'Scansiona.\nMisura.\n*Confronta.*'],
      ['SERIE · GRAFICO SCANSIONI: PREMIUM', 'Segui i tuoi\n*progressi*'],
      ['ALLENAMENTO DEL GIORNO · GIORNI 1–3 GRATIS', 'Il tuo\n*allenamento*\nogni giorno'],
      ['GUIDA VOCALE', 'Basta\n*ascoltare*'],
      ['SPECCHIO · NIENTE VIENE REGISTRATO', 'Guardati\nallo *specchio*'],
      ['UOMINI E DONNE', 'Per *lui*.\nPer *lei*.'],
      ['COACH IA · PREMIUM', 'Dubbi?\nChiedi al\n*Coach*'],
    ],
    chat: {
      routine: 'Preparami una routine veloce per il viso',
      ask1: 'Come faccio bene la Mascella serrata?',
      reply1: 'Stringi piano i molari e tieni per tutto il conteggio. Labbra morbide e spalle basse. Devi sentire il muscolo davanti alle orecchie che si contrae, mai dolore. Se la mascella scrocchia o fa male, salta l’esercizio e fai il Rilascio della mascella.',
      ask2: 'Ricordami di controllare la postura alle 15 nei giorni feriali',
      reply2: 'Buona idea. Ecco un promemoria per la postura dal lunedì al venerdì alle 15.',
    },
  },
  // Japanese and Korean: Simulator capture only (no web-capture chat). Anton has no letters for them, so the editor
  // sets their words in the system's heavy Japanese or Korean font (slide-canvas.tsx). A CJK letter is as wide as it
  // is tall: keep headline lines to about 6 letters. Their `scanChip` is the first part of `intro.private`, the same words.
  ja: {
    asc: ['ja'],
    scanChip: '動きはこのiPhoneの中で読み取ります',
    slides: [
      ['顔ヨガ・フェイスライン', '体のように\n*顔*も鍛えよう'],
      ['表情筋トレーニング', '鍛える\n*筋肉*が\n見える'],
      ['顔スキャン・1回無料・続きはプレミアム', 'スキャン。\n測る。\n*比べる。*'],
      ['連続日数・スキャンのグラフはプレミアム', '*記録*を\nたどる'],
      ['毎日のワークアウト・1〜3日目は無料', '*毎日*の\nワークアウト'],
      ['音声ガイド', '*聞く*だけで\nついていける'],
      ['ミラー・録画はしません', '*ミラー*で\nフォームを\nチェック'],
      ['男性にも女性にも', '*彼*にも。\n*彼女*にも。'],
      ['AIコーチ・プレミアム', '質問は\n*コーチ*に'],
    ],
    chat: {
      before: '毎朝8時にワークアウトのリマインダーを設定して',
      routine: 'すぐできる顔のルーティンを組んで',
      ask2: '平日の15時に姿勢のリマインダーを設定して',
    },
  },
  ko: {
    asc: ['ko'],
    scanChip: '동작은 이 iPhone에서 읽어요',
    slides: [
      ['얼굴 요가 · 턱선 운동', '몸처럼\n*얼굴*도\n운동해요'],
      ['표정근 운동', '운동하는\n*근육*이\n보여요'],
      ['얼굴 스캔 · 1회 무료 · 나머지는 프리미엄', '스캔.\n측정.\n*비교.*'],
      ['연속 일수 · 스캔 그래프는 프리미엄', '*기록*을\n확인해요'],
      ['매일 운동 · 1~3일 차 무료', '*매일*\n운동해요'],
      ['음성 안내', '*듣고*\n따라 해요'],
      ['거울 · 녹화하지 않아요', '*거울*로\n동작을\n확인해요'],
      ['남성과 여성 모두', '*남성*에게도.\n*여성*에게도.'],
      ['AI 코치 · 프리미엄', '궁금하면\n*코치*에게\n물어봐요'],
    ],
    chat: {
      before: '토요일 오전 10시에 운동 알림을 추가해 줘',
      routine: '빠르게 할 수 있는 얼굴 루틴을 짜 줘',
      ask2: '평일 오후 3시에 자세 점검 알림을 설정해 줘',
    },
  },
};

// LANGS=en node … works on one language (a sample) without touching the others' files.
export const LANGS = process.env.LANGS ? process.env.LANGS.split(',') : Object.keys(COPY);
export const CHAT_ACTION = POSTURE;
