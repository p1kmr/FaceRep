# Launch: name, ASO, App Store rules, trademarks

Research done 2026-10-06 (App Store lookup/search APIs, USPTO, Apple guidelines dated June 8, 2026). Signals, not legal advice.

## 1. Name: FaceRep (the working name "FaceKit" was taken)
- **"FaceKit: 3D Face Analysis"** (Kramer Ventures GmbH) is live in the same looksmax audience: 4.7★, ~1,500 ratings, about $21k MRR. App Store Connect blocks duplicate names and 4.1(c) / DPLA 3.2(f) forbid look-alike names.
- Also: Facekit AI (selfie editor), two other "FaceKit" apps, `facekit` SDKs on pub.dev/PyPI, and a live US mark **FACE-KIT** (class 3, skin care).
- "-Kit" next to "Face" reads like an Apple framework (HealthKit, ARKit…) and a developer SDK, not a premium fitness brand.

| Candidate | App Store | USPTO signal | Verdict |
|---|---|---|---|
| **FaceRep** | none | none | **Recommended** |
| **Facewerk** | none | old class 42 mark, abandoned 2012 | Strong #2 |
| Faceforge | none (a web "Face Forge" tool exists) | "FORGE FACE WRKS" class 3 pending | OK |
| JawRep / Jawset | none | none | Good if jaw-only |
| Chisl, Zygo, FaceFlex, FaceCraft, JawForge | conflicts | conflicts | Avoid |
| FaceGym | FaceGym is an established facial-fitness brand (studios, skincare, devices) | likely registered marks | Avoid (use "face gym" only as a description) |

**Chosen: FaceRep.** Still to do: search **IP India** (tmsearch.ipindia.gov.in), **TMview** (EU) and **WIPO Brand DB**, try the name in App Store Connect (creating the app record reserves it), and grab the domain and social handles.

## 2. GitHub repo and IDs
- Repo: **`p1kmr/FaceRep`** (private), monorepo with `app/` + `worker/` + `docs/` (this layout).
- Bundle ID: **`com.p1kmr.facerep`** (matches `com.p1kmr.elowa`). It can never change after the App Store Connect record exists, so decide the name first.
- Worker: `facerep-api`; RevenueCat project: "FaceRep" (separate from Elowa).

## 3. App Store metadata draft (FaceRep)
- **Name (30):** `FaceRep: Looksmax Face Workout` (the owner's choice for version 1.0.1, 2026-12-10; 1.0 shipped as
  `FaceRep: Face Yoga & Jawline`). The reels and TikTok posts reach US young people who search "looksmax", and the
  name is the strongest search field: in the US search on 2026-12-10, an exact name match lifted even new apps ("Jawline
  AI: Face Rating Test", 1 rating, #1 for "jawline ai"; "Face Workout", 32 ratings, #3 for "face workout"). "Face
  workout" is also a weak field (4 of the top 10 under 100 ratings). The name, subtitle and keywords only change with a
  new app version (a new build).
- **Subtitle (28):** `AI Face Rating, Scan & Coach` (1.0.1, with the AI rating, docs/face-rating.md): each one is in the
  app (the AI rates one photo and answers in the Coach; the scan uses face tracking, so never "AI face scan"). Apple
  combines the words of the name, subtitle and keywords, so FaceRep also matches "looksmax ai", "face rating ai", "face
  scan ai", "jawline workout" and "face yoga" without naming another app. Before the AI rating it was `Jawline, Face Scan
  & AI Coach`.
- **Keywords (98):** `mewing,looksmaxxing,yoga,exercise,lips,cheekbone,jawline,double,chin,facial,rate,men,women,massage`
  (no word from the name or subtitle; Apple counts each word once. "jawline" moved here from the subtitle, `rate` is for
  "rate my face", and `fitness` made room. "lookmax" is left out: Apple's search already returns the looksmax apps for
  it.)
- **Promotional text (164, from 1.0.2):** Guided face workouts for jawline, cheekbones, lips and eyes, with voice cues and a face scan that shows where to start. Days 1 to 3 are free. AI Coach with Premium.
- **Custom product page (women):** in App Store Connect → Custom Product Pages, same app, her screenshots (Woman pictures,
  Lips program first) and promotional text that leads with lips and eyes. Use its link for ads aimed at women.
  Since July 2025 a custom product page can also show in normal search for keywords assigned to it (from the keyword
  field): a men's looksmax page for `looksmaxxing` and `mewing`, the women's page for `lips` and `yoga`.
- **Other languages:** name, subtitle, keywords, promotional text and description for Spanish, Portuguese (Brazil),
  German, French, Italian, Japanese and Korean (from 1.0.1, with keywords from Japan's and Korea's App Store search
  suggestions) are in [store-listing.md](store-listing.md). English (U.K.), English (Australia) and
  English (Canada) copy the US page and French (Canada) the French one (from 1.0.1), so English searches can find the
  app in more stores.
- **Category:** Health & Fitness (secondary: Lifestyle). **Age rating:** 13+.
- **Subscriptions:** group "FaceRep Premium": "Premium Weekly" $1.99 (no trial), "Premium Monthly" $3.99 with a 3-day free
  trial (from 2026-12-11), "Premium Yearly" $29.99 with a 7-day free trial (pre-selected). Reasons and paywall rules in docs/premium.md §6.
- **Description, subscription description and every language:** [store-listing.md](store-listing.md) (English is the
  source; in App Store Connect since 2026-10-19). Version 1.0 has no What's New: Apple doesn't show it on a first version.

Alternative (Facewerk): `Facewerk: Face Workout for Men` / `Jawline, Mewing & Cheekbones`.

### Keyword map
- Strong, crowded: face yoga, face exercise(s), jawline exercises, mewing, double chin (dominated by photo editors); looksmax, looksmax ai and face scan (face-rating apps with 13k–52k ratings).
- **Gaps to own:** face workout, jawline workout, looksmax exercises, looksmax jawline, face yoga for men, cheekbone exercises, facial fitness, lip exercises, face massage.
- **Never use:** competitor names (Luvly, FaceYogi, Umax, "Looksmax AI"…), "AI face scan", "#1/best", "lose double chin in 7 days", "reshape bone", "anti-aging", "guaranteed", TMJ/therapy/treat, "PSL", "attractiveness score", "potential", "accurate", "top X%". Since 1.0.1 "face rating" and `rate` are fine in the store text: FaceRep has the AI rating (an AI's estimate from one photo, docs/face-rating.md).

## 4. Screenshots and preview
- **Done and uploaded to all 7 App Store locales (2026-10-19):** 9 iPhone 6.9" screenshots (1320×2868) in all six languages, from the real
  app in the iOS Simulator (a free user with demo data, free exercises only), in `store-screenshots/export/<lang>/`
  (how they are made and rebuilt: `store-screenshots/README.md`, docs/screenshots.md). Red and black slides with a
  glow behind the phones, Anton headlines with one highlighted word, tilted iPhones, magnified details, lifted cards.
  **For 1.0.2 slides 3, 4 and 9 get new labels** (1 free scan, the chart and the Coach with Premium): docs/publish-todo.md §8.
  Order (as uploaded for 1.0.1): (1) Train your face like your body (her Cheek Lift mid-squeeze) · (2) See the muscle you train (his Chin
  Lift) · (3) Scan. Measure. Compare. (his face scanned, the results' rings with the change since the last scan), "3 free scans" · (4) Track your progress (streak and the scan chart) ·
  (5) A workout every day, "Days 1–3 free" · (6) Just listen and follow (voice cues) · (7) Check your form in the
  mirror (her and his camera mirror, "Nothing recorded") · (8) For him. For her. · (9) Ask the Coach, "3 free answers
  a month". The 2026-10-09 set (web capture, 28-day plan) is kept in `store-screenshots/export/v1-web/`.
- App Store Connect needs only the 6.9" set (it scales it down); up to 10 screenshots, the first 3 show in search.
- App Preview: 15–30 s, in-app footage only, muted autoplay. Open with the relaxed→squeeze glow in the first 2 seconds. No before/after faces.

## 5. What competitors get wrong (and FaceRep already does differently)
Reviews complain about: price jumps and web-checkout funnels, charges after cancelling, AI avatar demos, paywalls right after onboarding, ads mid-workout, login failures, "random scores", can't delete photos, repetitive programs, joint/ear pain.
FaceRep: free exercises, no paywall in the onboarding (the first scan's free score comes with a button, not a wall), in-app pricing only, real anatomy visuals, no login, no ads, no looks scores (the face scan measures movement and explains how), progress photos that stay on the iPhone and can be deleted, on-device data, safety + jaw caution.
Done since: voice cues, keep-screen-on, camera mirror, five languages. Next idea: a home-screen widget for the streak.

## 6. App Store rules: status
The rule-by-rule status, the checklist for every new feature and the automatic check are in [app-review.md](app-review.md) (audit of 2026-10-09 against the guidelines of June 8, 2026).

**App Privacy labels:** User ID (not linked to identity), Purchases (App Functionality), Other User Content (Coach questions and the reminder names/times sent with them, processed but not stored; declare to be safe), Fitness (the streak and workouts in the last 7 days sent with each Coach question; same reason), Photos or Videos (from 1.0.1: the AI rating's photo, passed to Google Gemini, which keeps API requests for a limited time against abuse). All Not linked, App Functionality. Workout history and reminders stay on device → not "collected". The mirror's camera picture is shown live and never stored or sent → not "collected". No tracking.

**Review notes** (App Store Connect → the version → App Review Information → Notes; ready to paste, 3,993
characters of the 4,000 allowed). This is the version 1.0.2 text; App Store Connect has the 1.0.1 text until the new
version is made there (docs/publish-todo.md §8):

> FaceRep is a facial exercise app with no account. It follows the iPhone's language (eight languages); Settings >
> Language opens the per-app language page.
>
> FREE AND PREMIUM (new in 1.0.2): a set of exercises, days 1 to 3 of the weekly workouts, reminders and 1 face scan
> that shows its lowest score are free. Premium (weekly, monthly or yearly; monthly has a 3-day and yearly a 1-week
> free trial) unlocks every exercise, every day of the weekly workouts, every score of the face scan, unlimited scans,
> unlimited AI Coach answers and an AI rating once a day. The paywall opens from Settings > Get Premium, from a locked
> day (on Today tap "Week 1 · Day 1", then "Unlock Day 4"), from a locked exercise, from the scan's result, from the AI
> rating switch and when a Coach question is sent. After a purchase the Premium
> exercises download from our server. Restore is on the paywall and in Settings.
>
> FIRST SCAN (new in 1.0.2, iPhones with face tracking): the onboarding ends with an offer to do the first face scan;
> "Not now" skips it. Before the scan the app says that the free scan shows one score. After it, "Plan exercises with
> the Coach" opens the Coach with a question filled in; the user sends it.
>
> AI COACH (Premium): answers come from the Google Gemini API, with Cloudflare Workers AI as a backup. A consent screen names
> both before the first question; Settings > Allow AI Coach turns it off. No account, name or IP address goes to the
> AI.
>
> AI RATING (Premium, part of the face scan): turn on "AI rating" in the face scan's intro.
> One photo of the relaxed face is taken with the front camera (never the photo library). Then the user picks "AI
> rating now" (the photo alone; no scan saved) or "Do the 6 moves" (then the photo goes with the scan's numbers and
> the AI adds a note on them). Our server passes them to the Google Gemini API, which returns a score out of 10, a
> summary, five parts, focus areas and a tip. Before the first photo a consent screen names Google and
> the scan's numbers; Settings > AI rating photos withdraws it. The app deletes the photo after sending, our server
> stores neither, and the rating stays on the iPhone. It is shown as an AI estimate, not a measurement.
>
> CAMERA (front camera; iOS asks when the user first opens the workout mirror or a face scan):
> - Workout mirror: the person button in the workout player shows the camera next to the exercise drawing.
> - Move check: on iPhones with face tracking, the mirror uses ARKit on the device to show whether it sees the
>   exercise's movement (try Brow Lift). Face data is processed in real time and discarded.
> - Face scan (Progress > Face scan, or the card on Today): about 30 seconds of ARKit face tracking on the device. It
>   measures how far six facial movements go and how evenly both sides move, compared with the user's own relaxed
>   face; not face shape, looks or age, and not a medical test ("How it's measured"). Only these numbers are saved, on
>   the iPhone. An optional progress photo (asked once) is saved in the app's storage on the iPhone, not in backups.
>   Scans and photos can be deleted; Settings > Delete all data deletes everything. Raw face data (ARKit blend shapes,
>   head angle and distance) is never sent anywhere, never used to identify anyone, and never used for advertising,
>   marketing or data mining. Only the AI rating sends anything, after its consent: its photo and, after the moves,
>   the scan's scores, only for that rating. FaceRep is not an AR app: ARKit only reads movement.
>
> SOUND: Settings > Sound cues switches between voice, beeps and off, only while the app is open. FaceRep never asks
> for the microphone: its purpose string is there only because the camera and audio libraries can record sound.
>
> OTHER: the face map is the app's own drawing. Exercise videos are made from the drawings. Reminders are local
> notifications (permission is asked when one is turned on). The Coach can propose a reminder change or a short
> routine; nothing changes or starts until the user taps Confirm or Start.

**Subscription review note** (the same on Weekly, Monthly and Yearly: App Store Connect → Subscriptions → each plan →
Review Information). App Store Connect still has the text approved on 2026-11-07 (before the AI rating, and "only
Yearly has a 1-week free trial", read back 2026-12-11): an approved subscription can't change without a new version of
it, so the text below goes in at their next review (for example with the Japanese and Korean names). The
subscriptions' public description is in docs/store-listing.md.

> Premium unlocks every exercise, every day of the weekly workouts, unlimited AI Coach answers, every score of the face
> scan, unlimited scans and a full AI rating once a day. Free users get a set of exercises, days 1 to 3 of the weekly
> workouts, reminders and 1 face scan that shows its lowest score. The paywall opens from Settings > Get Premium, from a
> locked day (on Today tap "Week 1 · Day 1", then "Unlock Day 4"), from a locked exercise in the Exercises tab, from the
> face scan's result, and when a Coach question is sent. After the purchase the Premium exercises download (progress on
> the Today card). Restore is on the
> paywall and in Settings. No account or sign-in is needed. Weekly, Monthly and Yearly are in one group; Monthly
> has a 3-day and Yearly a 1-week free trial, shown only to accounts that haven't had one (others see the regular price).

## 7. Keeping the developer account safe
Accounts get terminated for: hidden features or server switches that change the app after review, fake reviews or rating manipulation, bait-and-switch or confusing subscriptions, copying other apps or names, misleading health claims.
Do: ship exactly what was reviewed, describe every feature in review notes, make the billed price the most prominent price, use only Apple's rating prompt (`expo-store-review`, done after 3 workouts), answer Apple's messages fast, keep one app per concept.

## 8. Trademark and copyright
| Asset | Protection | Action |
|---|---|---|
| App name | Trademark | **Register** once the name is final |
| Logo | Trademark + copyright | Final logo in `brand/` (the barbell smile). Image-search it first (Google Lens, TMview and WIPO search by image), then register it with the name |
| Code | Copyright (automatic) | Private repo; registration optional |
| AI images/videos | Little or none (no human author) | Keep the originals and prompts; protect the brand instead |
| Exercise routines | Not protectable as a method | Your wording and edited media are |

- **India (IP India e-filing, Form TM-A):** ₹4,500 per class (individual/startup), ₹9,000 others. Start with **class 9** (app) and **class 41** (fitness instruction); add 42 (SaaS/AI) and 44 (beauty info) later. Use ™ now, ® only after registration. Roughly 8–18 months.
- **USA:** $350 per class; a foreign applicant needs a US-licensed attorney.
- **Madrid Protocol** via IP India later (US designation ~$600/class).
- "Mewing" alone has no live US mark (use it descriptively, not as the brand); "Face Yoga Method" is a brand, avoid it.

## 9. AI-generated assets
- Purely AI-generated images have no US copyright (Copyright Office 2025; *Thaler* cert denied 2026). Others could copy them; the app and brand are what you protect.
- **Figma AI:** you own the output; the policy forbids removing AI provenance metadata or claiming it's human-made. The app assets are cropped/compressed (which drops the C2PA "Content Credentials"), so **keep the original files** (`FaceKit-AI-originals.zip`, and `FaceRep-woman-originals.zip` for the woman set made with Figma AI in October 2026, see docs/images.md) and **label the images as AI-generated** (Settings footer, privacy page, store description).
- **Google Flow / Veo:** carries SynthID; **a visible watermark is added automatically for users in India** even on paid plans, and it must not be cropped. Another reason to stay with the two-frame image animation.
- The model is fictional: don't prompt with real people's names, and reverse-image-search the final hero once.
