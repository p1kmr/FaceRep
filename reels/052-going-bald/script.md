# 052 · You're going bald

Hook type: "you", harsh, then useful, the wrong idea first and the fact right after it. The words were approved on 26 Dec 2026
(`reels/cole-scripts-048-057.md`) and are used as written. 22.2 s, 1080 x 1920, the phonk beat with comic sound effects.
**No voice yet**: captions carry every word. Drive name when made: `61 You're going bald`.

The fifth of ten more with **Cole**, the 2D cartoon guy. The joke: he lifts his hat, and one single hair waves hello. The hair and the hat
are characters of their own. The joke is on them, never on bald people: Cole looks good bald, and at the end he smiles without the hat.

| Shot | On screen | Words |
|---|---|---|
| hook | The cover: hat off, a shiny head, one hair waving. The hat goes back on, someone knocks from inside, off again: "hi!" YOU'RE GOING / BALD. | You're going bald. |
| blame | A police wall. The hat, scared, holds a board: SUSPECT, THE HAT. A finger points at it, a camera flashes. IT'S THE HAT, then the red cross on "not": PROBABLY NOT, and the board says PROBABLY INNOCENT. Confetti. Small: CLEVELAND CLINIC, 2025. | And you're blaming your hat. It's probably not the hat. |
| family | It really runs: the hair runs over the heads of great-grandpa (it wakes him), grandpa and dad, and jumps down onto Cole's portrait, YOU. | Mostly, it runs in the family. |
| tight | A hat two sizes too small, and a look inside: the hair holds up the roof and gets pulled. WAY TOO TIGHT. | A really tight hat can pull on your hair, |
| loose | The beat stops, the hat lets its air out, and the hair is on holiday: sunglasses, a drink, a parasol. LOOSEN IT. | so loosen it. |
| losing | Hairs leave on parachutes with their suitcases. The last one waves a handkerchief. LOSING A LOT? | Losing a lot? |
| doctor | A hand in a white sleeve holds a magnifier over the hair, which says "aah". SEE A / SKIN DOCTOR. | See a skin doctor, |
| comments | RUB A POTATO ON IT, SLEEP UPSIDE DOWN, BRO IT'S THE HAT, and one big red cross. NOT THE COMMENTS. | not the comments. |
| end | The App Store card. The hair tries very hard to grow and gives up: CAN'T GROW HAIR. Then it lifts a tiny barbell while Cole does his reps: TRAINS YOUR FACE. HAT OR NO HAT? The hat drops on "Hat" and flies off on "no", and the hair waves. | FaceRep can't grow hair. It trains your face. Hat or no hat? |

## Adding Puck's voice later (on the Mac)

Everything on screen and every sound moves with the words. From the repo folder:

    node --env-file=.env reels/voice.mjs reels/052-going-bald       one Gemini request, seven clips
    node reels/words.mjs reels/052-going-bald --write               the real times into reel.js
    node reels/check.mjs reels/052-going-bald                       want 0 box warnings
    node reels/render.mjs reels/052-going-bald --stills             look, then the same without --stills

Then listen to every clip. If the voice says "hat." and "bald." much earlier than here, look at the hook frame by frame again.

## Pictures

- No new picture was made. `01-front`, `02-stiff`, `04-smile` and `05-soft-smile` are 042's, `04-strain` and `05-fish` are 047's, all without
  the blue behind him (`reels/cutout.py`).
- **The bald head is drawn in code** (`page/bald/head.js`): `bald(img['01-front-cut'])` gives back any of his front pictures with a smooth head
  in his own skin colour, line and hard shadow. From his brows down nothing is changed, except that the angry vein beside his brow in
  `04-strain` is painted over. `shine` puts the light on it.
- `page/bald/` also has: `strand.js` (the hair: moods, arms, legs, things in its hands), `cap.js` (the hat, worn or as a character),
  `family.js` (portraits in gold frames), `props.js` (police wall, board, confetti, X-ray lens, parachute, magnifier, comments, barbell).
- A new AI picture of him bald isn't needed. If one is wanted anyway, on the Mac:

      reels/pose.sh reels/017-hunter-eyes/art/01-front.png reels/052-going-bald/art/06-bald.png same "He is completely bald: a smooth, clean-shaven head with a natural round skull and a small soft highlight, no hair and no stubble on the head. The eyebrows stay exactly the same."

  `pose.sh` also adds the words "same hair", so the first answer may keep some. It would add painted shading on the skull, and nothing else.

## Facts and rules

- Source: health.clevelandclinic.org/can-wearing-a-hat-make-you-go-bald, 3 Mar 2025 (read again 26 Dec 2026). It says that the topic "has not
  been well-studied", that hat wearing went with more thinning in neither of two studies of twins, that male and female pattern baldness are
  hereditary, and that very tight or very hot hats could possibly harm the follicles.
- So always **probably** not the hat, and **mostly** the family. Never "hats can't cause it".
- "See a skin doctor" for losing a lot is our own plain advice: the page only names a dermatologist for people who must cover their head every day.
- IT'S THE HAT is only ever shown in red and gets its cross. The three comments are made up, are nonsense on purpose, and get theirs.
- FaceRep appears only in the last lines and on the end card, and says itself that it can't grow hair. No result, no before and after, no
  face rating, no price, nothing about free, no medicine or brand.

## Post text

In `post.txt`.
