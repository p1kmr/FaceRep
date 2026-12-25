# 050 · You're ruining your lips

Hook type: "you", harsh, then useful, the wrong way first and the fact right after it. The words were approved on 26 Dec 2026
(`reels/cole-scripts-048-057.md`). 23.7 s, 1080 x 1920, the phonk beat with comic sound effects. **No voice yet**: captions carry
every word. Drive name when made: `59 You're ruining your lips`.

The third of ten more with **Cole**, the 2D cartoon guy. The joke: his lips are a desert, and a tiny cactus lives on them. Added to it, so there is
a little story: the cactus goes on holiday in the one second that licking feels good, a camel with a straw comes too late, the cactus turns
into a crossing guard, balm evicts it with its suitcase, the kiss brings it back in love, and at the end it catches Cole licking his lips again.

| Shot | On screen | Words |
|---|---|---|
| hook | The cover: Cole behind two huge lips of cracked clay, a cactus on them, a sign HIS LIPS, POPULATION: 1 CACTUS. YOU'RE RUINING / YOUR LIPS. More cracks, a tumbleweed. | You're ruining your lips. |
| lick | LICK CAM, recording: his tongue goes from corner to corner. YOU JUST / LICKED THEM. | You just licked them. |
| good | An oasis between the lips; the cactus floats in it with shades and a drink. FEELS GOOD, small: FOR ONE SECOND. The red cross lands on "second". | It feels good for a second. |
| dry | The sun gets angry, the pool hisses away, the beat stops: wind and a lonely whistle. The camel's straw drops. THE SPIT DRIES / EVEN DRIER. | Then the spit dries, and they get even drier. |
| licking, biting, picking | The cactus with a STOP paddle and a whistle. Each word gets its red cross; the third time it smacks the picking hand away. | Stop licking. Stop biting. Stop picking. |
| plain | A huge stick of PLAIN BALM rolls over the lips, the cactus runs off with its suitcase. Twice more, while the sun crosses the sky: A FEW TIMES A DAY. | Plain balm, a few times a day. |
| shade | A parasol, SPF 30, pops open; the sun's own rays bounce back at it. SPF 30 / OUTSIDE. | SPF 30 outside. |
| kissing | The pout. The cactus is back, drops the suitcase, and is in love. PUSH THEM FORWARD / LIKE A KISS. | Now push them forward, like a kiss. |
| holding | HOLD, a dial counts 1, 2, 3; the cactus holds a pout too, and sweats. | Hold. |
| end | 021's end card, with Cole's pout. THAT'S POUT. Then DID YOU LICK THEM / JUST NOW?, he licks his, and the cactus comes up: I SAW THAT. | That's Pout, in FaceRep. Did you lick them just now? |

## Adding Puck's voice later (on the Mac)

"Hold." is a clip of its own (n-7), so the count after it stays as long as it is. Everything on screen and every sound moves with the words.
From the repo folder:

    node --env-file=.env reels/voice.mjs reels/050-ruining-your-lips       one Gemini request, eight clips
    node reels/words.mjs reels/050-ruining-your-lips --write               the real times into reel.js
    node reels/check.mjs reels/050-ruining-your-lips                       want no errors; its two RIGHT lines are the label on the balm stick
    node reels/render.mjs reels/050-ruining-your-lips --stills             look, then the same without --stills

Then listen to every clip. Not tried yet with real clips in this reel (it was in 048, which works the same way).

## Pictures

- No new AI picture was made. `01-front` and `03-closed-cut` are 042's, `04-strain-cut` is 047's, `05-soft-smile-cut` is 042's, all cut out for 048.
- **The pout**: `08-pout` (and `-cut`) is `01-front` with only the lips of 047's `05-fish` in it: relaxed cheeks, his own eyes and brows, and the
  marks at the corners of the old mouth taken out. `09-pout-lips` is those lips alone; the reel draws them up to 15 % bigger, so they come at
  you. Made by `make-pout.py`. Good for any reel that needs Pout or a kiss.
- The tongue and the two front teeth are drawn in code on his mouth (`page/lips/mouth.js`).
- The rest is drawn in code: `page/lips/land.js` (the desert, the lips, the pool), `cactus.js`, `things.js` (camel, balm, parasol, sign, tumbleweed).

## Facts and rules

- Source: American Academy of Dermatology, "7 dermatologists' tips for healing dry, chapped lips" (aad.org, read again 26 Dec 2026): licking
  can worsen the problem; "As saliva evaporates, your lips become drier"; "Stop licking, biting, and picking at your lips"; a non-irritating
  balm "several times a day and before bed"; SPF 30 or higher before going outdoors. "Plain" is our word for non-irritating.
- FEELS GOOD, LICKING, BITING and PICKING stand in red and get their cross. Never cut a clip or a cover from there.
- The dry lips are a cartoon land of clay, and stay so: Cole's own mouth never cracks and never changes. The balm covers the clay; nothing says
  how fast lips get better.
- Pout is a real exercise in the app ("Push your lips forward into a long pout, like a kiss"). We only name it: no word on what it does. The app
  holds it for 5 seconds; the dial here counts a little faster than seconds and stops at 3.
- No result, no before and after of him, no face rating, no price, no brand of balm.

## Post text

In `post.txt`.
