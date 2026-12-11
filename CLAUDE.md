# FaceRep: rules for AI coding assistants

Facial-fitness iOS app for men and women: **FaceRep** (App Store name "FaceRep: Looksmax Face Workout" from version 1.0.1, before that "FaceRep: Face Yoga & Jawline"; bundle ID `com.p1kmr.facerep`).
Expo (React Native) + Expo Router + TypeScript (strict). Same architecture as the owner's Elowa app.

## Behavior
- The owner is a **web developer** (React). Explain iOS / React Native differences when they matter. **Don't just agree**: if a request is wrong for iOS, a privacy risk or against App Store rules, say so and propose the right approach.
- Keep dependencies minimal. `npx expo install` for native modules; no global installs. Justify every new dependency.
- Never add analytics, ads or tracking SDKs. Never put secrets in the app (only `EXPO_PUBLIC_*` public values).

## Architecture (docs/architecture.md)
- `src/app/`: routes only, thin. Logic lives in hooks and services.
- `src/state/<domain>/`: `types.ts`, `actions.ts`, `reducer.ts` (pure), `selectors.ts`, `<Domain>Provider.tsx` with **separate state and dispatch contexts**.
- `src/hooks/`: the public API screens use (`useSettings`, `usePremium`, `useProgressSummary`, `useWorkout`, `useChat`, `useTheme`).
- `src/services/`: side effects (SQLite, purchases, AI, notifications) and pure engines (`workout/timer.ts`, `workout/routine.ts`, `progress/stats.ts`).
- `src/constants/`: all configuration (theme tokens, exercises, limits, links, config, storage keys).
- Only `services/purchases/purchases.ts` imports `react-native-purchases`. Only `services/db` and the repos talk SQL.
- Split a file when it passes ~200 lines or has more than one job.

## Hard rules
- **Theme:** no color literals outside `src/constants/theme/`. Use `useTheme()` / `makeStyles`. Light and dark must both work.
- **Text:** no hard-coded user-visible strings; `t('namespace:key')`. `{{app}}` = the app name (constants/config.ts). Eight languages (en, es, pt-BR, de, fr, it, ja, ko; docs/i18n.md): a new or changed English text needs the same key in every `locales/<code>/`, and `npm run i18n:check` must pass. Never make a translation stronger than the English (health, subscription text).
- **Images:** pictures live in `app/assets/guides/<man|woman>/` by exercise ID (never by plan week or day; see docs/images.md). Add files and run `npm run images`; never edit `constants/guideImages.generated.ts` by hand (it lists only the free exercises: the Premium ones go to the Worker, see Premium exercises below). Components get pictures from `useGuideImages()`. The Man/Woman choice is display-only and never leaves the device.
  Exercise clips: `videos/` (README there), made only by `videos/tools/make.py` from these drawings; never AI video (it changes the face; docs/videos.md).
  In the app they are `clip.mp4` in the exercise folders, copied by `videos/tools/app.py`; `ExerciseClip` plays them (expo-video), the drawings stay the cover and the Reduce Motion fallback.
  The face map (`map/` per guide: grey face + one red layer per area) is made by `videos/tools/facemap.py` from the drawings; never by hand, never AI, and never from a photo of the user.
- **Dates:** `'YYYY-MM-DD'` strings, math via `utils/dates.ts`. Reducers never call `Date.now()`.
- **Health/safety claims:** never promise results, never claim bone/face-shape changes, never medical claims (App Store 1.4.1, 2.3.1). Keep the safety points (welcome line, Settings → Exercise safety) and the jaw caution (exercise page, and in the workout player before a jaw exercise starts). Onboarding has no blocking safety or reminder step.
- **AI:** no Coach question goes to the Worker before AI consent (guideline 5.1.2(i)). The model and its keys live only in `worker/`.
- **Face tracking** (the mirror's move check, docs/face-tracking.md, and the face scan, docs/face-scan.md): Apple's ARKit on the device only, through `services/faceTracking.ts` (the only import of `modules/face-tracking`). Face data is never sent anywhere (the one exception is the AI rating: its photo and, after the moves, the scan's numbers, below), and face tracking measures movement only: never face shape, looks, attractiveness, age or a "symmetry score", and never a promise that the numbers rise. The move check stores nothing. Jaw-caution and hands-on exercises stay unfollowed. Keep the privacy policy's two "Face data" paragraphs and the camera purpose string true.
- **Face scan** (docs/face-scan.md): six guided moves give Movement (how far) and Balance (left vs right), from raw readings saved in `face_scans` on the iPhone and scored when shown (`services/faceScan/score.ts`). The progress photo is taken only after a yes (`settings.scanPhotos`), stays in Application Support excluded from backups, and every scan and photo can be deleted. "Not a medical test" and "How it's measured" stay. The mouth move never asks for more than comfortable. `FREE_LIMITS.scans` (3 in all) matches `FREE_SCANS` in the Terms; it's the one limit kept in the app, because the scan itself never needs the server (only the AI rating does, below). Skip on a move (at most 2 unread, so the scan can still be saved); a scan whose face never moved (`tooStill`, under `SCAN.minMoveScore`) isn't saved; the speaker button (Voice → Beeps → Off) is Settings → Sound cues, shared with workouts. In the Simulator a pretend face (`simulatedFace.ts`) stands in for the camera, with a stand-in picture for the store screenshots (`simulatorCamera`); never on an iPhone.
- **AI rating** (docs/face-rating.md): part of the face scan only, never a separate feature: its switch in the scan's intro, its photo taken during the relaxed face (`useScanRun`), then a choice (`ScanChoice`): **AI rating now** (the photo alone, no scan saved, the rating under its own id, `useRatingNow` → `rate-result`, a row of its own in the scans list) or the moves (the rating saved under the scan's id and shown in the scan's result (`ScanRatingSection`, `rate.tsx` only as that scan's own camera for Get your AI rating / Try again); after the moves the scan's numbers (`ratingScanOf`, never the raw readings) go with the photo and the AI adds a scan note that reads movement only, never a diagnosis, and never changes a score). No Today card or Progress section of its own. One live front-camera photo (never the photo library), separate from the progress photo, sent to `POST /rate` only after the scan is saved (or from AI rating now) and only after the rating's own consent, which names the scan's numbers (`settings.ratingConsent`; no age question, the owner's choice: docs/face-rating.md), rated only by Google Gemini (never the Workers AI fallback), never stored by the Worker and deleted from the iPhone right after sending; the rating is saved only on the iPhone (`face_ratings`). Always an "AI estimate" with "How it works": never accurate, measured, potential, percentiles, PSL, comparisons or a promise that exercises raise the score, and no chart or change since the last one. In the app it's the "AI rating" (never "face rating" or "rate your face": `review:check`; the rating's own texts have `RATING_CLAIMS`). Free: `FREE_LIMITS.ratings` (= `FREE_RATINGS` in the Worker) with the overall score and summary; Premium: every part, the focus and a tip once a day, sent only by the Worker. Keep the privacy page's "AI rating photo" paragraph, the camera purpose string and App Privacy (Photos or Videos, and the scan's numbers) true. Never from the photo library (another person's photo; docs/face-rating.md §4).
- **Reminders:** at most 10, scheduled as repeating local notifications (≤ 60, iOS keeps 64). The Coach only *proposes* reminder changes; nothing changes until the user taps Confirm on the card.
- **Coach workouts:** the Coach only *proposes* a routine to start (`worker/src/lib/workouts.js`); the card shows it and nothing starts until Start. The Coach never saves a workout: a workout is saved when it's finished in the app. Rows of kind `logged` (saved by an earlier build's Coach) still show with a "Logged" tag and count in the weeks.
- **Weeks** (docs/architecture.md "The weeks"): Today's workout goes on in weeks that never end, worked out on the iPhone from the saved workouts (`services/workout/weeks.ts`, `today.ts`; numbers in `constants/weeks.ts`) and never sent. Never show a total ("of 4", "28 days"), never promise new content or results for a week. Jaw-caution exercises stay out of week 1 and the easy day (day 7), and never go above their usual reps or hold. Days 1 to `WEEKS.freeDays` (3) are free, made from the free exercises; a later day shows locked (one free exercise named, the others locked) and needs Premium. Premium unlocks every day, every exercise (also in the library) and unlimited Coach answers. "Days 1 to 3 are free", never a "trial" (that's the App Store's word). Never show how many exercises there are (Today, paywall, store text, screenshots): "every exercise". A new exercise also goes into `worker/src/lib/catalog.js` (the Coach may only name those; a test checks both).
- **Premium exercises** (docs/premium.md §2b): their texts, drawings and clips are never in the app. The Worker sends them only after its own RevenueCat check (`POST /content`, files from `worker/content/` and the app's assets built by `npm --prefix worker run content`), and the app keeps them in Caches (`services/content`, `state/content`). Never `require()` a Premium exercise's picture or clip, never put its texts in the app's locales (`npm run review:check` fails). A locked exercise shows only "Premium exercise" and its area or program, on the locked card (`LockedPicture`: the app's mark and a lock, the same for every one): never its name, picture, muscles, steps or video, and never another exercise's picture in its place (a free one's, blurred, made them look like copies of it). The Coach names only the free exercises to free users (the Worker filters its prompt and tools). Anything worth paying for comes from the Worker, never only blocked inside the app (the on-device face scan is the one exception, see Face scan).
- **Sounds:** the beeps (Settings → Sound cues → Beeps) in `app/assets/sounds/` are plain tones made by `app/scripts/sounds.js` (`npm run sounds`; a test checks them); never edit them by hand or swap in downloaded sounds. `services/beeps.ts` is the only `expo-audio` import; its plugin keeps `enableBackgroundPlayback: false` (2.5.4) and never sets `microphonePermission: false` (that deletes the camera's microphone text).
- **SQLite schema:** never edit a shipped migration in `services/db/migrations.ts`; append a new one.
- **Tests:** every change to a reducer or a pure service needs tests.

## App Review (Apple's guidelines)
- Every change must pass Apple's App Review Guidelines. Before adding or changing a feature, text, permission, purchase,
  data sent off the iPhone, screenshot or store text, check the matching areas in **docs/app-review.md** (the
  `app-review` skill is the procedure). If a request would be rejected, say so with the guideline number and propose the
  allowed way.
- `npm test` includes `npm run review:check`: claim words in every app language, the paywall's required parts, the free limit
  matching the Worker, the "unlimited" Coach staying true (a hidden fair-use ceiling of 100+ a day), no tracking SDKs. Never weaken it to make a change pass.

## Brand
- Headlines and big numbers use Anton (SIL OFL, `app/assets/fonts/`) via `AppText variant="brand"`; the main button is the brand gradient (`primary` → `primaryEnd`). docs/architecture.md "The look".
- The logo is the barbell smile. `brand/logo.mjs` makes every icon file (README there); never edit the PNGs in
  `app/assets/brand/` by hand. No text, Apple artwork or other apps' look in the icon. A new icon needs a new build.

## Store screenshots
- `store-screenshots/` (README there; the method, design recipe and checklist in **docs/screenshots.md**, the
  `facerep-screenshots` skill is the procedure): the App Store screenshots, captured from the real app in the iOS
  Simulator without taps (`capture/sim-capture.js`: a free user, demo data, free exercises only) and laid out in the editor. Words in `capture/copy.js` follow the Text and Health rules; slides with a free limit say what is free.
  After changing a screen they show (Today, workout player, exercise page, face scan, Progress, Coach, onboarding), re-run the capture.

## Commands
```bash
cd app && npx expo start          # Expo Go / dev build; --tunnel on restrictive networks
npm run lint && npm run typecheck && npm test
cd ../worker && npm test          # npm run content builds the Premium folder (also before deploy and dev)
```
