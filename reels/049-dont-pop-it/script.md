# 049 · Stop. Don't pop it

Hook type: "you", harsh, then useful, the wrong idea first and the fact right after it. The words were approved on 26 Dec 2026
(`reels/cole-scripts-048-057.md`). 52 words, 22.9 s, 1080 x 1920, the phonk beat with comic sound effects. **No voice yet**: captions carry
every word. Drive name when made: `58 Stop, don't pop it`.

The second of ten more with **Cole**, the 2D cartoon guy. The joke: the pimple is a little guy with a big ego, and every squeeze is a rep for him.

| Shot | On screen | Words |
|---|---|---|
| hook | The cover: two fingers almost on the pimple, who says DO IT. STOP. / DON'T POP IT. The hand goes, and he says BOO. | Stop. Hands off that pimple. |
| think | POP IT, IT'S GONE. In Cole's thought cloud the pimple leaves with hat and suitcase, BYE. The red cross; the real one waves. | You think popping it makes it go away. |
| deeper | A cutaway like a video game: the finger pushes him down a lift, -1, -2, and the basement is a GYM. IT CAN PUSH IT / DEEPER. Small: SOURCE: AAD.ORG. | It can push it deeper. |
| grow | Three squeezes, a board counts PIMPLE 1, 2, 3 REPS. Headband, steam, then a bodybuilder on Cole's shoulder, on very thin legs. | Bigger. Redder. Angrier. |
| stays | The beat stops. He walks off with his suitcase, but a little scar with a moustache has moved in: NOW LIVING HERE, THE SCAR. | And the scar can stay for good. |
| ice | Ice in a cloth. He puts on a woolly hat and his teeth chatter. ALWAYS IN A CLOTH. | Ice helps when it hurts. |
| cream | ONE NIGHT? He sleeps under a swirl of mint cream and wakes up fine: the red cross. Then WEEK 1 to 6, and he grows a long white beard. | Pimple cream needs weeks, not one night. |
| reps | Fish face, puffed cheeks: the boards say YOU 4, PIMPLE 0. An oven mitt drops on the fingers. REPS, NOT FINGERS. | Your face needs reps, not fingers. |
| end | 021's end card, with Cole. The pimple looks out from behind the store card: SAY YES. DID YOU POP ONE / THIS WEEK? | That's FaceRep. Did you pop one this week? |

## Adding Puck's voice later (on the Mac)

Everything on screen and every sound moves with the words. From the repo folder:

    node --env-file=.env reels/voice.mjs reels/049-dont-pop-it       one Gemini request, nine clips
    node reels/words.mjs reels/049-dont-pop-it --write               the real times into reel.js
    node reels/check.mjs reels/049-dont-pop-it                       want 0 box warnings
    node reels/render.mjs reels/049-dont-pop-it --stills             look, then the same without --stills

"Bigger. Redder. Angrier." (n-4) needs a clear pause after each word, about 0.3 s: each squeeze and each new size hangs on its word. If Puck runs
them together, ask again or cut the clip in three.

## Pictures

- No new picture was made. `04-smile` is 042's. The ones that end in `-cut` are 048's cut-outs and 047's `05-fish` and `06-puff` without the blue
  behind him (`reels/cutout.py`). Inside his outline nothing is changed, and he is only moved and scaled as one piece.
- The rest is drawn in code in `page/pimple/`: `pip.js` the pimple (small, and the bodybuilder), `pinch.js` the hand, the mitt and the ice pack,
  `under.js` the lift and the gym, `bits.js` bubbles, boards, suitcase, scar, sign, cream, calendar and sky.

## Facts and rules

- Source: aad.org/public/diseases/acne/skin-care/popping (read 26 Dec 2026). Pushing the contents deeper "often happens" and raises
  inflammation; permanent scars, more noticeable and more painful acne are listed as side effects; ice for pain; treatment takes time, and with
  no results in 4 to 6 weeks a dermatologist can help. So always "can", never "will".
- The page doesn't say how to put ice on: ALWAYS IN A CLOTH is our own care, so nobody copies ice straight on the skin.
- The six weeks on the calendar are the page's 4 to 6. The pimple is still there in week 6 and in the next shot: no cure is promised, and nothing
  says that face workouts help with pimples.
- The pimple is a candy-red cartoon ball: no white or yellow head, no fluid, no close-up of skin. He sits at the edge of Cole's cheek, clear of the
  eyes, nose and mouth. The cream is mint green on purpose, and the tube has no brand.
- POP IT, IT'S GONE is only ever shown in red. Never cut a clip or a cover from there.

## Post text

In `post.txt`.
