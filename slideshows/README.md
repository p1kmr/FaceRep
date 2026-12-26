# Statue slideshows: skincare and looksmaxxing tips

Tip slideshows for a second account (TikTok and Instagram), in a plain look: pale grey-green background, thin black type, one marble statue
in the middle, small cut-out objects. No Cole, Brody or other reel characters. The last slide always leads into FaceRep.
The first five, made 26 Dec 2026:

| | Slideshow | Format | Slides | Video |
|---|---|---|---|---|
| 01 | tier list of Looksmaxxing things | tier list | 7 | 35 s |
| 02 | iceberg of Acne things | iceberg, four depths | 7 | 34 s |
| 03 | Skincare lies vs what skin doctors say | wrong / right | 7 | 30 s |
| 04 | why is your face SHINY by noon? | why, then the fix | 7 | 34 s |
| 05 | 6 things in your bathroom messing with your face | countdown, then what can stay | 6 | 29 s |

Each folder has the finished slides (1080 x 1920) and `script.md` with the words and the source of every fact. `post-texts.txt` has the
captions, hashtags and settings. The videos (MP4) are not in the repo: `node render.mjs video` makes them again.

## Make them again

```
node render.mjs check               no words outside the safe box, nothing on top of anything else
node render.mjs slides 01 .         slideshow 01's slides into its folder (without a number: all five)
node render.mjs sheet out           one overview picture per slideshow
node render.mjs video 01 out        the vertical video, with its sound (needs ffmpeg, and Python with numpy)
```

Needs `@napi-rs/canvas` (in `/opt/node-tools` in cloud sessions; on a Mac: `npm install --no-save @napi-rs/canvas`). No browser.

| File | What |
|---|---|
| `decks.mjs` | the words and the layout of every slide. Change a word here |
| `kit.mjs` | the look: colours, type, pictures, tier tiles, marks, arrows, the phone, and how long a slide stays |
| `render.mjs` | the checks, the pictures and the video |
| `sound.py` | the music and the small pops, made note by note, so there is nothing to license |
| `art/` | the cut-out pictures. `cut.py` cut them from their flat background |
| `fonts/` | Inter Display (SIL Open Font License) |

The phone on the last slide shows the app's own screens from `reels/screens/`.

## Rules for new ones

- Every fact is read at a dermatology body, a clinic, a health service or the study itself, and noted in `script.md`. Weak proof is called weak on the slide.
- Nothing harmful: no hitting the face, no crash diets, steroids or peptides, no doses, no cure, no invented numbers or reviews.
- FaceRep only on the last slide. It trains face muscles: never promise a result, a shape, or that it helps skin. No price, and never the word "free".
- The statue is an invented man, not David or any known sculpture. No real person, known character, logo or packaging.
- All words stay between y 255 and 1600, and left of x 960 below y 1000 (TikTok's buttons). That is also inside the 3:4 crop of the profile grid.

## The pictures

Made with Figma's AI (`generate_image`, gpt-image-2.5-flare) on 26 Dec 2026, so posts need the AI label. The statue's prompt starts like this, word for word:

> Photorealistic studio cut-out of an original white marble bust of an invented young man (not Michelangelo's David, not any known sculpture,
> not any real person): short wavy carved hair, straight nose, strong jaw, smooth stone with faint grey veins, blank stone eyes, bare shoulders
> ending in a clean cut classical bust base. [what he does or wears] Front view. The whole bust is inside the frame with empty space on every
> side. Background: one completely flat, even, solid colour, pale grey-green hex #E8EDE5, no gradient, no floor, no shadow on the background, no text.

Objects come twelve to a sheet, 4 columns and 3 rows, with the same last sentence and "All packaging is completely blank: no text, no letters, no logos, no brand."
