# 027 · Eyes wide, brows still

Script 13 of `reels/scripts-11-15.md` (hook type: try this now, as a challenge), built 13 Dec 2026. Open your eyes
wide without moving your eyebrows; most people's brows go up, and that is the hook. The voice never claims how many
people. About 22.3 s with the estimated voice (the 3, 2, 1 runs 1.4 s past "Try it right now." so there's time to
try), 1080 x 1920, the phonk beat (`page/sound.js`), narrator Puck (Gemini), the 021-024 look.

- **The guy**: the explainer guy from 014-026. `art/01-front.png` (017/019's front picture). No new pictures.
- **Code on the picture**, never a drawn face: the scan sweep and face points (`page/scanfx/`); his brows rise with
  `page/hunter/warp.js` `brows` (017's); his eyes open wide with the new `warp.js` `open` amount (below); lock-on rings,
  lid brackets and forehead creases from `page/hunter/marks.js`; brow brackets and the two fingertip dots are drawn
  here, on top. No hand is drawn.

## Shared code: `page/hunter/warp.js` gets `open`

`warped(img, { brows, lids, squint, open })`. `open` 0 is rest, 1 is eyes wide: the band above each upper lid
(y 534-584 in `01-front`, x eye ± 88) moves up about 8 px, and the band under each lower lid (y 572-616) moves down
about 3 px. Only his own pixels move; the brows stay still. With `open` 0 the output is the same as before (the lids
step now copies the canvas only when it needs to, which gives the same pixels). The reel never uses `brows` and `open`
together (the open band starts at y 534, just under the brows). A numpy preview in the cloud showed the eyes clearly
wider at 8 px with the brows unchanged; at 10 px the pupils stretch, so 8 it is.

**Fallback if the stills show it doesn't read** (script 13 allows one new picture): make `art/02-wide.png` and draw it
in the `wide` and `fingertip` shots in place of `warped(..., { open })`:

> Slightly cartoonish, soft-lit digital illustration of a young man in his early twenties with curly dark hair and a
> short fade, wearing a plain black crew-neck tee, against a plain pale blue background. Head and shoulders, centred,
> vertical 9:16 portrait, no text, no hands anywhere in the picture. Pose: facing the camera straight on, the same
> framing as a passport photo; his eyes opened as wide as they go, the whites showing above the irises; his eyebrows
> level and relaxed, the forehead smooth with no lines; lips closed and relaxed.

## Shots

| Time | Shot | On screen | Narrator |
|---|---|---|---|
| 0-3.3 | hook | Cover: close on his eyes, the scanner bar running down with the X-ray above it; EYES WIDE. (yellow), BROWS STILL. (white). The X-ray fades to the photo, the face points join, and on "eyebrows" cyan brackets snap onto his brows; tag BROWS: LOCKED. | Open your eyes wide without moving your eyebrows. |
| 3.3-6.0 | tryIt | Rings lock onto his eyes; a 3, 2, 1 dial beside TRY IT with a tick on each count; RIGHT NOW. The beat drops out for the count. | Try it right now. |
| 6.0-9.8 | browsUp | Wider; on "brows" his brows rise (his own pixels), the forehead creases turn red, the brow brackets turn red. BROWS WENT UP? (red box); tag FOREHEAD DOING THE WORK. | Did your brows go up? That's your forehead doing the work. |
| 9.8-15.0 | wide | His brows settle back, then on "wide" his eyes open wide (warp.js `open`), the lid brackets glow cyan, the brow brackets stay cyan and still. WIDE EYES; tags FOREHEAD STILL, then LIFTS YOUR EYELIDS. | Eyes wide, forehead still. Wide Eyes trains the muscles that lift your eyelids. |
| 15.0-17.6 | fingertip | Eyes still wide; on "fingertip" two small cyan dots sit on his brows with yellow rings pulsing out. STUCK?, FINGERTIP ON EACH BROW. | Stuck? Rest a fingertip on each brow. |
| 17.6-22.3 | card | 021's end card with his front picture soft behind: ON THE APP STORE, the store card; EYES PROGRAM on "eyes". The last 0.3 s fade into the cover. | It's in FaceRep's eyes program. Comment if you got it. |

The times follow the estimated voice; the Mac measures the real take and the shots move with it.

## Facts (from `reels/scripts-11-15.md`, checked against the app)

| Exercise | Program | Muscles | App words |
|---|---|---|---|
| Wide Eyes | Eyes | the eyelid lifters | Cue: "Open your eyes as wide as you can without lifting your eyebrows." First step: "Rest a fingertip lightly on each eyebrow if it helps you keep your forehead still." |

- "Wide Eyes trains the muscles that lift your eyelids" is the app's own claim (it trains the eyelids); no result,
  no promise, no rating, nothing free, no price.
- The script's 3, 2, 1 "ring around his eyes" is the lock-on rings around his eyes plus a 3, 2, 1 dial beside the
  title (the dial keeps the number off his face).

## Voice and rendering (on the Mac)

`voice.json`: narrator Puck, 021's style line adapted to this reel; the text is exactly the script's Voice column.
`WORDS` in `reel.js` are estimates. On the Mac, from the repo root:

    node --env-file=../.env reels/voice.mjs reels/027-wide-eyes
    node reels/words.mjs reels/027-wide-eyes

then paste the printed lines over `WORDS`, and render:

    node reels/render.mjs reels/027-wide-eyes --stills

Checked in the cloud with `node reels/check.mjs reels/027-wide-eyes` (every frame on a mock canvas: no errors, no
NaN, no text box on his eyes, brows or mouth, nothing below y 1600 or in the right 140 px below y 1100, the cover's
words inside y 280-1640). It can't see the pictures: the stills are the real check, above all the eyes-open stills
(`wide` shot, about 10.6 s and 14.6 s).

The finished video: `all-reels-for-gdrive/36 Wide eyes.mp4`.

## Post text

Instagram (Reel):
Open your eyes wide without moving your eyebrows. Harder than it sounds 👀 Wide Eyes is in FaceRep's eyes program.
#looksmax #huntereyes #faceworkout #facerep
Turn the AI label on (AI pictures and AI voice).

YouTube (Short):
Eyes wide, brows still. Harder than it sounds #shorts
Wide Eyes is in FaceRep's eyes program, on the App Store. Comment if you got it.
#looksmax #huntereyes #facerep #shorts
Altered or synthetic content: No (an illustrated guy, not a real person, place or event).

TikTok:
Open your eyes wide without moving your eyebrows 👀 Comment if you got it. FaceRep is on the App Store.
#looksmax #huntereyes #facerep
AI-generated content: On (AI pictures and AI voice).
