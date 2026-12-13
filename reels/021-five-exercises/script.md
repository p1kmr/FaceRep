# 021 · Five exercises, ranked

A countdown of five looksmax face exercises, 5 to 1, then FaceRep. 23 s, 1080 x 1920, a phonk-style beat made in
code, captions only (no narrator yet). Script 7 in the owner's Claude Doc "FaceRep reels: rulebook and hook scripts".

- **The guy**: the explainer guy from 014–019.
  - `019-jawline/art/01-front.png` for the hook, mewing, jaw clench and the end card.
  - `014-phone-neck/art/01-straight.png` (his profile) for the chin tuck.
  - `art/03-fish-face.png` and `art/04-chin-lift.png` are new: 768 x 1376, made with Figma's image tool
    (Google model, gemini-3.1-flash-image) from his look in words. The tool takes no reference picture, so he is
    matched by description, like 017's and 019's pictures.
- **Rendered with `reel.py`**, not `render.mjs`: the cloud session that made it had no Chrome, so the look of
  `page/explain.js` (Anton captions with one yellow keyword, cyan scan, label chips, rank badge, App Store card) is
  redrawn in Python Pillow and piped to ffmpeg. Run:
  `python3 -I reels/021-five-exercises/reel.py reels reels/021-five-exercises/art reels/021-five-exercises/out`
  (add `--stills` for one frame per section). Needs Pillow, numpy, ffmpeg and Inter fonts at
  `/usr/share/fonts/opentype/inter/`. It can be ported to `reel.js` + `render.mjs` later to get a voice.

## Shots

| Time | Shot | On screen | Caption |
|---|---|---|---|
| 0–2 | hook | Cover: his face half X-ray (navy, edges glowing cyan), the scanner bar halfway down and running to the bottom; face points join into a mesh as it passes; the masseters and cheek muscles light up red. 5 LOOKSMAX / FACE EXERCISES, SCANNING FACE %, then 5 MOVES FOUND. | |
| 2–5.6 | 5 mewing | His profile, close. The tongue-check X-ray lens on his mouth: the tongue low and red, then the tip and the whole tongue rise flat to the roof and turn cyan, the back part glows. TONGUE LOW, then TONGUE UP. | TONGUE UP, LIPS CLOSED · TRAINS HOW IT RESTS · WON'T MOVE BONE |
| 5.6–9.2 | 4 fish face | A lens on each cheek: the cheek muscle (buccinator) pulls in and holds; yellow rings count the hold. | SUCK CHEEKS IN · WORKS YOUR CHEEKS · HOLD 5 |
| 9.2–12.8 | 3 chin lift | Looking up; one big lens on his neck: the platysma's two sheets tighten with each rep. | LOOK UP · LOWER LIP OVER · TRAINS UNDER THE JAW |
| 12.8–16.4 | 2 jaw clench | A lens on each jaw corner: the masseters tighten at half strength; a meter stops at 50%. | HALF STRENGTH · HITS THE MASSETER · CLICKS? SKIP IT |
| 16.4–20 | 1 chin tuck | His profile; a lens on his neck: the neck bones tipped forward (red) glide back into a straight stack (cyan), then the ear-over-shoulder line and the jaw's angle. HEAD FORWARD, then EARS OVER SHOULDERS. | CHIN BACK · EARS OVER SHOULDERS · JAW ANGLE SHOWS |
| 20–23 | card | His face fades into the pale blue, ON THE APP STORE, the App Store card "FaceRep: Looksmax Face Workout". | REAL REPS, NO GADGETS |

## Facts

- Mewing is named as tongue posture only: "won't move bone". No face-shape or bone changes are promised.
- The muscles and neck bones in the lenses are drawings of where they sit, not pictures of him changing.
- Chin Lift's cue matches the app's ("push your lower lip over your top lip"). Jaw clench says half strength and
  to skip it if the jaw clicks.
- No results, no prices, nothing free, no score or face rating. iOS only, the end card says ON THE APP STORE.
- The App Store name "FaceRep: Looksmax Face Workout" is the 1.0.1 name; check it is live before posting.
- Add the platform's AI-generated label when posting, since the pictures are AI-made.
