# 055 · Your breath is bad

Hook type: blunt, then useful, the wrong way first and the fact right after it. The words were approved on 26 Dec 2026
(`reels/cole-scripts-048-057.md`). 47 words, 24.2 s, 1080 x 1920, the phonk beat with comic sound effects. **No voice yet**: captions
carry every word.

The eighth of ten more with **Cole**, the 2D cartoon guy. The joke: he says "Hi", and his breath comes out as a green cloud with a gold tooth who
thinks he is charming. Everybody else in the room pays for it.

| Shot | On screen | Words |
|---|---|---|
| hook | The cover: Cole from the side, "HI.", the cloud, a nobleman in a painting who holds his nose, a dizzy fly, a plant that turns green. On "bad" the music stops: the fly drops, the nobleman climbs out of his frame and runs (GONE FOR AIR), the plant faints. | Your breath is bad. |
| nobody | Cole, from the front, has no idea. NOBODY / WILL TELL YOU. The plant, a peg on its nose: "NICE SHIRT, BRO." The fly wears a gas mask. The cloud waves behind his ear. | And nobody's going to tell you. |
| washed | MOUTHWASH FIXES IT? Two sprays: top hat, monocle, bow tie. The red cross. The plant falls in love. IT CAN HIDE IT / FOR A WHILE. Small: MOUTHHEALTHY.ORG. | Mouthwash can hide it for a while. |
| unmasked | NOT FIX IT. The clothes fly off, and he is bigger. The plant faints again. | Not fix it. |
| brushed | Inside the mouth, looking out: teeth with faces. The brush sweeps him off once with the sun and once with the moon. | Brush twice a day. |
| flossed | A piece of popcorn sleeps between two teeth: HERE SINCE TUESDAY. The floss pings it out. | Floss, because food gets stuck in there. |
| licked | The tongue is his beach: towel, sunglasses, a drink. The cleaner comes through; the tongue is ticklish. Small: NHS.UK. | Clean your tongue too. |
| still | STILL BAD? He is back: "MISS ME?" | Still bad? |
| dentist | The dentist's lamp goes on over him, the music stops, a mirror comes up: "I CAN EXPLAIN." | See your dentist. |
| reps | Four reps of Fish Face. The nobleman is back and does them too, and so does the plant. | FaceRep trains the muscles around that mouth. |
| end | 021's end card, with Cole. WOULD YOU TELL / A FRIEND? The plant: "WE TRIED." Then the cloud comes round the corner: "HI.", into the cover. | Would you tell a friend? |

## Adding Puck's voice later (on the Mac)

"Not fix it." is a clip of its own (n-4), so the cloud keeps his hat on until then. Everything on screen and every sound moves with the words.
From the repo folder:

    node --env-file=.env reels/voice.mjs reels/055-bad-breath       one Gemini request, ten clips
    node reels/words.mjs reels/055-bad-breath --write               the real times into reel.js
    node reels/check.mjs reels/055-bad-breath                       want 0 box warnings
    node reels/render.mjs reels/055-bad-breath --stills             look, then the same without --stills

Not tried with voice clips yet. The gaps in `timing(..., { after })` leave room for the jokes: keep them. Then listen to every clip.

## Pictures

- No new picture was made. All are the owner's own Cole pictures: 042's `01-front`, `02-stiff`, `04-smile`, `05-soft-smile`, `06-side`; 047's `05-fish`.
  The ones that end in `-cut` are without the blue behind him (`reels/cutout.py`). `06-side-cut` is the first side picture cut out:
  with `--keep-edges`, then `clean-edge.py` here, which takes the light dots off the outside of his outline.
- In `06-side` his mouth is closed while he says "Hi". A picture of him from the side with his mouth open would make the first second better.
- The rest is drawn in code, in `page/stink/`: the cloud and his clothes (`cloud.js`), the plant, the fly, the nobleman and his frame (`folks.js`),
  the room (`room.js`), the inside of the mouth, teeth, popcorn, floss, brush, tongue (`inmouth.js`), the mouthwash, the dentist's lamp and
  mirror (`tools.js`), a speech bubble (`says.js`, 049's).

## Facts and rules

- American Dental Association, mouthhealthy.org/az-topics/h/halitosis (read 26 Dec 2026): mouthwash can help kill bacteria or neutralize and
  temporarily mask bad breath, "only a temporary solution" (so the title says it CAN hide it, not that hiding is all it does); brush twice a day; clean between your teeth daily with floss; if you're
  concerned about the cause, see your dentist.
- NHS, nhs.uk/symptoms/bad-breath: gently clean your tongue once a day with a tongue scraper or cleaner; see a dentist if it doesn't go away
  after a few weeks of treating it yourself. The ADA's page doesn't mention the tongue, so only the NHS is named on that shot.
- FaceRep is never shown as a fix for breath: the cloud is not in the reps shot, and he comes back on the end card.
- Duller and whiter teeth in the brush shot are cartoon teeth, not Cole's and not a result. **Never cut a before and after from it.**
- MOUTHWASH FIXES IT? is only shown in red and gets its cross. Never cut a clip or a cover from there.
- Clean, not gross: no fluids; food is a piece of popcorn. No brand on the bottle. No result, no face rating, no price.
- Nothing crosses his face: the breath goes out sideways, and the cloud, the mist and the monocle stay behind him.

## Post text

In `post.txt`.
