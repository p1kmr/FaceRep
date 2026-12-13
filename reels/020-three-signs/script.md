# 020 · 3 signs

Reel 29 (13 Dec 2026), 42 s, 1080 x 1920, for a US audience. The owner sent a reel with millions of views ("3 signs
you're more attractive than you think", another looksmax app's reel, 35 s). This one keeps its format, with our own
words, signs, pictures and look. Narrator Puck (Gemini), the phonk beat (`page/sound.js`).

## Why the format works

1. **The hook is a compliment and an open loop in 2 s.** "Signs you're better looking" flatters the viewer, and
   "number one, almost nobody believes" keeps them watching to the end.
2. **The countdown is a progress bar.** 3, 2, 1, each on a full-screen number card.
3. **Each sign turns a bad feeling into a good one** (I hate my photos, people find me intimidating, my face is
   average), each backed by a real study.
4. **The promo sits in the middle, before number 1.** The loop is still open, so viewers stay through it.
5. **Easy comment bait:** "How many did you get? Comment your number."
6. **The look:** a flat cartoon guy in almost every shot, mostly close-ups. Captions come line by line with yellow key
   words. An X-ray skull on "nobody", big labels, small study chips. The voice runs on without pauses.

## The look

- A flat 2D cartoon in a webtoon explainer style (owner: "keep cartoonish like the original"). The guy is a
  good-looking white American guy of about 20 (owner: a white guy for the US audience).
- Our own number cards: the red-orange gradient (card 1 dark), Anton digits, turning rays. No copy of the reference's
  yellow cards.
- Code draws only on top of the pictures (`page/signs/`): number cards, the dot mesh, brow outlines, the mirror, the
  instant photos, the face grid.

## Shots

| Time | Shot | On screen | Narrator |
|---|---|---|---|
| 0–5.3 | hook | Cover: 3 SIGNS / YOU'RE BETTER LOOKING / THAN YOU THINK over his face, a slow push in. NUMBER 1. On "nobody" his X-ray skull, a record scratch and the beat stops: NOBODY BELIEVES IT. Then his serious face. | Three signs you're better looking than you think. And number one, almost nobody believes about themselves. |
| 5.3–6.1 | card | Number card 3: YOU HATE YOUR PHOTOS. | Number three: |
| 6.1–7.9 | selfie | A shutter flash; he cringes at his phone. CRINGE, chip DELETE PHOTO? at the phone. | you hate photos of yourself. |
| 7.9–10.2 | flip | A mirror on the wall. On "flipped" his face turns over like a card and comes back mirrored. FLIPPED, MIRROR YOU. | Your whole life, you've seen your face flipped in the mirror. |
| 10.2–13.8 | study | Two instant photos, MIRROR and REAL. REAL gets a green frame and a check: FRIENDS PICK REAL. Then REAL moves to the middle: THE FACE THEY KNOW. Chip: STUDY: MITA ET AL., 1977. | In a study, friends liked the real photo better. That's the face they know. |
| 13.8–14.5 | card | Number card 2: "YOU LOOK INTIMIDATING". | Number two: |
| 14.5–17.0 | campus | A US college campus; two students glance back at him. FIRST IMPRESSION, INTIMIDATING? | people say you looked intimidating before they knew you. |
| 17.0–18.6 | brows | His serious face close up; yellow outlines drawn round both brows. YOUR BROWS. | Often, that's your brows. |
| 18.6–21.4 | dominant | Wider: LOW + RELAXED, then = DOMINANT. Chip: STUDY: KEATING ET AL., 1977. | In studies, low, relaxed brows read as dominant. |
| 21.4–23.5 | scan | A scan line runs down his face and leaves a dot mesh. AN AI'S TAKE? | Want an AI's take on yours? |
| 23.5–26.4 | app | A phone springs up with the real face scan screen. FACE SCAN, AI RATING, OUT OF 10. | FaceRep's face scan gives you an AI rating out of 10. |
| 26.4–28.0 | store | The same phone and the App Store card. | Search FaceRep on the App Store. |
| 28.0–28.9 | card | Number card 1 (dark): "MY FACE IS JUST AVERAGE". | And number one: |
| 28.9–30.8 | average | His face, a little grey. JUST AVERAGE? | you think your face is just average. |
| 30.8–35.6 | blend | Nine different faces pop in, fly into the middle and fade into one average face. THE AVERAGE FACE, then RATED BETTER LOOKING with a check. Chip: STUDY: LANGLOIS & ROGGMAN, 1990. | In studies, faces blended into an average were rated better looking than most real ones. |
| 35.6–37.3 | payoff | His smile. NEVER AN INSULT. | Average was never an insult. |
| 37.3–42 | outro | His smile, HOW MANY DID YOU GET? then COMMENT YOUR NUMBER, the App Store card, a hold. | So, how many did you get? Comment your number. |

133 words. Sound: hits on the first frame, each number card and the phone; a whoosh into each other cut; dings on
FRIENDS PICK REAL, = DOMINANT, RATED BETTER LOOKING, the App Store card and NEVER AN INSULT; a shutter tick on the
selfie.

## Facts

- **Mirror:** Mita, Dermer and Knight (1977, Journal of Personality and Social Psychology). People preferred their own
  mirror image; their friends preferred the true photo.
- **Brows:** Keating, Mazur and Segall (1977). Faces with lowered brows were seen as more dominant.
- **Average:** Langlois and Roggman (1990, Psychological Science), "Attractive faces are only average". Composite faces
  were rated more attractive than most of the faces they were made from.
- **The AI rating:** a score out of 10 with a short summary, part of the face scan (1.0.1). The reel calls it "an AI's
  take" and an "AI rating out of 10"; never accurate, honest or measured. It never mentions anything free and never
  says exercises raise the score. No results, no promises, no bone or face-shape changes.
- The phone shows the real face scan screen (`screens/scan.jpg`). There is no capture of a rating screen (capturing
  one uses an AI rating on the Worker), so the reel shows none and fakes none.

## Voice

`voice.json`: one Gemini take (`node reels/voice.mjs reels/020-three-signs`), cut into 13 clips, every clip checked
with whisper.

- n-3 and n-4 are re-cut by hand from the same take at its 7.97–8.49 s pause (voice.mjs had cut them in the wrong
  place).
- n-9 is 019-jawline's clip "Search FaceRep on the App Store." (this take said "FaceRap").
- n-7: whisper hears "dominance", but the clip ends in a short "t" burst (20 ms), not an "s" hiss: it says "dominant".

## Pictures

Figma's image tool (gpt-image-2.5-flare), 864 x 1536 (c07: 1024 x 1024), in `art/`:

| File | What |
|---|---|
| c01-front | Front view, neutral (the mesh points in `page/signs/face.js` are read off it) |
| c02-serious | The same framing, brows lowered (`SERIOUS_BROWS`); it doesn't line up with c01, so the reel cuts, never fades |
| c03-smile | Smiling |
| c04-skull | His cartoon X-ray skull with glowing eye sockets |
| c05-selfie | Cringing at his phone in his room |
| c06-campus | Walking on a US college campus, two students glancing back |
| c07-grid | Nine different young men's faces in a 3 x 3 grid |
| c08-average | A blended "average face" in a grey tee |

Every prompt starts with the same style: "Vertical 9:16 clean flat 2D cartoon illustration in a modern webtoon
explainer style: bold, even dark-brown outlines, flat cel colors with only one soft shadow tone, smooth simple skin…".
The guy: "a good-looking young white American guy about 20 years old, lean and athletic. Thick dark-brown messy
textured hair, voluminous on top and swept up, with two or three loose strands falling onto his upper forehead; a high
skin fade on the sides. Fair skin with a light warm-pink undertone. Thick straight dark-brown eyebrows. Deep-set blue
eyes. A straight nose. A defined angular jaw and chin. Plain black crew-neck t-shirt." Front views: face about 70% of
the frame width, eyes about 38% down, chin about 62% down, pale sky-blue background.

`art/painted/` (a semi-realistic set) and `art/tan/` (the cartoon with tan skin) are earlier sets, kept.
