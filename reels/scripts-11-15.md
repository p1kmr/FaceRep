# FaceRep reels: scripts 11 to 15

13 Dec 2026. These follow scripts 1 to 10 in the owner's Doc "FaceRep reels: rulebook and hook scripts" (scripts 7 to 10
became reels 021 to 024). They use the same rules and the same guy. Every exercise below was checked against the app:
the name, cue, program and muscles come from `app/src/constants/exercises.ts` and
`worker/content/locales/en/exercises.json`.

| Script | Folder | Drive name | Hook type | Words | Length | New pictures |
|---|---|---|---|---|---|---|
| 11 | `025-look-stupid` | 34 Look stupid | countdown 3-2-1 | 64 | about 22 s | 3: cheek puff, O stretch, lion face |
| 12 | `026-pick-your-goal` | 35 Pick your goal | one exercise per goal | 61 | about 21 s | 1: jaw jut (profile) |
| 13 | `027-wide-eyes` | 36 Wide eyes | try this now (challenge) | 53 | about 18 s | 0, or 1 if the warp can't open his eyes |
| 14 | `028-fish-level-2` | 37 Fish level 2 | level up | 56 | about 18 s | 0, or 1: smiling fish |
| 15 | `029-mewing-vs-press` | 38 Mewing vs press | this vs that | 61 | about 21 s | 0 |

The lengths assume about 3 spoken words a second (reels 021 to 024 measured 2.3 to 3.1), plus a hold of 1 to 1.5 s
after the last word before the loop.

These pictures already exist and come first:
- `01-front` (017 and 019);
- `02-straight`, the profile (014);
- the fish face (021's `03-fish-face`, 023's `02-fish`);
- the chin lift and jawline sweep (024).

Code can move his face without a new picture:
- `page/hunter/warp.js` raises his brows and lifts his lower lids;
- 023's `lifted()` makes the cheek lift from `01-front`;
- `page/xray.js` draws the tongue on his profile.

Every new picture is of him with no hands in it.

## Script 11: 3 face exercises that look stupid (about 22 s)

Hook type: countdown. These are funny faces that make people stop scrolling, then what each one trains. Each pose is
on a number card, as in 020. Lion face loads the jaw, so it carries the app's caution.

| Time | Picture and blue scan | On screen | Voice |
|---|---|---|---|
| 0 to 2.5 s | Front picture. The scan sweeps down and three dots pulse on his cheeks, his mouth and his neck. | 3 FACE EXERCISES THAT LOOK STUPID | Three face exercises that look stupid, and what they train. |
| 2.5 to 6 s | Card 3. Cheek puff pose; lenses on both cheeks, and the cheek muscle (buccinator) glows. | #3 CHEEK PUFF | Three: cheek puff. Air in, cheeks round. Cheeks and lips. |
| 6 to 10.5 s | Card 2. O stretch pose; a ring lights up around his mouth. | #2 O STRETCH | Two: O stretch. Long O, lips over your teeth. The ring around your mouth. |
| 10.5 to 15 s | Card 1. Lion face pose; the cheeks (zygomaticus) and the neck (platysma) light up together. | #1 LION FACE | One: lion face. Mouth wide, tongue out, eyes wide. Cheeks and neck at once. |
| 15 to 17 s | The jaw corners go red. | JAW HURTS? SKIP IT | Jaw hurts or clicks? Skip it. |
| 17 to 22 s | App Store card; the last frame fades into the first. | App Store card | All three are in FaceRep. Tag who'd do number one. |

Facts from the app:

| Exercise | Program | Muscles | App cue |
|---|---|---|---|
| Cheek Puff | Cheekbones | buccinator, lips | "Fill your cheeks with air and hold them round." |
| O Stretch | Cheekbones | lips | "Open your mouth into a long O and pull your lips over your teeth." |
| Lion Face | Cheekbones | zygomaticus, platysma | "Open wide, stick your tongue out and widen your eyes." |

Lion Face is marked jawCaution. Its step says "Don't force your jaw open further than is comfortable."

These three pictures are new, all from the front with his face only:
- cheeks puffed round with air and lips closed;
- mouth in a tall O with his lips pulled over his teeth;
- mouth wide open, tongue out toward his chin and eyes wide.

Post text: 3 face exercises that look stupid 😂 Cheek puff, O stretch, lion face, and what each one trains. FaceRep:
Looksmax Face Workout, on the App Store. #looksmax #faceworkout #facerep #shorts

## Script 12: Jawline, cheekbones or eyes? (about 21 s)

Hook type: this exercise is for this. Each goal is one of the app's own program names, so the reel names a program and
an exercise, never a result.

| Time | Picture and blue scan | On screen | Voice |
|---|---|---|---|
| 0 to 2.5 s | Front picture. The scan sweeps and three chips type in: JAWLINE, CHEEKBONES, EYES. | JAWLINE, CHEEKBONES OR EYES? | Jawline, cheekbones or eyes? Here's one exercise for each. |
| 2.5 to 8.5 s | Profile, jaw jut pose; a cyan line runs under his chin and down his neck, then red rings on the jaw corner on "clicks". | JAWLINE: JAW JUT | Jawline: jaw jut. Chin up a little, lower jaw forward. Feel it under your chin. Clicks? Skip it. |
| 8.5 to 12 s | Front; 023's `lifted()` cheek lift, scan dots rise with his cheeks. | CHEEKBONES: CHEEK LIFT | Cheekbones: cheek lift. Closed-lip smile, push your cheeks up. |
| 12 to 17 s | Front; `warp.js` lids, his lower lids lift (017's squinch), lid brackets lock on. | EYES: LOWER LID LIFT | Eyes: lower lid lift. Look up and lift your lower lids, like squinting into the sun. |
| 17 to 21 s | App Store card, with five program chips: JAWLINE, CHEEKBONES, LIPS, EYES, MASSAGE. | App Store card | FaceRep has a program for each. Which one's yours? |

Facts from the app:

| Exercise | Program | Muscles | App words |
|---|---|---|---|
| Jaw Jut | Jawline | platysma, mentalis | Cue: "Push your lower jaw forward and lift your chin slightly." Step: "Slide your lower jaw forward until you feel a stretch under the chin." |
| Cheek Lift | Cheekbones | zygomaticus | "Smile wide with closed lips and lift your cheeks toward your eyes." |
| Lower Lid Lift | Eyes | orbicularis oculi | "Look up and lift your lower eyelids, as if squinting into the sun." |

Jaw Jut is marked jawCaution.

One new picture: his profile, chin tilted up a little and the lower jaw pushed forward. If two tries look like a
deformed jaw, use Tongue Press on `02-straight` with `page/xray.js` instead. The voice line then becomes "Jawline:
tongue press. Push your tongue up behind your top teeth and hum."

Post text: Jawline, cheekbones or eyes? One FaceRep exercise for each. Which one's yours? #looksmax #jawline #facerep
#shorts

## Script 13: Eyes wide, brows still (about 18 s)

Hook type: try this now, as a challenge. Most people's brows go up when they try it, and that is the hook. The voice
never claims a number for how many people.

| Time | Picture and blue scan | On screen | Voice |
|---|---|---|---|
| 0 to 2 s | Front picture, close on his eyes. The scan sweeps and brackets snap on his brows. | EYES WIDE. BROWS STILL. | Open your eyes wide without moving your eyebrows. |
| 2 to 4 s | A 3, 2, 1 ring around his eyes, with ticks. | TRY IT | Try it right now. |
| 4 to 7.5 s | `warp.js` brows 1: his brows rise, the forehead creases from `page/hunter/marks.js` turn red. | BROWS WENT UP? | Did your brows go up? That's your forehead doing the work. |
| 7.5 to 11.5 s | His brows come back down and his eyes open wide; the lids glow cyan and the brow brackets stay still. | WIDE EYES | Eyes wide, forehead still. Wide Eyes trains the muscles that lift your eyelids. |
| 11.5 to 14 s | Two small cyan dots sit on his brows (no hand is drawn). | FINGERTIP ON EACH BROW | Stuck? Rest a fingertip on each brow. |
| 14 to 18 s | App Store card; the last frame fades back to the first. | App Store card | It's in FaceRep's eyes program. Comment if you got it. |

Facts from the app: Wide Eyes is in Eyes and trains the eyelids. Cue: "Open your eyes as wide as you can without lifting
your eyebrows." The app's first step is "Rest a fingertip lightly on each eyebrow if it helps you keep your forehead
still."

Pictures: `01-front` only. The wide-open eyes need a new `open` amount in `warp.js`: rows above the upper lids move up a
little, and only pixels move, as with the brows. If that looks wrong in the stills, make one new picture of him with his
eyes wide open and his brows level.

Post text: Open your eyes wide without moving your eyebrows. Harder than it sounds 👀 Wide Eyes is in FaceRep's eyes
program. #looksmax #huntereyes #facerep #shorts

## Script 14: Fish face, level 2 (about 18 s)

Hook type: level up. Smiling Fish really is fish face plus a smile (the app's first step is "Make a fish face"), so
"level two" is true.

| Time | Picture and blue scan | On screen | Voice |
|---|---|---|---|
| 0 to 2 s | Fish face picture; a LEVEL 2 badge slams on. | FISH FACE, LEVEL 2 | You know fish face. This is level two. |
| 2 to 6 s | Fish face, with lenses on both cheeks; the buccinator pulls in and a hold timer counts to 5. | LEVEL 1: HOLD 5 | Level one: suck your cheeks in, pucker your lips. Hold five. |
| 6 to 10 s | Smiling fish pose; the mouth corners lift and yellow up arrows appear at them. | LEVEL 2: SMILE | Level two: keep the fish face, and smile. Corners up. |
| 10 to 13.5 s | Both muscles glow together: the buccinator inside the cheek and the zygomaticus up to the cheekbone. | 2 MUSCLES AT ONCE | That's two muscles at once: inside your cheeks, and the ones that lift your smile. |
| 13.5 to 18 s | App Store card; the last frame fades back to the fish face. | App Store card | Smiling Fish is in FaceRep. Did you laugh on the first try? |

Facts from the app:

| Exercise | Program | Muscles | App words |
|---|---|---|---|
| Fish Face | Cheekbones | buccinator | Cue: "Suck your cheeks in and pucker your lips." Hold 5 s. |
| Smiling Fish | Cheekbones | buccinator, zygomaticus | Cue: "Make a fish face, then lift the corners of your mouth into a smile." |

The words match 023's line ("the muscles inside your cheeks", "the ones that raise your smile").

Pictures:
- The fish face exists.
- For the smiling fish, first try 023's `lifted()` mouth-corner bend on the fish picture.
- If that doesn't read as a smile, make one new picture from the front: cheeks sucked in, lips puckered, and the
  corners of his mouth pulled up into a smile.

Post text: Fish face, level 2 🐟 Keep the fish face and smile. Did you laugh on the first try? FaceRep: Looksmax Face
Workout, on the App Store. #looksmax #fishface #facerep #shorts

## Script 15: Mewing vs tongue press (about 21 s)

Hook type: this vs that. "Mewing" is this crowd's biggest word, and the reel shows two tongue moves that people mix up.
Both are in the app's Jawline program.

| Time | Picture and blue scan | On screen | Voice |
|---|---|---|---|
| 0 to 2 s | Two copies of the profile side by side, each with the X-ray tongue lens from `page/xray.js`, and a VS between them. | MEWING VS TONGUE PRESS | Mewing and tongue press are not the same thing. |
| 2 to 7.5 s | Left: the whole tongue rises flat to the roof and turns cyan, with a soft glow (no push). A 20 s timer runs sped up. | MEWING: RESTING SPOT | Mewing is a resting spot. Whole tongue on the roof, light and even, lips closed. |
| 7.5 to 12.5 s | Right: only the tip pushes up behind his top teeth (`N_SPOT`). Hum waves come from his throat and a rep counter runs. | TONGUE PRESS: A REP | Tongue press is a rep. Push the front firmly up behind your top teeth, and hum. |
| 12.5 to 15 s | Right: the muscle under his chin tightens (`page/scanfx/muscle.js`) and glows. | UNDER YOUR CHIN | That one you feel under your chin. |
| 15 to 17 s | Both lenses dim and the jaw bone line stays grey. | NEITHER MOVES BONE | Neither one moves bone. |
| 17 to 21 s | App Store card; the last frame fades back to the two lenses. | App Store card | Both are in FaceRep's jawline program. Which were you doing? |

Facts from the app:
- **Mewing.** Cue: "Rest your whole tongue gently on the roof of your mouth, back part included." Step: "Keep the
  contact light and even: this is a resting position, not a hard press." Hold 20 s, 4 reps.
- **Tongue Press.** Cue: "Push the front of your tongue firmly up behind your top teeth and hum." Step: "Hum softly and
  feel the muscles under your chin tighten." Hold 5 s, 10 reps.

The rulebook's research has no evidence that mewing moves adult bone, so the reel says "neither moves bone" and makes
no bone or face-shape claim.

Pictures: `02-straight` only.

Post text: Mewing vs tongue press: not the same thing 👅 Mewing is a resting spot, tongue press is a rep. Both are in
FaceRep. #looksmax #mewing #facerep #shorts
