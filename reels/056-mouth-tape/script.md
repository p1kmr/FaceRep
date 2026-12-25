# 056 · Take the tape off your mouth

Hook type: "you", a blunt order, then useful, the wrong idea first and the fact right after it. The words were approved on 26 Dec 2026
(`reels/cole-scripts-048-057.md`) and are used as written. 24.0 s, 1080 x 1920, the phonk beat with comic sound effects.
**No voice yet**: captions carry every word. Drive name when made: `65 Take the tape off your mouth`.

The ninth of ten more with **Cole**, the 2D cartoon guy. The joke: he argues back through the tape, in a court and in a classroom, and it is
all MMPH. Two more run through it: the sheep people count at night is the judge, the class and the neighbour who can't sleep, and in the end it
counts him; and the "little proof" is a very little proof, who waves.

| Shot | On screen | Words |
|---|---|---|
| hook | The cover: silver tape on his mouth, "MMPH?". A finger points at it. He shakes his head: "MMPH MMPH MMPH!" TAKE THE TAPE / OFF YOUR MOUTH. | Take the tape off your mouth. |
| trial | In court, in a suit, one finger up, a speech of six MMPHs. The judge is a sheep in a wig, and bangs its hammer. BETTER SLEEP? | Better sleep? |
| lesson | A lecture with a pointer: MMPH + MMPH = JAW. The class, three sheep, falls asleep. BETTER JAW? | Better jaw? |
| told | A phone with the TAPE GURU, a roll of tape in sunglasses: BETTER SLEEP, BETTER JAW, BETTER EVERYTHING. The red cross falls on "told". "TRUST ME, BRO". | That's what they told you. |
| ten | Ten numbered studies land on the desk. 10 STUDIES. Small: PLOS ONE, 2025 · 213 PEOPLE. | Doctors looked at ten studies. |
| little | Something tiny on the desk. The sheep holds a magnifier over it: PROOF, very small, waves hello. | Little proof it helps. |
| blocked | The serious second, without him: a stuffy cartoon nose, both nostrils boarded up. The beat stops, a plain warning sign. COULD BE DANGEROUS. | And if your nose is blocked, it could be dangerous. |
| rip | In silence he pulls the tape, it stretches, it comes off. OW. | (no words) |
| snore | At night he snores. The sheep he was counting wears ear muffs. SNORE A LOT? | Snore a lot? |
| doctor | A stethoscope, and his first real words: DOC, I SNORE. ASK A DOCTOR. | Ask a doctor, |
| feed | The guru again: "JUST ADD MORE TAPE". The red cross, and he falls over. NOT YOUR FEED. | not your feed. |
| train | Morning. He does his reps and the sheep counts them: 1! 2! 3! TRAIN YOUR FACE / WHILE YOU'RE AWAKE. | Train your face while you're awake. |
| end | The App Store card. The tape is stuck to his hand and he can't shake it off. HAVE YOU TRIED IT? "ONCE." The tape: "MMPH!" | That's FaceRep. Have you tried it? |

## Adding Puck's voice later (on the Mac)

Everything on screen and every sound moves with the words. From the repo folder:

    node --env-file=.env reels/voice.mjs reels/056-mouth-tape       one Gemini request, ten clips
    node reels/words.mjs reels/056-mouth-tape --write               the real times into reel.js
    node reels/check.mjs reels/056-mouth-tape                       want 0 box warnings
    node reels/render.mjs reels/056-mouth-tape --stills             look, then the same without --stills

Then listen to every clip. The mumbles (`mmph` in REEL.comic.list) in "trial" and "lesson" start with his words: with a voice, start them after
END('n-2') and END('n-3') so that they answer the narrator, and give those two pauses (`after`) about 0.4 s more.

## Pictures

- No new picture was made, and none is needed. `01-front`, `03-closed` and `05-soft-smile` are 042's, `04-strain` and `05-fish` are 047's, all
  without the blue behind him (`reels/cutout.py`).
- `page/tape/`: `strip.js` (the tape on his mouth: it bulges when he talks, stretches, hangs from a hand), `sheep.js` (robe, wig, glasses, ear
  muffs, what it holds), `things.js` (speech bubbles that type and shout, the roll of tape, the papers, the proof, the nose, the warning sign, a
  phone), `rooms.js` (court, suit, classroom, bedroom by night and day), `doctor.js` (stethoscope, sleeve, magnifier).
- Added to the shared `page/comic/effects.js`: mmph, rip, ow, gavel, baa.

## Facts and rules

- Source: eurekalert.org/news-releases/1083808 (read again 26 Dec 2026) for Rhee J, et al., PLoS One 20(5): e0323643, published 21 May 2025. Ten
  studies, 213 patients. Two showed a slight improvement in mild sleep apnea, others showed no evidence that it helps. Four discussed a
  potentially serious risk of asphyxiation for people whose nose is seriously blocked.
- So always **little** proof, never "no proof" or "it doesn't work": the small proof on screen is really there. And "it **could** be dangerous",
  only together with the blocked nose.
- "Better jaw" is only ever a claim in red with a question mark, and gets its cross. The studies were about sleep, not about jaws.
- "Ask a doctor" for a lot of snoring is our own plain advice.
- The tape is the only thing that ever crosses his face, always below his nose. In the warning nobody is in trouble breathing: a nose and a sign.
  He sleeps without tape.
- No tape brand. FaceRep only in the last lines and on the end card. No result, no before and after, no face rating, no price, nothing about
  free, no medicine.

## Post text

In `post.txt`.
