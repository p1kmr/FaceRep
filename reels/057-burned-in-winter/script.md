# 057 · You're getting burned. In winter

Hook type: "you", harsh, then useful; his two excuses first, each with a red cross and the fact right after it. The words were approved on
26 Dec 2026 (`reels/cole-scripts-048-057.md`) and are unchanged. 52 words, 23.8 s, 1080 x 1920, the phonk beat with comic sound effects.
**No voice yet**: captions carry every word. Drive name when made: `66 You're getting burned in winter`.

The last of ten with **Cole**. The joke: he takes off his ski goggles, and the goggles are still there, in pale skin.

| Shot | On screen | Words |
|---|---|---|
| hook | The cover: pink Cole with the pale goggle mark, the goggles in his mitten, the sun laughing behind him. They snap on, the sun laughs in the glass, they come off again on "winter", and a light slides over the bare mark as if it were glass. | You're getting burned. In winter. |
| cloudy | 3 HOURS EARLIER, his skin still normal. His own bubble: BUT IT'S CLOUDY. A cloud in shades and a bow tie, SECURITY, stands in front of the sun. Red cross. | But it's cloudy. |
| through | The doorman is on its phone. Ten UV rays wait on top: eight walk through to his cheeks, two stay up there. He gets pinker with each. UP TO 80% / GETS THROUGH. Small: AMERICAN ACADEMY OF DERMATOLOGY. | Up to 80 percent of UV can still get through. |
| cold | Ice on his ears and on the glass, chattering teeth. BUT IT'S COLD. Red cross. | But it's cold. |
| tennis | The snow is a snowman with a sweatband and a racket: three serves of the sun, three returns, into his cheek. SNOW 15, 30, WIN. YOU 0. | Snow bounces the sun right back at you. |
| doorman | A new doorman, a tube marked SPF 30+ in shades. Three rays behind a velvet rope: NOT TONIGHT. | SPF 30 or more. |
| shifts | NEW SHIFT, 10 AM, 12 PM, 2 PM: the tube falls asleep, a fresh one pops out of the snow. One ray tries it each time. | Again every two hours outside. |
| protect | The sun itself tries the door and gets a hand. | Protect the face. |
| train | Three reps of the fish face; the sun tries it too. | Then train it. |
| end | The store card. The tube holds up EVERY DAY, the sun holds up NEVER! | That's FaceRep. Sunscreen: every day, or never? |

## Adding Puck's voice later (on the Mac)

Everything on screen and every sound hangs on the words. From the repo folder:

    node --env-file=.env reels/voice.mjs reels/057-burned-in-winter       one Gemini request, eight clips
    node reels/words.mjs reels/057-burned-in-winter --write               the real times into reel.js
    node reels/check.mjs reels/057-burned-in-winter
    node reels/render.mjs reels/057-burned-in-winter --stills             look, then the same without --stills

If Puck leaves no pause before "In winter.", the goggles have little time on his face: make the pause by hand in WORDS, as in 043.

## Pictures

- No new picture. The five `-cut` ones are 042's and 047's without the blue behind him.
- `page/burn/skin.js` changes only the colour of his skin, on skin pixels: flat pink, and pale where the goggles and strap sat. His line, brows,
  eyes, teeth and hair are his own. Keep it one flat tint: no blisters, no peeling, no sore look.
- Drawn in code, all in `page/burn/`: goggles with a live reflection, jacket and mitten (`gear.js`), the mountain (`slope.js`), the sun and the UV
  rays (`sun.js`), the two doormen, rope and shift board (`crew.js`), snowman, racket and score (`tennis.js`).

## Facts and rules

- Source, read again 26 Dec 2026: aad.org/news/survey-shows-sun-protection-lacking-in-winter. "Even on cloudy days, up to 80 percent of the sun's
  harmful UV rays can penetrate the clouds"; "snow reflects the sun's damaging rays"; "SPF of 30 or higher"; "reapply every two hours or after sweating".
- Always "up to" 80 percent and "can". Eight of ten rays is a picture of that figure, not a measurement.
- The tube has no brand. It is never shown healing the burn: the mark stays on him to the end, so there is no before and after.
- FaceRep only in the last line and on the end card. No result, no face rating, no price.
- The checker's 16 notes were looked at one by one: the words on the little figures mirrored in his goggles (they are in the glass), the tube at the right as it
  comes in, and two captions its rough measure makes a few px too wide.

## Post text

In `post.txt`.
