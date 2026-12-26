# The empty seat: a 30-second FaceRep film

Vertical, 1080 x 1920, 30 pictures a second. Every picture and every sound is made by the code in `code/`. No AI pictures, no stock music.

| File | What it is |
|---|---|
| `script.md` | the story, second by second, and what holds for every change |
| `post.txt` | caption, tags, titles |
| `cover.jpg` | the cover |
| `look/` | the man of the film, and three finished frames |
| `sound/` | music and effects on their own, to put a voice or another song over |
| `code/` | the film itself |

The finished MP4 isn't here, because this repo is public and videos stay out of it. It is in the private medicine-reminder repo, branch `claude/finished-videos`, as `facerep-films/story-01-empty-seat.mp4`.

## Make the film on a Mac

You need no AI helper for this. Do step 1 once, then steps 2 to 4.

1. Install the tools. Open **Terminal** and run:
   ```bash
   xcode-select --install      # the compiler and python3; click Install in the window that opens
   brew install node ffmpeg    # Node 22 or newer. No Homebrew yet? Its install line is on https://brew.sh
   ```
2. Go to the code and get its one library:
   ```bash
   cd reels/cinema/story-01-empty-seat/code
   npm install
   ```
3. Look at four small pictures first. This takes a minute or two, because the hair is grown the first time:
   ```bash
   npm run test-picture        # then open out/test.png
   ```
4. Make the whole film:
   ```bash
   npm run film                # then open out/the-empty-seat.mp4
   ```
   It draws 900 full-size pictures, a second of film at a time. On a cloud computer with 4 cores that took about 50 minutes. It has not been
   timed on a Mac. Keep the Mac plugged in and awake. If it stops, run the same line again: finished seconds are kept in `out/parts`.

## Change something

| To change | Edit | Then |
|---|---|---|
| the words on the picture | `code/words.js` | `npm run finish` (a minute or two) |
| when a scene starts | `code/times.js` | delete `out/parts`, `npm run film` |
| one scene | its function in `code/shots/` | delete that second, for example `out/parts/s12.mp4`, then `npm run pictures && npm run finish` |
| the music | `code/sound/score.mjs` | `npm run sound && npm run finish` |
| the noises | `code/sound/cues.mjs` | `npm run sound && npm run finish` |
| the cover | `code/shots/cover.js`, `code/render/cover.mjs` | `npm run cover` |

One moment, without the whole film: `node --no-warnings render/film.mjs --stills=22.6 --w=720 --cols=1 --clean --out=out --name=look.png`

## If something goes wrong

- **clang++ is missing:** step 1, first line.
- **needs @napi-rs/canvas:** `npm install` in `code/`.
- **A second says FAILED:** run `npm run pictures` again. It draws only what is missing.

## How it works, in short

`film.js` picks the scene for a moment, `shots/` puts people and things into a small 3D world, `cast/` builds the people (hair is made of thousands of
single strands), `sets/` builds the places, and `render/march.cpp` draws it with light and shadow and then paints over it. `sound/` makes the music
and the noises from plain numbers.

Fonts: Young Serif, Lora, Inter and Fraunces, all under the SIL Open Font License (texts in `code/assets/fonts/`).
