# Architecture

Same layout as Elowa: layer folders (`state`, `hooks`, `services`, `constants`, `components`) with a sub-folder per domain.

## Folder map
```
app/src/
├── app/            Routes (Expo Router). Thin: read hooks, render components. No business logic.
│   ├── _layout.tsx          providers, splash, Stack with onboarding guard
│   ├── onboarding/          welcome → guide → goal → scan (the first face scan; only with face tracking)
│   ├── (tabs)/              Today · Exercises · Progress · Settings (native iOS tab bar)
│   ├── coach.tsx            the AI Coach, a sheet opened by the floating button; ?q= starts a question
│   ├── exercise/[id].tsx    exercise detail
│   ├── week.tsx             this week: day 1 to 7 and their exercises (opened from the Today card's "Week · Day")
│   ├── workout.tsx          the guided player (full-screen modal): today's workout or single exercises
│   ├── scan.tsx, scan-result.tsx   the face scan and one scan's numbers (docs/face-scan.md)
│   ├── rate.tsx, rate-result.tsx   the AI rating's own camera (from a scan's result) and one rating (docs/face-rating.md)
│   └── paywall, ai-consent, safety (modals)
├── components/     ui/ (AppText, Button, Card, Chip, Badge, Gradient, IconButton, ProgressRing, Screen, Segmented…),
│                   exercise/, faceMap/, today/, progress/, coach/, paywall/, onboarding/, settings/, scan/, rating/
├── constants/      config.ts, theme/, exercises.ts, weeks.ts, faceMap.ts, guides.ts, exerciseImages.ts (+ guideImages.generated.ts), limits.ts…
├── state/          settings/, premium/, progress/, faceScan/, faceRating/, content/, chat/  (+ AppProviders.tsx)
├── hooks/          useSettings, usePremium, usePaywall, useProgress*, useTodayWorkout, useThisWeek, useWorkout, useChat, useTheme…
├── services/       db/ (SQLite), storage/kv.ts, progress/, chat/, purchases/, ai/, notifications/, workout/ and faceMap/ (pure),
│                   faceScan/, faceRating/ (POST /rate client, answer check, capture rules, ratings repo),
│                   faceTracking.ts (the only import of modules/face-tracking)
├── theme/          ThemeProvider + makeStyles
├── i18n/           i18next + locales/en/*.json
└── utils/          dates, format, ids
```

## How data flows
```
Screen (app/) ──uses──► hook (useProgressSummary) ──reads──► Context (state/progress)
     │                                                              ▲
     └──calls──► hook action (useSaveWorkout) ──► SQLite insert ──► dispatch(sessionAdded) ──► reducer (pure)
```
Screens never import services with side effects directly; they go through hooks.

## One domain = one folder (same shape everywhere)
```
state/progress/
├── types.ts             ProgressState
├── actions.ts           'progress/sessionAdded' constants + typed action creators
├── reducer.ts           pure (state, action) => state. No async, no SQL, no Date.now()
├── selectors.ts         derived data (streak, this week, totals)
├── ProgressProvider.tsx useReducer + hydrate from SQLite + TWO contexts (state, dispatch)
└── __tests__/reducer.test.ts
```
1. **Two contexts per domain** (`…StateContext`, `…DispatchContext`): components that only dispatch don't re-render on state changes.
2. **Reducers are pure.** Dates and ids come in the action payload.
3. **Persistence lives in the Provider or the hook action**, never in the reducer.
4. **Hydration:** Providers load from SQLite, then dispatch `HYDRATE`. `useHydration()` keeps the splash up until settings and progress are loaded.

## Storage: SQLite (`expo-sqlite`)
| Table | What | Who writes |
|---|---|---|
| `kv` | small JSON values: settings, app ID copy, AI usage (versioned envelope) | `services/storage/kv.ts` |
| `sessions` + `session_exercises` | finished workouts; the weeks are counted from them (`plan_level`, `plan_day` are left from the old 28-day plan, unread) | `services/progress/sessionsRepo.ts` |
| `chat_messages` | Coach chats by `chat_id` (History: last 100 chats, 200 messages each) | `services/chat/chatRepo.ts` |
| `face_scans` | face scans: raw readings per move, the optional photo's file name (migration 4) | `services/faceScan/scansRepo.ts` |
| `face_ratings` | AI ratings: overall score, summary, the Premium parts (JSON) and tip; never the photo (migration 5) | `services/faceRating/ratingsRepo.ts` |

Schema changes: append to `services/db/migrations.ts` (tracked with `PRAGMA user_version`); never edit a shipped entry.

## The workout player
`services/workout/timer.ts` is a pure state machine (`ready → hold → relax → … → rest → … → done`), ticked once a second
by `useWorkout()`. During the reps the figure is two still drawings (relaxed / exercise) crossfaded with Reanimated on
every phase change, so it stays in time with the counter. Before each exercise ("Get ready", "Next up") the exercise's
clip plays instead (`PlayerFigure.tsx`, `ExerciseClip.tsx`, `expo-video`; docs/videos.md). Leaving the app pauses the
workout.

While it runs, `useWorkout()` also:
- **keeps the screen on** (`expo-keep-awake`, only while running; paused or finished lets it sleep). Without it iOS
  Auto-Lock locks the phone after 30 s–5 min without a touch (always 30 s in Low Power Mode), the app goes to the
  background and the workout pauses. Hands-on exercises make that likely. This is the iOS version of the web's Screen
  Wake Lock API.
- **plays sound cues** (Settings → Sound cues: Voice, the default, Beeps or Off; the speaker button in the player goes
  through them in that order and shows the new choice for a moment). `services/workout/cues.ts` is pure and tested: it
  turns each state change into "Get ready. Lip Press." / "Squeeze" ("Massage" for the massage program) / "Last one.
  Squeeze." / "Relax" / "Next up: …" / "Workout complete". `services/voice.ts` (the only `expo-speech` import) speaks
  them with the iPhone's built-in voice in the app's language: offline, no permission. `useApplicationAudioSession:
  false` gives speech its own iOS audio session, so the user's music is turned down for a cue and comes back instead of
  stopping.
  For people who'd rather not hear talking, `beepFor()` gives the same moments as beeps, at most one a second: 3, 2, 1
  before each exercise, a beep when a squeeze starts and a soft tick for each of its seconds, a lower beep when it ends
  (relaxing is quiet, so ticking always means squeeze), and a chime at the end. The face scan uses them too (3, 2, 1,
  each move's measuring starting and ending, done). `services/beeps.ts` (the only `expo-audio` import) plays them over
  the user's music without turning it down (`mixWithOthers`), also with the ring switch on silent like the voice. The
  sounds are plain tones made by `scripts/sounds.js` (`npm run sounds`; a test checks the files match it), so nothing
  is downloaded or licensed. expo-audio's plugin in `app.json` keeps background audio off (`enableBackgroundPlayback:
  false`: FaceRep plays nothing in the background, guideline 2.5.4) and leaves the camera's microphone text alone; never
  set its `microphonePermission` to `false`, which deletes that text.

**Mirror** (the person button in the workout player; it stays on for the next workout): `components/exercise/MirrorView.tsx`
shows the front camera (`expo-camera`) as a small tile on the figure. `hooks/useMirror.ts` asks for the camera the first time
it's turned on; iOS asks only once, so after "Don't Allow" an alert offers the Settings app. Nothing is recorded or saved,
and the camera stops in the background. The microphone purpose string exists only because the camera and audio libraries
can record sound (Apple rejects builds whose code can reach the microphone without one); FaceRep never asks for it.
`components/exercise/PlayerStage.tsx` draws the figure and the mirror in a layer over the whole player: tap the small
tile to swap them (only their boxes change, so the camera doesn't restart), drag it anywhere on the screen (the spot is
remembered as `tileSpot`, like the Coach button's), and × on the mirror closes it.

**Move check** (docs/face-tracking.md): on iPhones with Apple's face tracking (and Settings → Move check in the mirror
on), the mirror is the local module `modules/face-tracking` (ARKit) instead of `expo-camera`, and shows a level and
"Seen 3 of 10" for the exercises in `constants/moves.ts`. `services/workout/moveCheck.ts` is pure and tested: it learns
the relaxed face during Get ready / Relax / Next up and counts holds. Face data stays on the iPhone and is never stored.

## React (web) → React Native: what changes
| You know (React web) | In this app |
|---|---|
| `div`, `span`, `p` | `View`, `AppText` (all text must be inside `<Text>`) |
| CSS files, Tailwind, cascade | `makeStyles((theme) => ({…}))` → `StyleSheet`; no cascade, no `px` (points) |
| Flexbox default `row` | default is **`column`** |
| `onClick`, hover | `onPress` (`Pressable`), pressed states + haptics; no hover |
| React Router | **Expo Router**: files in `src/app/` are routes, `_layout.tsx` = navigator |
| Context + `useReducer` + custom hooks | **identical** (that's the whole state layer here) |
| `localStorage` / IndexedDB | **SQLite** (`expo-sqlite`, async) and the Keychain (`expo-secure-store`) |
| `.env` | `EXPO_PUBLIC_*` only (public, bundled); secrets live in the Worker |
| CSS dark mode | `useColorScheme()` + `ThemeProvider` tokens (`constants/theme`) |
| `import img from './a.png'` dynamic paths | `require()` with **static paths only**; `npm run images` writes them for every picture (docs/images.md) |
| Framer Motion | **Reanimated** (`useSharedValue`, `withTiming`) |
| Page scroll | wrap in `ScrollView`/`FlatList`; safe areas via `react-native-safe-area-context` |
| `fetch` to your API | same `fetch`, but only to **our** Worker (keys never in the app) |
| Vercel/Netlify deploy | **EAS Build** (cloud iOS build, no Mac needed) + `eas submit` to App Store Connect |

## The weeks
Today's workout goes on in weeks that never end (`services/workout/weeks.ts` and `today.ts`, pure and tested; the
numbers are in `constants/weeks.ts`). The exercises are the same every week; the step changes, gently at first, then
stays at a top:

| Week | Step (`note` on the Today card) |
|---|---|
| 1 | 70% of each exercise's usual reps, no jaw-caution exercises ("Learn the moves") |
| 2 | 85%; the jaw-caution exercises join |
| 3 | the usual reps |
| 4–7 | holds 1 s longer |
| 8 on | holds 2 s longer: the top, it stays |

- **Day 7 of every week is the easy day:** three gentle exercises (stretches, eyes and massage, `EASY_DAY_IDS`, topped up
  from the other allowed ones), at 70%, never a jaw-caution one, a different three each week.
- **Jaw-caution exercises never go above their usual reps or hold** (`dosedItem`), in any week.
- **Days 1–6:** five exercises of the focus area from a window that moves with every workout day, so each one comes up
  in turn (an area with fewer is topped up from the others; full face goes through all of them), in catalog order
  (massage last).
- **Days 1 to 3 are free** (`WEEKS.freeDays`, `isFreeDay`): without Premium they are made from the free exercises
  (`FREE_EXERCISE_IDS`, none loads the jaw). A later day is made as Premium makes it (`dayAllowed`) and shows locked:
  the Today card names its first free exercise (`previewOf`), shows the others locked and has "Unlock Day 4"; the
  workout screen opens the paywall instead. Week 1's easy day has no free exercise, so it shows all of them hidden.
  After the last free day the done line says "Day 3 done. Day 4 comes with Premium." The free exercises stay in the
  library to do on their own.
- **Where you are is derived, not stored:** `daysDone(sessions, today)` counts the dates before today with a workout
  (`isDayWorkout`: Today's workout with at least half of it done, or a workout saved through the Coach), one per date.
  A missed date waits and nothing is skipped; a week can't be done in one afternoon. A single exercise from the library
  doesn't count.
- **At least half:** Today's workout is the day's workout once `WEEKS.minShare` (half) of its exercises have all their
  reps done (`countsAsDay`). Ended or skipped through sooner, it is saved (Progress, streak) with kind `short` and the
  day waits; the End alert and the Workout complete screen say "Day 3 counts once at least half of it is done."
- The Today card says "Week 6 · Day 3" (never a total, never "of 4") with the step under the title, and when the day
  is done "Day 3 done. Day 4 is ready tomorrow.", "Week 6 done. …", or at weeks 4, 8, 12, 26 and 52 "12 weeks of
  practice. …". Nothing promises a result or new content: the week number only says how long someone has practiced.
- **This week** (`app/week.tsx`, opened by tapping "Week 6 · Day 3"): day 1 to 7 of the current week
  (`weekWorkouts`), today's open with its Start button, a later day opens to show its exercises at that day's reps and
  hold (tap one for the exercise page). A done day is green ("Done", a check, a soft green head; no fading or
  strikethrough, so it stays easy to read) and opens to what was done that date, each with a check
  (`weekDone`, from the saved workouts, not the plan: it may have been saved through the Coach, or another focus area
  then; no reps: a date can have several workouts, History on Progress shows each one's). Under the days: what the
  next week changes, when it changes something
  ("Week 4: Holds 1 second longer"), and that a new day comes the day after a workout. Only this week, never a total.
  Without Premium a day after the free ones is locked ("Premium" in its head, a lock): open, it names one free
  exercise (tap for its page) and shows the others as "Premium exercise" on the locked card (tap: the paywall),
  with "Unlock Day 5"; under the days, "Days 1 to 3 are free. Premium unlocks every day after them."
- **Nothing is sent:** the weeks are worked out on the iPhone from the saved workouts. The Worker has no plan endpoint.
  It only sends the Premium exercises themselves (below), which the weeks then use.
- **No exercise counts anywhere** (Today, paywall, store text, screenshots): "every exercise", never a number, so
  nobody reads the library as small.

## Premium exercises (downloaded, never in the app)
The free exercises are bundled. The Premium ones (texts in every language, drawings, clips) come only from the Worker
after its RevenueCat check and are kept in Caches (docs/premium.md §2b has the steps and the rule):
- `services/content/pack.ts` (pure): the pack's shape, checked like any server data; files named by hash; which
  Premium exercises are complete on the device (`packImages`). `contentApi.ts`: `POST /content`. `sync.ts`: what the
  device has shows at once, the Worker is asked when something is missing or once a day, missing files download four at
  a time, old ones are deleted; with every file there, a failed request still ends ready. `store.native.ts` keeps the
  files (`expo-file-system`, Caches), `store.ts` keeps them in memory for the web build.
- `state/content/` holds the pack, where each file is and the download's status; `ContentProvider` runs the sync while
  the user has Premium (after a purchase or restore, for another guide, on Try again).
- `useGuideImages()` adds the Premium pictures that are on the device; `useExerciseAccess()` tells a screen whether it
  may show an exercise (`canUse`) or why it shows locked (`lockOf`: premium, downloading, failed). `ExerciseRow`,
  `ExerciseTile`, `ExerciseAvatars` and the exercise page draw a locked one as "Premium exercise" with its program on
  the locked card (`LockedPicture`): the app's mark (`assets/brand/mark.png`, made by brand/logo.mjs) and a lock on the
  dark icon's graphite (`locked` → `lockedEnd`), the same for every locked exercise and in both themes. Never its name,
  picture, muscles or steps, and never another exercise's picture in its place: a free one's, blurred (until Oct
  2026), made the locked ones look like copies of the free exercise next to them, as if Premium had nothing new.
- With Premium, until today's exercises are on the iPhone the Today card shows the download's progress (or Try again)
  instead of Start.

## Exercise catalog and programs
27 exercises in 5 programs (jawline, cheekbones, lips, eyes, massage) plus the "full face" goal; the order of
`EXERCISE_IDS` is the order a workout runs in (massage last). Everyone can use every program; `programsFor(guide)` only
changes the display order (the woman's pictures list lips, cheekbones, eyes and massage first). Exercises done with the
fingers have `handsOn` and show a clean-hands / recent-treatment note. Adding exercises: add them to
`worker/src/lib/catalog.js` too (the Coach may only name the exercises in it; a test checks it against the app), add
pictures for every guide, and **deploy the Worker before releasing the app** (an older Worker drops the new IDs from the
Coach's answers). A new exercise simply joins its area's mix in the weeks.

## Exercise pictures (Man / Woman)
Pictures live in `assets/guides/<man|woman>/` (hero photos + `exercises/<id>/relaxed|exercise|thumb.webp`), never by week
or day. `scripts/guide-images.js` (`npm run images`) converts new files, cuts thumbnails and writes
`constants/guideImages.generated.ts`; only complete guides are in it, and a test fails when it's stale (docs/images.md).
`settings.guide` holds the choice; `useGuide()` falls back to the man when a set isn't in the build and
`useGuideImages()` gives the pictures. The onboarding step and the Settings row only appear with two complete guides.
The choice changes pictures and a few words (i18next `context`, e.g. the Coach's face care suggestion), never the
workouts, and it isn't sent to the Worker.

## The look
Graphite and steel with the muscle red of the drawings (`constants/theme/themes/forge.ts`), plus the brand gradient
(`primary` → `primaryEnd`) on the main button, the timer ring and the week strip, soft card shadows (`boxShadow`,
`tokens.elevation`; a hairline edge in light, a border in dark) and **Anton** (SIL OFL, `assets/fonts/`, loaded before the
splash hides) for headlines and big numbers: `AppText variant="brand"`, in capitals, as in the store screenshots.
Anton is taller than the `lineHeight` we give it (fontSize + 6) and iOS cuts the top of a short line, so `AppText` adds
the missing room on top as padding and takes it back as a negative margin: set fontSize and lineHeight as designed.
A text that may shrink (`adjustsFontSizeToFit`) must be an `AppText` too: iOS shrinks it to 4 points when its box is a hair
lower than its line, so `AppText` makes the line 0.02 points lower (`utils/fitLine.ts`). iOS ignores `minimumFontScale`.
Gradients are drawn with react-native-svg (`components/ui/Gradient.tsx`): React Native has no CSS gradients. A fade
uses a see-through theme color (`plateFade`); `Gradient` moves its alpha into `stopOpacity`, because on the iPhone the
alpha inside a stop color is ignored. The web preview draws both right, so check a new fade in the Simulator. Text on a
drawing's white plate uses `onPlate` / `onPlateMuted` (the plate is white in both themes).

**Today** (`app/(tabs)/index.tsx`): greeting and streak, this week (`WeekStrip`, the region's first weekday) with this
month folded under it (`MonthToggle` "October 2026 ⌄" opens `MonthCard`: the Progress month, days with a workout
filled; a day opens Progress), today's workout as the hero (`TodayCard`: "Week 6 · Day 3", which opens this week, and the week's step, the face
map with the areas the day works lit and slowly breathing, cropped to frame them; tap an area to open it in the library)
and three stat cards. The streak badge and the stat cards are buttons that open the Progress tab, where those numbers
come from (VoiceOver: "Opens the Progress tab."). The Coach stays the floating button
(`AskBubble`, now on the brand gradient): one way in, as before.

## The face map
`constants/faceMap.ts`: eight areas (forehead, temples, eyes, cheeks, lips, jaw, chin, neck), which muscle lies in
which (`MUSCLE_AREA`), and from that which exercises work each area. The pictures come from the drawings
(`videos/tools/facemap.py`, docs/images.md): per guide a grey face and one red layer per area, cut to its box, with each
area's outline in `areas.json`. `components/faceMap/FaceMap.tsx` stacks them (Reanimated fades; `mixBlendMode` doesn't
work on iOS, so the red is baked into each layer) and turns a tap into an area with `services/faceMap/hit.ts` (pure,
tested: inside an outline, the smallest wins; a near miss still counts). Used on Today (the day's areas) and as the
Exercises tab, the library: tap an area or its chip to see its muscles, a short note and its exercises. The tab has no
list by program next to it: four of the five programs are face areas under another name, so it showed the same
exercises twice, grouped a little differently (the massage ones are in their areas: jaw, neck, forehead, temples). The
programs stay the user's focus (onboarding, Settings, Today's workout). No photo of the user is taken or analysed: the
face is the app's own drawing.

## Progress calendar (Week / Month / Year)
The Mon–Sun calendar lives on the Progress tab, separate from the weeks: the weeks say how far you are, the calendar
says when you trained. `services/progress/calendar.ts` (pure, tested) does the maths: week start from the iPhone's region
settings (`hooks/useFirstWeekday.ts`, expo-localization; Monday when unknown), month grids, per-day and per-period totals,
paging (never into the future, never before the first workout). `hooks/useProgressCalendar.ts` feeds
`components/progress/` (`WeekBars`, `MonthCalendar`, `YearMonths`, `PeriodHeader`). The calendar opens on Month: tap a day to see its workouts.
Year: 12 small months like Elowa's Year view, a red dot on every training day and the number of training days per month;
tap a month to open it. No calendar library (Elowa uses react-native-calendars for its scrolling month list; FaceRep's
calendar sits inside the scrolling Progress page, so it pages with ‹ › instead).

**History** (under the calendar, and the day tapped in Month): each saved workout as a row with its date, exercises,
minutes and reps (`components/progress/SessionRow.tsx`). Tap one to see what was done, one open at a time as on the week
page: each exercise with the reps it did and a check (tap one for its page; a Premium one shows locked without
Premium). The reps come from `session_exercises.reps`, read with each workout as "id:reps" so they can't come apart
from their exercise (`services/progress/sessionRows.ts`, tested); the hold isn't saved, so it isn't shown.

## Floating Coach button (same as Elowa's Ask button)
`components/coach/AskBubble.tsx`, rendered once in the root layout over every main screen (hidden on the Coach itself,
the workout player and the modals). Tap opens the Coach sheet; drag moves it, it snaps to the nearest side and the spot is
remembered (`settings.askButton`: visible, side, y as a 0–1 fraction so it fits any screen). On the first 3 app opens it
wiggles and shows `AskHint` with shortcuts that open the Coach with a question ready (`hooks/useAskHint.ts`: when it shows;
once more after a new face scan, 3 times in all, never again once it was used or closed). **After a face scan** the tip shows
the scan's lowest score ("Start here · Eye squint 78") and its first two shortcuts are about that area ("Plan exercises for my
eyes", "How do I train around my eyes?"); without a scan they are general (`services/chat/askHint.ts`, pure, tested). The Coach
is Premium (docs/premium.md): without it the tip says so, the sheet opens and says so, and Send opens the paywall with the
question kept in the box. Settings → Coach button hides it.
`Screen` keeps `ASK_BUTTON_ROOM` free at the bottom so it never covers the last row. There is no Coach tab: one way in, as in Elowa.

## Reminders
Up to 10 reminders (`settings.reminders`): type (workout, mewing, posture, custom), optional name, 1–6 times a day and
weekdays. `services/reminders/reminders.ts` (pure, tested) checks them and turns them into repeating iOS notifications
(daily, or weekly per weekday), capped at 60 because iOS keeps at most 64 per app; `useReminderSync` reschedules on any
change. Settings → Reminders (`app/reminders.tsx`, editor `app/reminder.tsx`); `hooks/useReminders` saves with the limits
and asks for notification permission when one is turned on. Old saves with one daily reminder become the workout reminder.

**The Coach can propose changes** (Elowa-style): each question sends the reminder list (id, name, type, times, days, on/off).
The Worker gives the main model three tools (`create_reminder`, `update_reminder`, `delete_reminder`, `worker/src/lib/reminders.js`),
checks every call against that list and returns them as `actions`; the fallback model gets no tools. The app checks them again
(`parseChatReply`) and shows `ReminderActionCard`s: nothing changes until the user taps Confirm. Cards live in memory only.

**The Coach can also start a workout.** One more tool (`worker/src/lib/workouts.js`): `suggest_workout` (2–8 exercise ids
to do now, with a short title). The Worker drops unknown ids and anything out of range (an id's number alone, which the
model sometimes sends, is read as that id); no new data is sent for this. `WorkoutActionCard` shows the routine with the
app's own reps and time before Start, which opens the player with those exercises; nothing starts until the user taps
Start. The Coach never saves a workout: a workout is saved when it's finished in the app. Rows of kind `logged` (saved by
an earlier build's Coach) still show a "Logged" tag in the history and count in the weeks. The iPhone keyboard's
dictation mic works in the Coach's text field.

**Chats (History).** The Coach keeps several chats on the iPhone (`chat_messages.chat_id`, migration 3: the one
conversation before it became the first chat) and opens the most recent one. The pencil starts a new chat (saved only with
its first answer); the clock opens `app/coach-history.tsx`: each chat named after its first question, with the time or
date of its last answer. Tap one to go back to it, swipe left or long-press to delete it (VoiceOver: the Delete action), or
Delete all chats. Only the open chat's last turns go with a question. Both buttons wait while an answer is coming; an
answer whose chat was deleted meanwhile is neither shown nor saved. Settings → Delete all data deletes every chat too.


## Languages
Eight languages, bundled in the app (no network loading): see [i18n.md](i18n.md). iOS's per-app language (Settings app →
FaceRep → Language) picks it; Settings → Language in the app opens that page. Voice cues, reminder notifications,
dates and Coach replies follow the same language. `npm run i18n:check` (also in `npm test`) keeps every language's keys
and `{{placeholders}}` in line with English.
