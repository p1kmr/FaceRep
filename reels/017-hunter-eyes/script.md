# 017 · Hunter eyes

Reel 27 (11 Dec 2026). Looksmax tips with no question to the viewer, then FaceRep. 40 s, 1080 x 1920, the phonk
beat (`page/sound.js`), narrator Puck (Gemini).

- **The guy**: the explainer guy from 014–016, now seen from the front.
  - `art/01-front.png` is 864 x 1536, made with Figma's image tool (OpenAI model) from his look in words. Gemini
    pictures are blocked on our key (limit 0), and Figma's tool takes no reference picture. The owner picked this way.
  - `art/02-phone.png` is 014's picture of him on his phone.
- **Code on one picture**:
  - `page/hunter/warp.js` shifts rows of pixels: brows up or down, a squinch, a full squint. Nothing is painted, so
    it is always his face.
  - `page/hunter/marks.js` draws the creases, the bone (an X-ray look), the lock-on rings, the eyelid brackets, the
    arrows under the lids, the stray hairs and the brow outlines.
  - `page/hunter/face.js` holds where everything sits on the picture.
- **The first version** drew his face in code. The owner stopped it half-made (11 Dec: "wtf you are doing stopp
  both"). It is kept as `reel-drawn.js` with `page/eyes/` and not used.

## Shots

| Time | Shot | On screen | Narrator |
|---|---|---|---|
| 0–1.8 | hook | Cover: HUNTER EYES over his face. Rings lock onto his eyes with a punch in. On "bone" an X-ray of the brow ridge and sockets, with no beat. | Hunter eyes are mostly bone. |
| 1.8–4.5 | hook | The beat drops: 3 HABITS, ALL YOURS. | But three habits around your eyes are all yours. |
| 4.5–8.1 | raise | 1. His brows go up, red creases: STOP RAISING / YOUR BROWS, ALL DAY. | One: stop raising your eyebrows. Lots of people do it all day, |
| 8.1–8.9 | atPhone | 014's picture on his phone, AT YOUR PHONE. | at their phone |
| 8.9–9.7 | talk | His brows bob, WHEN YOU TALK. | or when they talk. |
| 9.7–13.5 | relax | The brows come down, the creases go, the brackets over his lids shrink: BROWS LOW, LESS EYELID. | Relax your forehead and your brows sit lower, so less eyelid shows. |
| 13.5–15.7 | squinch | 2. SQUINCH (a squinch), NOT SQUINT (a squint). | Two: squinch, don't squint. |
| 15.7–17.4 | lift | Closer: the lower lids lift, arrows under them, JUST A LITTLE. | Lift your lower lids just a little. |
| 17.4–21.5 | photo | A shutter flash and a photo frame, CONFIDENT. On "A full squint" a record scratch, his eyes squint, LOST YOUR GLASSES? | In photos it looks confident. A full squint looks like you lost your glasses. |
| 21.5–24.3 | clean | 3. Stray hairs, a box between the brows. They go with sparkles: CLEAN THE MIDDLE, AND THE STRAYS. | Three: clean up between your brows and the strays. |
| 24.3–26.6 | shape | Yellow outlines round his brows, KEEP THEM THICK. Then a thin red arch, crossed: DON'T OVER-PLUCK. | Keep them thick, and don't over-pluck the arch. |
| 26.6–32.6 | program | The real workout screen (Brow lift) in a phone: EYES PROGRAM, BROW LIFTS, WIDE EYES. | FaceRep's eyes program trains these muscles on purpose: brow lifts, and wide eyes without lifting your brows. |
| 32.6–36.0 | mirror | The phone's screen: the camera mirror, then the face scan result: CAMERA MIRROR, FACE SCAN. | Plus a camera mirror, and a face scan that measures how your face moves. |
| 36.0–40 | outro | His face, brows low and a slight squinch, and the App Store card. A hold. | Search FaceRep on the App Store. |

## Facts (checked in the FaceRep repo)

- Brow lift (`09-brow-lift`) and Wide eyes (`16-wide-eyes`) are in the eyes program. Both can be named because
  neither is a Premium exercise. Wide eyes' cue: "Open your eyes as wide as you can without lifting your eyebrows."
- `workout-man` is the workout player on the brow lift and `workout-mirror-man` is the camera mirror (the store
  capture).
- The face scan "measures how your face moves". The reel never mentions looks, a score or the AI rating.
- The reel contains no results, no bone or face-shape changes, nothing free, and no count of exercises. "Mostly bone"
  is the honest part: the habits are expression and grooming, not a change to his face.

Post texts: `all-reels-for-gdrive/27 Hunter eyes.txt`.
