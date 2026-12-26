# Brody slideshows: five hooks to test

Five slideshows from 25 Dec 2026 for the first account (TikTok and Instagram, US). Brody, the guy drawn in code, on bright backgrounds with the
app's real screens; no AI pictures. Seven slides each, one opening line each, to see which hook people stop for. Not the statue slideshows of the
second account, which are one folder up.

| | Slideshow | Slide 1 | Post it |
|---|---|---|---|
| 01 | Freeze in photos | Guys who freeze in photos, this is for you | 1st |
| 02 | Workout mistakes | 4 face workout mistakes every beginner should stop | 3rd |
| 03 | Mouth smile vs cheek smile | Mouth smile vs cheek smile. Only one reaches your eyes | 4th |
| 04 | Puffy morning | If you wake up puffy, fix this before bed | 5th |
| 05 | Phone neck | Someone explain how one phone turned into this neck | 2nd |

Each folder has the finished slides twice, `NN-tiktok/` (1080 x 1920) and `NN-instagram/` (1080 x 1440), and `post.txt`: the words of every slide,
caption, hashtags, settings, pinned comment and time.

## Make them again

From `slideshows/brody/source/`:

```
node art.mjs                draws Brody and the props with reels/page/bust and saves the strokes to art.json
python3 decks.py            all 70 slides into out/ (about 40 s)
python3 decks.py 02:1       slideshow 02, slide 1
python3 deliver.py stage    post texts, previews and zips, after decks.py
```

Needs Python with Pillow and numpy, the system's cairo library (`libcairo.so.2`) and the Inter fonts in `/usr/share/fonts/opentype/inter/`, as on
the cloud computers; on a Mac the library's name in `cairomini.py` and the font path in `kit.py` have to change. `cairomini.py` paints the strokes,
`kit.py` lays out one slide, `decks.py` holds the words of all 35.
