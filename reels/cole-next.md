# Cole's reels: where they stand and how to go on

Written 26 Dec 2026, the same day brought up to date: all fifteen are built. Read this before you touch 048 to 062 or make a new one. The words are in
`cole-scripts-048-057.md` and `cole-scripts-058-062.md`, both approved by the owner.

## Where they stand

| Reels | State |
|---|---|
| 048 to 057 (Drive 57 to 66) | Built: captions carry every word, the phonk beat with comic sound effects, no voice yet (the owner: none unless asked). First made without Chrome; **all ten rendered in Chrome on the Mac on 26 Dec** and looked at, two frames a second |
| 058 to 062 (Drive 67 to 71) | Built with Puck's voice (one Gemini request each), rendered in Chrome, looked at two frames a second and closer in the fast moments, the words checked with whisper |

The next Cole reel is 063, Drive 72.

`check.mjs` gives 0 box warnings, except 050 (2: the label on the balm stick), 057 (16: looked at one by one, listed in its `script.md`), 059 (2) and
062 (3): a board and a sign on their way up from below the frame.
The MP4s are not in git, as always (`out/` is ignored). Each reel's post text is in its `post.txt`.

## Tried in Chrome on the Mac, 26 Dec 2026

All ten: `check.mjs`, `--stills` and the MP4. Captions, chips and the store card sit where they should. Two things were off and are fixed:

- The lettering on bubbles, boards and signs sat 0.11 of its size too high, because Chrome's `textBaseline = 'middle'` puts Anton's capitals higher
  than the first renderer did. `letters()` in `page/cole/ink.js` now sets them by the baseline. The titles (`slamWords`) sit a little high in their
  boxes too, as in 047 and the reels before it; that is their shared look, so it stays.
- 052: the caption touched PROBABLY INNOCENT, so the hat's board is 16 px higher.

Nobody has listened to the fifteen yet: the levels were only measured.

## Puck's voice

`voice.json` is ready in all ten, and pictures, captions and sounds hang on the words, so nothing has to be drawn again:

    node --env-file=.env reels/voice.mjs reels/NNN-name       one Gemini request a reel, one clip per line
    node reels/words.mjs reels/NNN-name --write               the real times into reel.js
    node reels/check.mjs reels/NNN-name
    node reels/render.mjs reels/NNN-name --stills             look, then the same without --stills

Listen to every clip. If a line was cut in the wrong place, set it by hand as in 043. Each `script.md` says what to watch in that reel. The pauses in
`timing(..., { after })` are where the jokes happen: keep them. Commit `voice/` with the reel. The AI label's reason in `post.txt` becomes "AI
pictures and AI voice".

## A new Cole reel

1. The owner's yes to the words. Then a folder `NNN-name/` like `061-ears-trying-to-move/` (the model with a voice; 048 is the one without): `script.md`, `voice.json`, `reel.js`, `art/`, `post.txt`.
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

**From 058 on, no loose hands** (the owner, 26 Dec: "try to generate full character"): when a shot needs his hands or his body, it gets a generated
picture of the whole Cole, not `page/cole/hand.js` beside his bust. The `scene` framing of `pose.sh` allows hands
(it is only in the owner's newer, uncommitted copy in the main checkout: run that one by its path). Tried on 26 Dec with a standing Cole and a
yawning one, and both were clearly him. LOOK for `pose.sh`: "hair (thick dark brown messy textured hair, voluminous on top with a few strands on his
forehead, and a skin fade on the sides), blue eyes, plain black crew-neck t-shirt, the same clean flat 2D cartoon style with bold even dark-brown
outlines and flat cel colours with one soft shadow tone". Say "his eyebrows flat and low" in every change text: the yawn lifted them a little.
agy has a quota: it ran out on 26 Dec (error 429, back some hours later). Three pictures were wanted and never made: Cole holding the yawn in, washing
his hands, and with a hand behind his ear. 058, 059 and 061 are drawn without them.

## Ready to use

Shared by all ten:

| File | What |
|---|---|
| `page/cole/cut.js` | Cole without his background, in a scene of your own: `cole(c, img['01-front-cut'], stand({ x, eyes, k }))`; his shirt goes on past the picture. `blueSky`, `lens` (the scene's camera), `facesIn` (for `check`) |
| `page/cole/ink.js` | the pen: flat colour, one hard shadow inside, dark brown outline of 6 to 7 px: `ink(c, 'M0,0 ...', { fill, inside })`, `paint`, `pen`, `at`, `letters`, `rnd` |
| `page/cole/body.js` | the whole Cole, from 058 on: `body(c, img['16-chin-cut'], whole('chin', { x, eyes, k }))`; `FACES` has where his eyes, brows and mouth are in each of the twelve pictures; `endBody` is the App Store card with him standing on it. A picture cut at its sides must reach the frame's edges, or his cut arm shows |
| `page/cole/hand.js` | a hand in his colours: claw, holding a pen, pointing, thumb up, and `grip` (two fists round a bar) |
| `page/cole/marks.js` | `wrong` (red title, red cross) and `right` (two titles), as in 047 |
| `page/cole/shoe.js`, `crow.js` | a gym shoe; a crow that sits, nods, caws and flies |
| `page/comic/mix.js` | `makeSound: comicSound` in REEL, and `comic: { list: [['pop', 3.2], ['slide', 5, { len: 0.4 }]] }`: effects over the phonk beat |
| `page/comic/effects.js` | 94 effects made in code, one function each: pop, buzzer, snore, funeral, thunder, boing, splash, crackle, kettle, giggle, mmph, rip, ow, baa; from 058 on also yawn, siren, tiptoe, horn, deflate, crinkle, meow, rotor ... |
| `cutout.py` | a picture without its blue: `python3 reels/cutout.py in.png out.png` (numpy, Pillow). For a side picture `--keep-edges`, then `055-bad-breath/clean-edge.py`; for a whole Cole `--body` |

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
| `page/yawn/` | 058 | the ones who yawn: dog, statue, moon, phone; a park at night, a video player, a snail, a caption that yawns |
| `page/touch/` | 059 | a burglar mask for his hand, a vault with laser beams and an alarm, a security camera frame, germs, a doctor coat, a counter, a prison cell, a stopwatch |
| `page/beard/` | 060 | one whisker with a face, horns, a tiny barbell, stubble, a fjord with a ship, beard locks |
| `page/ears/` | 061 | his own ears, cut out and turned; waves, nightcaps, face muscles with arms, chips, cat, a very great grandpa, the LOST notice, the study's screen |
| `page/sleep/` | 062 | the pillow as a masked wrestler with a belt, the alarm clock as referee, bed pictures that fill the frame, beds from above, a record board, the remote, a year calendar, lines with suitcases |
| `page/burn/` | 057 | ski slope, sun with moods, doormen, goggles that mirror things, snowman, `skin.js` (tints only his skin) |

## Learned while making them

- A picture's bottom and sides are cut: smaller than the frame he needs `cole()`, which draws the rest of the shirt.
- Titles sit on his hair: with `stand({ eyes: 684 })`, y 316 and 462 stay clear of his brows. Props go below his chin, down to y 1490; the caption is at 1545.
- The right 140 px below y 1100 are under the Reels buttons: no joke there.
- Marks behind his head go before `cole()`, so they never touch his face. Things that fly past did cross it in the first tries: look at every
  frame of a fast moment, not only at the stills.
- An effect more than about 3 dB below the beat is lost. Raise it, or stop the beat there (`cues.quiet`), which is the strongest effect of all.
- Would make 055's first second better: a side picture of Cole with his mouth open (`pose.sh`). Not needed.
