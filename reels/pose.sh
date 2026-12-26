#!/bin/zsh
# A new pose of the reels' guy, made by EDITING his own picture with Antigravity's image tool (agy on the Mac), so he
# stays the same man in every reel (the owner, 13 Dec: "we want our same old character everywhere"). Never make a
# pose from words alone: text-only pictures drifted every time (curls, younger, rounder, another face).
#
#   reels/pose.sh <reference.png> <out.png> same|profile|scene "<what changes>"
#
# From the repo root on the Mac. <reference.png> is art/01-front.png (or a pose made from it, e.g. the fish face for
# the smiling fish). "same" keeps the framing exactly; "profile" keeps his head size and height for a side view;
# "scene" keeps only him (face, hair, clothes, style) and lets the change put him somewhere new (a room, a campus).
# Another guy: LOOK="<his hair, clothes and style>" BG="<his background>" (default: the old reels' guy). 031's Logan:
#   LOOK="hair (messy golden-blond textured hair, voluminous on top with a few strands on his forehead, short sides),
#   plain navy crew-neck t-shirt, the same clean flat 2D cartoon style with bold even dark outlines and flat colors"
#   BG="plain smooth peach background"
# One Antigravity picture per run. The answer (756 x 1344 jpg) is scaled to the reels' 864 x 1536 png with sips.
# Write the exact change text in the reel's script.md. Then read the points again off the new picture.
set -e
ref=${1:A} out=$2 framing=$3 change=$4
if [[ -z $ref || -z $out || -z $change || ( $framing != same && $framing != profile && $framing != scene ) ]]; then
  echo 'Usage: reels/pose.sh <reference.png> <out.png> same|profile|scene "<what changes>"' >&2
  exit 1
fi
agy=${AGY:-$HOME/.config/personal-npm/bin/agy} # the wrapper that keeps agy inside ~/personal
look=${LOOK:-"hair (thick dark brown textured messy hair with a skin fade on the sides), plain black crew-neck t-shirt, the same semi-realistic webtoon painting style and soft light"}
bg=${BG:-"plain smooth blue-grey background"}
keep="Edit this picture. Keep the same man: the exact same face, eyes, eyebrows, nose, jaw, skin tone, $look"
if [[ $framing == scene ]]; then
  keep="$keep. Put him in the new scene described below, drawn in the same style."
else
  keep="$keep, and the same $bg."
fi
if [[ $framing == same ]]; then
  keep="$keep Keep the framing, camera distance and the size and position of his head exactly the same."
elif [[ $framing == profile ]]; then
  keep="$keep Keep the camera distance and the size and height of his head in the frame the same."
fi
hands=" No hands anywhere in the picture." # a scene may need one (a phone in his hand): its change text says so
[[ $framing == scene ]] && hands=""
prompt="$keep No text anywhere in the picture.$hands Change only this: $change"
name=${${out:t:r}#[0-9][0-9]-}
saved=$("$agy" -p "Call the generate_image tool exactly once and do nothing else (no files, no terminal). Arguments: ImageName \"fr-$name\", AspectRatio \"9:16\", ImagePaths [\"$ref\"], Prompt: \"$prompt\" Then reply with only the saved file path." \
  --mode auto --sandbox --print-timeout 400s 2>&1 | tail -1)
if [[ ! -f $saved ]]; then
  echo "No picture came back. agy said: $saved" >&2
  exit 1
fi
sips -s format png -s dpiWidth 72 -s dpiHeight 72 --resampleHeightWidth 1536 864 "$saved" --out "$out" >/dev/null
echo "OK $out (864 x 1536), from $saved"
