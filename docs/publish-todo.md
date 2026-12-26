# Publish FaceRep 1.0 to the App Store: TODO

State checked on 2026-10-09 (after commit `ca5b8f0`) with the asc CLI, the RevenueCat MCP, wrangler and the Expo MCP;
App Store Connect read again on 2026-10-18 (§1d). Store text, screenshots, review notes and the subscriptions' texts
written on 2026-10-19 (§1d Step 4): they describe the app at `3b3969b`, so the build to submit is the next one (§1d).
Re-check before acting: from the repo root run
`./.tools/asc validate --app 6820638812 --version-id 7edc84f2-a25e-4553-a918-45a254d06399`
(0 blocking issues on 2026-10-09; what is left is in §3b and can only be done by hand).

## Rules for whoever works on this
- **Never touch Elowa.** It is live and in App Review on the same Apple, Expo, RevenueCat and Cloudflare accounts.
  Every command must name FaceRep's own IDs (below). Never use ASC app 6816730331, `com.p1kmr.elowa` or the
  `elowa-api` Worker.
- Use the project ASC CLI: `./.tools/asc` (config in `.asc/config.json`, key "FaceRep"). Find commands with
  `./.tools/asc search "<task>"` and `--help`.
- Ask the owner before any write that touches money or goes public: app price and availability, subscription prices
  or offers, the review submission. Text, category, age rating, screenshots and privacy labels can be written directly,
  then shown to the owner.
- The owner runs anything that reads a private key file (`.p8`) and anything that needs Apple two-factor codes.
- Commands for the owner: one command per code block, no `#` comments (the owner's zsh passes them as arguments).
- npm/npx in `~/personal` must use the public npm registry (wrappers in `~/.config/personal-npm/bin`). Don't install
  new global tools.
- Health wording: no medical or result claims (App Store 1.4.1, 2.3.1). Never compare FaceRep with other apps in docs.

## IDs
| What | Value |
|---|---|
| ASC app / bundle ID | `6820638812` / `com.p1kmr.facerep` |
| ASC version 1.0.2 | `f32e9fc4-83e8-4466-87ec-482719f8822f` (Prepare for Submission, manual release; made 2026-12-25; for build 20, which the owner chooses on the website; review detail `290388b1-0877-44e3-964e-7d8a3a918d4e`) |
| ASC version 1.0.1 | `bfff0f9a-fa50-46b4-840c-d69ae16ec708` (build 16; Ready for Distribution since 2026-12-11) |
| ASC version 1.0 | `7edc84f2-a25e-4553-a918-45a254d06399` (build 15; WAITING_FOR_REVIEW since 2026-11-07, submission `52452456-62d6-4379-9d07-e32a0d9f8921`; phased release configured) |
| Version 1.0 localizations | en-US `07839324-ea48-4b9a-9229-0af73cccfde4`, es-MX `0a068905-8d81-473f-9453-bdf9c9d00b70`, es-ES `0a5145c4-eb36-4461-a655-3a0a4d662852`, pt-BR `20db9926-93f5-4fc8-9559-87e8847cc262`, de-DE `f3cbd978-3363-45c8-b877-110196d94a88`, fr-FR `c06b0f6f-9b5a-4fde-aa7e-3936b1a6b3b0`, it `73135207-7e51-4577-b8ba-21ff32ffb9e2` |
| App info | `124df349-ee60-4ba4-b8f6-7e1ad6e1f720` |
| Subscription group "FaceRep Premium" | `22455499`, group version `136d3d83-aafb-49ec-8cfd-de076058c98e` |
| Weekly $1.99 | sub `6820639146`, version `04e85350-7228-473c-9426-020cc318f5e2` |
| Monthly $3.99 | sub `6820639147`, version `1e936df0-5760-4914-a0a9-faf27acf4847` |
| Yearly $29.99 + 1-week trial | sub `6820639173`, version `c17a8546-ae99-4a38-99ff-9ddd96c08aff` |
| TestFlight internal group | "FaceRep Internal" `d5f868e2-03ee-4425-a73a-4164ab2e5a5b` |
| Expo project | `@p1kmr/facerep`, `b4548307-778f-43c8-bcaa-8ddb0df42673` |
| RevenueCat | project `proj88dfbdbb`, App Store app `appe9482ca317`, entitlement `premium`, offering `default` |
| Worker | `facerep-api`, https://facerep-api.elowa-app.workers.dev (`/privacy`, `/terms`, `/support`, `/chat`, `/content`, `/rate`) |
| Apple team | `Z43K3DU9C9` |

## Already done (verified 2026-10-09)
- **Subscriptions:** all three are READY_TO_SUBMIT. Prices are set in all 175 territories (Apple's equalization), and the
  yearly 1-week free trial is in all 175. Names, descriptions and the group name are in seven locales (en-US, es-MX,
  es-ES, pt-BR, de-DE, fr-FR, it), with review notes and a review screenshot. Details are in docs/premium.md §6.
- **RevenueCat:** both Apple keys (App Store Connect and In-App Purchase) are **valid**. The 3 products are attached
  to `premium`, and offering `default` is current with `$rc_weekly`, `$rc_monthly` and `$rc_annual`. The public key
  matches `app/eas.json`.
- **Worker:** deployed. `/privacy`, `/terms` and `/support` return 200 and show kindcodelabs@gmail.com.
  `REVENUECAT_SECRET_KEY` and `IP_HASH_SECRET` are set.
- **Store listing in seven App Store locales** (en-US primary, es-MX, es-ES, pt-BR, de-DE, fr-FR, it), all from
  docs/store-listing.md (es-MX and es-ES share the Spanish text); description, promotional text and screenshots
  replaced on 2026-10-19 (§1d Step 4):
  - name, subtitle and privacy policy URL; the en-US name is `FaceRep: Face Yoga & Jawline`;
  - description, keywords, promotional text, and the support URL `https://facerep-api.elowa-app.workers.dev/support`.
    No What's New, because Apple doesn't allow it on a first version;
  - 9 screenshots each, 01→09, from `store-screenshots/export/<lang>/` at 1320 × 2868 (6.9" iPhone, API type
    APP_IPHONE_67). iPhone only, so the iPad notice in `asc validate` doesn't apply (`supportsTablet` is false).
  - Slide 7 shows both her and his camera mirror. A woman-only or man-only version is a quick rebuild; upload it with
    `--replace --confirm`.
  - The texts are AI translations, so a native speaker should check them. Promotional text can change at any time;
    everything else needs a new version after release.
- **App information:**
  - Copyright `2026 FaceRep` (the owner's choice: the app name, not a legal name).
  - Content rights: no third-party content.
  - Category: Health & Fitness, with Lifestyle as the secondary category.
- **Age rating:**
  - Answers: everything "none" or "no", except Health or wellness topics = yes and Medical or treatment information =
    infrequent/mild (the Coach).
  - Apple's result: 12+, which the new age system shows as 13+. Brazil: 12.
- **Price and availability:** Free (base territory US), available in 174 territories plus new ones; China mainland is
  excluded because it needs an ICP filing and generative-AI approval.
- **App config:** `app.json` already has `ios.config.usesNonExemptEncryption: false`, so builds don't wait on "Missing
  Compliance".
- **Build keys:** EAS has no server-side environment variables, so builds use `eas.json` only. That file has FaceRep's
  AI URL and FaceRep's RevenueCat key. The app code mentions Elowa only in comments.
- **Tests:** typecheck, 108 app tests and 34 Worker tests pass at `ca5b8f0`.
- **TestFlight:** build 1.0.0 (2) is VALID in the internal group, with no crashes or feedback. It was built from the old
  commit `a9f8761`, so build 7 (§1) replaces it.

## 0. Owner decisions still open
- **DeviceCheck at launch**: on since 2026-11-25 (§2).
- **EU trader status (DSA): FaceRep is declared a non-trader.** App Compliance (seen 2026-11-25) says "This developer
  has identified itself as a non-trader for this app". So the 27 EU countries go on sale at release: on 2026-11-25,
  `asc pricing availability territory-availabilities` showed 174 territories available, China mainland off, and no
  TRADER_STATUS_NOT_PROVIDED. FaceRep sells subscriptions, which makes it a trader under the DSA. The owner decided on
  2026-11-25 to keep the non-trader status and the EU on sale, and to act only if Apple asks. Then switch to trader:
  Business → Agreements → Compliance → Digital Services Act with an address or a P.O. Box (plus proof), a phone that
  receives codes and an email, all shown on EU store pages; then the app's App Compliance. Elowa has its own app-level
  status: don't change it.
- **Coach AI: Google Gemini API, decided by the owner on 2026-10-18** (`gemini-3.5-flash-lite`; Workers AI Gemma answers
  when Gemini fails; worker/README.md). Google's Gemini API terms say it isn't for apps "likely to be accessed by
  individuals under the age of 18" and FaceRep is rated 13+: the owner accepted that risk. Owner steps:
  - [x] `GEMINI_API_KEY` secret on `facerep-api` (2026-10-18).
  - [x] **Billing on** for the key's Google project. Required: the free tier lets Google use the questions to improve
        its products and isn't allowed for EEA, Swiss and UK users, and the consent screen and privacy page say Google
        doesn't use them. Confirmed by the owner on 2026-11-25: AI Studio shows the key's project on Tier 1 (paid).
  - [ ] A budget alert (Google Cloud → Billing → Budgets & alerts), so a jump in Coach use shows up by email.
  - [x] Deploy the Worker: live since 2026-10-24 at `c36de57`, the latest Worker commit (checked 2026-11-25).
  - The consent screen and paywall texts naming Google ship with the next build (build 13).
- **Cloudflare Workers Paid ($5 a month)**: recommended before 1.0.2 is submitted. The 10,000 free neurons a day of
  Workers AI (the Coach's backup) are shared by every Worker of the account. On 2026-12-25 they ran out while Gemini had
  no credit, and the Coach answered nobody until 00:00 UTC. It also lifts the 100,000 requests a day (docs/premium.md).

## 1. Build 7 and device test (AI builds, owner tests)
Build 1.0.0 (7) is attached to version 1.0: built from `63d80f7`. It has the App Review fixes of 2026-10-09
(docs/app-review.md §3), the yearly "Save 37%" badge (was 38%: the store's rounded-down monthly price) and the workout
player's top buttons below the status bar (on notch iPhones they sat under it and couldn't be tapped). EAS build
`71b07554`, ASC build `e8f5b8d4`, VALID and in the internal TestFlight group. **Build 7 is the one to test and submit.**
Builds 3–6 must not be used.

- [x] Build 7 from `app/` with `npx eas-cli@latest build --profile production --platform ios --auto-submit
      --non-interactive` (credentials are stored, no questions).
- [x] Build 7 VALID, attached to 1.0 in place of build 6; `asc validate`: 0 blocking (2026-10-10).
- [ ] The owner tests build 7 with the checklist in docs/device-testing.md §3, including the sandbox purchases:
  - buy Weekly, Monthly, and Yearly with the trial;
  - every exercise opens right after buying (library and Today's workout), and the Coach keeps answering after the 3 free answers;
  - delete the app, reinstall, then Restore works;
  - the purchase shows in RevenueCat → Customers (sandbox).
- [ ] Compare each store screenshot with the same screen on build 7. The slides come from the web build made to look
      like the iPhone, so icons or layout could differ slightly. If a screen differs, re-run the capture
      (store-screenshots/README.md).
- [x] Subscription review screenshot (2026-10-19): the old one (the web build's paywall with the 28-day plan) is
      replaced on all three by the current paywall from the iPhone 17 Pro Max Simulator, same code as build 14: the
      three plans with App Store prices, Yearly selected with its free-trial line, Restore, Terms and Privacy
      (`./.tools/asc subscriptions review screenshots delete`, then `create --subscription-id <id> --file <jpg>`).
- [ ] Optional: delete the local branch `backup/weekly-local-29d96e7` if the owner agrees.

## 1b. Build 8: new look, face map, exercise videos, Coach that saves and starts workouts
Build 7 doesn't have these. The clips play with `expo-video`, a native module, so they need a new build (an over-the-air
update can't add native code). Build 8 replaces build 7 as the one to test and submit.
- [ ] **Owner: deploy the Worker** (the Coach's new tools and prompt, and the Mewing / Tongue Press text). In `worker/`:
      `npm run deploy`. An app before build 8 ignores the new proposals, so deploying first is safe.
- [ ] **Build 8** from `app/` the same way as build 7 (EAS production profile, auto-submit), when the owner says go.
- [ ] **Owner tests build 8** with docs/device-testing.md §3 (new lines: Coach save / routine, videos, face map), then
      attaches it to version 1.0 in place of build 7.
- [ ] **Move check in the mirror (face tracking, an experiment):** build 8 has it; test it with docs/face-tracking.md §5.
      Keep it: do §7 there before submitting (Worker deploy for the privacy policy, What's New, slide 5; the review
      notes in docs/launch.md already describe it). Drop it:
      revert its commit ("Mirror move check with Apple face tracking…"), deploy the Worker again and make a new build.
- [x] **Store text:** the description in docs/store-listing.md (face map, videos, the Coach's routines; all six
      languages) is on the 1.0 page since 2026-10-19. Version 1.0 has no What's New.
- [x] **Screenshots:** re-captured from the iOS Simulator on 2026-10-19 (Step 3 below).
- [x] **Review notes:** the text in docs/launch.md §6 is in App Store Connect since 2026-10-19. It describes the next
      build (§1d Step 4), not builds 7 or 13.
- [ ] Build 12 (from `ae2eb2a`) is the first with the move check; on an iPhone 11 its mirror stayed black (cause found
      2026-10-19: that iPhone's Face ID / TrueDepth camera is broken, so ARKit can't run; not an app bug). The next
      build adds the plain-camera fallback and its log lines, the draggable mirror tile with ×, the month under the week,
      the weeks that never end (no 28-day plan, no exercise counts) and the Anton fix: test the mirror again with
      docs/face-tracking.md §5, and the weeks with docs/device-testing.md.
- [ ] Deploy the Worker (it drops `/plan`) only once that build is on TestFlight: build 12 and older still load Weeks 2–4
      from `/plan`.

## 1c. Next build: days 1–3 free, Premium exercises only from the Worker
The next build (13) changes what's free and where the Premium exercises come from (docs/premium.md §2b): days 1 to 3
are free; from day 4 the weeks need Premium (a locked day names one free exercise, the others are locked); the Premium
exercises' texts, drawings and clips are no longer in the app, the Worker sends them after its RevenueCat check.
- [ ] **Owner: deploy the Worker as soon as build 13 is on TestFlight**, the same day: build 13 gets its Premium
      exercises only from `POST /content`, which the deployed Worker doesn't have yet. In `worker/`: `npm install`, then
      `npm run deploy` (it builds the Premium folder `.content/` first, about 18 MB, and uploads it with the Worker; the
      first upload takes a minute). No new secret: the download token's key comes from `REVENUECAT_SECRET_KEY`.
- [ ] Check after the deploy: `https://facerep-api.elowa-app.workers.dev/content/files/man/04-mewing/clip.mp4` in a
      browser must answer `{"error":"token"}` (the files are private), and `/privacy` shows the new "Premium download" row.
- [ ] **Owner tests build 13** with docs/device-testing.md (the "Free days and Premium download" lines): days 1–3 free,
      day 4 locked, buying in the sandbox downloads the Premium exercises, they work in airplane mode afterwards,
      Restore on another iPhone downloads them again.
- [x] **Store text, screenshots and review notes** (2026-10-19): "Days 1 to 3 free" (never "trial"), the What's free
      and Premium lists match the paywall, and the review notes say how a reviewer reaches a Premium day: Today → "Week 1
      · Day 1" shows Day 4 onward locked → Unlock Day 4 → sandbox purchase → the Premium exercises download right away
      and every day and exercise opens. A reviewer can't wait three days for Day 4.
- [ ] App Privacy needs no change: the download sends only the random app ID, already declared as User ID (App
      Functionality, not linked).

## 1e. Face scan (added 2026-10-19, goes into build 13; docs/face-scan.md)
Six guided moves with Apple's face tracking on the iPhone give Movement and Balance, saved on the iPhone with a chart in
Progress; 3 free scans, then Premium; an optional progress photo that stays on the iPhone (not in backups).
- [x] Code, tests (engine, scores, Simulator face, state), six languages, camera purpose string, privacy policy and
      Terms text, review-check (free scans = Terms; looks-rating words banned in all six languages), docs.
- [x] Tried in the iOS Simulator with the pretend face (2026-10-19, Release build, iPhone 17e): intro and photo
      question, a full run (ring, steps, photo chip), save, results (rings, change, moves, smallest move), Progress
      (numbers, chart, history), photos (first vs latest, grid, switch), Settings row, and after 3 scans the paywall.
- [ ] **Owner: Worker deploy** (`cd worker && npm run deploy`): the privacy policy's "Face data (face scan)" paragraph
      and the Terms' "3 face scans are free". Must be live before submitting (the app links to them).
- [ ] **Build 13 has native code for this** (the photo and the camera angle): it can't come as a JS-only update.
- [ ] **Owner device test** (docs/face-scan.md §5), including the left/right check (squint only the left eye).
      Best on a development build, so tuning (§6) needs no new build: `npx eas-cli@latest build --profile development
      --platform ios`, then `npx expo start --dev-client`.
- [ ] **Tune** `SCAN_MOVES[].full` after 2–3 people's scans (docs/face-scan.md §6). Before launch only: later changes
      re-score old scans.
- [x] **Store text** (2026-10-19, at the owner's request): the face scan is in the description, What's free (3 face
      scans) and Premium (unlimited face scans) in all locales; movement only, no looks words, "iPhone X and later".
- [x] **Screenshots:** slide 3 is the face scan and its results (a stand-in picture in the Simulator's camera), slide 4 Progress with
      the scan chart (2026-10-19, Step 3 below).
- [x] **Review notes:** the text in docs/launch.md §6 (the face scan and Apple's face-data questions), in App Store
      Connect since 2026-10-19.
- [ ] App Privacy: no change for the scan itself (its numbers and photos stay on the iPhone). From 1.0.1 the AI rating
      sends the scan's numbers with its photo: see §7.

## 1d. Before submitting: App Review audit of 2026-10-18 (docs/app-review.md §3)
Read from App Store Connect with `./.tools/asc` (read-only) on 2026-10-18. `asc validate` shows 0 blocking issues, but
it can't see agreements, App Privacy or whether the text is out of date. **One build only:** finish everything that goes
inside the app first, then build 13, then the screenshots from that same code, then App Store Connect.

**Build 13 already exists (2026-10-18), made from `a838531`:** before the Gemini Coach (`3ff53f2`), the face scan
(`f3c972c`), the beeps (`94c4edc`, expo-audio is native code) and the Progress taps (`3b3969b`). The store page,
screenshots and review notes in App Store Connect show all of them (2026-10-19). Where this file says "build 13" for
those features, it means the next build (14) from `main`. Never submit with build 7 or 13 attached (2.1, 2.3.1).

**Any time, now (no build needed):**
- [x] **Account Holder: accept the updated Paid Applications Schedule.** The App Store Connect home page showed a banner
      (seen 2026-10-18): until it's accepted, Apple blocks app updates, new in-app purchases and offers, and submissions.
      Accepted by the owner: on 2026-10-19 `./.tools/asc web agreements status` shows no banner and nothing pending.
- [x] **Mac and Vision Pro: turned both off** on 2026-10-19, at the owner's request (re-read afterwards: both false).
      Before that, `./.tools/asc web apps compatibility view --app 6820638812` showed both on (Apple's default for
      iPhone apps). ARKit face tracking doesn't exist there, so the
      move check and the face scan would be missing and the mirror would be a plain camera (the Persona on Vision Pro),
      while Premium sells unlimited scans. Pricing and Availability on the website, or `./.tools/asc web apps compatibility
      edit --app 6820638812 --ios-app-on-mac false --ios-app-on-vision-pro false`. The iPhone-only build (iOS 16.4+)
      still runs on iPads, as Apple requires.
- [x] **Owner: Worker deploy** (§1c): live, checked 2026-10-19: `/content` answers only POST, a file without a token
      gets 401, and `/privacy` says "Last updated October 19, 2026" with the face scan and the Premium download row.

**Step 1: changes inside the app (all before build 13):**
- [x] Consent screen: a Privacy Policy link (5.1.2(i), 2026-10-18).
- [x] The "Every 2 hours" reminder button is gone; a new reminder starts with one time (2026-10-18).
- [x] **Simulator check before building (2026-10-18):** on iPad (A16), iPadOS 26.5, FaceRep opens in an iPhone-sized
      window, and onboarding and Today look right (2.4.1). At the largest Larger Text size, Today's text grows and wraps
      with nothing cut off, also when the size changes while the app is open. Every icon-only button has a VoiceOver
      label (`IconButton` requires one; the Coach button, streak, week strip and day cards have theirs). The owner hears
      VoiceOver for real on the iPhone in Step 2.
- [ ] `npm run lint && npm run typecheck && npm test` (app), `npm test` (worker): pass, committed as a838531. Push
      before build 13: it's made from `main`.

**Step 2: build 13 and the device test:**
- [ ] **Build 13** from `app/` (EAS production profile, auto-submit), when the owner says go.
- [ ] **Owner tests build 13** (§1c, docs/device-testing.md, docs/face-tracking.md §5): mirror on the iPhone 11 (black on
      build 12), days 1–3 free, Day 4 locked, sandbox purchase, Premium download, Restore, airplane mode, Dark Mode,
      VoiceOver on Today and in a workout.
      Only a failure here means another build.

**Step 3: screenshots (Simulator, same code as build 13; can run while EAS builds):**
- [x] 9 slides × 6 languages from the iOS Simulator (2026-10-19): a free user, free exercises only, the face scan
      and its chart, the camera mirror with stand-in pictures, the real Coach (cards, no technique text). In
      `store-screenshots/export/<lang>/01–09.jpg`; the old set is in `export/v1-web/`. Uploaded on 2026-10-19 at the
      owner's request (Step 4). Still compare them with the next build on the iPhone; re-capture and replace any slide
      that differs (es-ES and es-MX share the Spanish).

**Step 4: App Store Connect (after the agreement and build 13). The texts can be drafted in the docs earlier:**
- [x] **Build 14 from `main`, attached to 1.0** (2026-10-19) in place of build 7: VALID, in internal TestFlight, with
      the barbell-smile icon. The small icon beside the app's name in App Store Connect stays the old one until the
      version is submitted.
- [x] **Store text, all seven locales** (2026-10-19): description and promotional text from docs/store-listing.md
      (es-ES and es-MX share the Spanish): days 1 to 3 free (never "trial"); Premium = every exercise (mewing named,
      2.3.2), every day, unlimited Coach and face scans; the face scan and the beeps; no exercise count, no "28". Name,
      subtitle and keywords unchanged. Read back from App Store Connect: the same as the doc.
- [x] **Subscriptions** (2026-10-19): the description in seven locales on all three ("Every day and exercise, unlimited
      Coach and face scans.", at most 55 characters) and the three review notes (docs/launch.md). Names, prices and
      the trial unchanged. The review screenshot is the current paywall (2026-10-19, §1).
- [x] **Free trial** (owner, 2026-12-11): **Monthly has a 3-day free trial**; Weekly has none; Yearly keeps its 1-week
      trial. Created by CLI on 2026-12-11 (`asc subscriptions offers introductory create --all-territories`) and read
      back: 175 territories, free, 3 days, no end date. Apple gives one free trial per Apple ID in the group, and the
      paywall shows it only to people who can still get it, so no app change and no build. The 1.0.1 review notes,
      docs/launch.md and docs/premium.md say so.
- [x] **Screenshots** (2026-10-19): the 9 slides of Step 3 in all 7 locales (they replaced the 8 old ones; checksums
      and order 01–09 checked against `export/`).
- [x] **Review notes for 1.0** (2026-10-19): the text in docs/launch.md §6 (free and Premium with the way to a locked
      day, the Coach's AI, the mirror, the move check, the face scan with Apple's face-data answers, sound cues and the
      microphone string), 3,679 of 4,000 characters.
- [x] App Privacy: no change needed (the Coach's data is already declared, Not linked; the provider isn't part of the
      labels). Checked 2026-10-19: published, the same four labels.
- Optional: **App Accessibility** (Accessibility Nutrition Labels) is still voluntary. Fill it in from the Step 1 and
  Step 2 checks; claim only what really works.
- [ ] **Subscriptions on the 1.0 page** (§3b): select all three. Recheck the website's MISSING_METADATA after the new
      subscription texts, run `./.tools/asc validate`, then the owner submits (§5).

**Later:** **iPhone Duo screenshots**. Apple requires them from April 2027 for builds made with the iOS 27.1 SDK or
later. After launch, optional: Custom Product Pages, Product Page Optimization, Asset Library creative assets (2.3.14),
In-App Events, and a featuring nomination (App Store → Nominations).

## 2. Worker: DeviceCheck (on since 2026-11-25)
On since 2026-11-25. The owner set `DEVICECHECK_KEY_ID` and `DEVICECHECK_KEY` from the team's DeviceCheck key (named
"Elowa DeviceCheck"; one key serves every app on the team) and deployed. Tested the same day on build 15 (TestFlight,
Free): 3 Coach answers, then the paywall. A free request without a valid token now gets 403 (Premium skips the check),
so the Simulator gets no free Coach answers (docs/screenshots.md). To turn it off: `npx wrangler secret delete
DEVICECHECK_KEY`. Keys are per Apple team, so the existing team DeviceCheck key can be reused (FaceRep only validates tokens and
never writes DeviceCheck bits; see worker/README.md §D). Keep the `.p8` outside `~/Downloads`, because Terminal can't
read it there. Run these from `worker/`:

```
npx wrangler secret put DEVICECHECK_KEY_ID
```
```
npx wrangler secret put DEVICECHECK_KEY < /path/to/AuthKey_XXXXXXXXXX.p8
```
```
npm run deploy
```
- [x] On build 15 without Premium: 3 answers, then the paywall (2026-11-25).
- [x] In the 1.0.1 review notes since 2026-12-11: "Free AI uses are verified with Apple DeviceCheck." (The check
      proves a request comes from the app on a real device; nothing is tied to the device, so not "tied to the device".)

## 3. App Store Connect: done by CLI on 2026-10-09
- App Review details: contact Pawan Kumar, phone set, email kindcodelabs@gmail.com, no sign-in needed, and review notes
  (about 2,100 characters, replaced on 2026-10-19 by the text in docs/launch.md §6; they explained Premium and the 28-day grid, the Coach and its consent screen, the camera
  mirror, the man/woman pictures, reminders, languages and safety. DeviceCheck is not mentioned because it is off).
- App Privacy is published with four labels, all App Functionality, not linked to you, no tracking: User ID,
  Purchase History, Other User Content and Fitness.
- Build 1.0.0 (7) is attached to version 1.0 (EAS build `71b07554`, ASC build `e8f5b8d4`, VALID, also in internal
  TestFlight). Builds 3–6 must not be used (§1).
- Release type: **MANUAL** (after approval, nothing goes live until the owner presses Release).
- `asc validate`: 0 blocking. The remaining warnings are subscription promotional images (optional) and the iPad
  notice (the app is iPhone-only).

**To redo after the App Review fixes of 2026-10-09** (docs/app-review.md §3; text and labels can be written directly,
then shown to the owner):
- [x] **Deploy the Worker (AI):** done 2026-10-09 (version `810fd0ee`); `/privacy` and `/terms` show "Last updated
      October 9, 2026". From `worker/`, `npm run deploy` (it deploys `facerep-api` only). The privacy
      policy (the providers' equal-protection sentence) and the terms (unlimited Coach for personal use, with fair use)
      changed, and the daily ceiling went from 40 to 100 per person (300 per IP), so Premium is really unlimited.
      The Coach's instructions now call skincare "face care".
      Check that `/privacy` and `/terms` show "Last updated October 9, 2026".
- [x] **German store description (AI, de-DE only):** uploaded 2026-10-09. the Premium line is now "Unbegrenzte Antworten vom KI-Coach"
      (it said "Unbegrenzt Antworten", a grammar mistake). Upload the German description from docs/store-listing.md.
      The other languages and the review notes ("with Premium it is unlimited") stay as they are.
- [x] **Screenshot 8 (AI), all seven locales:** done 2026-10-09 (each set re-uploaded 01→08 with `--replace
      --confirm`; 01–07 are the same files as before). the Coach now says "face care" instead of "skincare", so slide 8
      was rebuilt. Upload `store-screenshots/export/<lang>/08.jpg` in place of the current 08 for each locale (as for
      slide 5: `--replace --confirm`). Slides 1–7 didn't change.
- [x] **App Privacy (AI, asc web session):** done 2026-10-10, published with four labels. Added a fourth label, **Fitness** (App Functionality, not linked, no
      tracking), then publish again. The streak and the number of workouts this week go with every Coach question,
      the same "to be safe" reason as Other User Content, and the privacy manifest (since build 5) declares it.

## 3b. Must be done by hand (the API can't do these)
- [x] **Medical device declaration:** the owner declared "No" on 2026-10-10 (status COLLECTED). Was: App Store Connect → FaceRep → App Information
      → Regulations and Permits → "Is this app a regulated medical device?" → **No** (FaceRep is fitness and wellness,
      not medical). The asc web session can also set it: `./.tools/asc web apps medical-device set --app 6820638812
      --declared false`, but only with the owner's OK, because it is a legal declaration.
- [x] **Subscriptions on the 1.0 page:** all three went in with the 2026-11-04 submission (§5). Was: version 1.0 → "In-App Purchases and Subscriptions" → select Premium Weekly,
      Monthly and Yearly. Without them the reviewer can't buy Premium and the app is rejected.
      On 2026-10-10 `./.tools/asc web review subscriptions attach` refused all three: the website side reports them as
      MISSING_METADATA, while the public API and RevenueCat say READY_TO_SUBMIT, with every field filled in (7 languages,
      prices in 175 territories, review screenshot and notes, group names, and the promotional images uploaded the same day).
      The owner opens Subscriptions → FaceRep Premium → each one on the website to see what it flags.
      Still the same on 2026-10-19: the website side says MISSING_METADATA, while the public API says READY_TO_SUBMIT,
      each subscription's version 1 is READY_FOR_REVIEW and `./.tools/asc review doctor` finds no blockers. Selecting them
      on the 1.0 page is the real test.
- [x] **Screen recording for App Review** (owner, 2026-10-20: FaceRep-1.0-build14-review-under50.mp4, COMPLETE): build 1.0 (14) on the iPhone, attached under 1.0 → App Review
      Information → Attachment. Then a line in the review notes says what it shows. Nothing attached on 2026-10-19.
- [x] **Test build 14 on the iPhone** (TestFlight, attached to 1.0), including a sandbox purchase and Restore (§1).
      Done by the owner on 2026-10-19: RevenueCat shows Premium Weekly bought in the sandbox from the iPhone at 15:09 IST
      (Premium active; TestFlight renews it every day). The only other Premium is a 3-day promotional grant to a
      Simulator ID (ends 2026-10-21).
- [x] **Submit:** done by the owner on 2026-11-04 (§5).

## 4. Account checks (owner, App Store Connect web)
- [x] **Paid Apps Agreement, tax and banking** are active in Business. They are needed for subscriptions. Apple updated
      the Paid Applications Schedule (banner on 2026-10-18), and the owner accepted it (§1d). On 2026-10-19 there was no
      agreement banner, and the sandbox purchase went through (products don't load without an active Paid Apps
      agreement).
- [x] App Store Server Notifications go to RevenueCat, so renewals, cancellations and refunds reach it (and the
      Worker's Premium check) right away. The owner set them on 2026-11-25. Read back the same day: production and
      sandbox both have RevenueCat's URL, Version 2. The URL is in RevenueCat → FaceRep (App Store) app settings →
      "Apple Server to Server notification settings" → Reveal; RevenueCat's API doesn't give it. "Track new purchases
      from server-to-server notifications" stays off: every purchase happens in the app, which reports it.

## 5. Submit (owner only, never an AI)
- [x] Submitted by the owner on 2026-11-07 (20:28 IST) with the asc CLI (§6): submission
      `52452456-62d6-4379-9d07-e32a0d9f8921`, 5 items: 1.0 (build 15), Premium Weekly, Monthly and Yearly, and the
      group. It replaces the 2026-11-04 submission with build 14 (`49e28104…`), taken out of review for it.
- [x] Approved: 1.0 is Pending Developer Release (seen 2026-11-25), and the three subscriptions are APPROVED.
      RevenueCat checked the same day: both Apple keys valid, offering `default` with the three plans, entitlement
      `premium`, production revenue 0 (test purchases are sandbox and never count, so nothing needs a reset).
- [x] Released by the owner on 2026-11-25 (1.0 Ready for Distribution). Store link: https://apps.apple.com/app/id6820638812
      (live once `https://itunes.apple.com/lookup?id=6820638812&country=us` returns a result; it can take up to 24 h).
      Then watch RevenueCat (Sandbox data switched off) and the Worker logs.
- [ ] After release, open the paywall from the App Store with an Indian account: it should show ₹ prices, like Apple's
      sheet. In TestFlight (2026-11-07) the paywall showed the $ prices StoreKit gave the app, while Apple's sheet
      charged ₹199 a week and ₹2,999 a year. The app shows StoreKit's price text as it is.

## 6. Build 15: the paywall fix
Build 1.0.0 (15) from `main` at `5440a78` (EAS build `6bd41b88`, ASC build `ddba497e-b74f-4c0b-a017-22434ea4932d`),
VALID and in the internal TestFlight group since 2026-11-07. The paywall shows Yearly's 1-week free trial only when
StoreKit says the buyer can still get it (Apple gives it once per subscription group); everyone else sees Continue and
the regular price. It also loads the plans again each time it opens, and Buy tries once more before "not available".
- [x] Attached to 1.0 and submitted (§5) with these asc commands from the repo root: `review submissions-cancel --id
      <old> --confirm`, `versions attach-build --version-id <1.0> --build-id <build>`, `review submissions-create
      --app 6820638812 --platform IOS`, `review items-add` for the version, the group version and the three
      subscription versions (IDs above), then `review submissions-submit --id <new> --confirm`. A cancelled
      submission doesn't come back as a draft (its items show REMOVED), so it needs a new one.
- [x] Review notes: the new last sentence of FREE AND PREMIUM (docs/launch.md §6), in App Store Connect since 2026-11-07.
- [x] Tested by the owner on the iPhone (TestFlight, 2026-11-07): Yearly's paywall says "Start free trial" and 7 days
      free, and Apple's sheet says 1-week free trial, then ₹2,999 per year; Weekly shows no trial on either. StoreKit
      still offers this account the trial (it bought Weekly in October), so the "already had it" case (Continue, no
      trial line) is covered only by the unit test.
- [ ] The subscriptions' review note went in without its new end (docs/launch.md §6). It's true without it; add it
      only if Apple asks about the trial.
- The 1.0 review videos are in `~/personal/facerep-review-videos`, outside the repo.

## 7. Version 1.0.1: the AI rating (docs/face-rating.md)
Added 2026-12-10 with the new English name (docs/launch.md §3). One photo, rated by Google Gemini out of 10; free: one
rating with the overall score and summary; Premium: every part, the focus and a tip once a day.
- [x] App: part of the face scan (the intro's switch, the photo during the relaxed face, the result's AI rating section;
      no Today card or Progress section of its own), its own consent, Settings → AI rating photos,
      paywall line, six languages, camera purpose string (`locales-native`, `app.json`), tests, `review:check` words.
- [x] App, at the owner's request (2026-12-10): after the relaxed face a choice, **AI rating now** (the photo alone, no
      scan saved) or **Do the 6 moves** (the scan's numbers go with the photo and the AI adds a scan note); Skip on a
      move (at most 2); a speaker button on the scan (Voice → Beeps → Off); a scan whose face never moved isn't saved.
      Migration 6 (`scan_note`). The consent, the privacy page, the store descriptions and the review notes name the
      scan's numbers. Not built: rating a photo from the library (docs/face-rating.md §4).
- [x] Worker: `POST /rate` (Gemini only), D1 `rating_usage` (migration 0003), privacy page ("AI rating photo"), Terms,
      the Coach's rule, tests, `scripts/rate-test.mjs`; the scan's numbers (`ratingScan.js`) and the scan note.
- [x] Store text for 1.0.1 in all six languages, review notes and the subscriptions' review note (docs/store-listing.md,
      docs/launch.md §6).
- [x] Search, at the owner's request (2026-12-10): the promotional text of the five other languages starts with the AI
      rating, and English (U.K.), English (Australia), English (Canada) and French (Canada) were added to 1.0.1 as
      copies of the US and French pages (docs/store-listing.md). Read back from App Store Connect.
- [x] Japanese and Korean, at the owner's request (2026-12-10): every app text, voice cues (ja-JP, ko-KR), the iOS
      permission texts (`locales-native/ja.json`, `ko.json`, `app.json`), the Premium exercises' texts
      (`worker/content/locales/`), the Worker (names, the Coach's tone, the AI rating's language and banned words, the
      Confirm word), `review:check` words, tests, docs/i18n.md. Simulator: Today and the paywall in both.
- [x] Their store pages on 1.0.1 (name, subtitle, keywords, promotional text, description, What's New;
      docs/store-listing.md), keywords from Japan's and Korea's App Store search suggestions. Read back from App Store
      Connect: 13 locales. They reach users with the Worker deploy below and the next build (the iOS permission texts
      and the store's Languages line come only with a build).
- [ ] The subscriptions' names in Japanese and Korean (and the English and French (Canada) copies): App Store Connect
      refuses new languages on the approved subscriptions ("Version is not in modifiable state"); it needs a new version
      of each, reviewed with the app (the owner decides). Until then Apple's purchase sheet shows the English names.
      Proposed: プレミアム（週額／月額／年額）, 프리미엄 주간／월간／연간; the description in docs/store-listing.md.
- [x] Owner, from `worker/`: `npm run db:migrate` (adds `rating_usage`) and `npm run deploy`: done 2026-12-11, live
      version `079607fc` with the Japanese and Korean Premium texts (checked live: the pages, the "AI rating photo"
      paragraph, and `/chat`, `/content` and `/rate` answering).
- [ ] Owner: try the AI rating with two or three of your own photos (`node scripts/rate-test.mjs photo.jpg` in
      `worker/`, the key only in your terminal, or the dev build on your iPhone) before submitting 1.0.1.
- [x] App Store Connect, version 1.0.1: name, subtitle, keywords, promotional text, description and What's New in all
      13 locales, and the review notes (2026-12-11: eight languages, the DeviceCheck line, Monthly's trial; 3,962
      characters), read back 2026-12-11. The subscriptions' review note can't change on approved subscriptions: it goes
      in at their next review (docs/launch.md §6).
- [x] App Privacy: **Photos** (Photos or Videos) added and published by the owner in the browser on 2026-12-11
      (App Functionality, not linked to the user, no tracking): Google keeps API requests for a limited time against
      abuse. Build 16 (1.0.1) attached by CLI, `asc validate` 0 errors; 1.0.1 submitted by the owner 2026-12-11 7:48 AM,
      Waiting for Review, manual release. The scan's
      numbers that go with a rating are exercise data, so they fall under **Fitness**, already declared (App
      Functionality, not linked, no tracking): no new label needed for them (the owner decides; Other Data if in doubt).
- [ ] Simulator check after the deploy (the scan's AI rating switch and consent, the photo during the relaxed face, the
      choice, AI rating now, the scan result's AI rating and scan note, Get your AI rating, free and Premium; the
      Simulator's drawn photo should come back as "no face"), then the build (owner), then a TestFlight test on an
      iPhone: a scan with a real photo, AI rating now, a refused one (two faces), Skip, the speaker button, a held-up
      photo ("We couldn't see your face move"), deleting the scan deletes its rating.
- [ ] A native speaker checks `rating.json`, the scan's new lines in `scan.json` (intro, Today card, delete), the new
      Settings and paywall lines and the camera purpose string.
- [ ] A native speaker of Japanese and one of Korean read all their texts (app, permission texts, Premium exercises,
      store pages): made with AI, never checked by a person (docs/i18n.md).
- [x] Legal check for Japan and Korea (2026-12-10, from the official guides, not a lawyer). Verdict: low risk. The
      three open items below wait until Japan or Korea bring downloads (App Store Connect shows them by country). This
      is the owner's decision of 2026-12-10: reach people first. They are not needed for 1.0.1.
  - Korea, free trial turning paid (E-Commerce Act, since 2025-02-14): Apple asks Korean subscribers for consent itself
    (email, push, in-app sheet; developer.apple.com/news/?id=bo1b122z). Nothing to build; the app doesn't block StoreKit
    messages.
  - Korea's AI Basic Act (since 2026-01-22): tell users when AI is used. Already met (AI Coach, AI rating, AI estimate).
- [ ] Japan, 特定商取引法: a Japanese seller page (name, email, prices, Apple billing, auto-renewal and how to cancel,
      refunds through Apple, the free trial, iPhone and iOS needed), linked from the paywall and the support page.
      Address and phone may be "sent by email without delay on request" (Consumer Affairs Agency's omission rule),
      and then really sent to anyone who asks.
- [ ] Japan, APPI Art. 28 (also for a processor abroad): before consent, the person learns the country (USA), the
      US system (the PPC's US report) and Google's safeguards. The consent texts (`consent.what` in `rating.json` and
      `coach.json`, all 8 languages) name the country and link a Japanese section of the privacy page. That part needs
      an app build; the privacy page is on the Worker (deploy only).
- [ ] Korea, PIPA Art. 28-8: a Korean section of the privacy page lists what goes abroad, the country, when and how,
      the recipient with contact, purpose and retention, how to refuse, and names the privacy officer (the PIPC asked
      DeepSeek for exactly this in 2025). Children: "under 14 in Korea" in the privacy page's Children line.
- [x] Screenshots for the new store languages (2026-12-10): the English set went to en-GB, en-AU and en-CA, and the
      French set to fr-CA, in App Store Connect 1.0.1. They are the same files as en-US and fr-FR (checksums compared).
- [x] Japanese and Korean screenshots, slides 1–8 (`store-screenshots/export/ja`, `ko`, made 2026-12-10 from the 1.0.1
      Release build): uploaded to ja and ko of 1.0.1 on the owner's OK (2026-12-11) and read back: 8 each, in order,
      the same files. Their status bar shows the green charging battery (the other languages a plain one); the owner
      said that's fine.
- [x] Japanese and Korean slide 9 (the Coach): captured 2026-12-11 with DeviceCheck off for a few minutes (the owner
      deleted and put back `DEVICECHECK_KEY`; checked live before and after), uploaded on the owner's OK and read back:
      ja and ko have 9 slides each, in order (slides 1–8 unchanged).
- [x] Slide 7 of the six older sets showed her picture in his phone as well (the app's image cache, fixed in
      `sim-capture.js`). On the owner's request (2026-12-11), his screen was captured again and only 07 was replaced in
      the 11 locales of 1.0.1, then read back: 9 slides each, in order, the other 8 unchanged.
- [ ] Optional, waits for the owner's go-ahead: an AI rating slide in the screenshots (docs/screenshots.md rules; the
      current slides stay true).
- [ ] 5 January 2027: re-read Google's Gemini API terms (the updated Prohibited Use Policy takes effect) for the photo
      and their 18+ rule (the app asks no age: the owner's choice for now).

## 8. Version 1.0.2: the first scan, and the AI only with Premium
Made 2026-12-25, on `main` since the same day. What it changes and why: docs/premium.md §2, docs/face-scan.md
"Free and Premium". Free: a set of exercises, days 1 to 3, reminders, one face scan with its lowest score. Premium:
everything else, and all the AI.
- [x] App: the onboarding's last step offers the first scan; a free scan's result shows its lowest score, the others
      locked; "Plan exercises with the Coach" fills in the question, and so does the tip next to the Coach button (two
      questions about the lowest score's area); Send without Premium opens the paywall; no free AI rating. Eight
      languages, tests, `review:check` (`app/scripts/review-premium.js`). Version 1.0.2 in `app.json`.
- [x] Paywall: all three prices show without scrolling, and the title says what was tapped (docs/premium.md §2).
- [x] Worker: no free Coach answers and no free AI rating for apps that send their version (1.0.2 on); 1.0.1 keeps its
      free uses (`worker/src/lib/freeLimits.js`). Terms and privacy page describe both.
- [x] Store text for 1.0.2 (docs/store-listing.md: promotional text, What's New, description in eight languages) and the
      review notes (docs/launch.md §6).

Done on 2026-12-25:
- [x] The branch is merged into `main` (fast-forward).
- [x] Worker deployed: live version `5872b9e1-fb07-434d-a726-ac82e0396021` (rollback: `20766a86`). Checked live:
      `/terms` and `/privacy` show December 25, 2026; a request from 1.0.2 without Premium gets 402 from the Coach and the
      AI rating; one without a version (1.0.1) still goes to the free path. No database change.
- [x] App Store Connect, version 1.0.2 (manual release): What's New and description in all 13 locales and the review
      notes, read back equal to docs/store-listing.md and docs/launch.md §6; the live 1.0.1 page is unchanged. No review
      submission was made: the owner does that on the website.
- [x] Promotional text of 1.0.2 in all 13 locales, read back equal to docs/store-listing.md.
- [x] Screenshots 3 and 4 again in eight languages, on the draft in all 13 locales. The other slides still match the app
      (slide 8 shows two onboarding dots; from 1.0.2 there are three).
- [x] Screenshot 9 (the Coach) again in eight languages, on the draft in all 13 locales: its label says Premium, and no
      answer on it talks about results. All nine slides read back equal to `store-screenshots/export`.
- [x] Build 18 (1.0.2) from `2f48782`: EAS `171960ae-7485-435e-965d-0367ab79ff83`, ASC `b72123d8-7a9d-4bb0-b5ca-b04f1c59c506`,
      VALID and in internal TestFlight testing. Not the one to submit: it can draw a button's label 4 points small (below).
      Build number 17 was never uploaded. `.easignore` keeps the upload to `app/`.
- [x] `asc validate`: the one blocking issue is the missing build.

Found on 2026-12-25 while taking screenshot 9, fixed on `main` (`38f933f`):
- [x] App: a button's label could turn 4 points small, depending on where the button sits on the page, in every language,
      also in 1.0.1. The cause is iOS's own text shrinking (`app/src/utils/fitLine.ts`).
- [x] **Build 19 (1.0.2)** from `38f933f` has that fix: EAS `2a5061c1-9112-4863-83ff-4badc87ae151`, ASC
      `6cb4398e-d01f-487d-9c33-0c8ce54c49c3`, VALID and in internal TestFlight testing. Not the one to submit: build 20 has the
      face scan's new look too (§9).
- [x] Worker: the Coach promised results ("you will start to see changes in muscle tone over several weeks"), and the backup
      model's hidden mark `<|channel>thought` showed up in the chat. Deployed.
- [ ] Ask the live Coach for a routine in all eight languages, once the Gemini key is set: no answer may talk about
      results.

Left, in this order:
- [ ] **Set a paid Gemini key.** The Worker has no `GEMINI_API_KEY`: the secret was removed on 2026-12-25 at 19:34 IST,
      after Google had answered "402: Your prepayment credits are depleted". So the AI rating can't answer anyone, also in
      1.0.1, and the Coach has only its backup, which stops when the Cloudflare account's free daily amount is used up (it
      starts again at 05:30 IST). The owner sets the key of a project with billing and credit, from `worker/`:
      `npx wrangler secret put GEMINI_API_KEY`. The test: `node scripts/rate-test.mjs photo.jpg`. It must work before the
      submission: people pay for the AI from 1.0.2 (2.1; the reviewer will try it).
- [ ] Test build 20 from TestFlight on an iPhone: docs/face-scan.md §5 and docs/device-testing.md (the 1.0.2 lines),
      first as an update over 1.0.1, then as a new install, then a sandbox purchase.
- [ ] The owner chooses build 20 on the 1.0.2 page and submits, both on the website (an API step shows as "API" there). The
      three subscriptions are approved and need nothing.
- [ ] App Privacy: nothing new to declare. The app version goes with each AI request and isn't stored.
- [ ] A native speaker checks the new lines in `scan.json`, `onboarding.json`, `coach.json` and `paywall.json` (made with
      AI, like the rest).
- [ ] Later, when hardly anyone has 1.0.1 any more: remove `worker/src/lib/freeLimits.js`, its lines in the Terms and the
      privacy page, and the DeviceCheck step for free users.

## 9. The face scan's new look (part of 1.0.2)
The scan and its scores on the user's own face: docs/face-scan.md "The look". The owner said yes on 2026-12-26: it goes
into 1.0.2 with a new build, which replaces build 19.
- [x] Camera, result, start page, onboarding step, Today and Progress cards, AI rating: built, tested (`npm test`), looked
      at in the Simulator on a big and a small iPhone, light and dark, in English, German, Japanese and Korean.
- [x] Copies of deleted scan photos: up to build 19 the image library kept one in the app's cache on the iPhone (never
      sent, never in a backup). The app deletes them once after the update and with every photo deleted.
- [x] The photo question (`scan:photo.askBody`) also says that the result shows on the photo, and "How it's measured" that
      the lines are only a drawing; eight languages.
- [x] Privacy page, "Face data (face scan)", with a test: the iPhone finds the eyes, nose, lips and outline in the progress
      photo only to draw the result on it, never saved or sent.
- [x] What's New (docs/store-listing.md) and the review notes (docs/launch.md §6) name the look.

- [x] Worker deployed with that privacy page: live version `11fd7679-9afb-4f3a-8a21-abba9c43c974` (rollback:
      `5846168e-e2e4-4a97-8089-14c55eb72623`). `/privacy` shows December 26, 2026.
- [x] What's New and description in 13 locales and the review notes, on the draft, read back equal to
      docs/store-listing.md and docs/launch.md §6; the live 1.0.1 page is unchanged.
- [x] Looked at again before the build, in the Release app and all eight languages: the start page, a free user's locked
      result and the onboarding step.

- [x] **Build 20 (1.0.2)** from `15306d5`: EAS `45f53182-3fdf-43d7-a044-7efbdf2475ab`, ASC
      `6d08d10a-dc6e-43d6-96b5-323b81cace08`, VALID and in internal TestFlight testing since 2026-12-26. **This is the build
      to test and submit.** It isn't attached to the version: the owner chooses it on the website.
- [x] Store screenshots 3 and 4 again in eight languages, on the draft in all 13 locales, read back equal to
      `store-screenshots/export` (nine slides each, in order). The other seven slides are the same files as before.
- [x] `asc validate` (2026-12-26): the one blocking issue is the missing build.

Left:
- [ ] docs/device-testing.md and docs/face-scan.md §5 on an iPhone whose Face ID works: Apple's Vision finds the face there,
      in the Simulator it doesn't.

## Not needed for 1.0
- Product Page Optimization tests, Custom Product Pages (the women-focused page in docs/launch.md §3 can come later),
  In-App Events, promo codes, subscription promotional images (warnings only).
- The external TestFlight group "FaceRep Testers" (it needs beta review details and a phone number). The internal
  group is enough.
- Trademark searches (IP India, TMview, WIPO) and filing, for the name and the logo (image search in TMview and WIPO for
  the logo): recommended soon, but not a submission blocker.
