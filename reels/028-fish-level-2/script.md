# 028 · Fish face, level 2

Script 14 of `reels/scripts-11-15.md` (hook type: level up), built 13 Dec 2026. Fish face is level one; Smiling Fish
is level two (the app's first step for Smiling Fish is "Make a fish face", so "level two" is true). About 22.8 s with
the estimated voice (the hold runs 1.5 s past "Hold five." so the count of 5 has room), 1080 x 1920, the phonk beat
(`page/sound.js`), narrator Puck (Gemini), the 021-024 look.

- **The guy**: the explainer guy from 014-027. `art/02-fish.png` (023's fish face) for level one, and
  `art/03-smiling-fish.png` (new, 13 Dec) from "smile" on.
- **Code on the picture**, never a drawn face: the scan sweep and face points (`page/scanfx/`), X-ray lenses with the
  buccinator and zygomaticus (`page/scanfx/lens.js`, `muscle.js`), the hold dial (`page/kit/dial.js`), yellow arrows. His
  smile is the Smiling Fish picture, cut to on "smile".

## The smile: a picture of its own

The first build bent his mouth corners on 02-fish (`bumped()`); the Mac stills showed it read as a wider pout with a
boxy lower lip, not a smile. So 03-smiling-fish was made on 13 Dec in Figma (gemini-3.1-flash-image, 9:16, no
reference picture; 768 x 1376, scaled to 864 wide and 6 px trimmed top and bottom to 864 x 1536) with this prompt:

> Slightly cartoonish, soft-lit digital illustration of a young man in his early twenties with curly dark hair and a
> short fade, wearing a plain black crew-neck tee, against a plain pale blue background. Head and shoulders, centred,
> vertical 9:16 portrait, no text, no hands anywhere in the picture. Pose: facing the camera straight on, the same
> framing as a passport photo; cheeks sucked in, lips puckered forward like a fish, and the corners of his mouth pulled
> up into a smile at the same time, so the pucker curves up at both ends; eyes open, looking at the camera, a little
> amused.

Two tries; the first was kept. Both drifted from 02-fish (tighter curls, a rounder and smaller face, a lighter
style); the second drifted further (younger, smaller still). The cut lands on "smile" with a white flash, so the change
reads as a beat.

Points read off a 25 px grid (`reel.js`): mouth corners (378, 796) and (504, 796); eyes (355, 630) and (530, 630);
brows y 540-600; mouth x 368-515, y 765-860; chin (441, 965); face middle x 441 (its mirror is 882 - x); the cheek lens
at (322, 775) and its mirror, radius 66 px; the buccinator (352, 800) to (270, 792) and the zygomaticus (288, 680) to
(374, 792). His face is smaller than on 02-fish (eyes 175 px apart, not 232), so the camera on it is closer (zoom
1.44-1.52 at focus y 745 against 1.2-1.3 at y 740); on screen his face is about the same size either side of the cut.

## Shots

| Time | Shot | On screen | Narrator |
|---|---|---|---|
| 0-2.9 | hook | Cover: his fish face with the scanner bar running down, the X-ray above it; FISH FACE, (yellow) and a tipped LEVEL 2 badge (white). On "level two" the badge slams again and LEVEL UP ▶ types in. | You know fish face. This is level two. |
| 2.9-8.6 | level1 | An X-ray lens on each cheek, the buccinator pulling in; tags BUCCINATOR and LIPS PUCKERED. On "Hold" a dial beside the title counts 1 to 5 sped up (its speed, about 2.3X, shown under the number), the lens rings filling with it. LEVEL 1, HOLD 5. | Level one: suck your cheeks in, pucker your lips. Hold five. |
| 8.6-12.4 | level2 | Same fish face; on "smile" a cut (white flash) to the Smiling Fish picture, yellow up arrows rising beside his mouth corners, the face points on the new picture. LEVEL 2, SMILE; tags KEEP THE FISH FACE, then CORNERS UP. | Level two: keep the fish face, and smile. Corners up. |
| 12.4-17.7 | both | The Smiling Fish picture, a lens on each cheek with both muscles: the buccinator (red, inside the cheek) and the zygomaticus (cheekbone to the mouth corner) glowing together. 2 MUSCLES, AT ONCE; tags INSIDE YOUR CHEEKS, LIFTS YOUR SMILE. | That's two muscles at once: inside your cheeks, and the ones that lift your smile. |
| 17.7-22.8 | card | 021's end card with the Smiling Fish picture soft behind: ON THE APP STORE, the store card; SMILING FISH on "Smiling". The last 0.3 s fade into the cover. | Smiling Fish is in FaceRep. Did you laugh on the first try? |

The times follow the estimated voice; the Mac measures the real take and the shots move with it.

## Facts (from `reels/scripts-11-15.md`, checked against the app)

| Exercise | Program | Muscles | App words |
|---|---|---|---|
| Fish Face | Cheekbones | buccinator | Cue: "Suck your cheeks in and pucker your lips." Hold 5 s. |
| Smiling Fish | Cheekbones | buccinator, zygomaticus | Cue: "Make a fish face, then lift the corners of your mouth into a smile." |

- The words match 023's line ("the muscles inside your cheeks", "the ones that raise your smile").
- The hold dial runs faster than real seconds and says so (▶▶ and its speed), as 023's did.
- No promise, no result words (no "hollow cheeks"), no bone or face-shape claim, no rating, nothing free, no price.

## Voice and rendering (on the Mac)

`voice.json`: narrator Puck, 021's style line adapted to this reel; the text is exactly the script's Voice column.
`WORDS` in `reel.js` are estimates. On the Mac, from the repo root:

    node --env-file=../.env reels/voice.mjs reels/028-fish-level-2
    node reels/words.mjs reels/028-fish-level-2

then paste the printed lines over `WORDS`, and render:

    node reels/render.mjs reels/028-fish-level-2 --stills

Checked in the cloud with `node reels/check.mjs reels/028-fish-level-2` (every frame on a mock canvas: no errors, no
NaN, no text box on his eyes, brows or mouth, nothing below y 1600 or in the right 140 px below y 1100, the cover's
words inside y 280-1640). It can't see the pictures: the stills are the real check.

The finished video: `all-reels-for-gdrive/37 Fish level 2.mp4`.

## Post text

Instagram (Reel):
Fish face, level 2 🐟 Keep the fish face and smile. Did you laugh on the first try? FaceRep: Looksmax Face Workout,
on the App Store.
#looksmax #fishface #faceworkout #facerep
Turn the AI label on (AI pictures and AI voice).

YouTube (Short):
Fish face, level 2 🐟 #shorts
Keep the fish face and smile: two muscles at once. Smiling Fish is in FaceRep, on the App Store.
#looksmax #fishface #facerep #shorts
Altered or synthetic content: No (an illustrated guy, not a real person, place or event).

TikTok:
Fish face, level 2 🐟 Keep the fish face and smile. Did you laugh on the first try? FaceRep is on the App Store.
#looksmax #fishface #facerep
AI-generated content: On (AI pictures and AI voice).

## Voice (made on the Mac, 13 Dec)

voice.mjs cut "Corners up." onto the start of n-4; it was moved back to the end of n-3 by hand, from the same take (no
new Gemini request). Whisper heard every line right after that.
