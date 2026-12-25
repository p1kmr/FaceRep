# 051 · Ice water won't fix your face

Hook type: blunt, then useful, the wrong way first and the fact right after it. The words were approved on 26 Dec 2026
(`reels/cole-scripts-048-057.md`). 55 words, 22.2 s, 1080 x 1920, the phonk beat with comic sound effects. **No voice yet**: captions
carry every word.

The fourth of ten more with **Cole**, the 2D cartoon guy. The joke: he comes up out of the ice bowl as one block of ice, blinks once, and it cracks.

| Shot | On screen | Words |
|---|---|---|
| hook | The cover: Cole in one clear block of ice, just out of the bowl, a goldfish frozen in there with him. ICE WATER / WON'T FIX YOUR FACE. He blinks, then the fish. It cracks on "fix" and "face", then flies apart on the beat. BRRRR: his teeth chatter, the fish drops back in. | Ice water won't fix your face. |
| puff | His cheeks are puffy. PUFFINESS / CAN GO DOWN, and he goes down with it: head in the bowl for less than a second, no music, only bubbles. He stands up by himself, the puffiness gone. FOR A / WHILE: an egg timer runs out and rings, and the cheeks are back. Small: CLEVELAND CLINIC. | Yes, the puffiness can go down. For a while. |
| fat | BURNS FAT? A stick of butter in a wool hat enjoys the ice bath. The red cross; it puts its sunglasses on. | It doesn't burn fat. |
| jaw | NEW JAW? He comes up with a huge square chin of ice, dimple and all. It goes ting. The red cross; it cracks and falls off. | It doesn't change your jaw. |
| never | NEVER / BARE ICE ON SKIN. A mean little ice cube wants his cheek. The red cross stops it; it never touches him. | And never hold ice right on your skin. |
| wrap | A thin cloth drops over the cube. It is calm now. WRAP IT / KEEP IT MOVING: it goes round and round beside his cheek. Small: CLEVELAND CLINIC. | Wrap it, and keep it moving. |
| wake | Dark, eyes closed. The light comes on, the goldfish jumps across, his eyes open. COLD WAKES UP / YOUR SKIN. | Cold wakes up your skin. |
| reps | Three reps of Fish Face, and the goldfish, in a headband, does them too. REPS / TRAIN THE MUSCLE. | Reps train the muscle. |
| end | 021's end card, with Cole. Then WOULD YOU DO / THE ICE BOWL? The goldfish, in a cube of its own: "NOPE." The frame freezes over, into the cover. | That's FaceRep. Would you do the ice bowl? |

## Adding Puck's voice later (on the Mac)

"For a while." is a clip of its own (n-3), so he has time under water. Everything on screen and every sound moves with the words; the block goes on
the first beat after "face". From the repo folder:

    node --env-file=.env reels/voice.mjs reels/051-ice-water       one Gemini request, seven clips
    node reels/words.mjs reels/051-ice-water --write               the real times into reel.js
    node reels/check.mjs reels/051-ice-water                       want 0 box warnings
    node reels/render.mjs reels/051-ice-water --stills             look, then the same without --stills

Not tried with voice clips yet. The gaps in `timing(..., { after })` leave room for the jokes: keep them. Then listen to every clip.

## Pictures

- No new picture was made. All are the owner's own Cole pictures: 042's `01-front`, `02-stiff`, `03-closed`, `05-soft-smile`, `04-smile`; 046's `02-puffy`;
  047's `05-fish`. The ones that end in `-cut` are without the blue behind him (`reels/cutout.py`). Inside his outline nothing is
  changed; he is only moved and scaled as one piece. The blink is `03-closed`'s own eyes in the same place.
- The rest is drawn in code, in `page/ice/`: the block, its cracks and pieces and the ice chin (`block.js`), the bathroom, bowl and water
  (`room.js`), the goldfish, butter, cube, bundle and timer (`guests.js`).

## Facts and rules

- Cleveland Clinic, health.clevelandclinic.org/facial-icing (read again 26 Dec 2026): cold helps drain fluid and decrease puffiness; it is
  "just a temporary way to get a little wake-up for your skin"; wrap the ice in a thin cloth; keep it in constant movement; ice that rests on
  the skin can cause irritation, redness, "even frostbite". Its name is on screen only beside those lines.
- The page doesn't talk about ice bowls, fat or changing a jaw. "It doesn't burn fat. It doesn't change your jaw." is the script's own wording,
  so the clinic's name is never on those shots.
- The puffy and the normal face are the ice's joke, not FaceRep's result, and the puffiness comes back. **Never cut a before and after from it.**
- His head is under for less than a second and he comes up by himself. Never make that longer or a challenge.
- BURNS FAT? and NEW JAW? are only shown in red and get their cross. Never cut a clip or a cover from there.
- No result, no before and after, no face rating, no price, nothing about free.

## Post text

In `post.txt`.
