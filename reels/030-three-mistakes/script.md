# 030 · 3 looksmax mistakes

A tips reel (hook type: countdown 3-2-1), written 14 Dec 2026: three mistakes people make with looksmax face
exercises, each fixed in the app's own words, building to number one, the one that matters most, because it's about
not getting hurt. 23.1 s with the real voice (65 words; about 25.5 s was the estimate), 1080 x 1920, the phonk
beat (`page/sound.js`), narrator Puck (Gemini). Voice made and rendered on the Mac on 15 Dec (see the end of this
file); in Drive as `39 Three mistakes` (after 029's 38).

## The look: Brody, drawn in code, no AI pictures

The owner's calls (14 Dec): no AI pictures, and the person is Brody, 004-day-30's code-drawn bust (`page/bust`:
spiky blond hair, grey hoodie; 004 shows him at 0:06, "HOW IT STARTED"). That goes against two rulebook defaults,
rule 13 (the guy in every reel) and rule 18 (people are never drawn in code); the owner's word comes first (README).

**His face's shape never changes.** Every drawing of him is `brody()` with `k: 0` (`BRO` in `reel.js`, applied last
so nothing can override it), the round day-1 face, from the cover to the end card. Only his expression moves (brows,
eyes, mouth) and the marks drawn on top of him: no before and after, no jaw that gets sharper.

Each mistake is a **WRONG** beat that snaps to a **RIGHT** beat:
- WRONG: a hot backdrop (orange to red), rays, Brody straining and shaking, red marks, a red WRONG stamp top left
  with a ✕ badge, the mistake's words in a red box;
- RIGHT: on the fix's word a punch-in and a white flash, a cool backdrop (mint to blue), Brody calm, cyan marks, a
  cyan RIGHT stamp with a ✓ badge, the app's words in a cyan box.

What's drawn, all in code:

| What | From |
|---|---|
| Brody (k 0, hoodie), and his faces: high brows (new `high` mood), wide or closed eyes, clenched teeth, an O mouth, a smile | `page/bust` (`brody`, `place`); `high` added to `MOODS` in `page/bust/features.js` |
| Strain marks: red flush, the anger mark, sweat drops | new overlays in `reel.js` (bust units); `sweat` from `page/cast/stage.js` |
| Backdrops with rays (hot, cool, pop, warm, dark red) | `backdrop`, `rays` (`page/cast/stage.js`) |
| The scan on the cover: dots and lines on his face, the scan line running down | new dot mesh in bust units; `scanLine` (`page/explain.js`) |
| The mouth X-ray: a lifted-out lens with the tongue, roof and teeth, a white leader from his mouth | `lens` (`page/scanfx/lens.js`), `mouthInside` (`page/kit/mouth.js`), 021's profile points (the picture is never shown) |
| Arrows, brackets and fingertip dots on his brows, cyan lids | new overlays in `reel.js` |
| The masseters, hot red or soft yellow | `muscle` (`page/scanfx/muscle.js`) |
| Strength meter (100% red, 50% cyan) | new in `reel.js` (021's idea) |
| Rep (the app icon with arms and legs) jumping in the app shot | `repStand` (`page/cast/stage.js`) |
| Number cards (card 1 dark) | 020's `numberCard` (`page/signs/marks.js`) |
| Stamps, CLICK! burst, SKIP IT button | new in `reel.js`; words by `slamWords` (`page/kit/titles.js`) |
| Chips, captions, store card, end card | `page/explain.js`, `page/kit/` (`endCard` gets a canvas of Brody, k 0, smiling) |
| The app icon | `reels/assets/icon.png`, which `brand/logo.mjs` draws in code |

No app screens are used: they hold the app's exercise drawings.

## Shots

| Time | Shot | On screen | Narrator |
|---|---|---|---|
| 0-3.3 | hook | Cover: purple-to-pink pop backdrop with rays. Brody, brows shot up, eyes wide, teeth clenched, red flush and the anger mark, shaking. The scan's dots and lines cover his face and the scan line runs down him (under a second). Three red ✕ badges pop on a brow, his mouth and his jaw corner. The icon with FACEREP SCAN. 3 LOOKSMAX (yellow), MISTAKES (white). On "Number one" a red box #1 MATTERS MOST. | Three looksmax mistakes. Number one matters most. |
| 3.3-3.8 | card3 | Number card: 3, MEWING TOO HARD. | Three: |
| 3.8-7.6 | mewing | Hot backdrop. Brody (left) strains: angry brows, flush, anger mark, sweat, shaking; WRONG. The lifted-out X-ray lens (right) shows his tongue red and shoving, arrows into the roof: HARD PRESS. On "resting" the snap: cool backdrop, Brody calm, RIGHT, the whole tongue settles and its edge glows cyan: RESTING POSITION, then LIGHT + EVEN. Chip MEWING · TONGUE POSTURE. | mewing too hard. It's a resting position, not a hard press. |
| 7.6-8.1 | card2 | Number card: 2, BROWS UP ON WIDE EYES. | Two: |
| 8.1-11.4 | eyes | Close on Brody's eyes. WIDE EYES. On "lifting" the hot backdrop: his brows shoot up (`high`), mouth O, red arrows up and red brackets lifted off the brows, WRONG, FOREHEAD DOING THE WORK, chip FRONTALIS. On "Keep" the snap: cool, brows back down, cyan brackets lock on, RIGHT, two fingertip dots on the brows, FINGERTIP ON EACH BROW (no hand drawn, as in 027); on "still" the lids glow cyan: BROWS STILL, EYES WIDE, chip WIDE EYES · UPPER EYELIDS. A 0.4 s hold after the line. | lifting your brows on Wide Eyes. Keep your forehead still. |
| 11.4-12.9 | app | Pop backdrop. Rep jumps in, the scan line sweeps over him (rulebook rule 4), FACEREP slams. Three rows: ✓ MEWING, ✓ WIDE EYES and a dark #1 ?, so the loop stays open (a question mark, never a lock: a lock reads as Premium). The icon with FACEREP SCAN. | All three are in FaceRep. |
| 12.9-13.8 | card1 | Number card (dark): 1, CLENCHING FULL FORCE. | And number one: |
| 13.8-16.6 | clench | Hot backdrop. JAW CLENCH; the masseters drawn on his face. On "full" the frame jolts: teeth clenched, flush, anger mark, sweat, hard shaking, the masseters bunch hot red, the meter slams to 100% red: WRONG, FULL FORCE. On "half" the snap: cool, lips closed, calm, the meter drops to 50% cyan: RIGHT, ABOUT HALF YOUR STRENGTH. Chip JAW CLENCH · MASSETER. | clenching full force. Use about half your strength. |
| 16.6-21.0 | pain | Warm backdrop, the masseters glow soft yellow: RIGHT, LIGHT BURN: FINE. On "Pain" the frame jolts and goes dark red: eyes shut, teeth clenched, the joint in front of the ear flashes red with bolts, WRONG, PAIN: NOT FINE, a record scratch and the beat stops. JAW HURTS? (red box); on "clicks" a CLICK! burst. On "Skip" the beat comes back: cool, Brody smiles, the SKIP IT ▶▶| button slams. Chip JAW PROBLEM? ASK A DOCTOR OR DENTIST. | A light burn is fine. Pain is not. Jaw hurts or clicks? Skip it. |
| 21.0-23.1 | card | 021's end card: the pale blue studio, Brody soft behind (k 0, smiling), ON THE APP STORE, the store card; WHICH ONE WERE YOU MAKING? slams on "Which". A 1.4 s hold after the last word, then the last 0.3 s fade into the cover. | Which one were you making? |

The times are the real voice's (reels/words.mjs, 15 Dec); the shots hang on the words, so they moved with it. Each number card cuts to its shot on the mistake's first word (a beat), never on a fade.

Captions: 2-3 words, one yellow keyword, each ending at the next cut (`endAtCuts`), from "Three:" on; the cover title
says the first line (the chunks are in `reel.js`).

Something changes every 1.5 to 2 s: a cut, a WRONG to RIGHT snap, a stamp, a chip, the scan.

Safe zones: captions above y 1600, the right 140 px clear below y 1100, the cover's words between y 280 and 1640
(`check.mjs`: no warnings).

Sound: a hit on the cover, each number card and each WRONG (hard press, lifting, full force), and on SKIP IT; a whoosh
into every other cut; a ding on each RIGHT, on the icon, the two ✓ rows, the light burn and the store card; a tick on
CLICK!; a record scratch on "Pain is not", with the beat quiet until "Skip it".

## Preview

A rough preview without the voice (the Gemini key is only on the Mac) can be made in a cloud session with
`node reels/render.mjs reels/030-three-mistakes --ffmpeg` (Playwright's Chromium and the installed ffmpeg; `out/` is
not committed). `reels/preview/` needs cairocffi, which a cloud session may not have.

## Word count

| Line | Words |
|---|---|
| n-1 Three looksmax mistakes. Number one matters most. | 7 |
| n-2 Three: mewing too hard. It's a resting position, not a hard press. | 12 |
| n-3 Two: lifting your brows on Wide Eyes. Keep your forehead still. | 11 |
| n-4 All three are in FaceRep. | 5 |
| n-5 And number one: clenching full force. Use about half your strength. | 11 |
| n-6 A light burn is fine. Pain is not. Jaw hurts or clicks? Skip it. | 14 |
| n-7 Which one were you making? | 5 |
| Total | 65 |

At 3 words a second that's about 22 s of voice, about 25 s with the cards and the hold. Measured Puck takes ran 2.3 to
3.1 words a second; at 2.6 it's about 27.5 s, still under 30.

## Facts (from the app)

| Mistake | Exercise | Program | Muscle (app label) | App's words |
|---|---|---|---|---|
| 3: mewing too hard | Mewing (`04-mewing`) | Jawline | Tongue posture | Cue: "Rest your whole tongue gently on the roof of your mouth, back part included." Step: "Keep the contact light and even: this is a resting position, not a hard press." Hold 20 s, 4 reps. |
| 2: brows up on Wide Eyes | Wide Eyes (`16-wide-eyes`) | Eyes | Upper eyelids | Cue: "Open your eyes as wide as you can without lifting your eyebrows." Step: "Rest a fingertip lightly on each eyebrow if it helps you keep your forehead still." |
| 1: clenching full force | Jaw Clench (`01-jaw-clench`) | Jawline | Masseter | Step: "Bite down on your back teeth with about half your strength." Marked jawCaution. |

The words in the pain shot are the app's own:
- onboarding safety: "A light burn in the muscle is fine; pain is not." and "If you have jaw pain, clicking or a jaw
  joint problem (TMJ), skip the jaw clench, jaw jut and lion face, and ask a doctor or dentist first.";
- the exercise page: "Skip this one if you have jaw pain, clicking or a TMJ problem.";
- the jaw area's text: "Go gently, and skip jaw exercises if your jaw hurts or clicks."

"Jaw hurts or clicks? Skip it." is 025's line for the same caution.

Why number one matters most: it's the only one of the three that can hurt. The research notes (`reels/research.md`)
cite experts warning that hard daily jaw training can hurt the jaw joint. The reel only says "pain is not" fine and
"skip it", and makes no medical claim.

Rules checked:
- No promise. Nothing says any move changes the jaw, the bones, the eyes or the face shape, or what anyone will
  look like. The fixes are form ("resting position", "forehead still", "half your strength"), not results.
- No rating. The scan's dots on the cover are decoration, with no score, no rating, no symmetry and no looks words;
  the face scan's numbers and its AI rating aren't mentioned.
- Nothing free and no price. Mewing and Jaw Clench are Premium in the app and Wide Eyes is free; the reel says nothing
  about it, and the #1 chip is a question mark, not a lock.
- No other apps, App Store only. The store card uses `APP_NAME` in `page/kit/base.js` ("FaceRep: Looksmax Face
  Workout", the 1.0.1 name, live since 12 Dec per the rulebook).
- "Number one" and "#1" are places in the countdown, as in 020 and 025, not a rank claim for the app. The app's
  `review:check` flags them in store text, where they would read as "the #1 app"; they never go there.
- Brody does each mistake only under a WRONG stamp, and each one snaps to its fix in the app's words. Full force is
  shown as the mistake, never as the move; the pain beat ends on SKIP IT and the doctor-or-dentist chip.
- His face's shape stays the same all through (k 0): the only changes are his expression and the marks on top.

## Voice

One Gemini request on the Mac. The text is exactly the Narrator column. `voice.json` when the reel is built:

```json
{
  "cast": {
    "narrator": { "voice": "Puck", "style": "A young American guy, about 24, giving a friend quick tips on TikTok about three looksmax mistakes: punchy, confident, a little amused, a fast pace with almost no pauses inside a line. 'Three:' and 'Two:' land crisp, each followed straight away by the mistake. 'All three are in FaceRep.' is quick and light, a teaser. 'And number one:' slows a touch and turns serious: this one matters most. 'A light burn is fine. Pain is not.' is calm and firm, a friend who cares, with a short beat after 'fine'. 'Jaw hurts or clicks? Skip it.' is matter-of-fact. 'Which one were you making?' is relaxed and playful, with a small smile" }
  },
  "lines": [
    { "id": "n-1", "who": "narrator", "text": "Three looksmax mistakes. Number one matters most." },
    { "id": "n-2", "who": "narrator", "text": "Three: mewing too hard. It's a resting position, not a hard press." },
    { "id": "n-3", "who": "narrator", "text": "Two: lifting your brows on Wide Eyes. Keep your forehead still." },
    { "id": "n-4", "who": "narrator", "text": "All three are in FaceRep." },
    { "id": "n-5", "who": "narrator", "text": "And number one: clenching full force. Use about half your strength." },
    { "id": "n-6", "who": "narrator", "text": "A light burn is fine. Pain is not. Jaw hurts or clicks? Skip it." },
    { "id": "n-7", "who": "narrator", "text": "Which one were you making?" }
  ]
}
```

Whisper-check every clip. Listen for "FaceRep" (020's take said "FaceRap") and for the "j" of "Jaw" (029's was soft).
A clip that cuts "Three:" or "Two:" onto the line before gets moved back by hand from the same take, as in 025.

## Post text

Instagram (Reel):
3 looksmax mistakes, and number 1 matters most ⚠️ Mewing too hard, brows up on Wide Eyes, clenching full force. Which
one were you making? 👇 FaceRep is on the App Store.
#looksmax #mewing #jawline #faceworkout #facerep
Turn the AI label on (AI voice). Pin a comment: "Which one were you making: 3, 2 or 1? 👇"

YouTube (Short):
3 looksmax mistakes, and number 1 matters most ⚠️ #shorts
Mewing too hard, brows up on Wide Eyes, and clenching full force: the fixes, in FaceRep's own words. FaceRep is on the
App Store.
#looksmax #mewing #jawline #facerep #shorts
Altered or synthetic content: No (a cartoon drawn in code, not a real person, place or event).

TikTok:
3 looksmax mistakes, and number 1 matters most ⚠️ Which one were you making? FaceRep is on the App Store.
#looksmax #mewing #facerep
AI-generated content: On (AI voice).

## Made on the Mac (15 Dec)

- Voice: one Gemini request (Puck). voice.mjs cut "Skip it." onto the start of n-7 (it took the 0.26 s pause after
  "clicks?" for the line break); n-6 and n-7 were cut again by hand from the same take (narrator-take.wav), at the real
  break after "Skip it." (21.94-22.61 s), with voice.mjs's padding and pause shortening. Whisper then heard every line
  right, "FaceRep" ("face rep") and the "J" of "Jaw" included, in the clips and in the final reel.mp4. Running
  voice.mjs --from on the take would undo the fix.
- WORDS in reel.js: measured by reels/words.mjs. The reel is 23.1 s (sound peak -0.4 dB, average -13.1 dB).
- End card: the question is 888 px wide, and slamWords' 1.35 pop pushed it past both edges of the frame (1199 px) on
  its first frames; it now pops from 1.15 (about x 54-1046 in the first frame).
- Brody in the mewing, clench and pain shots: the captions (y 1507-1593) ran through his chin line and his lower chin
  line (y 1500-1601, measured). He's now a little smaller and higher (JAW: y 1040, s 2.35; MEW: y 1060, s 2.25), so
  both lines stay above the captions even at the punch-in and the shake (checked on the frames of each snap). The
  CLICK! burst follows his jaw joint. The eyes shot is a close-up and keeps its chin under the captions.
- Brody is k 0 in every shot (the same round face from the cover to the end card).
