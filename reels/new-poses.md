# New pictures of him: how they are made, and the six for 031 to 034

The owner, 22 Dec 2026: the smiles, smirks and raised brows in 031 to 034 still don't look good. They were blended in code from
028's *smiling fish* picture, whose lips are pushed forward, so they never looked like a normal smile. These six replace them.

Each picture is an **edit of `017-hunter-eyes/art/01-front.png`**, never made from words (words give another man). Always start
from that photo again, never from the last answer, or his face drifts. "Left" and "right" are the sides of the picture.

**Where it stands, 24 Dec 2026: nothing is missing.** Pictures 1 and 2 are made (Gemini Nano Banana 2.1); 032, 033 and 034 use them.
3 and 4, the smirks, are one side of picture 1 (`blend.py`) and look natural. 5 and 6, the raised brows, aren't wanted any more: 031
was cut without them. **No paid tools** (the owner): Weave's free plan stops after two runs, so the next picture is made on the Mac.

## A new picture, on the Mac with agy

From the repo root. `pose.sh` adds the "keep the same man" text itself and saves 864 x 1536; one picture per run:

```bash
reels/pose.sh reels/017-hunter-eyes/art/01-front.png reels/NNN-name/art/03-real-smile.png same \
  "A warm, natural closed-lip smile: both mouth corners go up and out, the lips stretch a little wider and thinner, not pushed forward, the cheeks lift softly, and small natural crinkles show beside the eyes. The eyebrows don't move. No teeth."
```

To replace 031's smirks with their own pictures, run it with the words of rows 3 and 4 below and the file names beside them. Then check
the picture (the list at the end), read its mouth corners, and render the reel again.

## The prompt: this part every time, then one line from the table

> Edit this picture. Keep the same man: the exact same face, eyes, eyebrows, nose, jaw, skin tone, hair, plain black t-shirt,
> the same painted style and soft light, and the same plain blue-grey background. Keep the framing, the camera distance and the
> size and position of his head exactly the same. Tall 9:16 picture. No text, no hands. Change only this:

| # | File | Change only this |
|---|---|---|
| 1 | `034-not-a-smile/art/04-real-smile.png`, also 032's and 033's `03-real-smile.png` | A warm, natural closed-lip smile: both mouth corners go up and out, the lips stretch a little wider and thinner, not pushed forward, the cheeks lift softly, and small natural crinkles show beside the eyes. The eyebrows don't move. No teeth. |
| 2 | `034-not-a-smile/art/03-mouth-smile.png` | A polite, fake closed-lip smile with the mouth only: both mouth corners go out and slightly up, the lips a little thinner, not pushed forward. The cheeks stay flat and the eyes stay cold and neutral, with no crinkles. The eyebrows don't move. |
| 3 | `031-not-symmetrical/art/05-smirk-left.png` | A natural one-sided closed-lip smirk: only the mouth corner on the left side of the picture goes up, with a small crease beside it. The right corner stays relaxed. The eyes and eyebrows don't move. |
| 4 | `031-not-symmetrical/art/06-smirk-right.png` | A natural one-sided closed-lip smirk: only the mouth corner on the right side of the picture goes up, with a small crease beside it. The left corner stays relaxed. The eyes and eyebrows don't move. |
| 5 | `031-not-symmetrical/art/03-brow-left.png` | He raises only the eyebrow on the left side of the picture, naturally, with a few soft forehead lines above it. The other eyebrow stays low and relaxed. The eyes look normal, not wide. The mouth stays closed and relaxed. |
| 6 | `031-not-symmetrical/art/04-brow-right.png` | He raises only the eyebrow on the right side of the picture, naturally, with a few soft forehead lines above it. The other eyebrow stays low and relaxed. The eyes look normal, not wide. The mouth stays closed and relaxed. |

031's cover (`07-uneven.png`) then uses picture 6: one brow higher is uneven enough.

## Line it up first

The answer comes back as 768 x 1376, a touch wider than 01-front. Resize it to 1536 high (857 wide, never stretched to 864), and put
it in the middle of 01-front, which fills the 3 or 4 px at each side. Then his hair, ears, nose and collar sit within 1 px. Read the
new mouth corners or brow line off the picture and set the bump list in `page/kit/posed.js`.

## Check each one before it goes in a reel

1. Beside 01-front, is he the same man? Hair, jaw, nose and skin.
2. Do the eyes sit within about 6 px of [308, 570] and [557, 570] at 864 x 1536? If not, line the picture up first.
3. Does only the named part move, on the right side?
4. Lips closed, no teeth, lips not pushed forward.
