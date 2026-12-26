# Face scan

A 35-second guided scan in front of the camera, one move at a time. It gives two numbers, **Movement** and **Balance**,
plus a score for each move. Results are saved on the iPhone and shown as a chart over time. An optional progress photo
is taken at the start of each scan and stays on the iPhone. Everything runs on the iPhone with Apple's face tracking
(ARKit, the same module as the mirror's move check, docs/face-tracking.md). Progress photos are never sent anywhere,
and the scan's numbers stay on the iPhone unless the AI rating is on. From 1.0.1 the scan can also give an **AI rating**
(docs/face-rating.md): an optional step with its own consent, which takes one separate photo during the relaxed face.
Then the user picks **AI rating now** (that photo alone, no scan saved) or **the moves**, and after them the photo goes
with the scan's numbers.

## Free and Premium (from 1.0.2)

| | Free | Premium |
|---|---|---|
| Scans | **1 in all** (`FREE_LIMITS.scans`) | unlimited |
| Its result | the **lowest score** of the six moves, tagged "Start here"; Movement, Balance and the other moves show as names with a lock | every score, both sides, the change, the chart |
| Exercises for the lowest area | "Plan exercises with the Coach" opens the Coach with "Plan exercises for my <area>" filled in; Send opens the paywall | the Coach plans them; each move also links to its exercises |
| AI rating | no | one a day (docs/face-rating.md) |

- **The first scan is the last step of the onboarding** (`onboarding/scan.tsx`): "Get your face scan score", with Start
  scan and Not now. It exists only where the scan works (`faceScanMode`), so other iPhones never see it. Start scan ends
  the onboarding and Today opens the scan's own intro over itself (`useFirstScan`); the camera is asked for only there.
- **Said before, not after** (2.3.1, 3.1.2): the onboarding step and the scan's intro say "Your free scan shows one score:
  where to start. Premium shows them all."
- **"Start here", never "worst" or "weakest"**, and "face scan score", never "face score": the scan reads movement, and
  the app is rated 13+ (1.4.1, 2.3.1).
- **A locked number never reaches a screen:** `selectScoredScans` runs `lockScore` (`services/faceScan/score.ts`), which
  keeps the lowest move and only the names of the rest. The readings themselves stay in SQLite, so buying Premium shows
  the whole scan at once.
- **What people already have stays visible:** `face_scans.open` (migration 7, default 1) is 1 for every scan made before
  1.0.2 and for each one made with Premium; those keep every score, also after Premium ends. Only a scan made without
  Premium in 1.0.2 is locked. Someone who made a scan in 1.0.1 has used the free one.
- **The Coach's question** (`usePlanQuestion`) names the area of the lowest move only (`SCAN_MOVES[id].area`: forehead,
  eyes, cheeks or lips), never a score. It's filled in, not sent: the user reads it and taps Send.
- **The tip next to the Coach button** (`AskHint`) picks the scan up on the next main screen: it shows the lowest score and
  offers two questions about its area, filled in the same way (docs/architecture.md "Floating Coach button").

## 1. What it measures, and why these numbers

ARKit gives 52 "blend shapes" for a face, about 15 times a second: how far each part moves from neutral, 0–1
(`browInnerUp`, `mouthSmileLeft`, `jawOpen`…). They describe **movement, not shape**. That is exactly what facial
exercises can change, so the scan stays honest: no score of looks, face shape, symmetry of the face or age, and no
"exercises will raise your jawline score".

| Move (step) | Blend shapes read | Sides? |
|---|---|---|
| Relax your face | every shape below (the baseline) | – |
| Raise your eyebrows | `browOuterUpLeft/Right` + `browInnerUp` | yes |
| Squint your eyes | `eyeSquintLeft/Right` | yes |
| Big smile | `mouthSmileLeft/Right` | yes |
| Pucker your lips | `mouthPucker` | – |
| Open your mouth (as wide as is comfortable) | `jawOpen` | – |
| Puff your cheeks | `cheekPuff` | – |

- **Per move:** during the 2.5 s hold, the 80th percentile of the values (robust to a twitch and to the moment it
  takes to reach the pose), minus the user's own relaxed face. This gives a rise of 0–1 per side and for the middle.
- **Score of a move (0–100):** rise ÷ `full` × 100, capped at 100. `full` is a big, comfortable move
  (`constants/faceScan.ts`). The mouth's `full` is low on purpose, so a comfortable opening already scores 100 and
  nobody forces the jaw.
- **Movement:** the average of the moves read (at least 4 of 6, or the scan isn't saved).
- **Balance:** for the moves with two sides (brows, eyes, smile), the smaller side ÷ the bigger side × 100, each side
  capped at `full`, so it agrees with the "Left 72 · Right 65" shown. A move smaller than 0.12 on both sides has no
  balance (too small to judge). The headline Balance needs at least 2 of the 3.
- **Change:** each number against the scan before ("+5 since Oct 12").
- **Lowest score:** tagged "Start here" on the results, with a link to the exercises for its face area (Premium), and
  what the Coach's question is about.

ARKit's "Left" is the user's own left side, which is on the left of the mirrored picture.

**Only good samples count.** A sample is measured only when a face is tracked, points at the screen (within 20° of the
camera, computed in Swift from the camera and face transforms) and is 18–70 cm away. Otherwise the ring pauses and the
panel says why ("Look straight at the screen", "Move a little closer"). A move that can't get 2.5 s of good samples in
10 s is skipped. The user can skip a move too (**Skip** on the panel, from the first move on), as long as the scan
can still be saved: at most 2 moves unread (6 − `SCAN.minMoves`).

**A face that never moved isn't saved.** If every move read scores under `SCAN.minMoveScore` (10), the scan says "We
couldn't see your face move" and saves nothing (`tooStill` in `score.ts`): a photo held up to the camera, or moves not
done. A picture held up to the camera may still be tracked as a face, but it can't do the moves, so this catches it.

**Raw readings are saved, not scores.** `face_scans.moves` holds the rises (0–1). Scores are computed when shown
(`services/faceScan/score.ts`), so tuning `full` re-scores every past scan the same way. Do that before launch, or
accept that history changes after an update.

## 2. The flow

```
Onboarding's last step      ┐
Today card (none in 7 days) ┤
Progress → Face scan        ├─► /scan  intro: tips, the photo question (once), Start
Paywall when no free scan  ─┘          camera: find face → 3-2-1 → relax (photo) → [AI rating on: AI rating now → /rate-result,
                                       or the moves] → 6 moves (prepare 1.2 s → hold 2.5 s → relax 1 s; Skip)
                                       → save → /scan-result (the scores on the user's face, change, moves, how it's
                                       measured; free: the lowest score, the others locked) → the Coach with a question filled in
Progress → Face scan: latest numbers, chart (last 12), New scan, Progress photos (/scan-photos), the scans
```

- Sound cues: the voice says each move, or with Beeps 3, 2, 1 before the first move and a beep at the start and end of
  each hold; a haptic marks the start and end of each hold either way. The speaker button at the top right changes them
  during the scan, Voice → Beeps → Off, like the workout player's (`ScanTopBar`; it's Settings → Sound cues, shared with
  workouts).
- Leaving the app or closing the scan stops it. Nothing is saved, and a photo already taken is deleted. Only a real
  background counts: a system alert or Control Center ("inactive") just pauses the camera and the scan waits for the face.
- If ARKit stops, the camera view tries again twice by itself (`FaceTrackingView.swift`); after that "The camera
  stopped (Error N)" offers Try again (a new run with a fresh camera view) or Close. N is Apple's `ARError` code, also in
  the device log ("FaceRep face tracking failed"). 103 (no camera permission) shows the Settings prompt instead.
- Fewer than 4 moves read: "Not enough moves read"; a face that never moved: "We couldn't see your face move". Nothing
  is saved, both photos are deleted, and it doesn't count as a used scan.

## The look

The scan happens in a dark room, in light and dark mode: the user's face is the picture, the scan's orange light falls
on it, and the scores lie on the parts they are about. `SCAN_LOOK` in `constants/faceScan.ts` is the switch: `'light'` is
this look (`components/scanLook/`), `'classic'` the plain one with rings and lists (`ClassicResult`, `FaceGuide`,
`LockedScores`, `MoveList`). Both read the same scans.

| Where | What it shows |
|---|---|
| Onboarding step, the scan's start page (`IntroHero`, `FaceShow`) | the chosen guide's face in steel grey; the light passes down it once and leaves the fine lines and the brackets |
| Camera (`ScanGuide`, also the AI rating's own camera) | the screen dims outside the oval. While a step is measured, rays fan out from the iPhone's camera, a line of light sweeps down the face, and the oval's edge fills. The brackets glide to the part that moves next (both cheeks for the puff) |
| Free result (`ResultHero`) | the user's face blurred under the lines, the part with the lowest score sharp in brackets, a lock on each other part, the number and "Start here" at the foot; under it the unlock button and a blurred tile with a lock for each hidden score |
| Full result (`TotalsHero`, `ScoreTiles`) | every move's score on its part of the face, Movement and Balance in big numbers; a close-up tile with both sides for each move |
| Today card, Progress card (`ScanBanner`, `LatestScanLook`) | the same face, smaller |
| AI rating (`RatingHero`, `RatingStrip`, `RatingPartCards`) | the user's face sharp and without the lines, a close-up for each part, always "AI estimate" |

- **Whose face** (`useScanFace`): the scan's own progress photo, if there is one and the iPhone finds a face in it. Else
  (photos off, photo deleted, no face found) the guide's face, `map/scan.webp` (docs/images.md "The scan's face"). The look
  asks for nothing new: without a yes to the photo question no photo is taken.
- **Where the parts are** (`modules/face-tracking/ios/FacePoints.swift`): Apple's Vision finds the brows, eyes, nose, lips
  and the edge of the face in that one photo, on the iPhone. It's used only to draw the lines, locks and scores in the
  right places. It's found again after each app start, kept in memory, and never saved, sent, measured or compared.
  `readFacePoints` checks it; anything that isn't one whole face, the right way up, falls back to the guide's face.
- **The lines are a drawing, not a measurement.** They are the same net on every face, no number is ever next to a
  distance or an angle, and the AI rating has no lines, so nothing looks as if the app measured the face's shape
  (1.4.1, 2.3.1). Keep it so: no "symmetry" lines with numbers, no golden ratio, no degrees.
- **A lock is only a lock.** The stage gets `score: null` for a locked part; its number never leaves the selector.
- **One pass of light, no loops.** `useReveal` runs it once: on a result that is new (`fresh`), and on the start page.
  Opened later, a result stands still at once. The camera's light moves only while a step is measured, with the hold's own
  progress. With Reduce Motion everything is there at once and the camera shows only the oval filling.
- **Where things sit** (`services/scanLook/`, pure and tested): `marks.ts` turns the found points into named places
  (`constants/faceMarks.ts`) with the face upright; `parts.ts` has each move's window, tile and lock place; `place.ts` puts
  a face on a stage. A photo narrower than its stage fades into the dark at its sides; a lock never lies half under the
  sharp window or outside the stage. Small iPhones get smaller locks and numbers.
- **Colors:** `scanBeam`, `scanShade`, `scanDeep` and the rest are theme tokens (`theme/themes/forge.ts`). Big names and numbers
  use Anton; Japanese and Korean names use the heavy system font, because Anton has no such letters (`utils/brandText.ts`).
- **User photos leave no copies** (`ScanPhoto`, `FacePicture`): expo-image keeps copies of pictures on the disk unless told
  not to, so every scan photo is shown with `cachePolicy="memory"`. Up to build 19 it wasn't, and a copy stayed in the
  app's Caches folder (on the iPhone, never sent, never in a backup) after the photo was deleted. The app empties that folder
  once after the update and with every scan, photo or "all data" deleted (`services/photoCopies.ts`). Never show a scan photo with
  a plain `Image`.

## 3. Privacy and storage

| What | Where | Leaves the iPhone? |
|---|---|---|
| Blend shapes, head angle, distance | read 15×/s, then discarded | never |
| Scan readings (date + a few numbers) | SQLite `face_scans` (migration 4) | no (it's in the user's own iPhone backup, like workouts); with the AI rating on, after the moves, the scores shown on the result (Movement, Balance, each move) go with the rating's photo (docs/face-rating.md) |
| Where the parts of the face are in the progress photo (points, to draw the result on it) | memory, while the app runs; found again after each start | never |
| Progress photo (only if the user said yes) | `Library/Application Support/FaceScanPhotos/<scan id>.jpg`, JPEG ≤ 1440 px | never: **excluded from iCloud and computer backups**, complete file protection, not in the photo library |
| Free scans used | kv `facerep.faceScans` | never |
| Copies of scan photos made by versions up to build 19 | the image library's cache in Caches; emptied once after the update (`deleteOldPhotoCopies`, kv `facerep.photoCopiesGone`) and with every photo deleted | never |

- **Photo consent:** asked once on the intro with its own buttons (Save photos / No thanks). Nothing is taken until the
  user says yes. Settings → Training → "Face scan photos" and the photos screen turn it on (showing the same text first)
  or off. The photo is the camera picture as on screen (`ARSCNView.snapshot()`), without the app's buttons, taken
  halfway through the relaxed face. A "Photo saved on this iPhone" chip shows when it's taken (2.5.14).
- **Delete:** one photo or all photos (photos screen), one scan (results → trash), everything (Settings → Delete all
  data). Deleting the app deletes them. Because photos aren't in backups, they don't move to a new iPhone (support page
  says so).
- **App Privacy labels don't change for the scan itself:** data that never leaves the device isn't "collected". The AI
  rating's photo is labelled Photos or Videos, and the scan's numbers it sends need a label of their own (docs/face-rating.md,
  docs/publish-todo.md §7). No new permission: the
  camera purpose string covers the scan and the photo in every app language. No photo library access.
- The privacy policy has a "Face data (face scan)" paragraph and the Terms list the free scans (`worker/src/pages.js`,
  a Worker test keeps both). **They reach the public pages only after `cd worker && npm run deploy`.**

## 4. App Review (docs/app-review.md)

- **1.4.1 / 2.3.1:** movement only, never looks, face shape, attractiveness, age or "symmetry score". No promise that
  scores rise. The AI rating (docs/face-rating.md, 1.0.1) is an optional step of the scan with its own consent: its
  separate photo is sent and, after the moves, the scan's numbers, only for a short note on them; the numbers never change
  the rating's scores, and the result shows it in its own "AI rating" section labelled AI estimate (never in the rings or
  the chart). The intro's note says "The scan reads
  movement…", so it never seems to cover the rating. "Not a medical test" on the intro and in "How it's measured", which also explains the method (Apple's
  face tracking, the relaxed-face baseline, what 100 means, that light, distance and effort change the numbers).
  `npm run review:check` now fails on looks-rating words in every app language (attractive, golden ratio, beauty score…).
- **The look draws, it doesn't measure (1.4.1, 2.3.1):** the lines over the face are the same net on every face, with no
  distances, angles or "symmetry" numbers, and the points found in the photo are used only to place the drawing ("The
  look"). The blurred face hides nothing that is sold as something else: the free scan says before it starts that it shows
  one score, and "Unlock all scores and plan" is the only offer on the page (3.1.2).
- **Safety:** the mouth move says "as wide as is comfortable. Don't force it." and its score tops out early. No jaw
  jut, no clench.
- **5.1.1, 5.1.2(vi):** face data is used only for the user's own scan, on the device (and, with the AI rating's
  consent, for that rating's note); never for identification, advertising or data mining.
- **3.1.1 / 3.1.2:** 1 free scan that shows its lowest score, said before it starts, then the paywall (in-app purchase).
  The paywall lists "Unlimited face scans with every score", the Terms list the free scan, and `review:check` keeps `FREE_LIMITS.scans` equal to `FREE_SCANS` in the Terms.
- **The free limit is kept in the app.** The scan runs only on the iPhone, so there is nothing the Worker could hold
  back. A patched app could skip the limit; accepted (it gives no Premium exercises or Coach answers).
- **2.1:** iPhones without face tracking (older than A12) don't show the scan at all. Every iPhone keeps the app.

## 5. Testing

**iOS Simulator (no camera).** The module tells the app it's a Simulator (`isSimulator`). The scan then plays a pretend
face (`services/faceScan/simulatedFace.ts`) that does whatever the scan asks, and the photo is a drawn stand-in, so
everything except the camera can be tried: intro, photo question, the run, saving, results, chart, history, photos,
deleting, the free limit and the paywall. Use a Release build (`npx expo run:ios --configuration Release`). For the store
screenshots a picture in the app's `Documents/SimulatorCamera/scan.jpg` shows behind the oval and becomes the photo
(`simulatorCamera`, Simulator only; docs/screenshots.md §4).

**iPhone (needs a new build: native code changed).** A development build is best for tuning, since a JavaScript
change then needs no new build. Otherwise use TestFlight.

- [ ] Progress → Face scan → Start your first scan. The intro asks about photos once. Choose Save photos, then Start.
      iOS asks for the camera if the mirror never did.
- [ ] Face in the oval: "Get ready", 3-2-1. Each move: the title, the ring fills only while you hold it, a haptic at the
      start and end. Turn your head away: "Look straight at the screen", and the ring pauses.
- [ ] The relaxed step shows "Photo saved on this iPhone". The photo (Progress → Progress photos) is your face as
      the mirror showed it, upright and mirrored, without buttons.
- [ ] **Left and right:** do the eye squint with only your left eye. The result should show Left higher than Right.
      If it's reversed, swap `left`/`right` in `SCAN_MOVES` (a JS change).
- [ ] New install, free: the onboarding ends with "Get your face scan score". Start scan opens the scan's intro over Today
      (once; not again after a restart); Not now goes to Today, whose card offers the scan.
- [ ] The camera: the rays start at the iPhone's front camera, the light sweeps down once in each step, the brackets glide
      to the brows, eyes, mouth and cheeks and sit about right on your face. The photo has none of it.
- [ ] Result with a photo: the light passes down your face once, then the lines, locks and brackets sit on your own brows,
      eyes, lips, cheeks and chin (also with glasses, a beard, hair over the forehead, the head a little tilted). Opened again
      later it stands still. With photos off, or the photo deleted: the guide's grey face.
- [ ] Settings → Accessibility → Motion → Reduce Motion: no rays and no passing light; everything shows at once.
- [ ] Free result: your face blurred, the lowest score's part sharp, the number and "Start here", the others as tiles with
      a lock (VoiceOver reads no number for them), "Unlock all scores and plan" opens the paywall with the same title. Progress shows the same one
      score, no chart.
- [ ] "Plan exercises with the Coach": the Coach opens with "Plan exercises for my …" filled in; Send opens the paywall
      and the question is still there after closing it. With Premium: the consent first, then a routine card.
- [ ] Close the result: a moment later the tip next to the Coach button shows the same lowest score, two questions about that
      area and "The AI Coach is part of Premium." A tap opens the Coach with the question filled in; Send opens the paywall.
- [ ] Buy Premium (sandbox) from the free result: it shows every score as soon as the paywall closes.
- [ ] Update from 1.0.1 with scans: they still show every score and the chart; New scan opens the paywall.
- [ ] Premium results: every move's score on its part of the face, Movement and Balance, a tile for each move with left and
      right, "Start here" with its exercises link, How it's measured.
- [ ] A second scan (Premium): the change shows ("+3 since …"), the chart has two points, Today hides its card for 7 days.
- [ ] Leave the app mid-scan: back to the intro, nothing saved. Pull down Control Center mid-scan: the scan pauses and
      goes on after. Settings → Delete all data removes scans and photos.
- [ ] Never "The camera stopped". If it shows, note the error number: 102 = a sensor failed (does Face ID work on this
      iPhone?), 101 = sensor unavailable; the Console lines "FaceRep face tracking" say more (face-tracking.md §2).
      101 and 102 show "Face tracking isn't working" instead: on a Face ID iPhone ARKit needs the TrueDepth camera, so
      an iPhone whose Face ID is broken can't scan (its plain camera still works; the mirror falls back to it). Found
      on the owner's test iPhone (2026-10-19): test the scan on an iPhone where Face ID works.
- [ ] Dark room or far away: the panel says what's wrong; a scan with fewer than 4 moves read isn't saved.
- [ ] Skip: tap Skip on a move; after 2 skipped moves it's gone. Hold still through every move (or hold up a photo):
      "We couldn't see your face move", nothing saved.
- [ ] The speaker button: Voice → Beeps → Off during the scan; the workout player and Settings show the same choice.
- [ ] With the AI rating on: after the relaxed face, "Photo taken" with AI rating now / Do the 6 moves. AI rating now:
      the rating opens, no scan in the list (the rating has its own row). The moves: the result shows the scan note.
- [ ] VoiceOver reads each move as it changes. Large text: the panel still fits.

## 6. Tuning (after the first iPhone scans)

The values in `constants/faceScan.ts` are first guesses: no published typical ARKit maxima exist. After a few scans by
two or three people:

- **`full` per move:** a big, comfortable effort should land around 85–100. If almost everyone hits 100 on a move,
  raise its `full` (the scale saturates and can't show change); if strong efforts sit at 50–60, lower it. Keep
  `mouthOpen` low.
- **`maxTurnDeg`, distances:** if the scan keeps saying "Look straight at the screen" while you do, raise
  `maxTurnDeg` a little (the camera sits above the screen, so looking at the screen is ~5–10° off the camera).
- **Repeatability:** two scans a minute apart should differ by only a few points. If they don't, lengthen `holdSec`.

These are JavaScript changes. Run `npm test` after.

## 7. Files

- `modules/face-tracking/ios/`: `FaceTrackingView.swift` (adds `turn`, `distance`, `snapshot`),
  `FaceRepFaceTrackingModule.swift` (`isSimulator`, `photosDirectory`, `takePhoto`, `deletePhoto`, `deleteAllPhotos`,
  `facePoints`), `ScanPhotos.swift` (the folder, excluded from backups), `FacePoints.swift` (the parts of a face in a photo).
- `services/faceTracking.ts` (still the only import of the module: `faceScanMode`, photo functions).
- `constants/faceScan.ts`, `services/faceScan/` (engine, readings, score, history, simulatedFace, scansRepo: all pure
  but the repo, with tests), `state/faceScan/`, `hooks/useFaceScans.ts`, `useScanRun.ts`, `useScanCues.ts`,
  `useScanFailure.ts`, `useScanSession.ts`, `useScanPhotosSetting.ts`, `useFirstScan.ts`, `usePlanQuestion.ts`,
  `useAskHint.ts` (the tip next to the Coach button).
- The look: `components/scanLook/` (one part each: `FaceStage` puts them together), `services/scanLook/` (pure: where
  everything sits), `constants/faceMarks.ts`, `constants/guideFaces.ts`, `hooks/useScanFace.ts` (whose face), `useReveal.ts`,
  `useScanLight.ts`, `useCountUp.ts`, `services/photoCopies.ts`; times in `constants/motion.ts`.
- Screens: `app/onboarding/scan.tsx`, `app/scan.tsx`, `scan-result.tsx`, `scan-photos.tsx`; `components/scan/`; the Today card, the Progress
  section, Settings → Training → Face scan photos, the paywall benefit.
- Texts: `i18n/locales/<lang>/scan.json` (every app language), camera purpose string (`locales-native`, `app.json`).
