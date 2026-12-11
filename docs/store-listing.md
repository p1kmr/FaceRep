# App Store listing text (ready to paste)

One section per App Store language: name (max 30), subtitle (max 30), keywords (max 100, comma-separated, no spaces),
promotional text (max 170, can change any time without a new version), the subscriptions' description (max 55, the
same for Weekly, Monthly and Yearly) and the description (max 4000, changes need a new version). Version 1.0 had no
What's New (Apple doesn't show it on a first version); each section has the one for 1.0.1 (max 4000). English is the source; the reasoning behind it is in
[launch.md](launch.md) §3.

Rules followed:
- Only features in this version. Free and Premium are said exactly as the app says them (paywall, Today, face scan, AI
  rating): days 1 to 3 of the weekly workouts, a set of exercises, 3 Coach answers a month, 3 face scans and 1 AI rating
  (the overall score and a summary) are free; Premium is every exercise, every day, unlimited Coach answers, unlimited
  face scans and a full AI rating once a day. "Days 1 to 3 are free", never a
  "trial" (that's the App Store's word). Never the number of exercises or a plan length.
- The English subtitle (1.0.1) names the AI rating, the face scan and the AI Coach: each has free uses and more with
  Premium, and WHAT'S FREE and PREMIUM say so (2.3.2). Mewing is a Premium exercise, so the Premium list names it.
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
- **Promotional text (159):** New: an AI rating out of 10 from one photo. Guided face workouts for jawline, cheekbones, lips and eyes, with voice cues and a face scan. Days 1 to 3 are free.
- **Subscription description (55):** Every day and exercise, unlimited Coach and face scans.
- **What's New in 1.0.1 (303):** New: the AI rating, part of the face scan. One photo, and an AI's estimate out of 10 with a short summary, right away or after the moves with a note on your scan. With Premium, every part, the areas to focus on and a tip, once a day. The face scan also has Skip and a sound button (voice, beeps or off).

**Description**

```
FaceRep is facial fitness for men and women: short, guided workouts for your jawline, cheekbones, lips and eye area, plus face massage. A few minutes a day.

SEE THE MUSCLE YOU TRAIN
Every exercise shows the working muscle lit up in red, moving from relaxed to squeeze in time with the timer. Choose whether the pictures show a man or a woman.

FOLLOW ALONG WITHOUT LOOKING
Voice cues tell you when to squeeze, when to relax and what comes next. Prefer beeps? A beep to squeeze, a tick for each second you hold and a lower beep to relax. Train with your eyes closed or your hands on your face: the screen stays on while you train.

CHECK YOUR FORM IN THE MIRROR
Turn on the mirror to see yourself next to the drawing. The camera picture is only shown live: it is never recorded or saved.

FACE SCAN
About 30 seconds, 6 guided moves: raise your eyebrows, squint, smile, pucker, open your mouth and puff your cheeks. Face tracking on your iPhone measures how far your face moves (Movement) and how evenly both sides move (Balance), compared with your own relaxed face. Scan again later and follow your numbers in a chart. It reads movement, not face shape or looks, and it isn't a medical test. Your numbers are saved on your iPhone, and the optional progress photos never leave it. Works on iPhone X and later.

AI RATING
In the face scan, one photo from the front camera and an AI gives its estimate: a score out of 10 with a short summary. With Premium, a full rating once a day: jawline, cheekbones, eyes, skin and symmetry, the areas to focus on with their exercises, and a tip. You're asked for permission first. The photo, and after a full scan its numbers, go to Google Gemini to make the rating and are never stored by FaceRep; your ratings stay on your iPhone. It's an AI's estimate from one photo, not a measurement or medical advice. Works on iPhone X and later.

A WORKOUT EVERY DAY
• Focus on one area of the face, or do a bit of everything
• A new mix each day, in weeks that build up gently: fewer reps while you learn the moves, then full reps and longer holds
• Each week ends with a short, gentle day
• If you miss a day, it waits for you

KNOW YOUR FACE
Tap an area on the face map, from forehead to neck, to see its muscles and the exercises that work them. Most exercises also have a short video, made from the drawing.

TRACK YOUR PROGRESS
Streaks, a week, month and year calendar of your workouts, your face scans in a chart, and your AI ratings.

REMINDERS AND AI COACH
• Reminders for workouts, mewing checks and posture breaks, on your days and times
• Ask the AI Coach about technique or for a quick routine, and start it with one tap. It can also suggest reminder changes: nothing changes until you confirm

WHAT'S FREE
A set of exercises, days 1 to 3 of the weekly workouts, 3 free answers a month from the AI Coach, 3 face scans and 1 AI rating (the overall score and a summary). No account, no ads. Your workouts are saved on your iPhone.

PREMIUM
• Every exercise, for every area of the face, including mewing and the tongue press
• Every day of your weekly workouts
• Unlimited AI Coach answers. You're asked for permission before your first question
• Unlimited face scans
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
- **Promotional text (169):** Nuevo: valoración con IA sobre 10 a partir de una foto. Ejercicios guiados para mandíbula, pómulos, labios y ojos, con voz o pitidos y escaneo facial. Días 1 a 3 gratis.
- **Subscription description (50):** Cada día y ejercicio, Coach y escaneos ilimitados.
- **What's New in 1.0.1 (356):** Nuevo: la valoración con IA en el escaneo facial. Una foto y recibes la estimación de una IA sobre 10 con un breve resumen, al momento o tras los movimientos con una nota sobre tu escaneo. Con Premium, cada parte, las zonas en las que enfocarte y un consejo, una vez al día. El escaneo también tiene Saltar y un botón de sonido (voz, pitidos o sin sonido).

**Description**

```
FaceRep es fitness facial para hombres y mujeres: entrenamientos cortos y guiados para la mandíbula, los pómulos, los labios y la zona de los ojos, además de masaje facial. Unos minutos al día.

MIRA EL MÚSCULO QUE ENTRENAS
Cada ejercicio muestra en rojo el músculo que trabaja, que pasa de relajado a contraído al ritmo del temporizador. Elige si las imágenes muestran a un hombre o a una mujer.

SIGUE EL EJERCICIO SIN MIRAR
La guía por voz te dice cuándo apretar, cuándo relajar y qué viene después. ¿Prefieres pitidos? Un pitido para apretar, un tic por cada segundo que aguantas y un pitido más grave para relajar.

REVISA TU TÉCNICA EN EL ESPEJO
Activa el espejo para verte junto al dibujo. La imagen de la cámara solo se muestra en directo: nunca se graba ni se guarda.

ESCANEO FACIAL
Unos 30 segundos, 6 movimientos guiados. El seguimiento facial de tu iPhone mide cuánto se mueve tu cara (Movimiento) y si ambos lados se mueven por igual (Equilibrio), comparado con tu propia cara relajada. Lee el movimiento, no la forma de la cara ni el aspecto, y no es una prueba médica. Tus números se guardan en tu iPhone, y las fotos de progreso opcionales nunca salen de él. Funciona en el iPhone X y posteriores.

VALORACIÓN CON IA
En el escaneo facial, una foto y una IA da su estimación: una puntuación sobre 10 y un breve resumen. Con Premium, cada parte (mandíbula, pómulos, ojos, piel y simetría), tus zonas de enfoque y un consejo, una vez al día. Solo con tu permiso: la foto y, tras un escaneo completo, sus números van a Google Gemini, y FaceRep nunca los guarda. Es la estimación de una IA, no una medición.

UN ENTRENAMIENTO CADA DÍA
• Enfócate en una zona de la cara o haz un poco de todo
• Una combinación nueva cada día, en semanas que suben poco a poco: menos repeticiones mientras aprendes los movimientos, luego repeticiones completas y contracciones más largas
• Cada semana termina con un día corto y suave
• Si te saltas un día, te espera

CONOCE TU CARA
Toca una zona del mapa facial, de la frente al cuello, para ver sus músculos y los ejercicios que los trabajan.

SIGUE TU PROGRESO
Rachas, un calendario semanal, mensual y anual de tus entrenamientos y tus escaneos faciales en un gráfico.

RECORDATORIOS Y COACH CON IA
• Recordatorios para entrenar, revisar tu mewing y hacer pausas para la postura, en los días y horas que elijas
• Pregúntale al Coach con IA sobre la técnica o pídele una rutina rápida, y empiézala con un toque. También puede proponerte cambios en los recordatorios: no cambia nada hasta que lo confirmas

QUÉ ES GRATIS
Una selección de ejercicios, los días 1 a 3 de los entrenamientos semanales, 3 respuestas gratis al mes del Coach con IA, 3 escaneos faciales y 1 valoración con IA. Sin cuenta y sin anuncios. Tus entrenamientos se guardan en tu iPhone.

PREMIUM
• Todos los ejercicios, para cada zona de la cara, incluidos el mewing y la presión de lengua
• Todos los días de tus entrenamientos semanales
• Respuestas ilimitadas del Coach con IA. Te pediremos permiso antes de tu primera pregunta
• Escaneos faciales ilimitados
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
- **Promotional text (168):** Novo: avaliação com IA, nota até 10, com uma foto. Treinos guiados para mandíbula, bochechas, lábios e olhos, com voz ou bipes e escaneamento facial. Dias 1 a 3 grátis.
- **Subscription description (55):** Todo dia e exercício, Coach e escaneamentos ilimitados.
- **What's New in 1.0.1 (343):** Novo: a avaliação com IA no escaneamento facial. Uma foto e você recebe a estimativa de uma IA até 10 com um breve resumo, na hora ou depois dos movimentos com uma nota sobre seu escaneamento. Com o Premium, cada parte, as áreas para focar e uma dica, uma vez por dia. O escaneamento também tem Pular e um botão de som (voz, bipes ou sem som).

**Description**

```
O FaceRep é fitness facial para homens e mulheres: treinos curtos e guiados para mandíbula, maçãs do rosto, lábios e região dos olhos, além de massagem facial. Poucos minutos por dia.

VEJA O MÚSCULO QUE VOCÊ TREINA
Cada exercício mostra o músculo trabalhado destacado em vermelho, passando de relaxado a contraído no ritmo do timer. Escolha se as imagens mostram um homem ou uma mulher.

ACOMPANHE SEM OLHAR
As instruções por voz avisam quando contrair, quando relaxar e o que vem a seguir. Prefere bipes? Um bipe para contrair, um tique a cada segundo que você segura e um bipe mais grave para relaxar.

CONFIRA SUA EXECUÇÃO NO ESPELHO
Ative o espelho para se ver ao lado do desenho. A imagem da câmera só aparece ao vivo: nunca é gravada nem salva.

ESCANEAMENTO FACIAL
Cerca de 30 segundos, 6 movimentos guiados. O rastreamento facial do seu iPhone mede o quanto seu rosto se move (Movimento) e se os dois lados se movem por igual (Equilíbrio), em comparação com o seu próprio rosto relaxado. Ele lê o movimento, não o formato do rosto nem a aparência, e não é um exame médico. Seus números são salvos no seu iPhone, e as fotos de progresso opcionais nunca saem dele. Funciona no iPhone X ou mais recente.

AVALIAÇÃO COM IA
No escaneamento facial, uma foto e uma IA dá a estimativa dela: uma nota até 10 e um breve resumo. Com o Premium, cada parte (mandíbula, maçãs do rosto, olhos, pele e simetria), suas áreas de foco e uma dica, uma vez por dia. Só com sua permissão: a foto e, após um escaneamento completo, seus números vão para o Google Gemini, e o FaceRep nunca os guarda. É a estimativa de uma IA, não uma medição.

UM TREINO TODO DIA
• Foque em uma área do rosto ou faça um pouco de tudo
• Uma combinação nova a cada dia, em semanas que avançam aos poucos: menos repetições enquanto você aprende os movimentos, depois repetições completas e contrações mais longas
• Cada semana termina com um dia curto e leve
• Se você pular um dia, ele espera por você

CONHEÇA SEU ROSTO
Toque em uma área do mapa do rosto, da testa ao pescoço, para ver os músculos e os exercícios que os trabalham.

ACOMPANHE SEU PROGRESSO
Sequências, um calendário semanal, mensal e anual dos seus treinos e seus escaneamentos faciais em um gráfico.

LEMBRETES E COACH DE IA
• Lembretes de treino, checagens de mewing e pausas para a postura, nos seus dias e horários
• Pergunte ao Coach de IA sobre a técnica ou peça uma rotina rápida e comece com um toque. Ele também pode sugerir mudanças nos lembretes: nada muda até você confirmar

O QUE É GRÁTIS
Uma seleção de exercícios, os dias 1 a 3 dos treinos semanais, 3 respostas grátis por mês do Coach de IA, 3 escaneamentos faciais e 1 avaliação com IA. Sem conta, sem anúncios. Seus treinos ficam salvos no seu iPhone.

PREMIUM
• Todos os exercícios, para cada área do rosto, incluindo mewing e a pressão da língua
• Todos os dias dos seus treinos semanais
• Respostas ilimitadas do Coach de IA. Pedimos sua permissão antes da primeira pergunta
• Escaneamentos faciais ilimitados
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
- **Promotional text (164):** Neu: die KI-Bewertung bis 10 aus einem Foto. Gesichtstraining für Kiefer, Wangen, Lippen und Augen, mit Ansagen oder Pieptönen und Gesichtsscan. Tag 1 bis 3 gratis.
- **Subscription description (50):** Alle Tage und Übungen, Coach und Scans ohne Limit.
- **What's New in 1.0.1 (359):** Neu: die KI-Bewertung im Gesichtsscan. Ein Foto, und du bekommst die Einschätzung einer KI bis 10 mit einer kurzen Zusammenfassung, sofort oder nach den Bewegungen mit einer Notiz zu deinem Scan. Mit Premium jeder Bereich, dein Fokus und ein Tipp, einmal pro Tag. Der Scan hat jetzt auch Überspringen und eine Ton-Taste (Sprachansagen, Pieptöne oder Ton aus).

**Description**

```
FaceRep ist Gesichtsfitness für Männer und Frauen: kurze, geführte Workouts für Kieferlinie, Wangenknochen, Lippen und Augenpartie, dazu Gesichtsmassage. Nur ein paar Minuten am Tag.

SIEH DEN MUSKEL, DEN DU TRAINIERST
Jede Übung zeigt den arbeitenden Muskel rot hervorgehoben, im Takt des Timers von entspannt bis angespannt. Wähle, ob die Bilder einen Mann oder eine Frau zeigen.

MITMACHEN, OHNE HINZUSEHEN
Per Sprachansage erfährst du, wann du anspannst und lockerlässt und was als Nächstes kommt. Lieber Pieptöne? Ein Piepton zum Anspannen, ein Ticken pro gehaltener Sekunde und ein tieferer Ton zum Lockerlassen.

PRÜF DEINE AUSFÜHRUNG IM SPIEGEL
Schalte den Spiegel ein, um dich neben der Zeichnung zu sehen. Das Kamerabild wird nur live gezeigt: Es wird nie aufgenommen oder gespeichert.

GESICHTSSCAN
Etwa 30 Sekunden, 6 geführte Bewegungen. Das Face Tracking deines iPhone misst, wie weit sich dein Gesicht bewegt (Bewegung) und wie gleichmäßig beide Seiten mitgehen (Balance), im Vergleich zu deinem entspannten Gesicht. Der Scan misst Bewegung, nicht Gesichtsform oder Aussehen, und ist kein medizinischer Test. Deine Zahlen speichert dein iPhone, Fortschrittsfotos verlassen es nie. Funktioniert ab dem iPhone X.

KI-BEWERTUNG
Im Gesichtsscan ein Foto, und eine KI gibt ihre Einschätzung: eine Wertung bis 10 und eine kurze Zusammenfassung. Mit Premium jeder Bereich (Kieferlinie, Wangenknochen, Augen, Haut und Symmetrie), dein Fokus und ein Tipp, einmal pro Tag. Nur mit deiner Erlaubnis: Das Foto und, nach einem vollständigen Scan, dessen Zahlen gehen an Google Gemini; FaceRep speichert sie nie. Es ist die Einschätzung einer KI, keine Messung.

JEDEN TAG EIN TRAINING
• Trainiere einen Bereich des Gesichts oder von allem etwas
• Jeden Tag neu gemischt, in Wochen, die sich sanft steigern: erst weniger Wiederholungen, dann volle Wiederholungen und längeres Halten
• Jede Woche endet mit einem kurzen, sanften Tag
• Lässt du einen Tag aus, wartet er auf dich

LERN DEIN GESICHT KENNEN
Tippe auf einen Bereich der Gesichtskarte, von der Stirn bis zum Hals, um seine Muskeln und die Übungen dafür zu sehen.

VERFOLGE DEINEN FORTSCHRITT
Serien, ein Wochen-, Monats- und Jahreskalender deiner Trainings und deine Gesichtsscans in einem Diagramm.

ERINNERUNGEN UND KI-COACH
• Erinnerungen für Training, Mewing-Checks und Haltungspausen an deinen Tagen und zu deinen Uhrzeiten
• Frag den KI-Coach zur Technik oder nach einer kurzen Routine und starte sie mit einem Tippen. Er kann auch Änderungen an deinen Erinnerungen vorschlagen: Es ändert sich nichts, bevor du bestätigst

DAS IST KOSTENLOS
Eine Auswahl an Übungen, Tag 1 bis 3 des Wochentrainings, 3 kostenlose Antworten pro Monat vom KI-Coach, 3 Gesichtsscans und 1 KI-Bewertung. Kein Konto, keine Werbung. Deine Trainings werden auf deinem iPhone gespeichert.

PREMIUM
• Alle Übungen, für jeden Bereich des Gesichts, auch Mewing und Zungendruck
• Jeder Tag deines Wochentrainings
• Unbegrenzte Antworten vom KI-Coach. Vor deiner ersten Frage wirst du um Erlaubnis gebeten
• Unbegrenzte Gesichtsscans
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
- **Promotional text (165):** Nouveau : l'évaluation IA sur 10 avec une photo. Séances guidées pour mâchoire, pommettes, lèvres et yeux, avec voix ou bips et scan du visage. Jours 1 à 3 gratuits.
- **Subscription description (50):** Chaque jour et exercice, Coach et scans illimités.
- **What's New in 1.0.1 (343):** Nouveau : l'évaluation IA dans le scan du visage. Une photo, et tu reçois l'estimation d'une IA sur 10 avec un court résumé, tout de suite ou après les mouvements avec une note sur ton scan. Avec Premium, chaque partie, tes priorités et un conseil, une fois par jour. Le scan a aussi Passer et un bouton son (guidage vocal, bips ou son coupé).

**Description**

```
FaceRep, c'est le fitness du visage pour les hommes et les femmes : des séances courtes et guidées pour ta mâchoire, tes pommettes, tes lèvres et le contour des yeux, plus des massages du visage. Quelques minutes par jour.

VOIS LE MUSCLE QUE TU TRAVAILLES
Chaque exercice montre le muscle sollicité en rouge, qui passe du relâchement à la contraction au rythme du minuteur. Choisis si les illustrations montrent un homme ou une femme.

SUIS LA SÉANCE SANS REGARDER
Le guidage vocal t'indique quand contracter, quand relâcher et ce qui vient ensuite. Tu préfères des bips ? Un bip pour contracter, un tic à chaque seconde de maintien et un bip plus grave pour relâcher.

VÉRIFIE TA TECHNIQUE DANS LE MIROIR
Active le miroir pour te voir à côté de l'illustration. L'image de la caméra s'affiche seulement en direct : elle n'est jamais enregistrée ni sauvegardée.

SCAN DU VISAGE
Environ 30 secondes, 6 mouvements guidés. Le suivi du visage de ton iPhone mesure jusqu'où ton visage bouge (Mouvement) et si les deux côtés bougent autant (Équilibre), par rapport à ton visage détendu. Il lit le mouvement, pas la forme du visage ni l'apparence, et ce n'est pas un test médical. Tes chiffres sont enregistrés sur ton iPhone, et les photos de progrès ne le quittent jamais. Fonctionne à partir de l'iPhone X.

ÉVALUATION IA
Dans le scan du visage, une photo, et une IA donne son estimation : une note sur 10 et un court résumé. Avec Premium, chaque partie (mâchoire, pommettes, yeux, peau et symétrie), tes priorités et un conseil, une fois par jour. Seulement avec ton accord : la photo et, après un scan complet, ses chiffres vont à Google Gemini, et FaceRep ne les conserve jamais. C'est l'estimation d'une IA, pas une mesure.

UNE SÉANCE CHAQUE JOUR
• Concentre-toi sur une zone du visage ou fais un peu de tout
• Un nouveau mélange chaque jour, dans des semaines qui progressent en douceur
• Chaque semaine se termine par une journée courte et douce
• Si tu sautes un jour, il t'attend

CONNAIS TON VISAGE
Touche une zone de la carte du visage, du front au cou, pour voir ses muscles et leurs exercices.

SUIS TES PROGRÈS
Séries, calendrier de tes séances par semaine, mois et année, et tes scans du visage dans un graphique.

RAPPELS ET COACH IA
• Rappels pour tes séances, ton mewing et ta posture, aux jours et heures de ton choix
• Pose tes questions de technique au Coach IA ou demande-lui une routine rapide, puis lance-la d'un toucher. Il peut aussi te proposer de modifier tes rappels : rien ne change tant que tu n'as pas confirmé

CE QUI EST GRATUIT
Une sélection d'exercices, les jours 1 à 3 des séances hebdomadaires, 3 réponses gratuites par mois du Coach IA, 3 scans du visage et 1 évaluation IA. Pas de compte, pas de pub. Tes séances sont enregistrées sur ton iPhone.

PREMIUM
• Tous les exercices, pour chaque zone du visage, y compris le mewing et la pression de la langue
• Toutes tes séances hebdomadaires
• Réponses illimitées du Coach IA. Ton accord t'est demandé avant ta première question
• Scans du visage illimités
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
- **Promotional text (168):** Novità: la valutazione IA su 10 da una foto. Allenamenti viso guidati per mascella, zigomi, labbra e occhi, con voce o bip e scansione del viso. Giorni da 1 a 3 gratis.
- **Subscription description (55):** Ogni giorno ed esercizio, Coach e scansioni illimitati.
- **What's New in 1.0.1 (350):** Novità: la valutazione IA nella scansione del viso. Una foto e ricevi la stima di un'IA su 10 con un breve riepilogo, subito o dopo i movimenti con una nota sulla tua scansione. Con Premium, ogni parte, le tue priorità e un consiglio, una volta al giorno. La scansione ha anche Salta e un pulsante audio (indicazioni vocali, bip o audio disattivato).

**Description**

```
FaceRep è il fitness facciale per uomini e donne: allenamenti brevi e guidati per mascella, zigomi, labbra e zona occhi, più il massaggio viso. Pochi minuti al giorno.

VEDI IL MUSCOLO CHE ALLENI
Ogni esercizio mostra in rosso il muscolo che lavora, che passa da rilassato a contratto a tempo con il timer. Scegli se le immagini mostrano un uomo o una donna.

SEGUI SENZA GUARDARE
Le indicazioni vocali ti dicono quando contrarre, quando rilassarti e cosa viene dopo. Preferisci i bip? Un bip per contrarre, un tic per ogni secondo di tenuta e un bip più grave per rilassarti.

CONTROLLA L'ESECUZIONE ALLO SPECCHIO
Attiva lo specchio per vederti accanto al disegno. L'immagine della fotocamera viene solo mostrata dal vivo: non viene mai registrata né salvata.

SCANSIONE DEL VISO
Circa 30 secondi, 6 movimenti guidati. Il tracciamento del viso del tuo iPhone misura quanto si muove il tuo viso (Movimento) e se i due lati si muovono allo stesso modo (Equilibrio), rispetto al tuo viso rilassato. Legge il movimento, non la forma del viso né l'aspetto, e non è un test medico. I tuoi numeri vengono salvati sul tuo iPhone, e le foto dei progressi non lo lasciano mai. Funziona da iPhone X in poi.

VALUTAZIONE IA
Nella scansione del viso, una foto e un'IA dà la sua stima: un punteggio su 10 e un breve riepilogo. Con Premium, ogni parte (mascella, zigomi, occhi, pelle e simmetria), le tue priorità e un consiglio, una volta al giorno. Solo con il tuo permesso: la foto e, dopo una scansione completa, i suoi numeri vanno a Google Gemini, e FaceRep non li conserva mai. È la stima di un'IA, non una misurazione.

UN ALLENAMENTO OGNI GIORNO
• Concentrati su una zona del viso o fai un po' di tutto
• Un mix nuovo ogni giorno, in settimane che crescono con gradualità: meno ripetizioni mentre impari i movimenti, poi ripetizioni complete e tenute più lunghe
• Ogni settimana finisce con una giornata breve e leggera
• Se salti un giorno, ti aspetta

CONOSCI IL TUO VISO
Tocca una zona della mappa del viso, dalla fronte al collo, per vedere i suoi muscoli e i loro esercizi.

SEGUI I TUOI PROGRESSI
Serie, un calendario settimanale, mensile e annuale dei tuoi allenamenti e le tue scansioni del viso in un grafico.

PROMEMORIA E COACH IA
• Promemoria per allenamenti, controlli del mewing e pause per la postura, nei giorni e agli orari che scegli tu
• Chiedi al Coach IA consigli sulla tecnica o una routine veloce e avviala con un tocco. Può anche proporti modifiche ai promemoria: non cambia nulla finché non confermi

COSA È GRATIS
Una selezione di esercizi, i giorni da 1 a 3 degli allenamenti settimanali, 3 risposte gratuite al mese del Coach IA, 3 scansioni del viso e 1 valutazione IA. Nessun account, nessuna pubblicità. I tuoi allenamenti vengono salvati sul tuo iPhone.

PREMIUM
• Tutti gli esercizi, per ogni zona del viso, compresi il mewing e la pressione della lingua
• Tutti i giorni dei tuoi allenamenti settimanali
• Risposte illimitate del Coach IA. Ti chiediamo il permesso prima della tua prima domanda
• Scansioni del viso illimitate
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
- **Promotional text (78):** 新機能：写真1枚から10点満点のAI評価。あごのライン、頬骨、唇、目もとのためのガイド付き顔ワークアウトを、音声ガイドと顔スキャンで。1〜3日目は無料です。
- **Subscription description (29):** 毎日のメニューと全エクササイズ、コーチとスキャンが無制限。
- **What's New in 1.0.1 (159):** 日本語に対応しました。新機能：顔スキャンの中のAI評価。写真1枚で、AIによる10点満点の推定と短いまとめを、すぐに、または動きのあとにスキャンについてのコメントつきで受けられます。プレミアムなら1日1回、各パーツ、重点ポイント、ヒントも。顔スキャンにはスキップとサウンドボタン（音声、ビープ音、オフ）も加わりました。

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
約30秒、ガイドに沿った6つの動き：眉を上げる、目を細める、笑う、唇をすぼめる、口を開ける、頬をふくらませる。iPhoneの顔トラッキングが、力を抜いたときのあなた自身の顔と比べて、顔がどれだけ大きく動くか（動き）と、左右がどれだけ均等に動くか（バランス）を読み取ります。あとでもう一度スキャンして、数値をグラフでたどれます。読み取るのは動きで、顔の形や見た目ではなく、医療検査でもありません。数値はiPhoneに保存され、任意の経過写真がiPhoneの外に出ることはありません。iPhone X以降で使えます。

AI評価
顔スキャンの中で、フロントカメラの写真1枚からAIが推定を出します。10点満点のスコアと短いまとめです。プレミアムなら1日1回、すべての項目の評価：あごのライン、頬骨、目もと、肌、左右対称、重点ポイントとそのエクササイズ、そしてヒント。先に許可をお願いします。写真と、スキャンをすべて終えた場合はその数値をGoogle Geminiに送って評価をつくり、FaceRepが保存することはありません。評価はiPhoneに残ります。写真1枚からのAIによる推定で、測定でも医療上のアドバイスでもありません。iPhone X以降で使えます。

毎日のワークアウト
• 顔の1か所に集中することも、少しずつ全部やることもできます
• 毎日ちがう組み合わせで、少しずつ進む週：動きを覚えるあいだは回数少なめ、その後は通常の回数と長めのキープ
• 各週の最後は、短めのやさしい日
• 1日休んでも、メニューはそのまま待っています

顔を知る
顔マップで、おでこから首までの部位をタップすると、その筋肉と、そこを鍛えるエクササイズが表示されます。ほとんどのエクササイズには、イラストから作った短い動画もあります。

記録をたどる
連続日数、ワークアウトの週・月・年カレンダー、顔スキャンのグラフ、AI評価。

リマインダーとAIコーチ
• ワークアウト、ミューイングチェック、姿勢リセットのリマインダーを、好きな曜日と時間に
• フォームについてAIコーチに質問したり、手早くできるルーティンを頼んだりして、ワンタップで始められます。リマインダーの変更も提案しますが、あなたが確定するまで何も変わりません

無料で使えるもの
一部のエクササイズ、毎週のワークアウトの1〜3日目、AIコーチの回答が月3回、顔スキャン3回、AI評価1回（総合スコアとまとめ）。アカウント不要、広告なし。ワークアウトはiPhoneに保存されます。

プレミアム
• 顔のすべての部位に対応した、すべてのエクササイズ（ミューイングと舌押しを含む）
• 毎週のワークアウトの全日程
• AIコーチの回答が無制限。最初の質問の前に許可をお願いします
• 顔スキャンが無制限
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
- **Promotional text (91):** 새 기능: 사진 한 장으로 받는 10점 만점 AI 평가. 턱선, 광대, 입술, 눈가를 위한 가이드 얼굴 운동을 음성 안내와 얼굴 스캔으로. 1~3일 차는 무료예요.
- **Subscription description (24):** 모든 날과 모든 동작, 코치와 스캔 무제한.
- **What's New in 1.0.1 (174):** 한국어를 지원해요. 새 기능: 얼굴 스캔 속 AI 평가. 사진 한 장으로 AI가 추정한 10점 만점 점수와 짧은 요약을 바로, 또는 동작을 마친 뒤 스캔에 대한 메모와 함께 받아요. 프리미엄이면 하루 한 번 모든 항목, 집중할 부위, 팁까지. 얼굴 스캔에 건너뛰기와 소리 버튼(음성, 신호음, 끄기)도 생겼어요.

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
약 30초, 가이드에 따라 6가지 동작: 눈썹 올리기, 눈 가늘게 뜨기, 미소, 입술 오므리기, 입 벌리기, 볼 부풀리기. iPhone의 얼굴 추적 기능이 힘을 뺀 본인의 얼굴과 비교해 얼굴이 얼마나 크게 움직이는지(움직임)와 양쪽이 얼마나 고르게 움직이는지(균형)를 읽어요. 나중에 다시 스캔하고 수치를 차트로 확인하세요. 얼굴형이나 외모가 아니라 움직임을 읽으며, 의학적 검사가 아니에요. 수치는 iPhone에 저장되고, 선택 사항인 진행 사진은 iPhone 밖으로 나가지 않아요. iPhone X 이후 모델에서 작동해요.

AI 평가
얼굴 스캔에서 전면 카메라 사진 한 장으로 AI가 추정치를 알려 줘요. 10점 만점 점수와 짧은 요약이에요. 프리미엄이면 하루 한 번 전체 평가: 턱선, 광대, 눈, 피부, 대칭, 집중할 부위와 그 동작, 그리고 팁. 먼저 허락을 구해요. 사진과, 스캔을 모두 마쳤다면 그 수치는 평가를 위해 Google Gemini로 전송되며, FaceRep은 저장하지 않아요. 평가는 iPhone에 남아요. 사진 한 장으로 AI가 추정한 값일 뿐, 측정이나 의학적 조언이 아니에요. iPhone X 이후 모델에서 작동해요.

매일 하는 운동
• 얼굴의 한 부위에 집중하거나, 모든 부위를 조금씩
• 매일 새로운 조합, 천천히 쌓아 가는 주: 동작을 익히는 동안은 횟수를 적게, 그다음 전체 횟수와 더 긴 유지
• 매주 마지막은 짧고 가벼운 날
• 하루를 놓쳐도 그대로 기다려요

내 얼굴 알기
얼굴 지도에서 이마부터 목까지 부위를 탭하면 그 근육과, 그 근육을 쓰는 동작을 볼 수 있어요. 대부분의 동작에는 그림으로 만든 짧은 영상도 있어요.

기록 확인
연속 기록, 운동의 주·월·년 캘린더, 얼굴 스캔 차트, AI 평가.

알림과 AI 코치
• 운동, 뮤잉 확인, 자세 점검 알림을 원하는 요일과 시간에
• AI 코치에게 동작 요령을 묻거나 빠른 루틴을 요청하고, 한 번의 탭으로 시작하세요. 알림 변경도 제안하지만, 직접 확정하기 전에는 아무것도 바뀌지 않아요

무료로 이용할 수 있는 것
일부 동작, 매주 운동의 1~3일 차, AI 코치 답변 월 3개, 얼굴 스캔 3회, AI 평가 1회(종합 점수와 요약). 계정도 광고도 없어요. 운동 기록은 iPhone에 저장돼요.

프리미엄
• 얼굴의 모든 부위를 위한 모든 동작(뮤잉과 혀 누르기 포함)
• 매주 운동의 모든 날
• AI 코치 답변 무제한. 첫 질문 전에 허락을 구해요
• 얼굴 스캔 무제한
• 하루 한 번 전체 AI 평가: 모든 항목, 집중할 부위, 팁

안전
무리하지 말고, 아프면 멈추세요. 턱이 아프거나 턱관절에 문제가 있다면 턱 동작 전에 의사나 치과의사와 상담하세요. FaceRep은 피트니스·웰니스 앱이며 의학적 조언이 아니에요. 결과는 사람마다 달라요.

구독
프리미엄은 주간, 월간, 연간으로 이용할 수 있어요. 결제 금액은 Apple 계정으로 청구되며, 기간이 끝나기 최소 24시간 전에 해지하지 않으면 자동으로 갱신돼요. App Store 계정 설정에서 관리할 수 있어요.

동작 그림과 앱의 인물 사진은 AI로 만들었으며 실존하지 않는 인물이에요.

이용 약관: https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
개인정보 처리방침: https://facerep-api.elowa-app.workers.dev/privacy
```
