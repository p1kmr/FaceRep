# 030 · 3 looksmax mistakes

A tips reel (hook type: countdown 3-2-1), written 14 Dec 2026: three mistakes people make with looksmax face
exercises, each fixed in the app's own words, building to number one, the one that matters most, because it's about
not getting hurt. About 25 s with the estimated voice (65 words), 1080 x 1920, the phonk beat (`page/sound.js`),
narrator Puck (Gemini). Script only: no `reel.js`, no voice yet. Drive name when made: `39 Three mistakes` (after
029's 38).

## No AI pictures: everything is drawn in code

The owner asked for this reel with no AI pictures, only code-drawn visuals. That goes against two rulebook
defaults: rule 13 (the guy in every reel) and rule 18 (people are never drawn in code). The README says the owner's
word comes first, so when this reel is built, add a line to the README's rules: "030: no AI pictures, the owner's
call (14 Dec)".

So the reel draws no person. There's no picture of the guy and no code-drawn face standing in for him. It uses
diagrams in the scan look of 021-029 (the darker navy grade and vignette, cyan `#3ED8E4`, yellow `#FFD233`, red
`#FF5A4F`, Anton titles, a white flash on each cut):

| What | From |
|---|---|
| The face as a dot mesh (cover, app moment, end card) | 020's `MESH` points (`page/signs/face.js`) drawn alone with `faceMesh` (`page/signs/marks.js`, "nothing here draws a person"); the picture they were read off is never shown |
| The side view: one thin cyan profile line (forehead, nose, lips, chin, throat) | new: about 12 points read off 014's `02-straight.png`, in its picture pixels so that `page/kit/mouth.js` lines up with it; the picture is never shown |
| The tongue, roof and teeth in an X-ray lens | `mouthInside` (`page/kit/mouth.js`), already pure code |
| The jaw: a grey jaw-bone line (chin, jaw corner, up to the joint in front of the ear) and the masseter | new jaw-bone line in the same picture pixels; the muscle is `page/scanfx/muscle.js` |
| The eyes: both brows, lids and irises as neon lines only, with no skin, plus three forehead lines | the shapes of 017's code eyes (`page/eyes/brows.js` `browLine`, `page/eyes/eye.js` `lids`), stroked as lines; the lids need a new `open` amount (eyes wide, brows still), as 027 added to `warp.js` |
| Number cards | 020's `numberCard` (`page/signs/marks.js`), card 1 dark |
| Strength meter | 021's meter that stops at 50% on "half" |
| Chips, captions, scan line, store card, end card | `page/explain.js`, `page/kit/` (`endCard` takes any canvas as `pic`: give it the dot-mesh face) |
| The app icon | `reels/assets/icon.png`, which `brand/logo.mjs` draws in code |

No app screens are used: they hold the app's exercise drawings, which aren't code-drawn.

## Shots

| Time | Shot | On screen | Narrator |
|---|---|---|---|
| 0-2.8 | hook | Cover: the dot-mesh face on navy, the scan line at its nose and running down, the mesh joining up above it (under a second); tag FACEREP SCAN with the icon. 3 LOOKSMAX (yellow), MISTAKES (white). Three red dots pulse: the mouth, the brows, the jaw corner. On "Number one" a yellow box #1 MATTERS MOST. | Three looksmax mistakes. Number one matters most. |
| 2.8-3.3 | card3 | Number card: 3, MEWING TOO HARD. | Three: |
| 3.3-7.3 | mewing | The cyan profile line, close on the mouth; a big X-ray lens with the tongue up and red, pushing, short red arrows shoving into the roof, a small shake. ✕ HARD PRESS (red). On "resting position" the shake stops, the whole tongue settles flat and the edge turns cyan with one even glow along its length: ✓ RESTING POSITION, then LIGHT + EVEN. Chip MEWING · TONGUE POSTURE. | mewing too hard. It's a resting position, not a hard press. |
| 7.3-7.8 | card2 | Number card: 2, BROWS UP ON WIDE EYES. | Two: |
| 7.8-11.4 | eyes | The eye lines, close. On "lifting" both brows shoot up, three forehead lines draw on in red: ✕ FOREHEAD DOING THE WORK, chip FRONTALIS. On "still" the brows drop back and cyan brackets lock onto them; then the upper lids open wide (`open`), the lid lines glow cyan: ✓ BROWS STILL, EYES WIDE, chip WIDE EYES · UPPER EYELIDS. Two small cyan dots sit on the brows: FINGERTIP ON EACH BROW (no hand drawn, as in 027). | lifting your brows on Wide Eyes. Keep your forehead still. |
| 11.4-13.3 | app | The dot-mesh face again, the scan line sweeps once more (rulebook rule 4). The icon pops big with FACEREP; three chips under it: ✓ MEWING, ✓ WIDE EYES and a dark one, #1 ?, so the loop stays open (a question mark, never a lock: a lock reads as Premium). | All three are in FaceRep. |
| 13.3-14.2 | card1 | Number card (dark): 1, CLENCHING FULL FORCE. | And number one: |
| 14.2-17.2 | clench | The profile line, wider: the grey jaw-bone line and the masseter from cheekbone to jaw corner. On "full force" the muscle bunches hot red and shakes, the meter slams to 100% in red: ✕ FULL FORCE. On "half" the meter drops to 50% and turns cyan, the muscle eases: ✓ ABOUT HALF YOUR STRENGTH. Chip JAW CLENCH · MASSETER. | clenching full force. Use about half your strength. |
| 17.2-22.0 | pain | The same jaw. "A light burn is fine": the muscle glows soft yellow, ✓ LIGHT BURN. "Pain is not": the joint in front of the ear flashes red with rings, ✕ PAIN, a record scratch and the beat stops. "Jaw hurts or clicks?": JAW HURTS? (025's red box). "Skip it": SKIP IT slams and the beat comes back. Small chip: JAW PROBLEM? ASK A DOCTOR OR DENTIST. | A light burn is fine. Pain is not. Jaw hurts or clicks? Skip it. |
| 22.0-25.0 | card | 021's end card: the pale blue studio, the dot-mesh face soft behind, ON THE APP STORE, the store card; WHICH ONE WERE YOU MAKING? slams on "Which". A 1.4 s hold after the last word, then the last 0.3 s fade into the cover (same mesh, same scan line spot). | Which one were you making? |

The times follow the estimated voice (about 3 words a second, and a beat on each number card). The Mac measures the
real take and the shots move with it. Each number card cuts to its shot on the mistake's first word (a beat), never on a fade.

Captions: 2-3 words, one yellow keyword, each ending at the next cut (`endAtCuts`), from "Three:" on; the cover title
says the first line. Suggested chunks: *Mewing* too hard / a *resting* position / not a *hard* press; lifting your
*brows* / on *Wide Eyes* / keep your forehead *still*; All three are / in *FaceRep*; clenching *full force* / about
*half* / your strength; a light *burn* / is fine / *Pain* is not / Jaw *hurts* / or *clicks*? / *Skip* it; Which one /
were you *making*?

Something changes every 1.5 to 2 s: a cut, a ✕ or ✓ chip, a stamp, the scan.

Safe zones: captions above y 1600, the right 140 px clear below y 1100, the cover's words between y 280 and 1640.

Sound: a hit on each number card and under each red ✕; a whoosh into every other cut; a ding on each cyan ✓, on the
icon and on the store card; a record scratch on "Pain is not", with the beat quiet until "Skip it".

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
- the face map: "Go gently, and skip jaw exercises if your jaw hurts or clicks."

"Jaw hurts or clicks? Skip it." is 025's line for the same caution.

Why number one matters most: it's the only one of the three that can hurt. The research notes (`reels/research.md`)
cite experts warning that hard daily jaw training can hurt the jaw joint. The reel only says "pain is not" fine and
"skip it", and makes no medical claim.

Rules checked:
- No promise. Nothing says any move changes the jaw, the bones, the eyes or the face shape, or what anyone will
  look like. The fixes are form ("resting position", "forehead still", "half your strength"), not results.
- No rating. The dot mesh is decoration, with no score, no rating, no symmetry and no looks words; the face scan and
  its AI rating aren't mentioned.
- Nothing free and no price. Mewing and Jaw Clench are Premium in the app and Wide Eyes is free; the reel says nothing
  about it, and the #1 chip is a question mark, not a lock.
- No other apps, App Store only. The store card uses `APP_NAME` in `page/kit/base.js` ("FaceRep: Looksmax Face
  Workout", the 1.0.1 name, live since 12 Dec per the rulebook).
- "Number one" and "#1" are the countdown's places, as in 020 and 025, not a rank claim for the app. The app's
  `review:check` flags "#1" and "number one" in store text, so keep them out of the post text's App Store words.
- Safe moments only: nobody is shown doing anything, so there's no setting to get wrong.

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
Altered or synthetic content: No (drawn diagrams, not a real person, place or event).

TikTok:
3 looksmax mistakes, and number 1 matters most ⚠️ Which one were you making? FaceRep is on the App Store.
#looksmax #mewing #facerep
AI-generated content: On (AI voice).
