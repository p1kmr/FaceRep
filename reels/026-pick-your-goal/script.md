# 026 · Jawline, cheekbones or eyes?

Script 12 of `reels/scripts-11-15.md` (hook type: this exercise is for this), built 13 Dec 2026. One FaceRep exercise
for each of three of the app's own programs, then the App Store card with all five program names. Each goal is a
program name, so the reel names a program and an exercise, never a result. About 25.3 s with the estimated voice,
1080 x 1920, the phonk beat (`page/sound.js`), narrator Puck (Gemini), the 021-024 look.

- **The guy**: the explainer guy from 014-024. `art/01-front.png` (017/019's front picture) and
  `art/03-jaw-jut.png` (new, 13 Dec: his profile, chin up, lower jaw forward).
- **Code on the pictures**, never a drawn face: the scan sweep and face points (`page/scanfx/`), yellow chevrons, a cyan
  line under his chin and red jaw-corner rings, the cheek lift (023's `lifted()`, now `page/kit/bumped.js`; his own pixels moved), the lower lids
  (`page/hunter/warp.js` `lids`, 017's squinch; his own pixels moved), lock-on rings and lid chevrons
  (`page/hunter/marks.js`).

## Jaw Jut, with its own picture

The first build used the script's fallback (Tongue Press on 014's profile) because Figma had no AI credits. P asked to
go back to Jaw Jut, since the Tongue Press shot repeated 029. `art/03-jaw-jut.png` was made on 13 Dec in Figma
(gemini-3.1-flash-image, 9:16, no reference picture; 768 x 1376, scaled to 864 wide and 6 px trimmed top and bottom
to 864 x 1536) with this prompt:

> Slightly cartoonish, soft-lit digital illustration of a young man in his early twenties with curly dark hair and a
> short fade, wearing a plain black crew-neck tee, against a plain pale blue background. Head and shoulders, centred,
> vertical 9:16 portrait, no text, no hands anywhere in the picture. Pose: strict side profile facing right; his chin
> tilted up a little and his lower jaw slid forward so the bottom lip sits just ahead of the top lip; lips closed and
> relaxed; eyes open looking ahead; the skin under his chin and down his neck gently stretched.

Two tries; the first was kept (brown curls; the second had black, tighter curls, further from his other pictures).
His jaw is forward only a little (the lower lip just ahead of the upper), so the chevrons and tags carry the move.

Points read off a 25 px grid (`reel.js`): eye x 545-615, y 500-550; brow x 530-635, y 445-490; lips x 625-705,
y 645-710; chin front (688, 745); the line under his chin and down his neck (665, 782) to (528, 980); the jaw corner
below his ear (418, 688). The picture ends at x 864, just past his nose, so the camera's focus is x 505 to keep its
edge past the frame.

Jaw Jut is a jawCaution exercise in the app's Jawline program (muscles: platysma, mentalis), so the line ends
"Clicks? Skip it." and on screen the title turns to CLICKS? SKIP IT in a red box, with red rings on his jaw corner.

## Shots

| Time | Shot | On screen | Narrator |
|---|---|---|---|
| 0-4 | hook | Cover: his front picture with the scanner bar at his nose, the X-ray above it; JAWLINE, CHEEKBONES (yellow), OR EYES? (white). The bar runs down, the X-ray fades to the photo, the face points join. JAWLINE, CHEEKBONES and EYES type in as chips, each with a dashed leader to his jaw, cheekbone and eye. ONE MOVE EACH types in. | Jawline, cheekbones or eyes? Here's one exercise for each. |
| 4-10.9 | jawline | His Jaw Jut profile: yellow chevrons rise at his chin on "Chin up" and push forward at his lower lip on "forward"; on "Feel it under your chin" a cyan line runs under his chin and down his neck; on "Clicks?" red rings pulse on his jaw corner and the title turns red. JAWLINE, JAW JUT, then CLICKS? SKIP IT (red); tags CHIN UP A LITTLE, LOWER JAW FORWARD, UNDER YOUR CHIN, JAW CORNER (red). | Jawline: jaw jut. Chin up a little, lower jaw forward. Feel it under your chin. Clicks? Skip it. |
| 10.9-15.1 | cheeks | His front picture; on "smile" his cheeks lift into a closed-lip smile (023's lift), a lens on each cheek with the zygomaticus shortening, the face points riding up. CHEEKBONES, CHEEK LIFT; tags ZYGOMATICUS, CLOSED-LIP SMILE then CHEEKS UP. | Cheekbones: cheek lift. Closed-lip smile, push your cheeks up. |
| 15.1-20.8 | eyes | Close on his eyes; rings lock on, then on "lift" his lower lids lift (017's squinch) and cyan chevrons rise under them. EYES, LOWER LID LIFT; tags LOOK UP, LOWER LIDS UP, SQUINT INTO THE SUN. | Eyes: lower lid lift. Look up and lift your lower lids, like squinting into the sun. |
| 20.8-25.3 | card | 021's end card with his front picture soft behind: ON THE APP STORE, the store card, and the five programs JAWLINE, CHEEKBONES, LIPS, EYES, MASSAGE popping in; on "Which one's yours?" a yellow highlight hops along them. The last 0.3 s fade into the cover. | FaceRep has a program for each. Which one's yours? |

The times follow the estimated voice; the Mac measures the real take and the shots move with it.

## Facts (from `reels/scripts-11-15.md`, checked against the app)

| Exercise | Program | Muscles | App words |
|---|---|---|---|
| Jaw Jut | Jawline | platysma, mentalis | Cue: "Push your lower jaw forward and lift your chin slightly." Step: "Slide your lower jaw forward until you feel a stretch under the chin." jawCaution. |
| Cheek Lift | Cheekbones | zygomaticus | "Smile wide with closed lips and lift your cheeks toward your eyes." |
| Lower Lid Lift | Eyes | orbicularis oculi | "Look up and lift your lower eyelids, as if squinting into the sun." |

- The five program names on the card are the app's: Jawline, Cheekbones, Lips, Eyes, Massage.
- The picture can't show "look up" (his eyes are drawn looking ahead), so a LOOK UP tag says it; the lids really do
  lift (his own pixels).
- No promise, no result words, no bone or face-shape claim, no rating, nothing free, no price.

## Voice and rendering (on the Mac)

`voice.json`: narrator Puck, 021's style line adapted to this reel; the text is the script's Voice column (Jaw Jut). `WORDS` in `reel.js` are estimates. On the Mac, from the repo root:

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
Jaw jut, cheek lift and lower lid lift. FaceRep has a program for each, on the App Store.
#looksmax #jawline #facerep #shorts
Altered or synthetic content: No (an illustrated guy, not a real person, place or event).

TikTok:
Jawline, cheekbones or eyes? One exercise for each. Which one's yours? FaceRep is on the App Store.
#looksmax #jawline #facerep
AI-generated content: On (AI pictures and AI voice).


## Pictures remade from 01-front (14 Dec)

The owner: "we want our same old character everywhere". The Figma pictures (13 Dec) were made from words alone and came
out as another man, so they were remade as EDITS of `art/01-front.png` itself with `reels/pose.sh` (Antigravity's
image tool through agy on the Mac, 756 x 1344, scaled to 864 x 1536). The Figma ones are kept in `art/v1-from-words/`.
Every prompt starts with pose.sh's keep-text (same man, face, hair, tee, style, light, background; framing kept),
then "Change only this:"

- `art/03-jaw-jut.png` (profile): turn him into a strict side profile facing right; his chin tilted up a little and his lower jaw slid forward so the bottom lip sits just ahead of the top lip; lips closed and relaxed; eyes open looking ahead; the skin under his chin and down his neck gently stretched.

The points in reel.js (POSES, lenses, lines, face spots) were read again off a 25 px grid of these Mac pictures on 14 Dec 2026 (IST), and the cameras went back to 01-front-sized zooms. The Figma notes above describe the first pictures, now in `art/v1-from-words/`.
