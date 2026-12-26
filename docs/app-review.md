# App Review: the rules for every change

Apple's [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) (the numbers below), last
updated by Apple on **October 16, 2026**, checked against FaceRep on 2026-10-18. Not legal advice.

**How to use it.**
- Before adding or changing a feature, a text, a translation, a screenshot or store text, go through every area in §1
  that the change touches, then run `npm test` in `app/` (it includes the automatic check, §2).
- If a request breaks a rule, say so with the guideline number and propose the allowed way. Don't just do it.
- When Apple changes the date at the bottom of the guidelines page, read what changed and update this file.

## 1. If you change… check…

**Words: app text, notifications, Coach starter questions, store text, screenshots, web pages** (1.4.1, 2.3.1, 2.3.7, 2.3.8, 2.3.10)
- No result promises. Say what an exercise *works* ("works the muscles around your cheeks"), never what it will do to
  the face. Banned: sharper, slimmer, younger, fuller lips, "lose your double chin", reshape, face lift, anti-aging,
  "see results", timelines ("in 2 weeks"), before/after.
- The honest line stays: exercises can tone muscles and improve posture; they can't change bone structure; results vary.
- No medical claims: nothing cures, heals, relieves or treats a condition (TMJ, headaches, sleep apnea, eye strain).
  Keep the jaw caution and "ask a doctor or dentist".
- Starter questions and examples are app text too: no question that assumes a result ("How long until I see results?").
- Numbers must be true. Limits come from `constants/limits.ts` and match the Worker. Never "#1", "best", "clinically
  proven", "guaranteed".
- "Unlimited" only when no normal use can reach a limit. Premium Coach answers are unlimited: the Worker's daily
  ceiling (`LIMITS`, 100 a day per person) only stops abuse, the Terms explain fair use, and the number never appears
  in the app or store text. Don't lower it below 100 while the app says "unlimited".
- No other platforms (Android, Google Play) and no other app names, in the app or metadata (2.3.10, 4.1).
- No "for kids" / "for children" (2.3.8; FaceRep is rated 13+).
- A translation is never stronger than the English.

**Paywall and anything sold** (3.1.1, 3.1.2, 2.3.2, Schedule 2 of the Apple Developer Program License Agreement)
- Digital features unlock only with Apple in-app purchase (RevenueCat). No buttons or links to pay elsewhere, no
  unlock codes or QR codes, and no "cheaper on our website".
- Before the buy button the paywall shows: plan name, length, billed price (the biggest price on the screen), trial
  length and what is charged after it, the auto-renew sentence, Restore, Terms (Apple's EULA), Privacy and a close
  button. `PaywallView` has all of them. Never remove one.
- The plans and their prices come right under the title and show without scrolling. Nobody should think Yearly is the
  only plan: don't put the list of benefits or a bigger photo above them.
- Say exactly what Premium gives. A limit people can really reach must be stated; a fair-use ceiling nobody reaches
  goes in the Terms only.
- Weekly shows only its billed price. "Save X%" compares yearly with monthly, never with weekly.
- "Free trial" means only the App Store's subscription trial. Days 1 to 3 are "free", never a "trial".
- The trial line shows only when StoreKit says this buyer can still get the trial (Apple gives it once per
  subscription group; `fetchPlans` checks it, and "can't tell" counts as no). Everyone else sees the regular price and
  Continue, so the paywall never promises a trial that Apple's payment sheet won't give.
- A new paid feature means:
  - list it under PREMIUM in docs/store-listing.md;
  - describe it in the review notes, with steps to reach it;
  - label any screenshot that shows it as Premium (2.3.2).
- Subscriptions last at least 7 days and keep adding value (3.1.2(a)). Nothing a person paid for expires early.
- Don't reward ratings or reviews, and don't make people rate the app to use it (3.2.2(x)). Ask for a rating only
  with `requestReview()` in `services/review.ts` (5.6.1).

**Data that leaves the iPhone** (5.1.1, 5.1.2, 5.1.3)
- If you send a new field to the Worker, add an endpoint, or add a third party (AI model, SDK, API), update all of these
  in the same change:
  - the AI consent screen, when the data goes with Coach questions (5.1.2(i): explicit permission for third-party AI);
  - the privacy policy in `worker/src/pages.js` (data table, service providers), then deploy the Worker;
  - the App Privacy labels in App Store Connect and `privacyManifests` in `app.json`;
  - the review notes.
- Send only what the feature needs (5.1.1(iii)). Anything that needs consent can be turned off in Settings (5.1.1(ii)).
- Paid features don't depend on sharing data: Premium exercises work without AI consent (5.1.1(ii)).
- Never: ads, analytics, tracking SDKs, the tracking prompt (ATT), selling data. Never send camera frames or photos
  (2.5.14, 5.1.2(vi)). The face scan's progress photos are taken only after a yes, stay in the app on the iPhone and are
  excluded from backups (docs/face-scan.md).
- Health and fitness data is never used for ads or marketing and never stored in iCloud (5.1.3). HealthKit would need
  real Health app integration, its own purpose strings and new labels (2.5.1).

**Permissions: camera, microphone, photos, location, contacts, Health, notifications** (5.1.1(ii)/(iv), 2.5.14, 4.5.4, 5.1.2(i))
- Ask when the person starts the feature, never at launch. The purpose string says exactly why, in every app
  language (`app/locales-native/*.json` and the plugin text in `app.json`).
- "Don't Allow" leaves the app usable. After that, offer the Settings app once. Never nag, never block the app.
- Never require notifications, location or tracking to use the app or to get something (5.1.2(i)).
- Recording anything (camera, microphone, screen) needs consent and a visible sign that it is on (2.5.14). The mirror
  is a live preview only.
- Face tracking (ARKit: the mirror's move check, docs/face-tracking.md, and the face scan, docs/face-scan.md) (5.1.1,
  5.1.2(vi)): face data stays on the iPhone and is never sent, used to identify anyone, or used for marketing or data
  mining. The one exception is an AI rating the person asks for (below): its photo and, after the moves, the scan's numbers. The move check stores nothing. The face scan stores only its readings (how far each move went, per side) and,
  after a yes, a progress photo, both on the iPhone. The privacy policy's two "Face data" paragraphs, the camera purpose
  string and the review notes say so; keep all of them true when a feature changes.
- The result is drawn on the scan's progress photo (docs/face-scan.md "The look"): Apple's Vision finds the parts of the
  face in it, on the iPhone, only to place the lines, locks and scores (5.1.2(vi)). Never saved, sent, measured or
  compared, and never a number next to a line, distance or angle: that would look like a rating of the face's shape.
- Face tracking reads movement only (1.4.1, 2.3.1): how far each part moves and how evenly the two sides move. Never
  face shape, looks, attractiveness, age, a "symmetry score" or a promise that the numbers rise (`review:check` has
  the looks words in every app language). "Not a medical test", and the method is explained in the app ("How it's
  measured"). No jaw-caution exercise is followed, and the scan's mouth move never asks for more than comfortable.
  The AI rating (below) is an optional step of the scan with its own consent and rules: its separate photo leaves the
  iPhone, with the scan's numbers after the moves (only for a note on them, never for the scores), and the result shows
  it apart from the scan's numbers, labelled an AI estimate.
- Prefer Apple's pickers to full access (the photo picker instead of the whole library, 5.1.1(iii)).

**Notifications** (4.5.3, 4.5.4, 2.5.16)
- Only reminders the person sets up. No promotions or marketing without an explicit in-app opt-in and a way to turn
  them off. Nothing sensitive in the text.

**AI Coach** (5.1.2(i), 1.4.1, 4.7, 1.2)
- No question leaves the iPhone before consent, and the consent screen names who processes it (Google Gemini, with
  Cloudflare Workers AI as a backup), and that Google keeps questions only for a limited time against abuse.
  A new AI provider means updating the consent screen, privacy policy and review notes.
- The system prompt (`worker/src/lib/prompt.js`) keeps the safety rules: no diagnosis, no result promises (it talks about
  results only when the user asks, and then says they vary and take weeks), no looks ratings, kind help and a pointer to
  support when someone sounds distressed.
- "AI answers can be wrong. Not medical advice." stays visible, and long-press → report stays.
- The Coach only proposes: reminder changes (create, change, pause, delete) and a routine to start. Nothing is changed or
  started until the person taps Confirm or Start on its card, and the card shows what will happen.
- If people could ever see each other's content (sharing, groups, public chats), that is user-generated content (1.2):
  filtering, report, block and published contact details first.
- Since October 2026, 1.2 also names "AI content creation apps", and 4.7 counts chatbots that aren't in the binary. The
  Coach writes text answers only, so it keeps what both ask for: the prompt's topic filter, long-press → report (a mail
  to support) and the support page's email. AI pictures, video or voice of people would need more first: nothing that
  makes intimate or sexual images of real people, and a way to report and remove them.

**AI rating** (docs/face-rating.md; 5.1.1, 5.1.2(i), 5.1.2(vi), 1.1.6, 2.3.1, 1.4.1, 3.1.2)
- No photo leaves the iPhone before the rating's own consent. It names Google Gemini and the scan's numbers that go with
  the photo after the moves (face data: Apple's license allows it only with clear consent, only for that feature), says
  FaceRep never keeps them and Google keeps requests only for a limited time against abuse. No age question: no App Review rule needs one
  (Google's own age terms: docs/face-rating.md §4).
  Settings → AI rating photos withdraws it. Only Gemini rates: never the Workers AI backup, which the consent doesn't
  name.
- One live photo from the front camera, never the photo library, so it's the person's own face (an upload could rate
  someone else's photo: 1.1.1). The app deletes it right after sending, the Worker never stores or logs it or the
  numbers, and the rating is kept only on the iPhone.
- The scan note reads movement only: never looks, a cause or a diagnosis (the answer check drops paralysis, stroke,
  nerve and diagnosis words in every app language), and the numbers never change a score (1.4.1).
- Always "AI estimate", with "How it works" in the app: never accurate, measured, scientific, a potential, a percentile,
  PSL, a rank, a celebrity comparison, or a promise that exercises raise the score (1.1.6, 2.3.1). No chart and no
  change since the last rating. The prompt and the answer check (`ratingPrompt.js`, `ratingAnswer.js`) keep out
  insults, race, skin color, gender, age, weight, surgery, fillers and diets (1.1.1, 1.4.1).
- In the app it's the "AI rating": the LOOKS words ("face rating", "rate your face", attractiveness…) stay banned in the
  app texts, and the rating's own texts have stricter words (`RATING_CLAIMS`). The store lines that say "face rating"
  are exact sentences in `ALLOWED`.
- Premium only (from 1.0.2): one a day with every part, the focus and a tip, sent only by the Worker. The paywall, the
  Terms, the store text (its AI RATING heading says Premium) and the review notes say exactly that (3.1.2, 2.3.2).
- App Privacy lists Photos or Videos (App Functionality, not linked to the user, no tracking) and a type for the scan's
  numbers (docs/publish-todo.md §7); the privacy policy has the "AI rating photo" paragraph and table row; the camera
  purpose string names the AI rating's photo and, after the moves, the scan's numbers.

**Accounts and sign-in** (5.1.1(v), 4.8)
- FaceRep has no account. If one is added:
  - in-app account deletion is required;
  - Google or another social login also needs Sign in with Apple (or a login that meets 4.8);
  - the app keeps working without an account unless accounts are the core feature.

**What the server sends** (2.5.2, 2.5.19, 2.3.1)
- The Worker sends data (Coach answers, exercise IDs) and, after a purchase, the Premium exercises (texts, drawings,
  short videos: media the app shows, never code), never code that changes features. No hidden switches that change
  the app after review. Every feature must be reachable by the reviewer and described in the review notes.
- 2.5.19 (new in October 2026): no hidden, dormant or undocumented features, and nothing hidden in the binary by
  obfuscation. That means no secret gestures, no debug menus in release builds, and no feature flags the Worker could
  turn on after review.
- The app works on first launch without any download (the free part is bundled). Premium content downloads only after a
  purchase or restore, with its progress on the Today card (4.2.3). The Worker must be live during review: a reviewer's
  sandbox purchase is checked with RevenueCat like any other.

**New screens and features** (2.1, 2.3.1, 2.3.12, 2.4.1, 2.4.4, 2.5.9, 2.5.16, 4.2)
- No crashes, no placeholder text, and the backend is live during review.
- Describe the feature in the review notes with steps to reach it, and in What's New.
- FaceRep is iPhone-only, but reviewers often open it on an iPad, where it runs in an iPhone-sized window. Check it there.
- Widgets, Live Activities and extensions must relate to the app and show no ads.
- Never ask people to change unrelated system settings, and never override the system buttons.

**Icon, images, screenshots, store text** (2.3.3, 2.3.7, 2.3.8, 2.3.9, 4.1, 4.5.6, 5.2)
- Screenshots show the app in use: Premium is labelled, no prices, suitable for 4+, with fictional data. Rebuild them
  after a screen they show changes (store-screenshots/README.md).
- Icon: no text, no Apple artwork, no other app's look. A new icon needs a new build (brand/README.md).
- Use only images we own or license. The people in our images are AI-generated and fictional, and the AI label stays.
- SF Symbols are fine in the app's UI. They are never allowed in the icon or in marketing. Apple emoji only as
  Unicode text, never as images.
- Never imply Apple endorses FaceRep (5.2.4). Write "iPhone" only as Apple's product name.
- Name and subtitle: at most 30 characters each. Keywords: no other apps, no trademarks, no prices (2.3.7).
- Store text, review notes and the subscriptions' descriptions say what is free and what is Premium exactly as the app
  does (2.3.1(a), 2.3.2, 3.1.2(c)). When the free part changes, all of them change before the build is submitted.
- Creative assets (Asset Library: product page header, search results; 2.3.14, new in October 2026) follow the same
  rules: about FaceRep, no prices or discounts, no unverifiable claims, fine for 4+.

**Age rating** (2.3.6)
- 13+ (health and wellness topics, occasional mild medical information from the Coach). Answer the age questions
  again if a feature changes that: chat between people, open web access, or more medical content.
- The social-media questions (required for every submission since September 2026) are answered "no": no social media,
  no chat between people, no user-generated content anyone else sees, no age check. The Coach is a chat with an AI, not
  between people. Check them with `./.tools/asc age-rating audit --app 6820638812`.

## 2. Automatic check (`npm test`, or `npm run review:check` in `app/`)
`app/scripts/review-check.js` reads every user-visible text and fails when it finds:
- claim words in every app language (results, medical, proof, "unlimited", "for kids", other platforms, looks). It reads
  the app strings, the iOS permission texts, docs/store-listing.md, the screenshot words and the web pages. The AI
  rating's texts (`rating.json`) also fail on accuracy, measuring, potential, rank, celebrity and looks words;
- prices in the screenshot words;
- a paywall that lost the price, renewal text, Restore, Terms, Privacy or close button;
- free and Premium not being the same everywhere (`app/scripts/review-premium.js`): a free Coach answer or AI rating
  offered in any language, a Worker free limit above 0, a different number of free scans in the app, the Terms, the
  store text and the screenshots, or a slide that shows something Premium without saying so;
- a Worker ceiling below 100 a day while the Coach is sold as unlimited, or any text that names that ceiling;
- ad, analytics or tracking packages, or a privacy manifest that allows tracking.

A word list can't judge meaning, so §1 still applies. If the check flags an honest sentence, reword it first. If it
really can't be said another way, add the exact sentence to `ALLOWED` in the script, with a reason. Never weaken a rule
just to make a change pass. A new app language needs its own claim words: the test fails until it has them.

## 3. FaceRep 1.0 audit (2026-10-18)

Checked against the guidelines of October 16, 2026, at commit `a11b5ca` plus the two fixes below. App Store Connect was
read with `./.tools/asc` in read-only mode. What the owner still has to do, in order: docs/publish-todo.md §1d.

**Fixed in this audit:**
- The privacy policy's summary said only two things ever leave the iPhone. Since the Premium download, the random app
  ID also goes to our server, so it now says three (5.1.1(i)). The change is live after the next Worker deploy.
- The AI consent screen now links the privacy policy under its text, for the full details. Guideline 5.1.2(i) asks for
  access to information about how and where the data will be used.

**Status by rule**
| Rule | What it needs | FaceRep |
|---|---|---|
| 1.2, 4.7 AI content | topic filter, report path, contact | The Coach keeps to the topic and never rates looks itself (it points to the AI rating, 1.0.1); long-press → report; the support page has the email ✅ |
| 1.4.1, 2.3.1 health and claims | no medical or result claims; "check with a doctor" | Safety line on the welcome screen, Settings → Exercise safety, jaw caution; the word check passes in every app language ✅. The face scan reads movement only, says "Not a medical test" and explains its method ✅ |
| 2.1 completeness | final build, backend live, IAP reachable | ❌ Version 1.0 still has build 7, which has the 28-day plan. Build 13 (`a838531`) predates the face scan and the beeps that the store page shows: build 14 from `main` is needed. The live Worker has no `/content` yet, so a reviewer's Premium download would fail |
| 2.3.1(a), 2.3.2, 3.1.2(c) metadata | store text, review notes and subscription texts match the app | Rewritten on 2026-10-19 in all seven locales (docs/store-listing.md): days 1 to 3 free, Premium named exactly as the paywall (mewing named, since the subtitle features it), the face scan, the beeps; review notes with the way to a locked day; the subscriptions' descriptions and review notes ✅. They describe build 14, not 13 |
| 2.3.3, 2.3.7 screenshots | the current app, no prices | New set of 9 from the Simulator (2026-10-19): a free user, free exercises only, limits labelled, uploaded to all 7 locales ✅. ❌ For 1.0.2 slides 3, 4 and 9 need their new labels (they still say 3 free scans and 3 free answers): docs/publish-todo.md §8 |
| 2.3.6 age rating | honest answers, including the social-media questions | Answered; 13+ ✅ |
| 2.3.14 creative assets | Asset Library rules | None used ✅ |
| 2.4.1 iPad | works in an iPhone window | iPhone-only; still to check on an iPad ⚠️ |
| 2.5.2, 2.5.19 downloads, hidden features | media only, nothing hidden | The Premium download is texts, drawings and clips; there are no debug menus or server switches ✅ |
| 2.5.14 recording | consent and an indicator | The mirror is a preview only; iOS asks first and shows the camera dot ✅. The scan's photo needs a yes first and shows "Photo saved on this iPhone" when taken ✅ |
| 3.1.1, 3.1.2 subscriptions | in-app purchase; price, period, trial, renewal, Restore, Terms, Privacy | `PaywallView`. Its trial line comes from the App Store offer, and only for buyers StoreKit says can still get the trial, so it matches Apple's payment sheet ✅ |
| 3.1.2(a), 2.3.1(a) free part (1.0.2) | what's free is said before people use it | The onboarding step and the scan's intro say the free scan shows one score; the Coach screen says it's Premium before Send; days 1 to 3, reminders and progress stay free, so the app is useful without paying (4.2). Nobody loses scans or ratings they already have; 1.0.1 keeps its free AI uses ✅ |
| 3.1.2(a) ongoing value | keeps giving value | Every day and exercise, the unlimited Coach and unlimited face scans ✅ |
| 4.2.1 ARKit | rich AR, not a model in a view | ARKit only reads movement, for the move check and the face scan; FaceRep isn't an AR app. Say so in the review notes ✅ |
| 4.2.3 downloads | nothing required at first launch | The free part is in the app; the Premium download (about 9 MB) comes after purchase ✅ |
| 4.10 built-in capabilities | the camera isn't sold | The mirror is free for everyone. Premium sells unlimited face scans (the guided moves, the numbers and their history), not camera access; 1 scan is free ✅ |
| 5.1.1(i) privacy policy | in the app and in App Store Connect; data, retention, deletion | `/privacy` from Settings, the paywall and the consent screen ✅ |
| 5.1.2(i) third-party AI | say who gets the data, ask first | The consent screen and paywall name Google Gemini (backup Cloudflare Workers AI); switch in Settings ✅ |
| 5.1.2(vi) face data | never for marketing; explain its use | "Face data" paragraphs (move check, face scan), camera purpose string, Settings → Move check in the mirror and Face scan photos ✅. The review notes must answer Apple's face-data questions (docs/launch.md) |
| 5.6.1 ratings | Apple's prompt only | `expo-store-review` ✅ |

**Judgment calls (kept, low risk):**
- **The first face scan in the onboarding** (1.0.2): "Get your face scan score", never "face score", because the scan reads
  movement and a score of a face would be a looks claim (1.4.1, 2.3.1). It can be skipped, and its result says "Start
  here", not "worst": the app is rated 13+ and a low number about a face shouldn't hurt (1.1.1).
- **The subtitle "AI Face Rating, Scan & Coach"** names two Premium features. The promotional text, the AI RATING heading
  and WHAT'S FREE say they need Premium (2.3.2). If a reviewer objects, change the subtitle first (docs/launch.md §3).
- The microphone purpose string exists only because the camera and audio libraries can record sound. FaceRep never asks
  for the microphone (docs/architecture.md), and has no background audio (2.5.4).
- The keywords "glow" and "skincare": the app calls the topic "face care", but people search for "skincare", and the
  Coach does give basic face care tips. Drop them if a reviewer objects.
- The English keywords "double" and "chin": the chin and neck exercises work that area, and the Coach answers a double
  chin question honestly (mostly body fat, genetics and posture). It isn't one of the Coach's suggested questions, and
  nothing promises a result. Drop them if a reviewer objects.
- The privacy and support URLs are on the `elowa-app.workers.dev` subdomain. They work; a FaceRep domain would look
  more professional later (5.6.2).
- The EU trader status (DSA): FaceRep is declared a non-trader, so it is sold in the EU from release. Selling
  subscriptions makes it a trader under the DSA; the owner keeps the non-trader status until Apple asks
  (docs/publish-todo.md §0). This is EU law, not an App Review guideline.
