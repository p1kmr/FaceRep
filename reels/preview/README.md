# Preview without Chrome

For a cloud session where Chrome can't be installed: a rough MP4 of a reel, to look at before the real render on the Mac.

    pip install cairocffi        (needs the system cairo library; numpy too)
    sh reels/preview/run.sh reels/030-three-mistakes out/030-preview.mp4

- `record.mjs` loads the reel in node (as `check.mjs` does) and writes every canvas call of every frame as one JSON line.
- `replay.py` draws those calls with cairo: paths, gradients, clips, shadows and blur filters (a box blur), text, pictures.
- `beat.py` is a numpy copy of `page/sound.js` (beat, whooshes, hits, dings, scratch) from the reel's cues.
- `fonts.py` maps the reel's fonts to cairo faces (Anton from `assets/`, Inter for Avenir and the system font,
  DejaVu Sans Mono for Menlo) and writes their widths for `measureText`. Anton has to be installed for fontconfig.

What it is not: no voice (Gemini runs on the Mac), no AI pictures beyond what the reel draws itself, fonts close to but
not the same as the Mac's, and no compressor on the beat.
Only the app icon is loaded as a picture, so a reel that draws AI pictures (`REEL.art`) needs `record.mjs` taught to load them first. The real video is still `node reels/render.mjs reels/NNN`.
About 2 to 3 minutes for 25 s.
