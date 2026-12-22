# 033 · You can't burn face fat

Hook type: a hard "you can't", then the good news (owner, 22 Dec 2026). Content first, the app only in the last line.
About 23.9 s, 1080 x 1920, the phonk beat (`page/sound.js`), narrator Puck (Gemini, already recorded in `voice/`).
The look is 021's, 023's and 029's: darker grade and vignette, Anton titles in yellow, white and red boxes, a white
flash on each cut, X-ray lenses.

- **The guy**: the explainer guy. `art/01-front.png` (864 x 1536, 021's) and `art/02-straight.png` (720 x 1280, 029's
  profile). No new pictures.
- **Status**: script and voice done. `reel.js` is still to be written, from this note.

## Shots

Shot times start at the voice clips (`V['n-1']` and so on). Word numbers count from 0. Points are picture px.

| Time | Shot | On screen | Narrator |
|---|---|---|---|
| 0-3.2 | hook | Cover. 01-front, `view(864, 1536, 433, 700, z)`, z 1.1 to 1.2. The scanner bar runs down his face with the X-ray above it and the face points joining up (023's hook, before its freeze); at t 0 the bar is already a third of the way down. YOU CAN'T BURN (white, y 345, size 104) and FACE FAT (yellow, y 490, size 136), both there at t 0. | You can't burn face fat with face exercises. |
| 3.2-5.9 | body | 01-front pulls back, z 1.2 to 1.0. The bar runs on from his chin to his shirt and out of the frame. WHOLE BODY (yellow, y 300) on word 4 "whole"; NOT ONE SPOT (red box, white text, y 450) on word 7 "can't". | Fat comes off your whole body. You can't choose where. |
| 5.9-7.9 | but | The beat stops with a record scratch. The same frame, frozen and drained of colour (023's freeze grade). BUT... (yellow, y 330, size 170) on word 0; NOT ALL OF IT IS FAT (white, y 500, size 84) on word 1 "not". | But not all of it is fat. |
| 7.9-11.9 | water | Colour and beat are back. 01-front, z 1.12 to 1.22. An X-ray lens on each cheek ([276, 765] and [590, 772], radius 88 x k, as in 023's scan), half full of blue water with a soft moving surface and a few rising drops, label WATER on the left one. SALT (yellow) on word 0, + BAD SLEEP (white) on word 2, then both make way for THAT'S WATER on word 4. On word 8 "goes" the water level in both lenses sinks to about a fifth. Only the water moves: **his face never changes**. | Salty dinner? Bad sleep? That's water. It usually goes down. |
| 11.9-16.1 | posture | 02-straight, `view(720, 1280, 440, 600, 1.3)`, through `posture(img, FORWARD)` (014's spec, copied as it is). Head forward (amount 1) from the start; POSTURE (yellow, y 300) on word 5; the head glides back to 0 from word 6 "Ears" to the end of word 8 "shoulders."; then a cyan guide line from his ear [305, 485] to his shoulder [305, 755]. LOOK AGAIN (white, y 440) on word 9. | Head forward all day? That's posture. Ears over shoulders. Look again. |
| 16.1-18.8 | muscle | 01-front, z 1.12 to 1.22, on `lifted(pic, k)` from `kit/bumped.js`: k goes 0 to 1 once on word 5 "That," and stays up. A lens on each cheek with the smile muscle (ZYGO and its mirror) contracting, label SMILE MUSCLE on the left one. THIS YOU CAN TRAIN (yellow, y 330, size 104) on word 5; a small tag CHEEK LIFT under the lenses. | And the muscle under it? That, you can train. |
| 18.8-23.9 | card | `endCard` with 02-straight: card on word 2 "FaceRep.", ON THE APP STORE at the start. SALT, SLEEP OR POSTURE? (y 300, size 84) on word 3. The last 0.3 s fade into the cover (`looped`). | That part's FaceRep. Salt, sleep or posture: which is you? |

Captions, y 1545, size 86, one *yellow* keyword each:

- n-1: "You *can't burn*" / "*face fat*" / "with *face exercises.*"
- n-2: "Fat comes off" / "your *whole body.*" / "You *can't choose*" / "*where.*"
- n-3: "But *not all*" / "of it is *fat.*"
- n-4: "*Salty* dinner?" / "Bad *sleep?*" / "That's *water.*" / "It usually" / "goes *down.*"
- n-5: "Head *forward*" / "all day?" / "That's *posture.*" / "*Ears* over" / "*shoulders.*" / "*Look again.*"
- n-6: "And the *muscle*" / "under it?" / "*That,* you can" / "*train.*"
- n-7: "That part's" / "*FaceRep.*" / "*Salt,* sleep" / "or *posture:*" / "which is *you?*"

## Timing (measured from the recorded voice)

    const WORDS = {
      'n-1': [["You",0.01,0.24],["can't",0.24,0.51],["burn",0.51,0.77],["face",0.77,1.15],["fat",1.15,1.38],["with",1.38,1.65],["face",1.65,2.03],["exercises.",2.03,2.83]],
      'n-2': [["Fat",0.06,0.21],["comes",0.21,0.48],["off",0.48,0.62],["your",0.62,0.8],["whole",0.8,1.07],["body.",1.07,1.31],["You",1.45,1.62],["can't",1.62,1.81],["choose",1.81,2.14],["where.",2.14,2.45]],
      'n-3': [["But",0.06,0.55],["not",0.55,0.75],["all",0.75,0.96],["of",0.96,1.12],["it",1.12,1.29],["is",1.29,1.46],["fat.",1.46,1.66]],
      'n-4': [["Salty",0.05,0.38],["dinner?",0.38,0.74],["Bad",1.02,1.26],["sleep?",1.26,1.59],["That's",2.04,2.37],["water.",2.37,2.82],["It",3.02,3.13],["usually",3.13,3.49],["goes",3.49,3.65],["down.",3.65,3.81]],
      'n-5': [["Head",0.06,0.25],["forward",0.25,0.59],["all",0.59,0.75],["day?",0.75,0.91],["That's",1.36,1.56],["posture.",1.56,1.95],["Ears",2.19,2.41],["over",2.41,2.72],["shoulders.",2.72,3.19],["Look",3.64,3.8],["again.",3.8,4.06]],
      'n-6': [["And",0.06,0.21],["the",0.21,0.36],["muscle",0.36,0.66],["under",0.66,0.94],["it?",0.94,1.06],["That,",1.51,1.72],["you",1.95,2.12],["can",2.12,2.28],["train.",2.28,2.5]],
      'n-7': [["That",0.06,0.28],["part's",0.28,0.53],["FaceRep.",0.53,1.04],["Salt,",1.49,1.77],["sleep",2.03,2.24],["or",2.24,2.55],["posture:",2.55,2.97],["which",3.42,3.58],["is",3.58,3.68],["you?",3.68,3.8]],
    };
    const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-2': 0.15, 'n-3': 0.1 }, hold: 1.3 });

Sound cues: a hit on the cover and each cut, a whoosh into each cut, `quiet: [[V['n-3'], V['n-4']]]` with a scratch at
`V['n-3'] - 0.03`, dings on "water." (n-4 word 5), "posture." (n-5 word 5), "That," (n-6 word 5) and the store card.

## How to write reel.js

- Copy the structure of `029-mewing-vs-press/reel.js`: header comment, WORDS, a SHOTS list with one function per shot,
  CAPS, `frame`, `check(t)`, and the REEL export with stills, cues, voice, `draw: looped(...)` and `check`.
- Take the drawing from `page/kit/`, `page/scanfx/`, `page/explain.js` and `page/profile/posture.js`. The hook's sweep,
  the freeze grade and the two cheek lenses are in `023-hollow-cheeks/reel.js`; the FORWARD spec is in
  `014-phone-neck/reel.js`. The water inside the lens is the only new drawing.
- Write one file only: `reels/033-face-fat/reel.js`, under 300 lines. Don't change shared code or other reels.
- For `check(t)`: `faceBoxes(cam, FRONT_SPOTS)` on 01-front, `faceBoxes(cam, PROFILE_SPOTS)` on 02-straight.
- Keep words off his eyes, brows and mouth; nothing below y 1600; the right 140 px free below y 1100; the cover's words
  inside y 280-1640. If a size here makes an overlap, make the words smaller or move them up, not the face.

Check, from the repo root (node only, nothing to install):

    node reels/check.mjs reels/033-face-fat

It must finish with no error and no OVERLAP, LOW, RIGHT or COVER warning. Then, where Chrome or Chromium exists:

    node reels/render.mjs reels/033-face-fat --stills
    node reels/render.mjs reels/033-face-fat --ffmpeg

and look at `out/sheet.jpg`: the check can't see the picture.

## Facts and limits

- No promise. Never "reduce", "lose" or "melt" face fat, never "slimmer", never a puffy face beside a slim one. The
  water lens empties, his face stays the same. The head moving back (posture) is the only change shown on him.
- "It usually goes down" stays "usually". No diet tips, no weight talk: many viewers are teenagers.
- Cheek Lift is the app's exercise: "Smile wide with closed lips and lift your cheeks toward your eyes."
- No rating, no price, nothing about free, no other apps.

## Post text

Instagram (Reel):
You can't burn face fat with face exercises. But not all of it is fat 👀 Salt, sleep or posture: which is you? 👇
Puffiness that doesn't go away? Ask a doctor.
#looksmax #facefat #posture #facerep
Turn the AI label on (AI pictures and AI voice).

YouTube (Short):
You can't burn face fat (but not all of it is fat) #shorts
Fat comes off your whole body. Water and posture are different, and the muscle under it you can train. FaceRep is on
the App Store. Puffiness that doesn't go away? Ask a doctor.
#looksmax #facefat #posture #facerep #shorts
Altered or synthetic content: No (an illustrated guy, not a real person, place or event).

TikTok:
You can't burn face fat. But not all of it is fat 👀 Salt, sleep or posture? FaceRep is on the App Store.
#looksmax #facefat #facerep
AI-generated content: On (AI pictures and AI voice).
