# 028 · Fish face, level 2

Script 14 of `reels/scripts-11-15.md` (hook type: level up), built 13 Dec 2026. Fish face is level one; Smiling Fish
is level two (the app's first step for Smiling Fish is "Make a fish face", so "level two" is true). About 22.8 s with
the estimated voice (the hold runs 1.5 s past "Hold five." so the count of 5 has room), 1080 x 1920, the phonk beat
(`page/sound.js`), narrator Puck (Gemini), the 021-024 look.

- **The guy**: the explainer guy from 014-027. `art/02-fish.png` (023's fish face). No new pictures.
- **Code on the picture**, never a drawn face: the scan sweep and face points (`page/scanfx/`), X-ray lenses with the
  buccinator and zygomaticus (`page/scanfx/lens.js`, `muscle.js`), the hold dial (`page/kit.js`), yellow arrows. His
  smile is his own pixels moved: `page/kit.js` `bumped()` (023's `lifted()` made general) with the `SMILE` bumps in
  `reel.js` (mouth corners up about 30 px and a touch out, the cheeks up a little).

## The smile: warp first, picture if it doesn't read

The script says to try a mouth-corner bend on the fish picture first. A numpy preview in the cloud showed the corners
of his puckered mouth curving up into a small pucker-smile; pushed harder, the lower lip turns boxy, so the bend is
kept small and the yellow CORNERS UP arrows carry the rest. It reads as a smile in the preview, but it is subtle: the
Mac stills at about 12.2 s and 12.9 s are the real check. If it doesn't read, make one new picture (Figma had no AI
credits on 13 Dec; they come back 14 Dec 00:00 UTC):

> Slightly cartoonish, soft-lit digital illustration of a young man in his early twenties with curly dark hair and a
> short fade, wearing a plain black crew-neck tee, against a plain pale blue background. Head and shoulders, centred,
> vertical 9:16 portrait, no text, no hands anywhere in the picture. Pose: facing the camera straight on, the same
> framing as a passport photo; cheeks sucked in, lips puckered forward like a fish, and the corners of his mouth pulled
> up into a smile at the same time, so the pucker curves up at both ends; eyes open, looking at the camera, a little
> amused.

Save it as `art/03-smiling-fish.png`, add it to `art`, and in `level2`, `both` and `card` draw it in place of
`smiling(img['02-fish'], k)` (cut to it on "smile", a beat, not a fade); the arrows' corner points (`CORNERS`) and
`FISH_SPOTS` need reading off the new picture.

## Shots

| Time | Shot | On screen | Narrator |
|---|---|---|---|
| 0-2.9 | hook | Cover: his fish face with the scanner bar running down, the X-ray above it; FISH FACE, (yellow) and a tipped LEVEL 2 badge (white). On "level two" the badge slams again and LEVEL UP ▶ types in. | You know fish face. This is level two. |
| 2.9-8.6 | level1 | An X-ray lens on each cheek, the buccinator pulling in; tags BUCCINATOR and LIPS PUCKERED. On "Hold" a dial beside the title counts 1 to 5 sped up (its speed, about 2.3X, shown under the number), the lens rings filling with it. LEVEL 1, HOLD 5. | Level one: suck your cheeks in, pucker your lips. Hold five. |
| 8.6-12.4 | level2 | Same fish face; on "smile" his mouth corners lift (his own pixels) and yellow up arrows rise beside them, the face points riding up. LEVEL 2, SMILE; tags KEEP THE FISH FACE, then CORNERS UP. | Level two: keep the fish face, and smile. Corners up. |
| 12.4-17.7 | both | The smiling fish face, a lens on each cheek with both muscles: the buccinator (red, inside the cheek) and the zygomaticus (cheekbone to the mouth corner) glowing together. 2 MUSCLES, AT ONCE; tags INSIDE YOUR CHEEKS, LIFTS YOUR SMILE. | That's two muscles at once: inside your cheeks, and the ones that lift your smile. |
| 17.7-22.8 | card | 021's end card with his smiling fish face soft behind: ON THE APP STORE, the store card; SMILING FISH on "Smiling". The last 0.3 s fade into the cover. | Smiling Fish is in FaceRep. Did you laugh on the first try? |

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
