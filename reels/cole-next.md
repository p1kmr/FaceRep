# Cole's reels: where they stand and how to go on

Written 26 Dec 2026. Read this before you touch 048 to 062. The words are in `cole-scripts-048-057.md` (approved) and `cole-scripts-058-062.md`
(**not yet approved by the owner**: show them first).

## Where they stand

| Reels | State |
|---|---|
| 048 to 057 (Drive 57 to 66) | Built: captions carry every word, the phonk beat with comic sound effects, no voice yet. `check.mjs` runs them without errors. **They were rendered without Chrome** (a canvas in node), so no one has seen them in this repo's own `render.mjs` yet |
| 058 to 062 (Drive 67 to 71) | Scripts only |

`check.mjs` gives 0 box warnings, except 050 (2: the label on the balm stick) and 057 (16: looked at one by one, listed in its `script.md`).
The MP4s are not in git, as always (`out/` is ignored). Each reel's post text is in its `post.txt`.

## First, on the Mac: try 048 in Chrome

    node reels/check.mjs reels/048-quit-in-january
    node reels/render.mjs reels/048-quit-in-january --stills      look at every still
    node reels/render.mjs reels/048-quit-in-january               look at frames of the MP4, listen to the whole of it

What can differ from the first render: captions are Avenir Next in Chrome (they were Inter), chips are Menlo, the store card uses Apple's font, so
words can be a few pixels wider; and the sound is Chrome's own, where the first one followed its formulas. Nobody has listened to these ten while
making them: the levels were only measured. If 048 is right, the other nine use the same shared code. If something is off in `page/cole/` or
`page/comic/`, fix it there once, then look at all ten again.

## Puck's voice

`voice.json` is ready in all ten, and pictures, captions and sounds hang on the words, so nothing has to be drawn again:

    node --env-file=.env reels/voice.mjs reels/NNN-name       one Gemini request a reel, one clip per line
    node reels/words.mjs reels/NNN-name --write               the real times into reel.js
    node reels/check.mjs reels/NNN-name
    node reels/render.mjs reels/NNN-name --stills             look, then the same without --stills

Listen to every clip. If a line was cut in the wrong place, set it by hand as in 043. Each `script.md` says what to watch in that reel. The pauses in
`timing(..., { after })` are where the jokes happen: keep them. Commit `voice/` with the reel. The AI label's reason in `post.txt` becomes "AI
pictures and AI voice".

## A new Cole reel (058 to 062)

1. The owner's yes to the words. Then a folder `NNN-name/` like `048-quit-in-january/` (the model): `script.md`, `voice.json`, `reel.js`, `art/`, `post.txt`.
2. `voice.json`: the approved words, one line per clip. A line that needs its own pause (048's "It isn't.") is a clip of its own; the words stay.
3. `node reels/words.mjs reels/NNN-name` prints a guess of each word's time at Puck's speed. Put it in WORDS, one clip on one line each, so
   `--write` can replace it when the voice is there.
4. Hang everything on the words: `W('n-2', 3)`, `V['n-4']`, `END('n-6')`, never a typed second.
5. Drawings of its own go in `page/<word>/`, imported as `/page/<word>/file.js` (render.mjs serves `page/` and one folder down, nothing else).
   Don't change what a shared drawing or effect already does: ten reels use them.
6. `check.mjs`, `--stills`, the MP4, frames in between, then listen.

Rules on top of README's: Cole's face stays as in his pictures (brows never up, eyes never wider) and nothing crosses it, not for one frame. No
spots or dirt on his skin unless the reel is about it. Nothing gross: no fluids, no blood, no real-looking skin. No medicine or brand named. The
wrong claim gets its red cross within half a second. A joke that fits the words, and one or two more: someone who doesn't care about the app should
still want to send it to a friend. New pictures only as edits of `01-front` (`pose.sh`).

## Ready to use

Shared by all ten:

| File | What |
|---|---|
| `page/cole/cut.js` | Cole without his background, in a scene of your own: `cole(c, img['01-front-cut'], stand({ x, eyes, k }))`; his shirt goes on past the picture. `blueSky`, `lens` (the scene's camera), `facesIn` (for `check`) |
| `page/cole/ink.js` | the pen: flat colour, one hard shadow inside, dark brown outline of 6 to 7 px: `ink(c, 'M0,0 ...', { fill, inside })`, `paint`, `pen`, `at`, `letters`, `rnd` |
| `page/cole/hand.js` | a hand in his colours: claw, holding a pen, pointing, thumb up, and `grip` (two fists round a bar) |
| `page/cole/marks.js` | `wrong` (red title, red cross) and `right` (two titles), as in 047 |
| `page/cole/shoe.js`, `crow.js` | a gym shoe; a crow that sits, nods, caws and flies |
| `page/comic/mix.js` | `makeSound: comicSound` in REEL, and `comic: { list: [['pop', 3.2], ['slide', 5, { len: 0.4 }]] }`: effects over the phonk beat |
| `page/comic/effects.js` | 86 effects made in code, one function each: pop, buzzer, snore, funeral, thunder, boing, splash, crackle, kettle, giggle, mmph, rip, ow, baa ... |
| `cutout.py` | a picture without its blue: `python3 reels/cutout.py in.png out.png` (numpy, Pillow). For a side picture `--keep-edges`, then `055-bad-breath/clean-edge.py` |

Drawn for one reel, free to borrow:

| Folder | From | What |
|---|---|---|
| `page/quit/` | 048 | graveyard, calendar, alarm clocks, barbell, sparks, sleeping bubble, streak badge, dust |
| `page/pimple/` | 049 | the pimple with moods and muscles, speech bubble, rep board, thought cloud, week calendar, pinching hand, oven mitt |
| `page/lips/` | 050 | desert, cactus with moods, tongue and biting teeth for his mouth, balm; Cole's pout is `050-ruining-your-lips/art/08-pout` |
| `page/ice/` | 051 | bathroom with a bowl, splashes, a block of ice that cracks, goldfish, butter with sunglasses, ice cube, egg timer |
| `page/bald/` | 052 | Cole bald (on any front `-cut` picture), a cap he can wear, a hair with a face, family pictures, magnifier |
| `page/pan/` | 053 | kitchen, sink with foam, thermometer, a frying pan with his hair and face, gloves, brush, drill, towel, lobster, duck |
| `page/shave/` | 054 | foam on his own face with his mouth free, a razor from new to old with a beard, tiled bathroom, shower, count board (060 can use most of it) |
| `page/stink/` | 055 | a cloud with moods, a plant that faints, a fly, a nobleman in his frame, the inside of a mouth, toothbrush, floss |
| `page/tape/` | 056 | tape for his mouth, sheep in four jobs, court, classroom, bedroom by night and day with pillow and blanket (062 can use it), a phone |
| `page/burn/` | 057 | ski slope, sun with moods, doormen, goggles that mirror things, snowman, `skin.js` (tints only his skin) |

## Learned while making them

- A picture's bottom and sides are cut: smaller than the frame he needs `cole()`, which draws the rest of the shirt.
- Titles sit on his hair: with `stand({ eyes: 684 })`, y 316 and 462 stay clear of his brows. Props go below his chin, down to y 1490; the caption is at 1545.
- The right 140 px below y 1100 are under the Reels buttons: no joke there.
- Marks behind his head go before `cole()`, so they never touch his face. Things that fly past did cross it in the first tries: look at every
  frame of a fast moment, not only at the stills.
- An effect more than about 3 dB below the beat is lost. Raise it, or stop the beat there (`cues.quiet`), which is the strongest effect of all.
- Would make 055's first second better: a side picture of Cole with his mouth open (`pose.sh`). Not needed.
