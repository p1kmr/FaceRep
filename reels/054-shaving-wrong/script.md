# 054 · You're shaving wrong

Hook type: "you", harsh, then useful, the wrong way first and the fact right after it. The words were approved on 26 Dec 2026
(`reels/cole-scripts-048-057.md`). 24.5 s, 1080 x 1920, the phonk beat with comic sound effects. **No voice yet**: captions carry
every word. Drive name when made: `63 You're shaving wrong`.

The seventh of ten more with **Cole**, the 2D cartoon guy. The joke: his razor blade is so old that it has a white beard and a walking stick.
Added to it, so there is a little story: it insists that it is STILL SHARP, toasts a marshmallow on his burn, says "THIS WON'T HURT", likes Cole's
beard of foam, remembers July, retires with a suitcase ("FINALLY."), and is found singing in the shower ("DO YOU MIND?!").

| Shot | On screen | Words |
|---|---|---|
| hook | The cover: Cole with a beard of foam, the old blade on the counter with a beard of its own: STILL SHARP. YOU'RE SHAVING / WRONG. | You're shaving wrong. |
| burning | He smiles it away, steam shoots out past his ears, the blade toasts a marshmallow at a little flame. THAT CAN BE WHY / IT BURNS. | That can be why it burns. |
| dry | HIS JAW, UP CLOSE: a cartoon hill whose hairs are little people. The blade skids in with sparks: THIS WON'T HURT. DRY FACE, red cross on "No". | Dry face? No. |
| wet | A shower for the hill, then foam: a hat for every hair, a beard for Cole. NICE BEARD. WET IT FIRST / THEN GEL. | Wet it first, then use gel. |
| against | All the hairs point at him, the sign says WRONG WAY, he bounces off. AGAINST THE GRAIN, red cross on "No". | Against the grain? No. |
| along | He surfs along the arrows, and every hair he meets joins the dance behind him. GO THE WAY / THE HAIR GROWS. | Go the way the hair grows. |
| summer | A close-up, the beat stops, he mumbles: BACK IN JULY..., himself on the beach with a surfboard. SAME BLADE / SINCE SUMMER? | Same blade since summer? |
| change | A new blade gets old while the board counts seven SHAVES. A new one jumps in, the old one leaves: FINALLY. CHANGE IT AFTER / 5 TO 7 SHAVES. Small: SOURCE: AAD.ORG. | Change it after five to seven shaves. |
| showering | Singing behind the curtain. It opens: DO YOU MIND?! Cole closes his eyes. Out it hops, in a towel. OUT OF THE SHOWER, small: KEEP IT DRY. | And get your razor out of the shower. |
| smoothly, train | The new blade takes a bow; then the fish face three times, and the blade lifts a dumbbell. SMOOTH FACE? NOW TRAIN IT. | Smooth face? Now train it. |
| end | 021's end card, with Cole. Then HOW OLD IS / YOUR BLADE? and the old one comes up: 87 SHAVES YOUNG. It falls asleep. | That's FaceRep. How old is your blade? |

## Adding Puck's voice later (on the Mac)

Everything on screen and every sound moves with the words. From the repo folder:

    node --env-file=.env reels/voice.mjs reels/054-shaving-wrong       one Gemini request, six clips
    node reels/words.mjs reels/054-shaving-wrong --write               the real times into reel.js
    node reels/check.mjs reels/054-shaving-wrong                       want no errors and 0 box warnings
    node reels/render.mjs reels/054-shaving-wrong --stills             look, then the same without --stills

Then listen to every clip. Not tried yet with real clips in this reel (it was in 048, which works the same way).

## Pictures

- No new AI picture was made. `01-front-cut`, `02-stiff-cut`, `03-closed-cut`, `05-soft-smile-cut` and `04-smile` are 042's, `05-fish-cut` is 047's.
- **The foam works in code** (`page/shave/foam.js`): `foamBeard(c, cam, { k, mouth: 'calm' | 'grin' })` sits on his picture, with his mouth free.
  Under it his face never changes. It fits every front picture whose mouth is about the size of 01-front's; `grin` fits 02-stiff.
- `page/shave/gramps.js`: the blade, from new (age 0) to old (age 1), with a stick, a shower cap, a towel. `page/shave/room.js`: the bathroom, the
  shower, the hill and its hairs, the signs and props.

## Facts and rules

- Source: American Academy of Dermatology, "Hair removal: How to shave" (aad.org/public/skin-hair-nails/skin-care/how-to-shave, read again
  26 Dec 2026): "Before you shave, wet your skin and hair to soften it"; "apply a shaving cream or gel"; "Shave in the direction that the hair
  grows", a step against razor bumps and burns; "change your blade or throw away disposable razors after 5 to 7 shaves to minimize irritation";
  "Store your razor in a dry area. Do not leave your razor in the shower or on a wet sink."
- It says "can be why", and stays so. DRY FACE and AGAINST THE GRAIN stand in red and get their cross. Never cut a clip or a cover from there.
- No razor touches or crosses his face: what is shaved is a cartoon hill. No blood, no cuts, no red skin; "burns" is a flame with a smile and steam.
- "Smooth face?" is about the shave, not a result of the app. No result promised, no before and after, no face rating, no price, no brand of razor or gel.
- 87 is the blade's own joke, not advice.

## Post text

In `post.txt`.
