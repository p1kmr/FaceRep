# 019 · Jawline

Reel 28 (12 Dec 2026). Jawline tips with no question to the viewer, then FaceRep. 26 s, 1080 x 1920, the phonk beat
(`page/sound.js`), narrator Puck (Gemini). The owner asked for "upto 30 sec jawline related looksmax tips guidance and
facerep promo". Posture and the tongue already had their own reels (25 Phone neck, 26 Tongue check), so this one is
about photos: the light and the angle, then training the front of the neck.

- **The guy**: the explainer guy from 014–017.
  - `art/01-front.png` is 017's picture of him straight on.
  - `art/02-turn.png` is new: 864 x 1536, a three-quarter view with light from above, made with Figma's image tool
    (OpenAI model, gpt-image-2.5-flare) from his look in words, like 017's.
- **Code on the pictures**, never a drawn face:
  - `page/jaw/light.js` relights the front picture: flat front light (a phone flash: the shadow under the jaw filled
    in, the jaw's drawn edge softened) or light from above (a deep shadow under the jaw). Nothing in his face moves.
  - `page/jaw/marks.js` draws the jaw trace, the arc in the jaw's corner, the viewfinder, the light from above, the
    flash bloom and the platysma (the muscle at the front of the neck, red like in the app's Chin Lift drawing).
  - `page/jaw/face.js` holds where everything sits on the two pictures.

## Shots

| Time | Shot | On screen | Narrator |
|---|---|---|---|
| 0–2.9 | hook | Cover: JAWLINE, GONE IN PHOTOS? over his face split down the middle: flat light on the left, light from above on the right with his jaw's line in yellow. On "disappears" a shutter flash: the split whips across, his whole face goes flat and the line is gone. No beat until "One". A viewfinder on "photos". | Why your jawline disappears in photos. |
| 2.9–6.4 | light | 1. FLAT LIGHT. A flash bloom; a red line round his jaw is wiped away on "erases": ERASES YOUR JAW (a record scratch). | One: flat light. Front light erases your jaw. |
| 6.4–8.3 | light | Light streams down from the top and the light on his face turns from flat to from above: the shadow forms under his jaw and its line draws on in yellow. LIGHT FROM ABOVE, SHADOW. | Light from above puts a shadow under it. |
| 8.3–11.3 | angle | 2. His face straight on in a viewfinder, a red U round his jaw: THE ANGLE, STRAIGHT ON, LOOKS FLAT. | Two: the angle. Straight on, your jaw looks flat. |
| 11.3–12.2 | turn | The three-quarter picture: his jaw's line draws on from his ear to his chin, the corner marked. TURN A LITTLE. | Turn your face a little. |
| 12.2–14.3 | neck | 3. Closer on his neck: an X-ray look, the platysma draws on in red from his jaw to his collar. TRAIN YOUR NECK, PLATYSMA. | Three: train the front of your neck. |
| 14.3–18.4 | app | The real Chin Lift page in a phone: CHIN LIFT, HEAD BACK, LIP OVER LIP. | FaceRep's Chin Lift: tilt your head back and push your lower lip over your top lip. |
| 18.4–22.2 | mirror | The phone's screen: the camera mirror, then the face scan result: CAMERA MIRROR, FACE SCAN. | Plus a camera mirror, and a face scan that measures how your face moves. |
| 22.2–26 | outro | The three-quarter picture and the App Store card. A hold. | Search FaceRep on the App Store. |

## Facts (checked in the FaceRep repo)

- Chin Lift (`02-chin-lift`) is in the jawline program and isn't a Premium exercise, so it can be named and its page
  shown (`reels/screens/exercise-man.jpg`). Its muscle is the platysma; its cue
  (`app/src/i18n/locales/en/exercises.json`) is "Tilt your head back and push your lower lip over your top lip", so
  the narrator's words are the app's.
- The face scan "measures how your face moves". The reel never mentions looks, a score or the AI rating.
- The reel contains no results, no bone or face-shape changes, nothing free, and no count of exercises. The two photo
  tips change only the light and the angle, which anyone can check with their own phone.

## The voice

One Gemini request for all nine lines, as usual. `voice.mjs` cut the take at the wrong pauses for lines 4–8 (whisper
heard "too." for line 4), so the same take was cut again by hand at the pauses between the lines. In line 5 Gemini
clipped the "f" of "face" (whisper heard "Turn your pace a little"), so the "f" of "face" from line 8 ("how your face
moves") was spliced in; whisper then heard "face". The first cut is kept outside the repo, in the session scratchpad.

Post texts: `all-reels-for-gdrive/28 Jawline.txt`.
