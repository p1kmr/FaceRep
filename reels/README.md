# Promo reels

Short vertical videos (1080×1920, about 27 s, 30 fps) for Reels, TikTok and Shorts, made from the app's own exercise
clips (`videos/`) with the app's font (Anton), theme colours, mark and beeps.

```bash
cd reels
python3 make.py                      # the first four reels without a voice -> out/silent/<name>.mp4
python3 make.py desk-break           # one reel
python3 make.py --stills /tmp/look   # one still per second, no MP4 (a quick look)
```

The first four reels (train-your-face, for-him-for-her, desk-break, just-follow) now have a voice too: `follow.py`,
rendered by `story.py` into `out/<name>.mp4` like the other voiced reels. Their silent versions stay in `out/silent/`.

Needs `ffmpeg`, Pillow and NumPy. `reels.py` holds the reels and their words; `draw.py` the headlines, chips and end card.

- **Free exercises only** (`FREE`, the clips of `FREE_EXERCISE_IDS`): a Premium exercise's drawings never leave the Worker.
- **Words** follow CLAUDE.md's Text and Health rules: the app's own cues, no results, no looks or face-shape claims, no
  prices, no "#1". The end card (`END` in `reels.py`, shared by every reel): "FaceRep", "Looksmax & Jawline" (the
  owner's label, the store subtitle to be) and "Available on the App Store" in words (no Apple badge). "Looksmax" is
  only a label: no line says the moves change how anyone looks. Post "Available on the App Store" once the app is live.
- **Sound:** only the app's beeps (Squeeze, Relax, done); add music in the posting app.
- **Finished files are committed:** `out/*.mp4` and `out/covers/*.png`, full quality, so the owner can download the
  originals from GitHub (open a file, then Download raw file). Commit a reel again after re-rendering it.
- **Never lower the quality, for any reel (the owner's rule):** keep the render settings (1080×1920, 30 fps, x264
  CRF 20), and never re-encode, compress or resize a finished video or cover to make it fit somewhere (an upload
  limit, the Google Drive connector's ~7.5 MB per file). A file a tool can't take goes up as the original another way
  (the owner copies it from the Mac). GitHub and Drive ("FaceRep reels") hold the files in `out/`, byte for byte.

## Voiced reels (Rep, the mascot)

```bash
python3 story.py                       # all voiced reels -> out/<name>.mp4
python3 story.py --stills /tmp/look    # 3 stills a second with a silent stand-in voice (spends nothing)
python3 story.py tier-list --captions  # no voice: captions at reading pace (when the speech quota is out)
python3 record.py keep-up tier-list --fresh camera-off   # record missing lines, as far as today's requests go
python3 covers.py                      # a cover (thumbnail) per reel -> out/covers/<name>.png, all.png = the grid
```

| File | Job |
|---|---|
| `stories.py` | the scripts: each line is spoken, shown as captions, and has a shot |
| `games.py` | the game reels' scripts: guess the move, pick a card, camera off, 20 seconds, skip the hacks, tier list |
| `follow.py` | the follow-along scripts, the first four reels with a voice: train your face, for him for her, desk break, just follow |
| `rep.py` | Rep, the barbell-smile logo drawn as a character by code (never AI); a mascot for videos, not in the app |
| `shots.py` | the shots: Rep on red, an exercise clip (in, hold, out, loop), him and her side by side, Rep beside a guide, the end card |
| `scenes.py` | the game reels' scenes: three cards to pick from, a plain video call (camera off / on), the quiz bubble, a 3-second timer, the 20-second clock |
| `tier.py` | the tier list: the guide holding a move on top, rows S to C below where its card lands, and the NOPE row |
| `covers.py` | the covers: a headline, the reel's picture and the LOOKSMAX sticker, kept inside the grid's middle 3:4 |
| `sound.py` | the mix: voice, the app's beeps at the player's cues (and each timer second), the beat |
| `captions.py` | word-by-word captions |
| `voice.py` | the voiceover: one Gemini speech request per line, cached in `audio/lines/` (a cached line is never asked for again) |
| `record.py` | records the missing lines of the reels named, until a model's free requests for the day run out |
| `align.py` | finds each line in the voice (Gemini listens; the edges snap to the real pauses) and transcribes it |
| `beat.py` | a soft beat made by code, ducked under the voice |

- The key is `GEMINI_API_KEY` from the environment, sent only to Google. Never printed or saved.
- Gemini speech can add words of its own (it read the style note aloud, or opened with "Alright team"). Only the
  script's lines are used, and `voice.transcript()` checks what was said. "FaceRep" is spoken as "Face Rep".
- Rep never says or implies he is in the app. The same words rules as above apply to every line.
