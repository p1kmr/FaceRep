#!/bin/sh
# A rough preview MP4 of one reel without Chrome: the drawing (cairo) and the beat (numpy), no voice.
# Usage, from the reels-studio folder: sh reels/preview/run.sh reels/030-three-mistakes out.mp4
set -e
here=$(cd "$(dirname "$0")" && pwd); reel=$1; out=$2; tmp=$(mktemp -d)
python3 "$here/fonts.py" "$tmp/widths.json"
node "$here/record.mjs" "$reel" "$tmp/widths.json" 30 > "$tmp/rec.ndjson"
head -1 "$tmp/rec.ndjson" > "$tmp/meta.json"
python3 "$here/beat.py" "$tmp/meta.json" "$tmp/beat.wav"
python3 "$here/replay.py" "$here/../assets/icon.png" < "$tmp/rec.ndjson" |
  ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 30 -i - -i "$tmp/beat.wav" \
    -c:v libx264 -pix_fmt yuv420p -crf 20 -c:a aac -b:a 192k -shortest "$out"
echo "$out"
