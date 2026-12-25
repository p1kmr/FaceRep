# 053 · You're washing your face wrong

Hook type: "you", harsh, then useful, the wrong way first and the fact right after it. The words were approved on 26 Dec 2026
(`reels/cole-scripts-048-057.md`). 23.1 s, 1080 x 1920, the phonk beat with comic sound effects. **No voice yet**: captions carry
every word. Drive name when made: `62 You're washing your face wrong`.

The sixth of ten more with **Cole**, the 2D cartoon guy. The joke: his face is a dirty pan. A frying pan with his hair, his brows and his blue eyes
stands in for his face in the sink, with a fried egg still on it. So the brush works on the pan, and nothing touches Cole. Added to it, so there is a
little story: he goes from a steel brush to a power drill; a lobster gets out of the water because it is too hot, and comes back with a duck when it is
lukewarm; two little pans on the wall see everything; the pan wags its handle like a dog when it gets fingertips; rubbing dry gives it an afro; three
pats and it shines so much that it is a mirror, with Cole in it.

| Shot | On screen | Words |
|---|---|---|
| hook | The cover: Cole at the sink, yellow gloves, a steel brush on the pan that is his face. YOU'RE WASHING / YOUR FACE WRONG. | You're washing your face wrong. |
| scrub | Faster, sparks, the pan yells. LIKE A PAN, the red cross; the beat stops, the pan is dizzy. | You're scrubbing it like a pan. |
| hot | The tap, steam, the thermometer boils over. The lobster in the sink: NOPE. It leaves. TOO HOT, the red cross. | Too hot. |
| luke | The red comes down into the green zone, with a tick. The lobster is back, a duck on its head. USE LUKEWARM / WATER. Small: SOURCE: AAD.ORG. | Use lukewarm water. |
| rough | Now it is a power drill with a wire wheel. TOO ROUGH, the red cross. | Too rough. |
| fingers | The gloves fly off. Fingertips in foam, the pan melts, its handle wags. FINGERTIPS. Small: SOURCE: AAD.ORG. | Fingertips, |
| washcloth | A wet cloth lands on the pan with a slap. A WASHCLOTH, the red cross. | not a washcloth. |
| morning, night, sweat | The pan with a beard of foam; with a night cap, moon in the window; with a sweat band and two dumbbells. A tick for each on the sink. | Morning, night, and after you sweat. |
| rub | The towel left and right, like on a shoe. RUB IT DRY, the red cross. The pan has an afro. | Don't rub it dry. |
| patting | PAT IT: three soft pats, a note higher each time, the hair falls back. Then it shines: SQUEAK! | Pat it. |
| clean | He holds the pan: it is a mirror, and it is him. CLEAN FACE? | Clean face? |
| train | Cheeks out, fish face, three times, in the mirror too; a board counts YOUR FACE: 3 REPS. NOW / TRAIN IT. | Now train it. |
| end | 021's end card, with Cole; the pan does its curls beside him. BE HONEST / HAND SOAP? A bottle of hand soap pumps, looks at its own label and says IT SAYS HAND. The pan looks away. | That's FaceRep. Be honest: hand soap? |

## Adding Puck's voice later (on the Mac)

"Too hot.", "Too rough." and "Pat it." are clips of their own, so the jokes after them keep their time. Everything on screen and every sound moves
with the words. From the repo folder:

    node --env-file=.env reels/voice.mjs reels/053-washing-wrong       one Gemini request, ten clips
    node reels/words.mjs reels/053-washing-wrong --write               the real times into reel.js
    node reels/check.mjs reels/053-washing-wrong                       want no errors and no box warnings
    node reels/render.mjs reels/053-washing-wrong --stills             look, then the same without --stills

Then listen to every clip. Not tried yet with real clips in this reel (it was in 048, which works the same way).

## Pictures

- No new AI picture was made: all seven are his own from 042, 045 and 047, cut out for 048 and 049.
- The rest is drawn in code: `page/pan/kitchen.js` (the room, sink, foam, tap, steam, thermometer), `pan.js` (the pan and what it wears), `hands.js`
  (glove, brush, drill, fingertips, washcloth, towel), `friends.js` (lobster, duck, hand soap, stars, the words you can hear).
- Twelve new sounds in the shared `page/comic/effects.js`: scour, boil, pour, claws, drill, snap, lather, splat, towel, pat, shine, squirt.

## Facts and rules

- Source: American Academy of Dermatology, "Face washing 101" (aad.org, read 26 Dec 2026): lukewarm water, fingertips; a washcloth, a mesh sponge or
  anything other than fingertips can irritate the skin; don't scrub; pat dry with a soft towel; twice a day and after sweating.
- The page asks for a gentle cleanser without alcohol and says nothing about soap. So "hand soap?" stays a question, and the bottle only reads its label.
- LIKE A PAN, TOO HOT, TOO ROUGH, A WASHCLOTH and RUB IT DRY stand in red and get their cross. Never cut a clip or a cover from there.
- The dirt is on the pan, never on Cole. No redness on him: the heat is steam and a thermometer. Nothing crosses his face.
- No result, no before and after of him, no face rating, no price, no brand.

## Post text

In `post.txt`.
