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
boxy lower lip, not a smile. So 03-smiling-fish is a Figma picture of its own (gemini-3.1-flash-image, 9:16, no
reference picture; 768 x 1376, scaled to 864 wide and 6 px trimmed top and bottom to 864 x 1536).

The first version (13 Dec, round 3) read as a smiling fish but looked like a different, younger guy (tight curls,
round face, warmer skin), because its prompt used other style words. It was remade the same evening in the Techian
team's Figma file with 014's original style words (`reels/014-phone-neck/script.md`), with this exact prompt:

> Vertical 9:16 semi-realistic digital illustration in a polished webtoon / manhwa style: soft painterly cel
> shading, clean thin line art, realistic human proportions and anatomy. A lean, good-looking young man about 22
> years old, facing the camera straight on, framed from mid-chest up, his head in the upper half of the frame.
> Thick dark brown textured messy hair with a skin fade on the sides, a defined jaw and cheekbones, natural
> light-tan skin, plain black crew-neck t-shirt. Pose: cheeks sucked in, lips puckered forward like a fish, and
> the corners of his mouth pulled up into a smile at the same time, so the pucker curves up at both ends; eyes
> open, looking at the camera, a little amused. No hands anywhere in the picture. Plain smooth pale blue-grey
> studio background with a soft gradient, gentle front light. No text, no logos, no watermark.

Two tries; the first is kept. It is closer to 02-fish than the first version in hair (messy dark brown with a fade,
not tight curls), face shape (longer, with a defined jaw) and skin tone (lighter). His eyes and brows still differ
(thinner brows, narrower eyes), and his cheeks aren't sucked in. The second try drifted further (smaller head, arms
in the frame). The cut lands on "smile" with a white flash, so the change reads as a beat.

Points read off a 25 px grid (`reel.js`): mouth corners (370, 662) and (502, 662); eyes (350, 497) and (520, 497);
brows y 430-470; mouth x 362-512, y 632-720; chin (436, 800); face middle x 436 (its mirror is 872 - x); the cheek
lens at (325, 645) and its mirror, radius 66 px; the buccinator (348, 664) to (284, 658) and the zygomaticus
(292, 562) to (368, 658). His face is smaller and higher than on 02-fish (eyes 170 px apart, not 232), so the camera
on it is closer (zoom 1.58-1.64 at focus y 632 against 1.2-1.3 at y 740); on screen his face is about the same size
and height either side of the cut.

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


## Pictures remade from 01-front (14 Dec)

The owner: "we want our same old character everywhere". The Figma pictures (13 Dec) were made from words alone and came
out as another man, so they were remade as EDITS of `art/01-front.png` itself with `reels/pose.sh` (Antigravity's
image tool through agy on the Mac, 756 x 1344, scaled to 864 x 1536). The Figma ones are kept in `art/v1-from-words/`.
Every prompt starts with pose.sh's keep-text (same man, face, hair, tee, style, light, background; framing kept),
then "Change only this:"

- `art/02-fish.png` (same): fish face: cheeks sucked in hard so they look hollow, lips puckered forward like a fish; eyes open, looking at the camera; eyebrows relaxed.

- `art/03-smiling-fish.png` (same, made from the new 02-fish.png so only his mouth changes at the cut): keep the sucked-in hollow cheeks and the puckered fish lips, and at the same time pull the corners of his mouth up into a smile, so the pucker curves up at both ends and his cheeks lift; his eyes a little narrowed and amused, looking at the camera.

The points in reel.js (POSES, lenses, lines, face spots) were read again off a 25 px grid of these Mac pictures on 14 Dec 2026 (IST), and the cameras went back to 01-front-sized zooms. The Figma notes above describe the first pictures, now in `art/v1-from-words/`.
