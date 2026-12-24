# Building a reel from its guide

For whoever writes the `reel.js` files of reels 031 to 036. The words, the voice and the look of every shot are finished.
The job is to make the approved stills move. It is not to design, rewrite or improve them.

`033-face-fat/reel.js` was built this way and is the standard: same structure, same care, same length of file.

## What is in each reel's folder

| File | What |
|---|---|
| `build.md` | The guide: WORDS, timing, every shot second by second, captions, sound, stills. It wins over `script.md` |
| `script.md` | The idea, the facts behind it, what must not be said, the post text |
| `target/*.jpg` | The approved look, half size. Your frames must match them |
| `target/layout.js` | The code that drew them: exact cameras, positions, sizes, colours and helper functions |
| `voice/n-*.wav` | The finished voice. Never remake, cut or move it |
| `art/` | The only pictures you may use |

## For each reel, in this order

1. Read its `build.md` and `target/layout.js` in full. Open every picture in `target/`.
2. Read `033-face-fat/reel.js` once, for the structure: header comment, WORDS, `timing`, cameras, SHOTS, one function per
   shot, CAPS, `frame`, `check`, the REEL export, `looped`.
3. Write `reel.js` in that reel's folder. Copy the helpers you need out of `layout.js`; don't import it.
4. Do the three check rounds below. Fix, and do them again, until nothing is left.
5. Commit that one file. Only then start the next reel.

One reel at a time. A finished reel is worth more than two half-finished ones.

## Rules for the code

- One new file per reel: its `reel.js`, under 320 lines. No other file changes: not shared code in `page/`, not another reel,
  not `build.md`, `script.md`, `target/`, `art/` or `voice/`. No new packages, pictures, sounds or voices.
- Copy WORDS and the `timing(...)` line from `build.md` exactly.
- Every title, label and movement starts from the voice: `W('n-4', 2)` is when word 2 (counting from 0) of clip n-4 starts,
  `V['n-4']` is when the clip starts, `END('n-4')` when it stops. Never type a time. The seconds after a `W(...)` in the guide are
  only there to check yourself.
- "Push z a to b" means the camera goes from `a` to `b` over the shot, easing out: `mix(a, b, eo((t - t0) / d))`.
- "`smooth`" is `smooth(t, from, to)` from `kit/base.js`: 0 before `from`, 1 after `to`, soft at both ends.
- Titles: `slamWords(c, words, t, at, {...})` with the size, place and colour from `layout.js`. A title goes away at the end of its shot,
  or when the guide says so. On the first shot `at` is -1: the first frame is the cover, finished, nothing fading in.
- Typed labels must finish typing: `readout` needs `cps: 60`. `chip` and `hudTag` are fast enough.
- A smile, a smirk or a raised brow is never `bumped()` or `lifted()`: they look stiff. Use the generated pictures with `posed()`
  (`page/kit/posed.js`), as in 034: 034's `03-mouth-smile` with `MOUTH_SMILE`, its `04-real-smile` with `SMILE`. A new one: `new-poses.md`.
- After 036, his eyebrows and eyes never move up: no raised brow, no widened eyes, not even from a real picture (the owner, 22 Dec 2026:
  it doesn't look good). A pose whose brows sit higher (028's `02-fish`) gives only its mouth and cheeks.
- `bumped()` (his moving face) keeps one cache per bump list. Make each list once at the top of the file, always give it the
  same picture, and never build a list inside a shot.
- `posture()` is slow: make it once (`guy ??= posture(...)`), never on every frame.
- Points on his face go through `toScreen(p, cam)` on every frame, with that frame's camera, so nothing slides off him.
- `check(t)` returns `{ shot, start, end, face }`, with `face` from `faceBoxes(cam, FRONT_SPOTS)` or `faceBoxes(cam, PROFILE_SPOTS)` and
  the camera of that moment. For the card use 033's card line. For a number card or a panel shot, `face` is `{}`.
- A white `flash` on every cut, except where the guide says none.
- Captions: `{ y: 1545, size: 86 }`, drawn last, on top of everything.

## He is always the same man

Loose wavy hair with a fade, black t-shirt, the pictures in that reel's `art/`. Never a curly-haired man, never a picture from
another reel, never a new picture. Only the small movements in `layout.js` may move his face. Never slimmer, sharper or smoother.

## Check, three rounds

**Round 1, the checker** (node only):

    node reels/check.mjs reels/<folder>

It must end with `0 box warnings` and show no errors and no NaN.

**Round 2, the stills** (Chrome or Chromium):

    node reels/render.mjs reels/<folder> --stills

Open the stills one at a time, full size, next to the target picture named in the guide. Same layout, same colours, same
size. The camera may be a little closer.

**Round 3, the video** (add ffmpeg):

    node reels/render.mjs reels/<folder> --ffmpeg

Take two frames a second from `out/reel.mp4` and look at all of them.

If a tool is missing, say which round you couldn't do. Never say you looked at something you didn't.

## Mistakes to look for, in every reel

1. A title over his eyes, brows or mouth, or two boxes touching.
2. A title that comes before its word is said, or stays into the next shot.
3. Something that should be gone still there behind its replacement.
4. A lens, arrow, bracket or line that slides off his face while the camera moves.
5. A movement that jumps where the guide says it glides.
6. More than about a second with nothing moving, unless the guide says it is still on purpose.
7. A label cut off or not finished typing before its shot ends.
8. His face changing shape, or a different man.
9. The app's name or icon before the shot where the guide shows it.
10. A jump at the loop: the last 0.3 s must fade into the first frame.
11. A caption cut off, or left over from the shot before.
12. Anything below y 1600, or in the right 140 px below y 1100 (the TikTok and Reels buttons).

If something in a guide can't be done as written, do the closest simple thing and say so in the report. Don't replace it
with a new idea.
