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
  prices, no "#1". The end card says what is free ("Days 1–3 are free").
- **Sound:** only the app's beeps (Squeeze, Relax, done); add music in the posting app.
