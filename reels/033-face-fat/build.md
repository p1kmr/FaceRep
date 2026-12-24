# 033 · How to build it

**Changed on 24 Dec, after the first build:** his cheek lift is now a generated picture (`../new-poses.md`, `kit/posed.js`), not pixels moved with
`bumped()` or `lifted()`. Where this guide or `target/` shows the old way, `reel.js` is right.

For whoever writes `reel.js`. The words, captions, word times and limits are in `script.md`. The look is decided:
`target/*.jpg` are the approved layouts and `target/layout.js` is the code that drew them. The job is to turn those
stills into one moving reel, not to design a new one.

## Read first, in this order

1. `script.md`, all of it.
2. Every picture in `target/`.
3. `target/layout.js`: copy its cameras, positions, sizes, `water()` and `FORWARD`.
4. `../029-mewing-vs-press/reel.js`: copy its structure (header comment, WORDS, `timing`, SHOTS, CAPS, `frame`,
   `check`, the REEL export, `looped`).
5. `../023-hollow-cheeks/reel.js`: `hook`, `scan` and `lift` show the same effects moving.

## What a good one looks like

- Something moves in every second: the bar, the water, his head, the muscle, or at least the slow camera push.
- Each title lands on the word it belongs to, not before it and not after it. Always use `W('n-4', 0)`, never a typed time.
- One idea on screen at a time: at most two title boxes, one small tag and the caption.
- The man is only the one in `033-face-fat/art/`: loose wavy hair with a fade. Never a curly-haired man, and never a
  picture from another reel's `art/` (023's fish picture looks like someone else; use 023 for its code only).
- He is the same man in the same light in every shot. Only the "but" shot drains the colour.
- With the sound off it still makes sense.

## Motion, shot by shot

`front(z)` and `side()` are the cameras in `layout.js`. "Push z a to b" means `front(mix(a, b, eo((t - t0) / d)))`, with
t0 the shot's start and d its length. Titles use `slamWords(c, words, t, at, {...})` with the sizes in `layout.js`.
Seconds in brackets are only there to check the result.

**1. hook, 0 to V n-2 (0-3.16)**
- Push z 1.1 to 1.2. Both titles are there from t 0 (`at` -1): the first frame is the cover, with nothing fading in.
- The bar goes from y 860 at t 0 to y 1500 at the end of the shot, easing out, with the X-ray above it (`sweep`). Face
  points pop in as the bar reaches them (`barTimes` with the same y0, y1 and duration, or they won't match the bar).
- No app name, no app icon, no FACEREP SCAN tag here or anywhere before the last shot.

**2. body, V n-2 to V n-3 (3.16-5.94)**
- Pull back z 1.2 to 1.0 over 1.2 s, then hold. This shot follows on from the hook: **no white flash on this cut.**
- The bar goes on from y 1500 to 2100 in the first 1.0 s. After that he is all X-ray until the shot ends, the points at
  alpha 0.6.
- WHOLE BODY at `W('n-2', 4)` (3.96). NOT ONE SPOT at `W('n-2', 7)` (4.78).

**3. but, V n-3 to V n-4 (5.94-7.88)**
- A hard cut: the photo again, grey and frozen, `front(1.0)` with k times 1 to 1.08 in the first 0.12 s, then still.
- This is the one still moment, and it is on purpose: no beat, no bar, no points.
- BUT... at `W('n-3', 0)` (6.00). NOT ALL OF IT IS FAT at `W('n-3', 1)` (6.49).

**4. water, V n-4 to V n-5 (7.88-11.87)**
- Colour is back. Push z 1.12 to 1.22.
- The lenses open from t0 + 0.1 (left) and t0 + 0.2 (right), 0.4 s each. The level rises from 0 to 0.55 over 0.7 s as they
  open, stays there with the surface moving, then sinks to 0.2 from `W('n-4', 8)` (11.37) over 0.45 s, easing.
- SALT at `W('n-4', 0)` (7.93), + BAD SLEEP at `W('n-4', 2)` (8.90). At `W('n-4', 4)` (9.92) both are gone and THAT'S WATER
  slams in: draw one set or the other, never both.
- Readout: CHEEKS ▸ WATER from t0 + 0.5, WATER ▸ GOING DOWN from `W('n-4', 8)`. No percentages, no numbers.
- Don't warp, slim or relight his face. Only the water moves.

**5. posture, V n-5 to V n-6 (11.87-16.11)**
- `side()`, with a tiny push (z 1.3 to 1.34). The head is fully forward (amount 1) until `W('n-5', 6)` (14.06), then glides
  to 0 by the end of "shoulders." (15.06) with `smooth`, slowly enough to be seen. It stays at 0.
- The red line from ear to shoulder draws on at t0 + 0.3, with the tag HEAD FORWARD. While the head glides the line follows
  his ear: `guy.at(EAR, amount)`. At `W('n-5', 8)` (14.59) it turns cyan and the tag becomes EARS OVER SHOULDERS.
- POSTURE at `W('n-5', 5)` (13.43). LOOK AGAIN at `W('n-5', 9)` (15.51).
- Make the `posture()` object once, not on every frame: it is slow.

**6. muscle, V n-6 to V n-7 (16.11-18.79)**
- Push z 1.12 to 1.22. The lenses open from t0 + 0.1 and t0 + 0.2, the muscle relaxed (k 0), the tag SMILE MUSCLE from
  `W('n-6', 2)` (16.47).
- From `W('n-6', 5)` (17.62) k goes 0 to 1 over 0.5 s with `smooth`, for all of these together: `lifted(pic, k)`, the
  muscle's contraction, and the lens and muscle points through `movedBy`. Then k stays at 1.
- THIS YOU CAN TRAIN at `W('n-6', 5)`. CHEEK LIFT at `W('n-6', 8)` (18.39).

**7. card, V n-7 to the end (18.79-23.89)**
- `endCard(c, t, img.icon, img['02-straight'], { cardAt: W('n-7', 2), wordsAt: V['n-7'] + 0.1 })`. This is the first time the
  app is seen.
- SALT, SLEEP OR POSTURE? at `W('n-7', 3)` (20.28).
- `looped(frame, REEL_SECONDS, 0.3)` fades the last 0.3 s into the cover.

White flash (`flash`) on every cut except the first one (hook to body). Captions on top of everything, y 1545, size 86.

## Sound

- hits: the start of each shot. cuts (whooshes): the start of each shot after the first.
- quiet: from `V['n-3']` to `V['n-4']`. scratches: `V['n-3'] - 0.03`.
- dings: `W('n-4', 5)`, `W('n-5', 5)`, `W('n-6', 5)`, `W('n-7', 2)`. end: `END('n-7') + 0.6`.
- `voice: Object.entries(V).map(([id, at]) => ({ id, at }))`. The seven clips are already in `voice/`: don't remake them.

## Code rules

- One new file: `reels/033-face-fat/reel.js`, under 300 lines, one function per shot. Import from `/page/...` as 029 does.
- Copy what you need out of `layout.js`; don't import it.
- No changes to shared code, other reels, `script.md` or `target/`. No new packages, pictures or voices.
- `stills` must hold these 16 moments, so the sheet shows every state:
  0, 1.6, 3.4, 4.5, 5.3, 6.3, 7.2, 8.4, 9.5, 11.75, 12.6, 14.5, 15.8, 17.0, 18.6, 21.0.
- `check(t)` returns the shot's name, start, end and `faceBoxes(cam, FRONT_SPOTS)` or `faceBoxes(cam, PROFILE_SPOTS)` with the
  camera of that moment. For the card, use 029's card line.

## Check it, three rounds

**Round 1, the checker** (node only):

    node reels/check.mjs reels/033-face-fat

It must say `no errors, no NaN` and `0 box warnings`.

**Round 2, the stills** (needs Chrome or Chromium):

    node reels/render.mjs reels/033-face-fat --stills

Open the stills one by one beside the target pictures: 0 with 1-hook-cover, 5.3 with 2-body, 7.2 with 3-but, 9.5 with
4a-water-full, 11.75 with 4b-water-low, 12.6 with 5a-posture-forward, 15.8 with 5b-posture-back, 18.6 with 6-muscle, 21.0 with
7-card. The layout must match; the camera may be a little closer. At 11.75 the water must be low, at 12.6 POSTURE is
not there yet, and both are right.

**Round 3, the video** (needs ffmpeg too):

    node reels/render.mjs reels/033-face-fat --ffmpeg

Take a frame every 0.5 s from `out/reel.mp4` and look at all of them.

## Mistakes to look for, each one a "fix it"

1. A title over his eyes, brows or mouth, or two boxes touching.
2. A title that comes before its word is said, or stays into the next shot.
3. SALT or + BAD SLEEP still there behind THAT'S WATER.
4. Water with a red or pink glow, or water drawn outside its circle.
5. A lens that slides off his cheek while the camera pushes in (its centre must go through `toScreen` every frame).
6. The muscle lens staying put while his cheeks lift.
7. His head jumping back instead of gliding, or the line not following his ear.
8. Face points lighting up before the bar reaches them.
9. More than about a second with nothing moving, outside the "but" shot.
10. His face slimmer, smoother or lit differently from one shot to the next.
11. The app's name or icon anywhere before 18.8 s.
12. A jump at the loop: the last frame must fade into the cover.
13. A caption cut off, or left over from the shot before.

Fix and render again until none of the thirteen is there. If something in this note can't be done as written, do the
closest simple thing and say so in the report. Don't replace it with a new idea.
