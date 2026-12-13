# 026 · Jawline, cheekbones or eyes?

Script 12 of `reels/scripts-11-15.md` (hook type: this exercise is for this), built 13 Dec 2026. One FaceRep exercise
for each of three of the app's own programs, then the App Store card with all five program names. Each goal is a
program name, so the reel names a program and an exercise, never a result. About 23.3 s with the estimated voice,
1080 x 1920, the phonk beat (`page/sound.js`), narrator Puck (Gemini), the 021-024 look.

- **The guy**: the explainer guy from 014-024. `art/01-front.png` (017/019's front picture) and
  `art/02-straight.png` (014's profile). No new pictures.
- **Code on the pictures**, never a drawn face: the scan sweep and face points (`page/scanfx/`), the mouth X-ray lens
  (`page/kit.js`, 021's), the cheek lift (023's `lifted()`, now `page/kit.js`; his own pixels moved), the lower lids
  (`page/hunter/warp.js` `lids`, 017's squinch; his own pixels moved), lock-on rings and lid chevrons
  (`page/hunter/marks.js`).

## Fallback used: Tongue Press instead of Jaw Jut

The script's jawline move is Jaw Jut, which needs one new profile picture (chin up a little, lower jaw forward).
Figma's image tool refused on 13 Dec (no AI credits until 14 Dec 00:00 UTC), so the reel uses the script's own
fallback: Tongue Press on `02-straight` with the mouth X-ray, and the voice line "Jawline: tongue press. Push your
tongue up behind your top teeth and hum." Tongue Press isn't marked jawCaution in the app, so this version has no
"Clicks? Skip it." line. If the Jaw Jut picture is made later, the prompt to use is:

> Slightly cartoonish, soft-lit digital illustration of a young man in his early twenties with curly dark hair and a
> short fade, wearing a plain black crew-neck tee, against a plain pale blue background. Head and shoulders, centred,
> vertical 9:16 portrait, no text, no hands anywhere in the picture. Pose: strict side profile facing right; his chin
> tilted up a little and his lower jaw slid forward so the bottom lip sits just ahead of the top lip; lips closed and
> relaxed; eyes open looking ahead; the skin under his chin and down his neck gently stretched.

and the jawline shot and voice line go back to the script's (with "Clicks? Skip it.").

## Shots

| Time | Shot | On screen | Narrator |
|---|---|---|---|
| 0-4 | hook | Cover: his front picture with the scanner bar at his nose, the X-ray above it; JAWLINE, CHEEKBONES (yellow), OR EYES? (white). The bar runs down, the X-ray fades to the photo, the face points join. JAWLINE, CHEEKBONES and EYES type in as chips, each with a dashed leader to his jaw, cheekbone and eye. ONE MOVE EACH types in. | Jawline, cheekbones or eyes? Here's one exercise for each. |
| 4-9 | jawline | His profile with the mouth X-ray: the front of his tongue goes up behind his top teeth and glows yellow; on "hum" sound waves come from his throat. JAWLINE, TONGUE PRESS; tags FRONT OF TONGUE, BEHIND TOP TEETH, AND HUM. | Jawline: tongue press. Push your tongue up behind your top teeth and hum. |
| 9-13.2 | cheeks | His front picture; on "smile" his cheeks lift into a closed-lip smile (023's lift), a lens on each cheek with the zygomaticus shortening, the face points riding up. CHEEKBONES, CHEEK LIFT; tags ZYGOMATICUS, CLOSED-LIP SMILE then CHEEKS UP. | Cheekbones: cheek lift. Closed-lip smile, push your cheeks up. |
| 13.2-18.8 | eyes | Close on his eyes; rings lock on, then on "lift" his lower lids lift (017's squinch) and cyan chevrons rise under them. EYES, LOWER LID LIFT; tags LOOK UP, LOWER LIDS UP, SQUINT INTO THE SUN. | Eyes: lower lid lift. Look up and lift your lower lids, like squinting into the sun. |
| 18.8-23.3 | card | 021's end card with his front picture soft behind: ON THE APP STORE, the store card, and the five programs JAWLINE, CHEEKBONES, LIPS, EYES, MASSAGE popping in; on "Which one's yours?" a yellow highlight hops along them. The last 0.3 s fade into the cover. | FaceRep has a program for each. Which one's yours? |

The times follow the estimated voice; the Mac measures the real take and the shots move with it.

## Facts (from `reels/scripts-11-15.md`, checked against the app)

| Exercise | Program | Muscles | App words |
|---|---|---|---|
| Tongue Press | Jawline | under the chin | Cue: "Push the front of your tongue firmly up behind your top teeth and hum." |
| Cheek Lift | Cheekbones | zygomaticus | "Smile wide with closed lips and lift your cheeks toward your eyes." |
| Lower Lid Lift | Eyes | orbicularis oculi | "Look up and lift your lower eyelids, as if squinting into the sun." |

- The five program names on the card are the app's: Jawline, Cheekbones, Lips, Eyes, Massage.
- The picture can't show "look up" (his eyes are drawn looking ahead), so a LOOK UP tag says it; the lids really do
  lift (his own pixels).
- No promise, no result words, no bone or face-shape claim, no rating, nothing free, no price.

## Voice and rendering (on the Mac)

`voice.json`: narrator Puck, 021's style line adapted to this reel; the text is the script's Voice column with the
fallback's jawline line. `WORDS` in `reel.js` are estimates. On the Mac, from the repo root:

    node --env-file=../.env reels/voice.mjs reels/026-pick-your-goal
    node reels/words.mjs reels/026-pick-your-goal

then paste the printed lines over `WORDS`, and render:

    node reels/render.mjs reels/026-pick-your-goal --stills

Checked in the cloud with `node reels/check.mjs reels/026-pick-your-goal` (every frame on a mock canvas: no errors,
no NaN, no text box on his eyes, brows or mouth, nothing below y 1600 or in the right 140 px below y 1100, the cover's
words inside y 280-1640). It can't see the pictures: the stills are the real check.

The finished video: `all-reels-for-gdrive/35 Pick your goal.mp4`.

## Post text

Instagram (Reel):
Jawline, cheekbones or eyes? One FaceRep exercise for each 👇 Which one's yours?
#looksmax #jawline #faceworkout #facerep
Turn the AI label on (AI pictures and AI voice).

YouTube (Short):
Jawline, cheekbones or eyes? One exercise for each #shorts
Tongue press, cheek lift and lower lid lift. FaceRep has a program for each, on the App Store.
#looksmax #jawline #facerep #shorts
Altered or synthetic content: No (an illustrated guy, not a real person, place or event).

TikTok:
Jawline, cheekbones or eyes? One exercise for each. Which one's yours? FaceRep is on the App Store.
#looksmax #jawline #facerep
AI-generated content: On (AI pictures and AI voice).
