# App Store listing text (ready to paste)

One section per App Store language: name (max 30), subtitle (max 30), keywords (max 100, comma-separated, no spaces),
promotional text (max 170, can change any time without a new version), the subscriptions' description (max 55, the
same for Weekly, Monthly and Yearly) and the description (max 4000, changes need a new version). Version 1.0 had no
What's New (Apple doesn't show it on a first version); each section has the one for 1.0.2 (max 4000; the 1.0.1 texts are in this file's git history). English is the source; the reasoning behind it is in
[launch.md](launch.md) §3.

Rules followed:
- Only features in this version. Free and Premium are said exactly as the app says them (paywall, Today, face scan, AI
  rating): days 1 to 3 of the weekly workouts, a set of exercises, reminders and 1 face scan that shows its lowest score
  are free; Premium is every exercise, every day, every score of the face scan and unlimited scans, unlimited Coach
  answers and a full AI rating once a day. The AI Coach and the AI rating have no free use: every text that names one
  says it's Premium (2.3.2; `npm run review:check`). "Days 1 to 3 are free", never a
  "trial" (that's the App Store's word). Never the number of exercises or a plan length.
- The English subtitle names the AI rating, the face scan and the AI Coach. From 1.0.2 only the scan has a free use: the
  promotional text, the AI RATING heading and WHAT'S FREE say that the AI needs Premium (2.3.2). The subtitle may stay
  (Apple allows naming Premium features when the page says so), but it's the first thing to change if a reviewer asks. Mewing is a Premium exercise, so the Premium list names it.
  "jawline" moved from the subtitle to the keywords, and `rate` joined them (for "rate my face" searches); `fitness`
  made room.
- English (US) uses the words the US audience searches: "Looksmax" in the name, "Face Rating" in the subtitle,
  `looksmaxxing` in the keywords. Face workouts are part of looksmaxxing; the description says the scan reads movement
  and that the AI rating is an AI's estimate from one photo, never a measurement (docs/face-rating.md). Never
  "Looksmax AI" (another app's name and a filed trademark, 2.3.7) and never "AI face scan" (the scan uses face tracking;
  the AI rates one photo and answers in the Coach). The exact name, subtitle and keyword line are in `ALLOWED` in
  `app/scripts/review-check.js`: change them together.
- The AI rating: an AI's estimate from one photo, Google Gemini named, the photo (and after a full scan its numbers)
  never stored by FaceRep,
  "not a measurement or medical advice". Never accurate, potential, percentiles, PSL, before/after or a promise that
  exercises raise the score.
- The subscription terms and the Terms of Use and Privacy Policy links are included (Apple requires them for
  auto-renewing subscriptions).
- No result or medical claims (no "fuller lips", "younger", "lose your double chin", "reshape"), no competitor names,
  no "#1/best". "Unlimited" Coach answers is true: the Worker's daily ceiling only stops abuse and is never named
  (docs/app-review.md). The safety paragraph and "Results vary" are in every language.
- The face scan reads movement only: never looks, face shape or a promise that the numbers rise; "not a medical test";
  it needs face tracking, so it works on iPhone X and later (the app runs from iOS 16.4, where iPhone 8 has none).
- Keywords never repeat a word from the name or subtitle (Apple counts each word once), and stay within 100 **bytes**:
  accented letters count twice, so `ç`, `í`, `ü` use up the limit faster, and Japanese and Korean letters three times
  (about 33 of them).
- Same tone as the app (tú / você / du / tu / tu; friendly です/ます in Japanese, 해요체 in Korean), and the app's own words
  for its features.
- The app says "face care" (cuidado facial, cuidados com o rosto, Gesichtspflege, soins du visage, cura del viso).

⚠️ The translations were made with AI. Have a native speaker check each one before you submit it.

Use **English (US)** for English (U.K.), English (Australia) and English (Canada); **Spanish (Mexico)** text for
Spanish (Spain) too; **French** for French (Canada). All eleven are in App Store Connect from 1.0.1 (owner, 2026-12-10:
English searches in every store), and Japanese and Korean from the same day (thirteen). India's store uses English (U.K.) (there is no English (India)), and Apple lists
English (U.K.) as an extra language in most other stores (Germany, France, Italy, Spain, Mexico, Brazil…); ASO tools
say search reads the extra languages too, Apple doesn't say. A language without its own screenshots shows the US ones.

---

## English (US)
- **Name (30):** `FaceRep: Looksmax Face Workout`
- **Subtitle (28):** `AI Face Rating, Scan & Coach`
- **Keywords (98):** `mewing,looksmaxxing,yoga,exercise,lips,cheekbone,jawline,double,chin,facial,rate,men,women,massage`
- **Promotional text (164):** Guided face workouts for jawline, cheekbones, lips and eyes, with voice cues and a face scan that shows where to start. Days 1 to 3 are free. AI Coach with Premium.
- **Subscription description (55):** Every day and exercise, unlimited Coach and face scans.
- **What's New in 1.0.2 (468):** The face scan has a new look: light moves over your face as it scans, and your result shows on your own progress photo. You can now do your first face scan right after setup and see where to start: the free scan shows its lowest score, Premium shows them all. After a scan, the AI Coach (Premium) can plan exercises for that area, with the question ready to send. The AI Coach and the AI rating are now part of Premium. Scans and ratings you already have stay visible.

**Description**

```
FaceRep is facial fitness for men and women: short, guided workouts for your jawline, cheekbones, lips and eye area, plus face massage. A few minutes a day.

SEE THE MUSCLE YOU TRAIN
Every exercise shows the working muscle lit up in red, moving from relaxed to squeeze in time with the timer. Choose whether the pictures show a man or a woman.

FOLLOW ALONG WITHOUT LOOKING
Voice cues tell you when to squeeze, when to relax and what comes next. Prefer beeps? A beep to squeeze, a tick for each second you hold and a lower beep to relax. The screen stays on while you train.

CHECK YOUR FORM IN THE MIRROR
Turn on the mirror to see yourself next to the drawing. The camera picture is only shown live: it is never recorded or saved.

FACE SCAN
About 30 seconds, 6 guided moves. Face tracking on your iPhone measures how far your face moves (Movement) and how evenly both sides move (Balance), compared with your own relaxed face. The free scan shows one score, the lowest: where to start. With Premium, see every score, scan again anytime and follow your numbers in a chart. It reads movement, not face shape or looks, and it isn't a medical test. Your numbers are saved on your iPhone, and the optional progress photos never leave it. Works on iPhone X and later.

AI RATING (PREMIUM)
In the face scan, one photo from the front camera and an AI gives its estimate once a day: a score out of 10 with a short summary, a rating for jawline, cheekbones, eyes, skin and symmetry, the areas to focus on with their exercises, and a tip. You're asked for permission first. The photo, and after a full scan its numbers, go to Google Gemini to make the rating and are never stored by FaceRep; your ratings stay on your iPhone. It's an AI's estimate from one photo, not a measurement or medical advice.

A WORKOUT EVERY DAY
• Focus on one area of the face, or do a bit of everything
• A new mix each day, in weeks that build up gently: fewer reps while you learn the moves, then full reps and longer holds
• Each week ends with a short, gentle day
• If you miss a day, it waits for you

KNOW YOUR FACE
Tap an area on the face map to see its muscles and the exercises that work them. Most exercises also have a short video, made from the drawing.

TRACK YOUR PROGRESS
Streaks and a week, month and year calendar of your workouts. With Premium, your face scans in a chart and your AI ratings.

REMINDERS AND AI COACH
• Reminders for workouts, mewing checks and posture breaks, on your days and times
• With Premium, ask the AI Coach about technique or to plan exercises for one area, and start them with one tap. It can also suggest reminder changes: nothing changes until you confirm

WHAT'S FREE
A set of exercises, days 1 to 3 of the weekly workouts, reminders and 1 face scan that shows its lowest score. The AI Coach and the AI rating need Premium. No account, no ads. Your workouts are saved on your iPhone.

PREMIUM
• Every exercise, for every area of the face, including mewing and the tongue press
• Every day of your weekly workouts
• Unlimited AI Coach answers, with exercises planned for the area you ask about. You're asked for permission before your first question
• Every score of your face scan, and unlimited scans
• A full AI rating once a day: every part, the areas to focus on and a tip

SAFETY
Move gently and stop if anything hurts. If you have jaw pain or a jaw joint problem, ask a doctor or dentist before jaw exercises. FaceRep is a fitness and wellness app, not medical advice. Results vary.

SUBSCRIPTION
Premium is available weekly, monthly or yearly. Payment is charged to your Apple Account and renews automatically unless cancelled at least 24 hours before the period ends. Manage it in your App Store account settings.

The exercise drawings and the app's portraits are AI-generated and show fictional people.

Terms of Use: https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
Privacy Policy: https://facerep-api.elowa-app.workers.dev/privacy
```

---

## Spanish (es)
- **Name (30):** `FaceRep: Yoga facial y jawline`
- **Subtitle (27):** `Mandíbula, pómulos y mewing`
- **Keywords (99):** `ejercicios,papada,gimnasia,rostro,cara,labios,mejillas,ojos,lengua,postura,masaje,hombre,mujer,piel`
- **Promotional text (167):** Ejercicios guiados para mandíbula, pómulos, labios y ojos, con voz o pitidos y un escaneo facial que te dice dónde empezar. Días 1 a 3 gratis. Coach con IA en Premium.
- **Subscription description (50):** Cada día y ejercicio, Coach y escaneos ilimitados.
- **What's New in 1.0.2 (535):** El escaneo facial tiene un nuevo diseño: la luz recorre tu cara mientras escanea y el resultado aparece sobre tu propia foto de progreso. Ahora puedes hacer tu primer escaneo facial justo después de la configuración y ver por dónde empezar: el escaneo gratis muestra su puntuación más baja, Premium las muestra todas. Después de un escaneo, el Coach con IA (Premium) puede planificar ejercicios para esa zona. El Coach con IA y la valoración con IA ahora son parte de Premium. Los escaneos y valoraciones que ya tienes siguen visibles.

**Description**

```
FaceRep es fitness facial para hombres y mujeres: entrenamientos cortos y guiados para la mandíbula, los pómulos, los labios y la zona de los ojos, además de masaje facial. Unos minutos al día.

MIRA EL MÚSCULO QUE ENTRENAS
Cada ejercicio muestra en rojo el músculo que trabaja, que pasa de relajado a contraído al ritmo del temporizador. Elige si las imágenes muestran a un hombre o a una mujer.

SIGUE EL EJERCICIO SIN MIRAR
La guía por voz te dice cuándo apretar, cuándo relajar y qué viene después. ¿Prefieres pitidos? También puedes.

REVISA TU TÉCNICA EN EL ESPEJO
Activa el espejo para verte junto al dibujo. La imagen de la cámara solo se muestra en directo: nunca se graba ni se guarda.

ESCANEO FACIAL
30 segundos, 6 movimientos. El seguimiento facial de tu iPhone mide cuánto se mueve tu cara (Movimiento) y si ambos lados se mueven por igual (Equilibrio), comparado con tu propia cara relajada. Gratis ves la puntuación más baja; con Premium, todas. Lee el movimiento, no la forma de la cara ni el aspecto, y no es una prueba médica. Tus números se guardan en tu iPhone, y las fotos de progreso opcionales nunca salen de él. Funciona en el iPhone X y posteriores.

VALORACIÓN CON IA (PREMIUM)
En el escaneo facial, una foto y una IA da su estimación: una puntuación sobre 10 y un breve resumen, cada parte (mandíbula, pómulos, ojos, piel y simetría), tus zonas de enfoque y un consejo, una vez al día. Solo con tu permiso: la foto y, tras un escaneo completo, sus números van a Google Gemini, y FaceRep nunca los guarda. Es la estimación de una IA, no una medición.

UN ENTRENAMIENTO CADA DÍA
• Enfócate en una zona de la cara o haz un poco de todo
• Una combinación nueva cada día, en semanas que suben poco a poco: menos repeticiones mientras aprendes los movimientos, luego repeticiones completas y contracciones más largas
• Cada semana termina con un día corto y suave
• Si te saltas un día, te espera

CONOCE TU CARA
Toca una zona del mapa facial, de la frente al cuello, para ver sus músculos y los ejercicios que los trabajan.

SIGUE TU PROGRESO
Rachas y un calendario semanal, mensual y anual de tus entrenamientos. En Premium, tus escaneos en un gráfico.

RECORDATORIOS Y COACH CON IA
• Recordatorios para entrenar, revisar tu mewing y hacer pausas para la postura, en los días y horas que elijas
• Con Premium, pregúntale al Coach con IA sobre la técnica o pídele que planifique ejercicios para una zona, y empiézalos con un toque. También puede proponerte cambios en los recordatorios: no cambia nada hasta que lo confirmas

QUÉ ES GRATIS
Una selección de ejercicios, los días 1 a 3 de los entrenamientos semanales, recordatorios y 1 escaneo facial que muestra su puntuación más baja. El Coach con IA y la valoración con IA necesitan Premium. Sin cuenta y sin anuncios. Tus entrenamientos se guardan en tu iPhone.

PREMIUM
• Todos los ejercicios, para cada zona de la cara, incluidos el mewing y la presión de lengua
• Todos los días de tus entrenamientos semanales
• Respuestas ilimitadas del Coach con IA
• Todas las puntuaciones de tu escaneo facial y escaneos ilimitados
• Una valoración con IA completa al día

SEGURIDAD
Muévete con suavidad y para si algo te duele. Si tienes dolor de mandíbula o un problema en la articulación de la mandíbula, consulta a un médico o dentista antes de hacer ejercicios de mandíbula. FaceRep es una app de fitness y bienestar y no ofrece consejo médico. Los resultados varían.

SUSCRIPCIÓN
Premium está disponible con pago semanal, mensual o anual. El pago se carga a tu Cuenta de Apple. La suscripción se renueva automáticamente a menos que se cancele al menos 24 horas antes de que termine el periodo. Puedes gestionarla en los ajustes de tu cuenta del App Store.

Los dibujos de los ejercicios y los retratos de la app están generados con IA y muestran personas ficticias.

Términos de uso: https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
Política de privacidad: https://facerep-api.elowa-app.workers.dev/privacy
```

---

## Portuguese (Brazil)
- **Name (30):** `FaceRep: Yoga Facial e Maxilar`
- **Subtitle (26):** `Lábios, Bochechas e Mewing`
- **Keywords (97):** `mandíbula,papada,queixo,ginástica,exercício,rosto,maçã,língua,postura,massagem,homem,mulher`
- **Promotional text (168):** Treinos guiados para mandíbula, bochechas, lábios e olhos, com voz ou bipes e um escaneamento facial que mostra onde começar. Dias 1 a 3 grátis. Coach de IA no Premium.
- **Subscription description (55):** Todo dia e exercício, Coach e escaneamentos ilimitados.
- **What's New in 1.0.2 (559):** O escaneamento facial está de cara nova: a luz passa pelo seu rosto durante o escaneamento, e o resultado aparece sobre a sua própria foto de progresso. Agora você pode fazer seu primeiro escaneamento facial logo depois da configuração e ver por onde começar: o escaneamento grátis mostra a pontuação mais baixa, o Premium mostra todas. Depois de um escaneamento, o Coach de IA (Premium) pode planejar exercícios para essa área. O Coach de IA e a avaliação com IA agora fazem parte do Premium. Os escaneamentos e avaliações que você já tem continuam visíveis.

**Description**

```
O FaceRep é fitness facial para homens e mulheres: treinos curtos e guiados para mandíbula, maçãs do rosto, lábios e região dos olhos, além de massagem facial. Poucos minutos por dia.

VEJA O MÚSCULO QUE VOCÊ TREINA
Cada exercício mostra o músculo trabalhado destacado em vermelho, passando de relaxado a contraído no ritmo do timer. Escolha se as imagens mostram um homem ou uma mulher.

ACOMPANHE SEM OLHAR
As instruções por voz avisam quando contrair, quando relaxar e o que vem a seguir. Prefere bipes? Também dá.

CONFIRA SUA EXECUÇÃO NO ESPELHO
Ative o espelho para se ver ao lado do desenho. A imagem da câmera só aparece ao vivo: nunca é gravada nem salva.

ESCANEAMENTO FACIAL
Cerca de 30 segundos, 6 movimentos guiados. O rastreamento facial do seu iPhone mede o quanto seu rosto se move (Movimento) e se os dois lados se movem por igual (Equilíbrio), em comparação com o seu próprio rosto relaxado. Grátis, você vê a pontuação mais baixa; com o Premium, todas. Ele lê o movimento, não o formato do rosto nem a aparência, e não é um exame médico. Seus números são salvos no seu iPhone, e as fotos de progresso opcionais nunca saem dele. Funciona no iPhone X ou mais recente.

AVALIAÇÃO COM IA (PREMIUM)
No escaneamento facial, uma foto e uma IA dá a estimativa dela: uma nota até 10 e um breve resumo, cada parte (mandíbula, maçãs do rosto, olhos, pele e simetria), suas áreas de foco e uma dica, uma vez por dia. Só com sua permissão: a foto e, após um escaneamento completo, seus números vão para o Google Gemini, e o FaceRep nunca os guarda. É a estimativa de uma IA, não uma medição.

UM TREINO TODO DIA
• Foque em uma área do rosto ou faça um pouco de tudo
• Uma combinação nova a cada dia, em semanas que avançam aos poucos: menos repetições enquanto você aprende os movimentos, depois repetições completas e contrações mais longas
• Cada semana termina com um dia curto e leve
• Se você pular um dia, ele espera por você

CONHEÇA SEU ROSTO
Toque em uma área do mapa do rosto, da testa ao pescoço, para ver os músculos e os exercícios que os trabalham.

ACOMPANHE SEU PROGRESSO
Sequências e um calendário semanal, mensal e anual dos seus treinos. No Premium, seus escaneamentos em um gráfico.

LEMBRETES E COACH DE IA
• Lembretes de treino, checagens de mewing e pausas para a postura, nos seus dias e horários
• Com o Premium, pergunte ao Coach de IA sobre a técnica ou peça para ele planejar exercícios para uma área e comece com um toque. Ele também pode sugerir mudanças nos lembretes: nada muda até você confirmar

O QUE É GRÁTIS
Uma seleção de exercícios, os dias 1 a 3 dos treinos semanais, lembretes e 1 escaneamento facial que mostra a pontuação mais baixa. O Coach de IA e a avaliação com IA precisam do Premium. Sem conta, sem anúncios. Seus treinos ficam salvos no seu iPhone.

PREMIUM
• Todos os exercícios, para cada área do rosto, incluindo mewing e a pressão da língua
• Todos os dias dos seus treinos semanais
• Respostas ilimitadas do Coach de IA
• Todas as pontuações do seu escaneamento facial e escaneamentos ilimitados
• Uma avaliação com IA completa por dia

SEGURANÇA
Faça os movimentos com suavidade e pare se algo doer. Se você tem dor na mandíbula ou algum problema na articulação da mandíbula, consulte um médico ou dentista antes dos exercícios de mandíbula. O FaceRep é um app de fitness e bem-estar e não oferece aconselhamento médico. Os resultados variam.

ASSINATURA
O Premium está disponível nos planos semanal, mensal ou anual. O pagamento é cobrado na sua Conta Apple e a assinatura é renovada automaticamente, a menos que seja cancelada pelo menos 24 horas antes do fim do período. Gerencie a assinatura nos ajustes da sua conta da App Store.

Os desenhos dos exercícios e os retratos do app foram gerados por IA e mostram pessoas fictícias.

Termos de Uso: https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
Política de Privacidade: https://facerep-api.elowa-app.workers.dev/privacy
```

---

## German
- **Name (30):** `FaceRep: Gesichtsyoga, Jawline`
- **Subtitle (25):** `Gesichtstraining & Mewing`
- **Keywords (98):** `doppelkinn,kieferlinie,wangenknochen,face,yoga,gesichtsgymnastik,gesicht,kinn,lippen,massage,zunge`
- **Promotional text (166):** Geführtes Gesichtstraining für Kiefer, Wangen, Lippen und Augen, mit Ansagen oder Tönen. Der Gesichtsscan zeigt, wo du anfängst. Tag 1–3 gratis. KI-Coach mit Premium.
- **Subscription description (50):** Alle Tage und Übungen, Coach und Scans ohne Limit.
- **What's New in 1.0.2 (522):** Der Gesichtsscan hat ein neues Design: Beim Scannen läuft Licht über dein Gesicht, und dein Ergebnis erscheint auf deinem eigenen Fortschrittsfoto. Du kannst deinen ersten Gesichtsscan jetzt direkt nach der Einrichtung machen und sehen, wo du anfängst: Der kostenlose Scan zeigt seinen niedrigsten Wert, Premium zeigt alle. Nach einem Scan kann der KI-Coach (Premium) Übungen für diesen Bereich planen. Der KI-Coach und die KI-Bewertung gehören jetzt zu Premium. Scans und Bewertungen, die du schon hast, bleiben sichtbar.

**Description**

```
FaceRep ist Gesichtsfitness für Männer und Frauen: kurze, geführte Workouts für Kieferlinie, Wangenknochen, Lippen und Augenpartie, dazu Gesichtsmassage. Nur ein paar Minuten am Tag.

SIEH DEN MUSKEL, DEN DU TRAINIERST
Jede Übung zeigt den arbeitenden Muskel rot hervorgehoben, im Takt des Timers von entspannt bis angespannt. Wähle, ob die Bilder einen Mann oder eine Frau zeigen.

MITMACHEN, OHNE HINZUSEHEN
Per Sprachansage erfährst du, wann du anspannst und lockerlässt und was als Nächstes kommt. Lieber Pieptöne? Geht auch.

PRÜF DEINE AUSFÜHRUNG IM SPIEGEL
Schalte den Spiegel ein, um dich neben der Zeichnung zu sehen. Das Kamerabild wird nur live gezeigt: Es wird nie aufgenommen oder gespeichert.

GESICHTSSCAN
Etwa 30 Sekunden, 6 geführte Bewegungen. Das Face Tracking deines iPhone misst, wie weit sich dein Gesicht bewegt (Bewegung) und wie gleichmäßig beide Seiten mitgehen (Balance), im Vergleich zu deinem entspannten Gesicht. Kostenlos siehst du den niedrigsten Wert, mit Premium alle. Der Scan misst Bewegung, nicht Gesichtsform oder Aussehen, und ist kein medizinischer Test. Deine Zahlen speichert dein iPhone, Fortschrittsfotos verlassen es nie. Funktioniert ab dem iPhone X.

KI-BEWERTUNG (PREMIUM)
Im Gesichtsscan ein Foto, und eine KI gibt ihre Einschätzung: eine Wertung bis 10 und eine kurze Zusammenfassung, jeder Bereich (Kieferlinie, Wangenknochen, Augen, Haut und Symmetrie), dein Fokus und ein Tipp, einmal pro Tag. Nur mit deiner Erlaubnis: Das Foto und, nach einem vollständigen Scan, dessen Zahlen gehen an Google Gemini; FaceRep speichert sie nie. Es ist die Einschätzung einer KI, keine Messung.

JEDEN TAG EIN TRAINING
• Trainiere einen Bereich des Gesichts oder von allem etwas
• Jeden Tag neu gemischt, in Wochen, die sich sanft steigern: erst weniger Wiederholungen, dann volle Wiederholungen und längeres Halten
• Jede Woche endet mit einem kurzen, sanften Tag
• Lässt du einen Tag aus, wartet er auf dich

LERN DEIN GESICHT KENNEN
Tippe auf einen Bereich der Gesichtskarte, von der Stirn bis zum Hals, um seine Muskeln und die Übungen dafür zu sehen.

VERFOLGE DEINEN FORTSCHRITT
Serien und ein Wochen-, Monats- und Jahreskalender deiner Trainings. Mit Premium deine Scans als Diagramm.

ERINNERUNGEN UND KI-COACH
• Erinnerungen für Training, Mewing-Checks und Haltungspausen an deinen Tagen und zu deinen Uhrzeiten
• Mit Premium: Frag den KI-Coach zur Technik oder lass ihn Übungen für einen Bereich planen und starte sie mit einem Tippen. Er kann auch Änderungen an deinen Erinnerungen vorschlagen: Es ändert sich nichts, bevor du bestätigst

DAS IST KOSTENLOS
Eine Auswahl an Übungen, Tag 1 bis 3 des Wochentrainings, Erinnerungen und 1 Gesichtsscan, der seinen niedrigsten Wert zeigt. Für den KI-Coach und die KI-Bewertung brauchst du Premium. Kein Konto, keine Werbung. Deine Trainings werden auf deinem iPhone gespeichert.

PREMIUM
• Alle Übungen, für jeden Bereich des Gesichts, auch Mewing und Zungendruck
• Jeder Tag deines Wochentrainings
• Unbegrenzte Antworten vom KI-Coach
• Alle Werte deines Gesichtsscans und unbegrenzte Scans
• Eine vollständige KI-Bewertung pro Tag

SICHERHEIT
Beweg dich sanft und hör auf, wenn etwas wehtut. Wenn du Kieferschmerzen oder Probleme mit dem Kiefergelenk hast, lass dich vor Kieferübungen ärztlich oder zahnärztlich beraten. FaceRep ist eine Fitness- und Wellness-App und keine medizinische Beratung. Die Ergebnisse sind individuell verschieden.

ABONNEMENT
Premium gibt es wöchentlich, monatlich oder jährlich. Die Zahlung wird über deinen Apple Account abgerechnet. Das Abo verlängert sich automatisch, wenn es nicht mindestens 24 Stunden vor Ende des Zeitraums gekündigt wird. Verwalten kannst du es in den Account-Einstellungen des App Store.

Die Übungszeichnungen und die Porträts in der App sind KI-generiert und zeigen fiktive Personen.

Nutzungsbedingungen: https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
Datenschutzerklärung: https://facerep-api.elowa-app.workers.dev/privacy
```

---

## French
- **Name (30):** `FaceRep: Yoga visage, mâchoire`
- **Subtitle (27):** `Pommettes, lèvres et mewing`
- **Keywords (98):** `double,menton,exercices,joues,yeux,gym,faciale,jawline,massage,langue,posture,cou,homme,femme,face`
- **Promotional text (170):** Séances guidées pour mâchoire, pommettes, lèvres et yeux, avec voix ou bips et un scan du visage qui montre par où commencer. Jours 1 à 3 gratuits. Coach IA avec Premium.
- **Subscription description (50):** Chaque jour et exercice, Coach et scans illimités.
- **What's New in 1.0.2 (530):** Le scan du visage a un nouveau design : la lumière parcourt ton visage pendant le scan, et ton résultat s'affiche sur ta propre photo de progrès. Tu peux maintenant faire ton premier scan du visage juste après la configuration et voir par où commencer : le scan gratuit montre son score le plus bas, Premium les montre tous. Après un scan, le Coach IA (Premium) peut préparer des exercices pour cette zone. Le Coach IA et l'évaluation IA font maintenant partie de Premium. Les scans et évaluations que tu as déjà restent visibles.

**Description**

```
FaceRep, c'est le fitness du visage pour les hommes et les femmes : des séances courtes et guidées pour ta mâchoire, tes pommettes, tes lèvres et le contour des yeux, plus des massages du visage. Quelques minutes par jour.

VOIS LE MUSCLE QUE TU TRAVAILLES
Chaque exercice montre le muscle sollicité en rouge, qui passe du relâchement à la contraction au rythme du minuteur. Choisis si les illustrations montrent un homme ou une femme.

SUIS LA SÉANCE SANS REGARDER
Le guidage vocal t'indique quand contracter, quand relâcher et ce qui vient ensuite. Tu préfères des bips ? C'est possible aussi.

VÉRIFIE TA TECHNIQUE DANS LE MIROIR
Active le miroir pour te voir à côté de l'illustration. L'image de la caméra s'affiche seulement en direct : elle n'est jamais enregistrée ni sauvegardée.

SCAN DU VISAGE
6 mouvements guidés, 30 secondes. Le suivi du visage de ton iPhone mesure jusqu'où ton visage bouge (Mouvement) et si les deux côtés bougent autant (Équilibre), par rapport à ton visage détendu. Gratuit : tu vois le score le plus bas. Avec Premium : tous. Il lit le mouvement, pas la forme du visage ni l'apparence, et ce n'est pas un test médical. Tes chiffres sont enregistrés sur ton iPhone, et les photos de progrès ne le quittent jamais. Fonctionne à partir de l'iPhone X.

ÉVALUATION IA (PREMIUM)
Dans le scan du visage, une photo, et une IA donne son estimation : une note sur 10 et un court résumé, chaque partie (mâchoire, pommettes, yeux, peau et symétrie), tes priorités et un conseil, une fois par jour. Seulement avec ton accord : la photo et, après un scan complet, ses chiffres vont à Google Gemini, et FaceRep ne les conserve jamais. C'est l'estimation d'une IA, pas une mesure.

UNE SÉANCE CHAQUE JOUR
• Concentre-toi sur une zone du visage ou fais un peu de tout
• Un nouveau mélange chaque jour, dans des semaines qui progressent en douceur
• Chaque semaine se termine par une journée courte et douce
• Si tu sautes un jour, il t'attend

CONNAIS TON VISAGE
Touche une zone de la carte du visage pour voir ses muscles et leurs exercices.

SUIS TES PROGRÈS
Séries et calendrier de tes séances par semaine, mois et année. Avec Premium, tes scans en graphique.

RAPPELS ET COACH IA
• Rappels pour tes séances, ton mewing et ta posture, aux jours et heures de ton choix
• Avec Premium, pose tes questions de technique au Coach IA ou demande-lui de préparer des exercices pour une zone, puis lance-les d'un toucher. Il peut aussi te proposer de modifier tes rappels : rien ne change tant que tu n'as pas confirmé

CE QUI EST GRATUIT
Une sélection d'exercices, les jours 1 à 3 des séances hebdomadaires, les rappels et 1 scan du visage qui montre son score le plus bas. Le Coach IA et l'évaluation IA nécessitent Premium. Pas de compte, pas de pub. Tes séances sont enregistrées sur ton iPhone.

PREMIUM
• Tous les exercices, pour chaque zone du visage, y compris le mewing et la pression de la langue
• Toutes tes séances hebdomadaires
• Réponses illimitées du Coach IA
• Tous les scores de ton scan du visage, et des scans illimités
• Une évaluation IA complète par jour

SÉCURITÉ
Vas-y en douceur et arrête si quelque chose fait mal. Si tu as mal à la mâchoire ou un problème d'articulation de la mâchoire, demande l'avis d'un médecin ou d'un dentiste avant les exercices de la mâchoire. FaceRep est une app de fitness et de bien-être, pas un avis médical. Les résultats varient.

ABONNEMENT
Premium est disponible en abonnement hebdomadaire, mensuel ou annuel. Le paiement est débité sur ton compte Apple, et l'abonnement se renouvelle automatiquement, sauf s'il est annulé au moins 24 heures avant la fin de la période en cours. Gère-le dans les réglages de ton compte App Store.

Les illustrations des exercices et les portraits de l'app sont générés par IA et montrent des personnes fictives.

Conditions d’utilisation : https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
Politique de confidentialité : https://facerep-api.elowa-app.workers.dev/privacy
```

---

## Italian
- **Name (22):** `FaceRep: Yoga Facciale`
- **Subtitle (26):** `Esercizi Mascella e Mewing`
- **Keywords (97):** `viso,doppio,mento,zigomi,guance,labbra,occhi,jawline,ginnastica,massaggio,postura,uomo,donna,face`
- **Promotional text (167):** Allenamenti guidati per mascella, zigomi, labbra e occhi, con voce o bip e una scansione del viso che mostra da dove iniziare. Giorni 1–3 gratis. Coach IA con Premium.
- **Subscription description (55):** Ogni giorno ed esercizio, Coach e scansioni illimitati.
- **What's New in 1.0.2 (528):** La scansione del viso ha un nuovo aspetto: la luce scorre sul tuo viso durante la scansione e il risultato appare sulla tua foto dei progressi. Ora puoi fare la tua prima scansione del viso subito dopo la configurazione e vedere da dove iniziare: la scansione gratuita mostra il punteggio più basso, Premium li mostra tutti. Dopo una scansione, il Coach IA (Premium) può pianificare esercizi per quella zona. Il Coach IA e la valutazione IA ora fanno parte di Premium. Le scansioni e le valutazioni che hai già restano visibili.

**Description**

```
FaceRep è il fitness facciale per uomini e donne: allenamenti brevi e guidati per mascella, zigomi, labbra e zona occhi, più il massaggio viso. Pochi minuti al giorno.

VEDI IL MUSCOLO CHE ALLENI
Ogni esercizio mostra in rosso il muscolo che lavora, che passa da rilassato a contratto a tempo con il timer. Scegli se le immagini mostrano un uomo o una donna.

SEGUI SENZA GUARDARE
Le indicazioni vocali ti dicono quando contrarre, quando rilassarti e cosa viene dopo. Preferisci i bip? Puoi scegliere anche quelli.

CONTROLLA L'ESECUZIONE ALLO SPECCHIO
Attiva lo specchio per vederti accanto al disegno. L'immagine della fotocamera viene solo mostrata dal vivo: non viene mai registrata né salvata.

SCANSIONE DEL VISO
30 secondi, 6 movimenti. Il tracciamento del viso del tuo iPhone misura quanto si muove il tuo viso (Movimento) e se i due lati si muovono allo stesso modo (Equilibrio), rispetto al tuo viso rilassato. Gratis vedi il punteggio più basso; con Premium, tutti. Legge il movimento, non la forma del viso né l'aspetto, e non è un test medico. I tuoi numeri vengono salvati sul tuo iPhone, e le foto dei progressi non lo lasciano mai. Funziona da iPhone X in poi.

VALUTAZIONE IA (PREMIUM)
Nella scansione del viso, una foto e un'IA dà la sua stima: un punteggio su 10 e un breve riepilogo, ogni parte (mascella, zigomi, occhi, pelle e simmetria), le tue priorità e un consiglio, una volta al giorno. Solo con il tuo permesso: la foto e, dopo una scansione completa, i suoi numeri vanno a Google Gemini, e FaceRep non li conserva mai. È la stima di un'IA, non una misurazione.

UN ALLENAMENTO OGNI GIORNO
• Concentrati su una zona del viso o fai un po' di tutto
• Un mix nuovo ogni giorno, in settimane che crescono con gradualità: meno ripetizioni mentre impari i movimenti, poi ripetizioni complete e tenute più lunghe
• Ogni settimana finisce con una giornata breve e leggera
• Se salti un giorno, ti aspetta

CONOSCI IL TUO VISO
Tocca una zona della mappa del viso per vederne i muscoli e gli esercizi.

SEGUI I TUOI PROGRESSI
Serie e un calendario settimanale, mensile e annuale dei tuoi allenamenti. Con Premium, le tue scansioni in un grafico.

PROMEMORIA E COACH IA
• Promemoria per allenamenti, controlli del mewing e pause per la postura, nei giorni e agli orari che scegli tu
• Con Premium, chiedi al Coach IA consigli sulla tecnica o di pianificare esercizi per una zona e avviali con un tocco. Può anche proporti modifiche ai promemoria: non cambia nulla finché non confermi

COSA È GRATIS
Una selezione di esercizi, i giorni da 1 a 3 degli allenamenti settimanali, i promemoria e 1 scansione del viso che mostra il punteggio più basso. Per il Coach IA e la valutazione IA serve Premium. Nessun account, nessuna pubblicità. I tuoi allenamenti vengono salvati sul tuo iPhone.

PREMIUM
• Tutti gli esercizi, per ogni zona del viso, compresi il mewing e la pressione della lingua
• Tutti i giorni dei tuoi allenamenti settimanali
• Risposte illimitate del Coach IA
• Tutti i punteggi della tua scansione del viso e scansioni illimitate
• Una valutazione IA completa al giorno

SICUREZZA
Muoviti con delicatezza e fermati se senti dolore. Se hai dolore alla mascella o un problema all'articolazione temporo-mandibolare, chiedi a un medico o a un dentista prima di fare gli esercizi per la mascella. FaceRep è un'app di fitness e benessere e non fornisce consigli medici. I risultati variano.

ABBONAMENTO
Premium è disponibile con abbonamento settimanale, mensile o annuale. Il pagamento viene addebitato sul tuo Account Apple e l'abbonamento si rinnova automaticamente a meno che non venga annullato almeno 24 ore prima della fine del periodo in corso. Puoi gestirlo nelle impostazioni del tuo account App Store.

I disegni degli esercizi e i ritratti nell'app sono generati con l'IA e mostrano persone di fantasia.

Termini d’uso: https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
Informativa sulla privacy: https://facerep-api.elowa-app.workers.dev/privacy
```

---

## Japanese
- **Name (22):** `FaceRep: 顔ヨガ・表情筋トレーニング`
- **Subtitle (21):** `フェイスヨガ・AI評価・顔スキャン・コーチ`
- **Keywords (99 bytes):** `顔トレ,垢抜け,自分磨き,フェイスライン,ほうれい線,二重あご,マッサージ`
- **Promotional text (81):** あごのライン、頬骨、唇、目もとのためのガイド付き顔ワークアウト。音声ガイドと、どこから始めるかがわかる顔スキャンつき。1〜3日目は無料。AIコーチはプレミアムで。
- **Subscription description (29):** 毎日のメニューと全エクササイズ、コーチとスキャンが無制限。
- **What's New in 1.0.2 (229):** 顔スキャンのデザインが新しくなりました。スキャン中は光が顔の上を動き、結果は自分の経過写真の上に表示されます。はじめての顔スキャンが、初期設定のすぐあとにできるようになり、どこから始めるかがわかります。無料スキャンではいちばん低いスコアを、プレミアムではすべてのスコアを表示します。スキャンのあとは、AIコーチ（プレミアム）がその部位のエクササイズを組みます。AIコーチとAI評価はプレミアムの機能になりました。これまでのスキャンと評価は引き続き見られます。

**Description**

```
FaceRepは、男性にも女性にも向けたフェイスフィットネスアプリです。あごのライン、頬骨、唇、目もとのための短いガイド付きワークアウトと、フェイスマッサージ。1日数分です。

鍛える筋肉が見える
どのエクササイズでも、使う筋肉が赤く光り、タイマーに合わせて力を抜いた状態からキープへと動きます。イラストは男性か女性かを選べます。

画面を見なくても続けられる
音声ガイドが、キープするタイミング、ゆるめるタイミング、次の内容を伝えます。ビープ音がよければ、キープの合図にビープ音、キープ中は1秒ごとにカチッと鳴り、ゆるめる合図に低いビープ音が鳴ります。目を閉じても、顔に手を当てたままでも続けられます。トレーニング中は画面がオンのままです。

ミラーでフォームをチェック
ミラーをオンにすると、イラストの横に自分の顔が映ります。カメラの映像はその場で表示するだけで、録画も保存もしません。

顔スキャン
約30秒、ガイドに沿った6つの動き：眉を上げる、目を細める、笑う、唇をすぼめる、口を開ける、頬をふくらませる。iPhoneの顔トラッキングが、力を抜いたときのあなた自身の顔と比べて、顔がどれだけ大きく動くか（動き）と、左右がどれだけ均等に動くか（バランス）を読み取ります。無料スキャンで表示されるスコアは、いちばん低いもの1つです。プレミアムならすべてのスコアを見られ、いつでもスキャンして数値をグラフでたどれます。読み取るのは動きで、顔の形や見た目ではなく、医療検査でもありません。数値はiPhoneに保存され、任意の経過写真がiPhoneの外に出ることはありません。iPhone X以降で使えます。

AI評価（プレミアム）
顔スキャンの中で、1日1回、フロントカメラの写真1枚からAIが推定を出します。10点満点のスコアと短いまとめ、すべての項目の評価：あごのライン、頬骨、目もと、肌、左右対称、重点ポイントとそのエクササイズ、そしてヒント。先に許可をお願いします。写真と、スキャンをすべて終えた場合はその数値をGoogle Geminiに送って評価をつくり、FaceRepが保存することはありません。評価はiPhoneに残ります。写真1枚からのAIによる推定で、測定でも医療上のアドバイスでもありません。iPhone X以降で使えます。

毎日のワークアウト
• 顔の1か所に集中することも、少しずつ全部やることもできます
• 毎日ちがう組み合わせで、少しずつ進む週：動きを覚えるあいだは回数少なめ、その後は通常の回数と長めのキープ
• 各週の最後は、短めのやさしい日
• 1日休んでも、メニューはそのまま待っています

顔を知る
顔マップで、おでこから首までの部位をタップすると、その筋肉と、そこを鍛えるエクササイズが表示されます。ほとんどのエクササイズには、イラストから作った短い動画もあります。

記録をたどる
連続日数、ワークアウトの週・月・年カレンダー。プレミアムなら顔スキャンのグラフとAI評価も。

リマインダーとAIコーチ
• ワークアウト、ミューイングチェック、姿勢リセットのリマインダーを、好きな曜日と時間に
• プレミアムなら、フォームについてAIコーチに質問したり、1つの部位のエクササイズを組んでもらったりして、ワンタップで始められます。リマインダーの変更も提案しますが、あなたが確定するまで何も変わりません

無料で使えるもの
一部のエクササイズ、毎週のワークアウトの1〜3日目、リマインダー、顔スキャン1回（いちばん低いスコアを表示）。AIコーチとAI評価にはプレミアムが必要です。アカウント不要、広告なし。ワークアウトはiPhoneに保存されます。

プレミアム
• 顔のすべての部位に対応した、すべてのエクササイズ（ミューイングと舌押しを含む）
• 毎週のワークアウトの全日程
• AIコーチの回答が無制限。聞いた部位のエクササイズも組みます。最初の質問の前に許可をお願いします
• 顔スキャンのすべてのスコアと、無制限のスキャン
• 1日1回、すべての項目のAI評価：各パーツ、重点ポイント、ヒント

安全について
無理をせず、痛みがあればやめてください。あごの痛みや顎関節の不調がある場合は、あごのエクササイズの前に医師か歯科医に相談してください。FaceRepはフィットネス・ウェルネスアプリであり、医療上のアドバイスではありません。結果には個人差があります。

サブスクリプション
プレミアムは週額、月額、年額から選べます。お支払いはAppleアカウントに請求され、期間終了の24時間前までに解約しない限り自動で更新されます。管理はApp Storeのアカウント設定から行えます。

エクササイズのイラストとアプリ内の人物画像はAIで作成したもので、実在しない人物です。

利用規約：https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
プライバシーポリシー：https://facerep-api.elowa-app.workers.dev/privacy
```

---

## Korean
- **Name (22):** `FaceRep: 얼굴 요가 · 턱선 운동`
- **Subtitle (18):** `AI 평가 · 얼굴 스캔 · 코치`
- **Keywords (95 bytes):** `페이스,표정근,분석,룩스맥스,글로우업,이중턱,입꼬리,마사지,자기관리`
- **Promotional text (92):** 턱선, 광대, 입술, 눈가를 위한 가이드 얼굴 운동. 음성 안내와 어디부터 시작할지 보여 주는 얼굴 스캔이 있어요. 1~3일 차는 무료. AI 코치는 프리미엄이에요.
- **Subscription description (24):** 모든 날과 모든 동작, 코치와 스캔 무제한.
- **What's New in 1.0.2 (237):** 얼굴 스캔 디자인이 새로워졌어요. 스캔하는 동안 빛이 얼굴 위를 지나가고, 결과는 내 진행 사진 위에 표시돼요. 이제 설정을 마치면 바로 첫 얼굴 스캔을 하고 어디부터 시작할지 볼 수 있어요. 무료 스캔은 가장 낮은 점수를, 프리미엄은 모든 점수를 보여 줘요. 스캔 후에는 AI 코치(프리미엄)가 그 부위의 동작을 짜 줘요. AI 코치와 AI 평가는 이제 프리미엄 기능이에요. 이미 있는 스캔과 평가는 그대로 볼 수 있어요.

**Description**

```
FaceRep은 남성과 여성을 위한 얼굴 피트니스 앱이에요. 턱선, 광대, 입술, 눈가를 위한 짧은 가이드 운동과 얼굴 마사지. 하루 몇 분이면 돼요.

운동하는 근육이 보여요
모든 동작에서 쓰는 근육이 빨간색으로 표시되고, 타이머에 맞춰 힘을 뺀 상태에서 힘주기로 움직여요. 그림을 남성으로 볼지 여성으로 볼지 고를 수 있어요.

화면을 보지 않아도 따라 할 수 있어요
음성 안내가 힘줄 때, 힘 뺄 때, 다음 동작을 알려 줘요. 신호음이 좋다면 힘줄 때 삐 소리, 유지하는 동안 1초마다 똑딱 소리, 힘 뺄 때 낮은 삐 소리가 나요. 눈을 감고도, 얼굴에 손을 댄 채로도 운동할 수 있어요. 운동하는 동안 화면은 켜져 있어요.

거울로 자세 확인
거울을 켜면 그림 옆에 내 모습이 보여요. 카메라 화면은 실시간으로 보여 주기만 하고, 녹화하거나 저장하지 않아요.

얼굴 스캔
약 30초, 가이드에 따라 6가지 동작: 눈썹 올리기, 눈 가늘게 뜨기, 미소, 입술 오므리기, 입 벌리기, 볼 부풀리기. iPhone의 얼굴 추적 기능이 힘을 뺀 본인의 얼굴과 비교해 얼굴이 얼마나 크게 움직이는지(움직임)와 양쪽이 얼마나 고르게 움직이는지(균형)를 읽어요. 무료 스캔은 가장 낮은 점수 하나를 보여 줘요. 프리미엄이면 모든 점수를 보고, 언제든 다시 스캔해 수치를 차트로 확인할 수 있어요. 얼굴형이나 외모가 아니라 움직임을 읽으며, 의학적 검사가 아니에요. 수치는 iPhone에 저장되고, 선택 사항인 진행 사진은 iPhone 밖으로 나가지 않아요. iPhone X 이후 모델에서 작동해요.

AI 평가 (프리미엄)
얼굴 스캔에서 하루 한 번, 전면 카메라 사진 한 장으로 AI가 추정치를 알려 줘요. 10점 만점 점수와 짧은 요약, 전체 평가: 턱선, 광대, 눈, 피부, 대칭, 집중할 부위와 그 동작, 그리고 팁. 먼저 허락을 구해요. 사진과, 스캔을 모두 마쳤다면 그 수치는 평가를 위해 Google Gemini로 전송되며, FaceRep은 저장하지 않아요. 평가는 iPhone에 남아요. 사진 한 장으로 AI가 추정한 값일 뿐, 측정이나 의학적 조언이 아니에요. iPhone X 이후 모델에서 작동해요.

매일 하는 운동
• 얼굴의 한 부위에 집중하거나, 모든 부위를 조금씩
• 매일 새로운 조합, 천천히 쌓아 가는 주: 동작을 익히는 동안은 횟수를 적게, 그다음 전체 횟수와 더 긴 유지
• 매주 마지막은 짧고 가벼운 날
• 하루를 놓쳐도 그대로 기다려요

내 얼굴 알기
얼굴 지도에서 이마부터 목까지 부위를 탭하면 그 근육과, 그 근육을 쓰는 동작을 볼 수 있어요. 대부분의 동작에는 그림으로 만든 짧은 영상도 있어요.

기록 확인
연속 기록, 운동의 주·월·년 캘린더. 프리미엄이면 얼굴 스캔 차트와 AI 평가도요.

알림과 AI 코치
• 운동, 뮤잉 확인, 자세 점검 알림을 원하는 요일과 시간에
• 프리미엄이면 AI 코치에게 동작 요령을 묻거나 한 부위의 동작을 짜 달라고 하고, 한 번의 탭으로 시작하세요. 알림 변경도 제안하지만, 직접 확정하기 전에는 아무것도 바뀌지 않아요

무료로 이용할 수 있는 것
일부 동작, 매주 운동의 1~3일 차, 알림, 얼굴 스캔 1회(가장 낮은 점수 표시). AI 코치와 AI 평가는 프리미엄이 필요해요. 계정도 광고도 없어요. 운동 기록은 iPhone에 저장돼요.

프리미엄
• 얼굴의 모든 부위를 위한 모든 동작(뮤잉과 혀 누르기 포함)
• 매주 운동의 모든 날
• AI 코치 답변 무제한, 물어본 부위의 동작도 짜 줘요. 첫 질문 전에 허락을 구해요
• 얼굴 스캔의 모든 점수와 무제한 스캔
• 하루 한 번 전체 AI 평가: 모든 항목, 집중할 부위, 팁

안전
무리하지 말고, 아프면 멈추세요. 턱이 아프거나 턱관절에 문제가 있다면 턱 동작 전에 의사나 치과의사와 상담하세요. FaceRep은 피트니스·웰니스 앱이며 의학적 조언이 아니에요. 결과는 사람마다 달라요.

구독
프리미엄은 주간, 월간, 연간으로 이용할 수 있어요. 결제 금액은 Apple 계정으로 청구되며, 기간이 끝나기 최소 24시간 전에 해지하지 않으면 자동으로 갱신돼요. App Store 계정 설정에서 관리할 수 있어요.

동작 그림과 앱의 인물 사진은 AI로 만들었으며 실존하지 않는 인물이에요.

이용 약관: https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
개인정보 처리방침: https://facerep-api.elowa-app.workers.dev/privacy
```
