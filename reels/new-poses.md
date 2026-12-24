# Six real pictures wanted: 031 to 034 (and 038, 039, 041 if they are made)

The owner, 22 Dec 2026: the smiles, smirks and raised brows in 031 to 034 still don't look good. They were blended in code from
028's *smiling fish* picture, whose lips are pushed forward, so they never looked like a normal smile. These six replace them.

Each picture is an **edit of `017-hunter-eyes/art/01-front.png`**, never made from words (words give another man). Always start
from that photo again, never from the last answer, or his face drifts. "Left" and "right" are the sides of the picture.

**Done on 24 Dec 2026: pictures 1 and 2**, with Gemini Nano Banana 2.1 in Weave (7 credits each); 032, 033 and 034 use them. **Still
wanted: 3 to 6, for 031.** Weave's free plan allows two runs from here, so the other four are ready in the owner's own Weave
canvas "FaceRep reels: four expressions" to run there.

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
