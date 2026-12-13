# 023 · Hollow cheeks

Script 9 of the owner's Doc "FaceRep reels: rulebook and hook scripts" (pattern break). The explainer guy from
014-019, the shared scan look (`reels/page/scanfx/`, 024's, ported from `reels/lib/scanfx.py`: the X-ray sweep, the
face points, the X-ray lenses with muscles inside, the HUD readouts), captions of 2 or 3 words with a yellow keyword,
big boxed words, the phonk beat made in code (`page/sound.js`) with a record scratch on the freeze. About 16.6 s with
the voice, 1080 x 1920, 30 fps. The first frame is the cover and the last 0.35 s fade back into it, so the reel loops.

**Render `reel.js`**, the browser renderer like 024, from the repo root on the Mac:

    node reels/render.mjs reels/023-hollow-cheeks --stills
    node reels/render.mjs reels/023-hollow-cheeks

`reel.py` (Pillow + numpy + ffmpeg) is kept next to it as the first version; it is no longer the one to render.

## Shots

| Shot | Picture | On screen | Narrator |
|---|---|---|---|
| Cover + hook | 02-fish; the scanner bar runs down from a third of the way, X-ray above it, face points join up, FACEREP SCAN, SCANNING CHEEKS % | HOLLOW CHEEKS?; on "isn't" a freeze (colour drained, white flash, record scratch, no beat), red rings round his sucked-in cheeks, THAT'S NOT / HOLLOW CHEEKS | "Sucking your cheeks in isn't hollow cheeks." |
| Scan | 01-front; the scanner bar sweeps down with the X-ray behind it, the face points join up; an X-ray lens on each cheek: MUSCLE (zygomaticus and buccinator, red) and FAT (the fat pad, warm, turns red on "can't pick") | MUSCLE + FAT, TRAIN THE MUSCLE, CAN'T PICK WHERE FAT GOES (red) | "Your cheeks are muscle and fat. You can train the muscle. You can't pick where fat goes." |
| Fish face | 02-fish, close; an X-ray lens on each cheek, the buccinator pulls in and holds, yellow rings fill | FISH FACE, HOLD 5, a big timer counting down from 5 at 2X (▶▶ 2X under it, a tick on each count), HOLD n/5 | "Fish face works the muscles inside your cheeks." (then a short hold) |
| Cheek lift | 01-front, his cheeks lift into a closed-lip smile (drawn in code), small lenses on his cheekbones with the zygomaticus shortening, the face points ride up, yellow arrows | CHEEK LIFT, ZYGOMATICUS, CHEEKS ▸ LIFTING | "Cheek lift works the ones that raise your smile." |
| Outro | his face blurred; the app's real workout screen (Cheek Lift with the camera mirror) in a phone | TRAIN THE MUSCLE, SKIP THE POSING, App Store card | "Train the muscle, skip the posing. FaceRep, on the App Store." |

## Facts (checked in the FaceRep repo)

- Fish Face (`07-fish-face`) and Cheek Lift (`06-cheek-lift`) are real FaceRep exercises in `app/src/constants/
  exercises.ts`, neither is Premium. Fish Face: muscle buccinator, hold 5 s ("Suck your cheeks in and pucker your
  lips"). Cheek Lift: zygomaticus ("Smile wide with closed lips and lift your cheeks toward your eyes"). The chips
  name only these muscles.
- No promise: the reel never says the exercises give hollow cheeks, change bone or face shape, or burn cheek fat. It
  says the opposite: "You can't pick where fat goes." No before and after: the cheek lift is the move itself, not a
  result.
- The scan, the lenses, the muscles and the fat pad are drawings of where they sit, not pictures of him changing;
  the scan never rates his looks.
- The phone shows the app's real workout screen (`reels/screens/workout-mirror-man.jpg`).

## The pictures

- `art/01-front.png`: 019's front picture (the same guy as 014-019).
- `art/02-fish.png`: Figma's AI image tool (Gemini), 13 Dec, from his look in words (curly dark hair with a fade,
  black tee, pale blue background), doing fish face; resized and cropped to 864 x 1536. It is close to him, not
  identical, so the reel cuts between the pictures on the scan sweep and the beat.
- The cheek lift is not a picture: `lifted()` in `reel.js` (`lifted_src()` in `reel.py`) bends 01-front in a few soft spots (cheeks, mouth
  corners, lower lids) and adds a faint crease and sheen.
- The phone's camera mirror shows him doing the cheek lift, mirrored (cd962f1's fix, redone in `reel.js` on a canvas
  copy of `workout-mirror-man.jpg`).

## The voice

The voice in `voice/` is one Gemini take (Puck, 13 Dec, made on the Mac), every clip checked with whisper.
`WORDS` in the reel's code are measured from that take, so the shots and captions follow the real clips. A new take
costs a Gemini request: only when the owner asks. From the repo root on the Mac:

    node --env-file=../.env reels/voice.mjs reels/023-hollow-cheeks
    node reels/words.mjs reels/023-hollow-cheeks

then paste the printed lines over `WORDS`.

render.mjs mixes each clip in at its line's start (page/voice.js). With the real voice the fish face hold is about
2.5 s, so `reel.js` counts the 5-second timer down at twice real speed, says ▶▶ 2X under it, and ticks on each count;
it reaches 1 just before the cut to the cheek lift. The app's own Fish Face hold is 5 s; the reel shows it sped up,
like 024's routine.

## Post text

Instagram (Reel):
Sucking your cheeks in isn't hollow cheeks 👀 Your cheeks are muscle and fat: you can train the muscle, you can't pick where fat goes. Fish face and cheek lift are in FaceRep, on the App Store.
#looksmax #hollowcheeks #faceworkout #facerep
Turn the AI label on (AI pictures and AI voice).

YouTube (Short):
Sucking your cheeks in isn't hollow cheeks #shorts
Cheeks are muscle and fat. Fish face works the muscles inside your cheeks, cheek lift works the ones that raise your smile. FaceRep, on the App Store.
#looksmax #hollowcheeks #facerep #shorts
Altered or synthetic content: No (an illustrated guy, not a real person, place or event).

TikTok:
Sucking your cheeks in isn't hollow cheeks 👀 Train the muscle, skip the posing. FaceRep is on the App Store.
#looksmax #hollowcheeks #faceworkout #facerep
AI-generated content: On (AI pictures and AI voice).
