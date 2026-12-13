# 021 · Five exercises, ranked

A countdown of five looksmax face exercises, 5 to 1, then FaceRep. About 25 s, 1080 x 1920, the phonk beat made in
code (`page/sound.js`), narrator Puck (Gemini, `voice.json`). Script 7 in the owner's Claude Doc "FaceRep reels:
rulebook and hook scripts".

- **The guy**: the explainer guy from 014–019.
  - `art/01-front.png` is 019's front picture (hook, jaw clench, the end card); `art/02-straight.png` is 014's
    profile (mewing, chin tuck).
  - `art/03-fish-face.png` and `art/04-chin-lift.png` are new: 768 x 1376, made with Figma's image tool
    (Google model, gemini-3.1-flash-image) from his look in words. The tool takes no reference picture, so he is
    matched by description, like 017's and 019's pictures.
- **The scan** is the shared look in `page/scanfx/` (the same as 022–024): his picture as a neon X-ray, a scanner bar
  that wipes it on, face points that join into a mesh, X-ray lenses with a radar beam, tick ring and yellow progress
  arc, fibered muscles that tighten, and HUD lines that type themselves.
- **Render `reel.js`** with `node reels/render.mjs reels/021-five-exercises` (add `--stills` for the stills). It is
  the port of `reel.py` (13 Dec, Python Pillow, made when the cloud session had no Chrome); `reel.py` is kept next to
  it as the first version, but `reel.js` is the one to render now.

## Shots

The times are from the first draft; the reel now runs 25 s on the real take (see Voice below), and the shots follow the
clips.

| Time | Shot | On screen | Narrator |
|---|---|---|---|
| 0–2.1 | hook | Cover: his face half X-ray (navy, edges glowing cyan), the scanner bar halfway down and running to the bottom; face points join into a mesh as it passes; the masseters and cheek muscles light up red. 5 LOOKSMAX / FACE EXERCISES, SCANNING FACE %, then 5 MOVES FOUND, then a RANKED chip. | Five looksmax face exercises, ranked. |
| 2.1–6.9 | 5 mewing | Rank 5, MEWING. His profile, close. The tongue-check X-ray lens on his mouth: the tongue low and red, then on "tongue up" the tip and the whole tongue rise flat to the roof and turn cyan, the back part glows. TONGUE LOW, then TONGUE UP; the HUD ends on POSTURE ONLY ▸ NO BONE CHANGE. | Number five, mewing: tongue up on the roof, lips closed. Posture only, it won't move bone. |
| 6.9–10.3 | 4 fish face | Rank 4, FISH FACE. A lens on each cheek: the cheek muscle (buccinator) pulls in on "suck" and holds; yellow rings and HOLD 1/5 → 5/5 ▶▶ SPED UP count the hold, a tick on each count. | Number four, fish face: suck your cheeks in, hold five. |
| 10.3–13.7 | 3 chin lift | Rank 3, CHIN LIFT. Looking up, a white arrow on "look up"; one big lens on his neck: the platysma's two sheets tighten with each push of the lower lip. | Number three, chin lift: look up, lower lip over the top. |
| 13.7–17.6 | 2 jaw clench | Rank 2, JAW CLENCH. A lens on each jaw corner: the masseters tighten at half strength; a meter stops at 50% on "half". On "clicks" the rings turn red and the HUD says JAW CLICKS ▸ SKIP IT. | Number two, jaw clench at half strength. If your jaw clicks, skip it. |
| 17.6–21.1 | 1 chin tuck | Rank 1, CHIN TUCK. His profile; a lens on his neck: the neck bones tipped forward (red) glide back into a straight stack (cyan) on "chin straight back", then the ear-over-shoulder line on "ears" and the jaw's angle. HEAD FORWARD, then EARS OVER SHOULDERS. | Number one, chin tuck: chin straight back, ears over your shoulders. |
| 21.1–25 | card | His face soft in the pale blue, the App Store card "FaceRep: Looksmax Face Workout" on "FaceRep", ON THE APP STORE. | Train them with FaceRep, on the App Store. |

Captions say each line as it is spoken (Anton, keywords in yellow), from "Number five" on; the cover title says the
first line. The beat: a whoosh and a hit into each shot, ticks on the fish face hold, a ding when the meter reaches
50%, when the neck stacks and on the store card.

## Facts

- All five are FaceRep exercises (`app/src/constants/exercises.ts`): `01-jaw-clench` (masseter, marked jawCaution),
  `02-chin-lift` (platysma), `04-mewing` (tongue), `07-fish-face`, `11-chin-tuck`. So "Train them with FaceRep" holds.
- Mewing is named as tongue posture only: "won't move bone". No face-shape or bone changes are promised.
- The muscles and neck bones in the lenses are drawings of where they sit, not pictures of him changing.
- Chin Lift's cue matches the app's ("push your lower lip over your top lip"). Jaw clench says half strength and
  to skip it if the jaw clicks.
- No results, no prices, nothing free, no score or face rating. iOS only, the end says on the App Store.
- The App Store name "FaceRep: Looksmax Face Workout" is the 1.0.1 name; check it is live before posting.
- Add the platform's AI-generated label when posting (AI pictures and AI voice).

## Voice and rendering (on the Mac)

`voice.json` holds seven lines, 74 words: the hook, the five exercises from 5 to 1, and the end. The voice in `voice/`
is one Gemini take (Puck, 13 Dec, made on the Mac), every clip checked with whisper (on n-2 alone it hears "bones";
in the whole take it hears "bone.", and the cut keeps the whole word, so it is kept). `WORDS` in `reel.js` are measured
from that take, so the shots and captions follow the real clips. A new take costs a Gemini request: only when the owner
asks. From the repo root on the Mac:

    node --env-file=../.env reels/voice.mjs reels/021-five-exercises
    node reels/words.mjs reels/021-five-exercises

then paste the printed lines over `WORDS` in `reel.js`, and render with `node reels/render.mjs reels/021-five-exercises`.
render.mjs mixes the voice clips over the beat at the times in `REEL.voice`.
