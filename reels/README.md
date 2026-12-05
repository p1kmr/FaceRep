# Promo reels

Short vertical videos (1080×1920, about 27 s, 30 fps) for Reels, TikTok and Shorts, made from the app's own exercise
clips (`videos/`) with the app's font (Anton), theme colours, mark and beeps.

```bash
cd reels
python3 make.py                      # all reels -> out/<name>.mp4
python3 make.py desk-break           # one reel
python3 make.py --stills /tmp/look   # one still per second, no MP4 (a quick look)
```

Needs `ffmpeg`, Pillow and NumPy. `reels.py` holds the reels and their words; `draw.py` the headlines, chips and end card.

- **Free exercises only** (`FREE`, the clips of `FREE_EXERCISE_IDS`): a Premium exercise's drawings never leave the Worker.
- **Words** follow CLAUDE.md's Text and Health rules: the app's own cues, no results, no looks or face-shape claims, no
  prices, no "#1". The end card (`END` in `reels.py`, shared by every reel): "FaceRep", "Looksmax & Jawline" (the
  owner's label, the store subtitle to be) and "Available on the App Store" in words (no Apple badge). "Looksmax" is
  only a label: no line says the moves change how anyone looks. Post "Available on the App Store" once the app is live.
- **Sound:** only the app's beeps (Squeeze, Relax, done); add music in the posting app.

## Voiced reels (Rep, the mascot)

```bash
python3 story.py                       # all voiced reels -> out/<name>.mp4
python3 story.py --stills /tmp/look    # 3 stills a second with a silent stand-in voice (spends nothing)
```

| File | Job |
|---|---|
| `stories.py` | the scripts: each line is spoken, shown as captions, and has a shot |
| `games.py` | the game reels' scripts: guess the move, pick a card, camera off, 20 seconds, skip the hacks |
| `rep.py` | Rep, the barbell-smile logo drawn as a character by code (never AI); a mascot for videos, not in the app |
| `shots.py` | the shots: Rep on red, an exercise clip (in, hold, out, loop), him and her side by side, Rep beside a guide, the end card |
| `scenes.py` | the game reels' scenes: three cards to pick from, a plain video call (camera off / on), the quiz bubble, a 3-second timer, the 20-second clock |
| `sound.py` | the mix: voice, the app's beeps at the player's cues (and each timer second), the beat |
| `captions.py` | word-by-word captions |
| `voice.py` | the voiceover: one Gemini speech request per reel, cached in `audio/` (re-making it spends a request) |
| `align.py` | finds each line in the voice (Gemini listens; the edges snap to the real pauses) and transcribes it |
| `beat.py` | a soft beat made by code, ducked under the voice |

- The key is `GEMINI_API_KEY` from the environment, sent only to Google. Never printed or saved.
- Gemini speech can add words of its own (it read the style note aloud, or opened with "Alright team"). Only the
  script's lines are used, and `voice.transcript()` checks what was said. "FaceRep" is spoken as "Face Rep".
- Rep never says or implies he is in the app. The same words rules as above apply to every line.
