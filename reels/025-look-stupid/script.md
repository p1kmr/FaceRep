# 025 · 3 face exercises that look stupid

Script 11 of `reels/scripts-11-15.md` (hook type: countdown 3-2-1), built 13 Dec 2026. Three funny-looking FaceRep
exercises on 020's number cards, then what each one trains; Lion Face loads the jaw, so it carries the app's caution.
About 25.3 s with the estimated voice, 1080 x 1920, the phonk beat (`page/sound.js`), narrator Puck (Gemini), the
021-024 look.

**This reel can't render yet: it needs three new pictures.** Figma's image tool refused on 13 Dec (no AI credits until
14 Dec 00:00 UTC), and none of the three poses can be made by moving his own pixels (a tongue sticking out, a tall O
and puffed cheeks aren't in any picture). The code, voice, captions and timing are done; the pictures and their points
are what's left.

- **The guy**: the explainer guy from 014-028. `art/01-front.png` (017/019's front picture) for the cover and the jaw
  caution. New: `art/03-cheek-puff.png`, `art/04-o-stretch.png`, `art/05-lion-face.png`.
- **Code on the pictures**, never a drawn face: the scan sweep and face points (`page/scanfx/`), 020's number cards
  (`page/signs/marks.js` `numberCard`), X-ray lenses with the buccinator, zygomaticus and platysma
  (`page/scanfx/lens.js`, `muscle.js`), a ring of light round his mouth, red pulses at his jaw corners.

## The three new pictures (exact prompts)

Same description as every reel picture, from the front, his face only, no hands:

`art/03-cheek-puff.png`:

> Slightly cartoonish, soft-lit digital illustration of a young man in his early twenties with curly dark hair and a
> short fade, wearing a plain black crew-neck tee, against a plain pale blue background. Head and shoulders, centred,
> vertical 9:16 portrait, no text, no hands anywhere in the picture. Pose: facing the camera straight on, the same
> framing as a passport photo; both cheeks puffed out round with air, lips pressed closed; eyes open looking at the
> camera.

`art/04-o-stretch.png`:

> Slightly cartoonish, soft-lit digital illustration of a young man in his early twenties with curly dark hair and a
> short fade, wearing a plain black crew-neck tee, against a plain pale blue background. Head and shoulders, centred,
> vertical 9:16 portrait, no text, no hands anywhere in the picture. Pose: facing the camera straight on, the same
> framing as a passport photo; his mouth open in a tall, long O with his lips pulled in over his teeth so no teeth
> show; eyes open looking at the camera, eyebrows relaxed.

`art/05-lion-face.png`:

> Slightly cartoonish, soft-lit digital illustration of a young man in his early twenties with curly dark hair and a
> short fade, wearing a plain black crew-neck tee, against a plain pale blue background. Head and shoulders, centred,
> vertical 9:16 portrait, no text, no hands anywhere in the picture. Pose: facing the camera straight on, the same
> framing as a passport photo; mouth open wide, tongue stuck out down toward his chin, eyes opened wide; a playful,
> comical look; his neck visible down to the collar of the tee.

Then, for each, read its points off a 25 px grid and fix `POSES` at the top of `reel.js` (they're guesses from
01-front's framing, scaled to the picture's width): the cheek-puff lens centres and buccinator line; the O-stretch
ring (centre, half width, half height round his O); the lion-face cheek lenses, neck lens and platysma lines; and each
picture's `spots` (eyes, brows, mouth) for `check.mjs`. If a picture's framing differs much from 01-front, also
adjust the focus y in `CAMS` so his eyes land below y 560 and the neck lens stays above the captions (y 1500).

## Shots

| Time | Shot | On screen | Narrator |
|---|---|---|---|
| 0-4.0 | hook | Cover: his front picture with the scanner bar running down, the X-ray above it; 3 FACE EXERCISES (yellow), THAT LOOK STUPID (white). Three dots pulse on his cheek, his mouth and his neck; AND WHAT THEY TRAIN types in. | Three face exercises that look stupid, and what they train. |
| 4.0-4.6 | card3 | 020's number card: 3, CHEEK PUFF. | Three: |
| 4.6-8.1 | puff | Cheek puff picture; an X-ray lens on each cheek, the buccinator glowing. #3 CHEEK PUFF; tags BUCCINATOR, then AIR IN, CHEEKS ROUND, CHEEKS + LIPS. | cheek puff. Air in, cheeks round. Cheeks and lips. |
| 8.1-8.7 | card2 | Number card: 2, O STRETCH. | Two: |
| 8.7-13.3 | stretch | O stretch picture; on "ring" a yellow ring of light runs round his mouth and glows. #2 O STRETCH; tags LONG O, LIPS OVER TEETH, THE RING AROUND YOUR MOUTH. | O stretch. Long O, lips over your teeth. The ring around your mouth. |
| 13.3-13.8 | card1 | Number card (dark): 1, LION FACE. | One: |
| 13.8-18.6 | lion | Lion face picture; on "Cheeks" a lens on each cheek lights the zygomaticus, on "neck" one under his chin lights the platysma. #1 LION FACE; tags MOUTH WIDE, TONGUE OUT, EYES WIDE, CHEEKS + NECK. | lion face. Mouth wide, tongue out, eyes wide. Cheeks and neck at once. |
| 18.6-20.8 | caution | His front picture, relaxed; his jaw corners pulse red. JAW HURTS? (red box), SKIP IT. A record scratch into it. | Jaw hurts or clicks? Skip it. |
| 20.8-25.3 | card | 021's end card with his front picture soft behind: ON THE APP STORE, the store card; TAG WHO'D DO #1 on "Tag". The last 0.3 s fade into the cover. | All three are in FaceRep. Tag who'd do number one. |

The times follow the estimated voice; the Mac measures the real take and the shots move with it. The cut from each
number card to the pose lands on the exercise's name (a beat), never a fade.

## Facts (from `reels/scripts-11-15.md`, checked against the app)

| Exercise | Program | Muscles | App cue |
|---|---|---|---|
| Cheek Puff | Cheekbones | buccinator, lips | "Fill your cheeks with air and hold them round." |
| O Stretch | Cheekbones | lips | "Open your mouth into a long O and pull your lips over your teeth." |
| Lion Face | Cheekbones | zygomaticus, platysma | "Open wide, stick your tongue out and widen your eyes." |

- Lion Face is marked jawCaution in the app ("Don't force your jaw open further than is comfortable"), so the reel
  keeps its caution line: "Jaw hurts or clicks? Skip it."
- "The ring around your mouth" is the lip muscle ring (the app lists O Stretch's muscle as the lips); no Latin name is
  claimed on screen.
- No promise, no result words, no bone or face-shape claim, no rating, nothing free, no price.

## Voice and rendering (on the Mac)

`voice.json`: narrator Puck, 021's style line adapted to this reel; the text is exactly the script's Voice column.
`WORDS` in `reel.js` are estimates. On the Mac, from the repo root, once the three pictures are in `art/`:

    node --env-file=../.env reels/voice.mjs reels/025-look-stupid
    node reels/words.mjs reels/025-look-stupid

then paste the printed lines over `WORDS`, and render:

    node reels/render.mjs reels/025-look-stupid --stills

Checked in the cloud with `node reels/check.mjs reels/025-look-stupid` (every frame on a mock canvas, the missing
pictures taken as 864 x 1536: no errors, no NaN, no text box on the guessed eyes, brows or mouth, nothing below y 1600
or in the right 140 px below y 1100, the cover's words inside y 280-1640). It can't see the pictures, and on the three
new ones every point is a guess: the stills are the real check.

The finished video: `all-reels-for-gdrive/34 Look stupid.mp4`.

## Post text

Instagram (Reel):
3 face exercises that look stupid 😂 Cheek puff, O stretch, lion face, and what each one trains. FaceRep: Looksmax Face
Workout, on the App Store.
#looksmax #faceworkout #facerep
Turn the AI label on (AI pictures and AI voice).

YouTube (Short):
3 face exercises that look stupid 😂 #shorts
Cheek puff, O stretch and lion face, and what each one trains. All three are in FaceRep, on the App Store.
#looksmax #faceworkout #facerep #shorts
Altered or synthetic content: No (an illustrated guy, not a real person, place or event).

TikTok:
3 face exercises that look stupid 😂 Tag who'd do number one. FaceRep is on the App Store.
#looksmax #faceworkout #facerep
AI-generated content: On (AI pictures and AI voice).

## Voice (made on the Mac, 13 Dec)

voice.mjs cut "Three." onto the end of n-1; it was moved back to the start of n-2 by hand, from the same take (no new
Gemini request). Whisper heard every line right after that.
