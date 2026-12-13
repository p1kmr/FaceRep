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
| 0–2 | hook | His face under a cyan dot grid, scan line sweeping, corner brackets: 5 LOOKSMAX / FACE EXERCISES. | |
| 2–5.6 | 5 mewing | Badge 5, MEWING. Cyan arc on his lips, an arrow pushing up behind them. | TONGUE UP, LIPS CLOSED · TRAINS HOW IT RESTS · WON'T MOVE BONE |
| 5.6–9.2 | 4 fish face | Badge 4, FISH FACE. Rings on the hollows of his cheeks, a hold timer filling. | SUCK CHEEKS IN · WORKS YOUR CHEEKS · HOLD 5 |
| 9.2–12.8 | 3 chin lift | Badge 3, CHIN LIFT. His profile looking up, a line traced down the front of his neck, UNDER THE JAW chip. | LOOK UP · LOWER LIP OVER · TRAINS UNDER THE JAW |
| 12.8–16.4 | 2 jaw clench | Badge 2, JAW CLENCH. Cyan ovals on both masseters, a meter that stops at half. | HALF STRENGTH · HITS THE MASSETER · CLICKS? SKIP IT |
| 16.4–20 | 1 chin tuck | Badge 1, CHIN TUCK. His profile: a red head-forward line slides back onto the cyan ear-over-shoulder line, the jaw's angle marked. | CHIN BACK · EARS OVER SHOULDERS · JAW ANGLE SHOWS |
| 20–23 | card | His face fades into the pale blue, ON THE APP STORE, the App Store card "FaceRep: Looksmax Face Workout". | REAL REPS, NO GADGETS |

## Facts

- Mewing is named as tongue posture only: "won't move bone". No face-shape or bone changes are promised.
- Chin Lift's cue matches the app's ("push your lower lip over your top lip"). Jaw clench says half strength and
  to skip it if the jaw clicks.
- No results, no prices, nothing free, no score or face rating. iOS only, the end card says ON THE APP STORE.
- The App Store name "FaceRep: Looksmax Face Workout" is the 1.0.1 name; check it is live before posting.
- Add the platform's AI-generated label when posting, since the pictures are AI-made.
