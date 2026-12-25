# 048 · You'll quit in January

Hook type: "you", harsh, then useful, the wrong way first and the fact right after it. The words were approved on 26 Dec 2026
(`reels/cole-scripts-048-057.md`). 53 words, 23.2 s, 1080 x 1920, the phonk beat with comic sound effects. **No voice yet**: captions carry
every word. Drive name when made: `57 You'll quit in January`. Post it first, around New Year.

The first of ten more with **Cole**, the 2D cartoon guy. The joke: he buries his gym shoes on January 9, and a hand comes out of the grave.

| Shot | On screen | Words |
|---|---|---|
| hook | The cover: Cole behind a gravestone, R.I.P. MY GYM SHOES, JAN 1 TO JAN 9, the shoes on the mound, a crow. YOU'LL QUIT / IN JANUARY. The crow caws twice. | You'll quit in January. |
| lazy | LAZY? He sleeps, with a bubble at his nose. The red cross lands and the bubble bursts. | Not because you're lazy. |
| miss | A January page: eight ticks, then a red cross on the 9th. YOU'LL MISS / ONE DAY. | You'll miss one day |
| bury | Eyes closed, three shovelfuls, the shoes are gone, the sky goes dark. The beat stops for a church organ. IT'S OVER. | and think it's over. |
| rise | Lightning: the hand breaks out, the crow flies off, one shoe lands on his head. IT ISN'T. | It isn't. |
| study | The hand goes on ticking the page, 10 to 21. ONE MISSED DAY / BARELY MATTERED. Small: UCL STUDY, 2009. | In one study, missing a day barely mattered. |
| days | 21 DAYS, crossed out. The boxes run on to 66: ABOUT / 66 DAYS. Small: ON AVERAGE. UCL STUDY, 2009. | But a habit took about 66 days, not 21. |
| tiny | He strains under a barbell. It shrinks to a snack on the hand's fingertip. SO MAKE IT / TINY. | So make it tiny. |
| same | Seven alarm clocks, all at seven, one tiny rep at each. SAME TIME / EVERY DAY. | Same time, every day. |
| end | 021's end card, with Cole. KEEPS YOUR STREAK, a flame counting to 66. Then WHAT DID YOU QUIT / LAST YEAR? and a thumbs-up from behind the card. | FaceRep keeps your streak. What did you quit last year? |

## Adding Puck's voice later (on the Mac)

"It isn't." is a clip of its own (n-3), so the silence before the hand stays as long as it is. Everything on screen and every sound moves with
the words. From the repo folder:

    node --env-file=.env reels/voice.mjs reels/048-quit-in-january       one Gemini request, seven clips
    node reels/words.mjs reels/048-quit-in-january --write               the real times into reel.js
    node reels/check.mjs reels/048-quit-in-january                       want 0 box warnings
    node reels/render.mjs reels/048-quit-in-january --stills             look, then the same without --stills

Tried on 26 Dec with other reels' clips in place of these: the times, the pictures and the mix all followed. Then listen to every clip, and
if voice.mjs cut a line in the wrong place, set it by hand as in 043.

## Pictures

- No new picture was made. `01-front`, `03-closed` and `04-smile` are 042's; `03-soft-smile` and `05-fish` are 047's.
- The ones that end in `-cut` are 042's `01-front`, `02-stiff`, `03-closed`, `05-soft-smile` and 047's `04-strain` without the blue behind him
  (`reels/cutout.py`). Inside his outline nothing is changed, and he is only moved and scaled as one piece.
- The rest is drawn in code: the graveyard, the shoes, the crow, the hand, the page, the barbell, the clocks, the flame.

## Facts and rules

- The study: Lally and others, University College London, 2009. "The average time (among those for whom our model was a good fit) was 66 days", and
  "missing one opportunity did not significantly impact the habit formation process". So always "about" 66 days and "one study".
  It also says that very inconsistent people didn't form the habit. **Never say that skipping days is fine.**
  Source: ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit (read again 26 Dec 2026).
- 21 DAYS is only ever shown in red, and gets its cross within half a second. Never cut a clip or a cover from there.
- "You'll quit" is followed at once by "Not because you're lazy", and stays so.
- "FaceRep keeps your streak" is a feature of the app (days in a row with a workout). The number 66 on the badge is the reel's joke, not a promise.
- No result, no before and after, no face rating, no price, nothing about free.

## Post text

In `post.txt`.
