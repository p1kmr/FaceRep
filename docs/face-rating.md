# AI rating

One photo of the user's face, rated by an AI (Google Gemini) out of 10. Added in version 1.0.1, **as part of the face
scan** ([face-scan.md](face-scan.md)): there is no separate entry point. The scan's own numbers still read movement only,
on the iPhone; the AI rating is an optional step of the scan with its own consent, and the only thing that sends anything
off the iPhone: its photo and, when the user goes on to the moves, the scan's numbers, so the AI can add a note on them.

## 1. What the user gets

- **Without Premium: no AI rating** (from 1.0.2; the Worker's `FREE_RATINGS` is 0). The switch in the scan's intro opens
  the paywall. Version 1.0.1 and earlier keep their one free rating (`worker/src/lib/freeLimits.js`): the overall score
  and a short summary, with the parts locked. A rating made that way stays on the iPhone and still shows.
- **Premium:** one new rating a day (`PREMIUM_PER_DAY`), with every part (jawline, cheekbones, eyes, skin, symmetry: a
  score and a note each), the two lowest parts tagged **Focus** with their exercises (symmetry: the face scan, which shows
  how evenly both sides move; skin: no exercise), and one tip. A rating made before Premium keeps showing only its
  overall score ("older").
- **The scan note:** when the scan's numbers went with the photo, the AI adds one or two sentences on them
  (`scanNote`, at most 200 characters): the move or side that moved least or least evenly, and, if the numbers look off
  (a move barely done, one side at 0), that something may have thrown them off and a new scan may help. It reads
  movement only: never looks, a cause or a diagnosis, and it never changes the scores, which come only from the photo.
- Scores go from 3.0 to 10.0 with one decimal, shown in the app language ("7,2" in German). Every score is labelled
  **AI estimate**, and "How it works" says that light, angle and expression change it, that it's not a medical test or
  a judgment of worth, and that the exercises don't change bone or face shape and promise no higher score.
- No chart and no change since the last rating: an AI's estimate from one photo isn't a measure of progress. Progress
  shows each scan's rating in its row ("AI rating 7.2"), never in the scan chart; a rating made with **AI rating now**
  (no scan) has a row of its own in the scans list (`services/faceScan/history.ts`), which opens its result.

## 2. The flow

1. **Where:** only in the face scan. With Premium, Today's Face scan card says "plus an AI rating" while one can be made; the paywall lists the full rating as a benefit. No Today card or Progress section of its own.
2. **The scan's intro** (`ScanIntro`): an **AI rating** switch under the progress photo. Off until the consent is given;
   turning it on the first time opens the consent (`RatingConsent`, App Store 5.1.2(i)): the photo goes to our server and
   Google Gemini, the photo isn't kept, the score is an estimate, only your own face (front camera, never the photo
   library), the scan's numbers going with it after the moves, and no age question (§4). Nothing is taken or sent
   before Agree. The answer is `settings.ratingConsent` (`null` asked never, `true`, `false`); Settings → Privacy shows
   "AI rating photos" only after a yes, to withdraw it. With the consent the switch is on for each scan (it can be turned
   off for one scan). Without a rating left the row says "Next one tomorrow" (Premium) or opens the paywall (no Premium; before the consent, because nothing is sent).
3. **The photo, during the scan:** `useScanRun` takes it in the relaxed face (step 0), `RATING.scanHoldAt` into the
   hold, once the face also passes the rating's own checks (`scanRatingMoment`: `RATING.maxTurnDeg`, `minDistance`–
   `maxDistance`). It's `rating-<scan id>.jpg`, separate from the progress photo; the panel shows "Photo for your AI
   rating". Leaving or stopping the scan deletes it unsent.
4. **The choice, after the relaxed face** (only with the AI rating on: the engine's `choice` stage,
   `createScanRun({ askAfterRest: true })`): the panel says "Photo taken" and offers **AI rating now** (it waits for the
   photo) or **Do the 6 moves** (`ScanChoice`).
   - **AI rating now** (`useRatingNow`): the camera stops and only the photo is sent. No scan is saved (no scan is
     used, the progress photo is deleted), the rating gets an id of its own and `/rate-result` opens. An error shows an
     alert: Close, plus Try again (the scan from the start) when another photo may work. No Premium any more: the paywall.
   - **Do the 6 moves:** the scan goes on, and its numbers go with the photo at the end.
5. **Sending, after the scan is saved:** the panel says "Rating your photo…"; `useSendRating` reads the photo as base64,
   posts it to `POST /rate` with the scan's numbers (`ratingScanOf`: Movement, Balance, and for each move read its
   score, sides and balance; never the raw readings), the app ID, the language and a DeviceCheck token
   (`services/faceRating/client.ts`), **always deletes** the photo from the iPhone afterwards, and saves the rating under
   the **scan's id** (that's the link: no extra column). No photo passed the checks: the result says so ('timeout') with
   Try again. A scan that isn't saved (too few moves, or a face that never moved) sends nothing and deletes both photos.
6. **Result:** the scan's result (`ScanRatingSection`) shows the score (labelled AI estimate), a close-up of each part
   with its score, the summary and the scan note; a tap opens every part, the focus and the tip (`/rate-result`, locked without Premium; the scan note in a card
   of its own). Right after a scan without a rating it offers **Get your AI rating** or, after an error, **Try again**:
   both open `/rate?scan=<id>`, the rating's own camera (consent first if needed, then `useRatingCapture` with
   `RATING.holdMs`, `RATING.timeoutMs`; in the Simulator the stand-in picture after `RATING.simulatorReadyMs`), which
   sends that scan's numbers too, saves under that scan's id and goes back to the result. Saved in SQLite
   (`face_ratings`, migration 5; the scan note in `scan_note`, migration 6). Deleting the scan deletes its rating;
   deleting never gives a rating back (`used` counts every rating made). The face on these pages (docs/face-scan.md "The
   look") is the scan's own progress photo, else the guide's drawing, never the rating's photo: that one is deleted after
   sending. It never has the scan's fine lines, so an AI estimate doesn't look like a measurement.

Errors (on the scan's result, or an alert in `/rate`): no face / more than one face / unclear photo / offline / server →
Try again (none of them is counted). No Premium (402) → the paywall. Premium's rating for today done (429
`today`) → a note. Too many tries (429), iPhone not verified (403) → no retry.

## 3. The Worker (`POST /rate`)

- `worker/src/lib/rating.js`: strict request (only `appUserId`, `locale`, `photo`, `deviceToken` and an optional `scan`;
  the photo must be a base64 JPEG of 8,000–1,400,000 characters), rate limit against abuse (`RATING_LIMITS`: 10 tries a day per app ID, 30
  per IP), then access, then Gemini (`RATING_MODEL`, `gemini-3.5-flash-lite`, structured JSON output, 25 s timeout).
  **Gemini only:** never the Workers AI fallback, because the consent names Google. The app ID and the IP never reach
  the model; the photo is never stored or logged.
- `ratingScan.js`: the scan's numbers, checked strictly (Movement and Balance whole numbers 0–100 or null, 1 to 6 known
  moves, each once, no other keys; anything off refuses the request) and given to the model as a few lines of text after
  the photo ("My face scan from just now: Movement 56, Balance 83 …"). Never stored or logged either.
- `ratingAccess.js`: Premium (RevenueCat) gets `PREMIUM_PER_DAY` per UTC day; everyone else `FREE_RATINGS` (0) from 1.0.2,
  and in 1.0.1 one in all per app ID, only with a valid DeviceCheck token. Counted in D1 `rating_usage` (migration `0003`) only after a rating
  succeeded; daily rows older than two days are pruned by the cron. The day is the server's UTC day, so near midnight it
  can differ from the iPhone's day (the app then shows the "today" note).
- `ratingPrompt.js`: the system prompt (scores, text lengths, the language, and the never list: insults, comparisons,
  celebrities, percentiles, race, skin color, gender, age, weight, surgery, fillers, diets, promises that a score rises,
  and the words accurate, scientific, measured, verified, potential, PSL, medical), plus the scan note's rules: with
  the numbers, name the move or side that moved least or least evenly, say so when they look off, and never let them
  change a score; without them, an empty note. `ratingAnswer.js` checks the answer again (scores clamped to 3–10, banned
  words in every app language empty the text, among them paralysis, stroke, nerve and diagnosis for the scan note) and sends
  1.0.1's free users only the overall score, the summary and the scan note: **Premium content comes only from the Worker**
  (CLAUDE.md).
- `scripts/rate-test.mjs`: the owner's check with their own photos (`node scripts/rate-test.mjs photo.jpg --runs 3`,
  with `GEMINI_API_KEY` set in their terminal only). It prints each run's scores and the spread.

## 4. Rules

- Words: "AI rating" in the app texts, never "face rating", "rate your face", attractiveness, beauty or looks scores
  (`review:check`, LOOKS). The rating's own texts (`locales/<lang>/rating.json`) also never say accurate, precise,
  measured, potential, percentile, celebrity, ugly, beautiful and the like, in every app language (`RATING_CLAIMS`). The
  store name, subtitle and description lines that say "face rating" are exact sentences in `ALLOWED`, with a reason.
- Never a picture of a real person rated in the store screenshots or reels; never "before/after" ratings; never a
  promise that exercises raise the score (1.1.6, 2.3.1, 1.4.1).
- Never from the photo library: a live front-camera photo is the person's own face. The owner asked about uploads
  (10 December 2026) and they stay out: anyone could rate someone else's photo (bullying, 1.1.1), the person in it never
  agreed, it may be someone under 18 (Google's Gemini terms), and the consent promises the front camera only.
- The scan's numbers are face data from ARKit (Apple's Program License Agreement: sent off the iPhone only with clear
  consent, and used only for that feature). The consent and the privacy page name them; they go only with a rating, are
  used only to write its scan note, and are never stored by the Worker or used for anything else.
- The Coach never rates faces. Asked to, it points to the AI rating only when a Coach question carries `aiRating: true`
  (sent from 1.0.1 by an iPhone that can take the photo, `ratingAvailable`); older apps and other iPhones get "I don't
  rate looks" and a routine (`worker/src/lib/prompt.js`, tested in `worker/test/chat.test.js`).
- Privacy: the privacy page's "AI rating photo" paragraph and table row, Google in the processors list, the Terms
  bullet; App Privacy in App Store Connect lists **Photos or Videos** (App Functionality, not linked to the user, not
  tracking), because Google keeps API requests for a limited time to detect abuse.
- Google's Gemini terms: users 18 or older, and no app "directed towards or likely to be accessed by" people under 18.
  FaceRep is rated 13+ and asks no age: the owner's choice for now (no App Review rule needs it), to revisit as the app
  grows. Re-check the Gemini API terms when Google's updated Prohibited Use Policy takes effect (5 January 2027).

## 5. Files

| Where | What |
| --- | --- |
| `app/src/app/scan.tsx`, `scan-result.tsx` | The scan with the AI rating switch, the photo, the choice and the sending; the result's AI rating |
| `app/src/app/rate.tsx`, `rate-result.tsx` | The rating's own camera (from a scan's result), every part |
| `app/src/components/rating/` | Consent, the scan result's section, camera panel, score ring, parts |
| `app/src/components/scan/ScanChoice.tsx` | AI rating now or the moves, after the relaxed face |
| `app/src/hooks/useScanRun.ts`, `useSendRating.ts`, `useRatingNow.ts` | The photo during the scan; sending it (with the scan's numbers) and saving the rating; the rating now |
| `app/src/hooks/useRatingCapture.ts`, `useFaceRatings.ts` | The own camera's photo; ratings, what's left, `ratingOf(scanId)` |
| `app/src/services/faceRating/` | `client.ts` (POST /rate), `parse.ts`, `capture.ts`, `scanInput.ts` (the scan's numbers), `ratingsRepo.ts`, `types.ts` |
| `app/src/services/faceScan/history.ts` | The scans list with the ratings made without a scan |
| `app/src/state/faceRating/` | Ratings and the used count (reducer, selectors, provider) |
| `app/src/constants/faceRating.ts` | Parts, areas, capture numbers |
| `worker/src/lib/rating*.js` | The route, access, the scan's numbers, prompt and answer check |

Tests: `app/src/services/faceRating/__tests__/`, `app/src/state/faceRating/__tests__/`,
`app/src/state/settings/__tests__/ratingConsent.test.ts`, `worker/test/rating.test.js`, and the word lists in
`app/scripts/__tests__/review-check.test.js`.
