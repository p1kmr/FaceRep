# 031 · Your face isn't symmetrical

Hook type: try this now. A "you" reel (the owner, 22 Dec 2026: content first, the promo last): the viewer tests their
own face without a mirror, hears that uneven is normal, and only then meets the app. 44 words, about 20 s with the
estimated voice and the pauses, 1080 x 1920, the phonk beat (`page/sound.js`), narrator Puck. The voice is recorded. **How to build it: `build.md`, which wins over this file.** Drive name when made: `40 Not symmetrical`.

- **The guy**: the explainer guy from 014-029, his front picture `01-front` (017's file). The brows, the
  smirks and the uneven cover are real pictures of him, not pushed pixels: the owner found the code-moved smirks unnatural
  (22 Dec). `blend.py` puts one side of his smile (028) or his raised brow (028's fish face) on `01-front`, so he stays the
  same man, and `kit/posed.js` glides between them. No new AI pictures, no credits.
- **The test needs no mirror and no hands**, because the viewer is holding the phone and watching the reel.
- **Left and right**: his picture works as the viewer's mirror, so screen left is LEFT.

## Shots

| Time | Shot | On screen | Narrator |
|---|---|---|---|
| 0-2.5 | hook | Cover: him straight on, one brow and one mouth corner higher. The scan line drops and leaves a dashed cyan line down the middle of his face; short level lines sit on each brow and mouth corner, cyan on the low side, yellow on the high side. YOUR FACE ISN'T (yellow), SYMMETRICAL (white), NOBODY'S IS (cyan, on the cover from frame 1). | Your face isn't symmetrical. Nobody's is. |
| 2.5-5.8 | brow left | Push in on his eyes. LEFT BROW ONLY. On "left" only that brow goes up, with a cyan arrow. Then 0.7 s of nothing but a ring counting down, so people try it. | Try it. Raise just your left eyebrow. |
| 5.8-8.0 | brow right | A hard flip to the other side: that brow goes up, the first one drops. RIGHT BROW ONLY. The same 0.7 s ring. Small chip: BOTH MOVE? ALSO NORMAL. | Now just your right. |
| 8.0-10.6 | smirk | Down to his mouth: a smirk on the left on the first "smirk", on the right on the second, each with a cut and a tick. SMIRK LEFT, SMIRK RIGHT. | Now smirk left. Smirk right. |
| 10.6-13.0 | normal | His whole face, relaxed. Two tags, LEFT ? and RIGHT ?, bounce like a vote. On "normal" a cyan THAT'S NORMAL stamp with a ding. Chip, on screen for the whole shot: SUDDEN DROOP ON ONE SIDE? GET HELP FAST. | One side's easier, right? That's normal. |
| 13.0-16.6 | scan | His face blurred behind. Two rows lifted out of the app's real scan result: Brow raise (Left 81 · Right 91) and Smile (Left 84 · Right 92). HOW EVENLY BOTH SIDES MOVE. Small chip: MOVEMENT, NOT FACE SHAPE. NOT A MEDICAL TEST. | FaceRep's face scan checks that: how evenly both sides move. |
| 16.6-19.9 | card | 021's end card, him soft behind, ON THE APP STORE, the store card. LEFT OR RIGHT? slams on "left". 1.4 s hold, the last 0.3 s fade into the cover. | Which side won: left or right? |

The two 0.7 s pauses are the reel: don't trim them (`timing`'s `after: { 'n-2': 0.7, 'n-3': 0.7 }`). The first 13 s
have no app in them.

Captions: 2-3 words, one yellow keyword, from "Try it" on, each ending at the next cut. Sound: a hit on the cover and
on each side switch, a soft tick through each pause, a ding on THAT'S NORMAL and on the store card.

## Facts and rules

- **"Nobody's is"**: studies of healthy faces say perfect left-right symmetry almost never exists and small
  differences are normal ([3D study of children's faces](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6571690/),
  [300 healthy adults](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10399867/)).
- **"BOTH MOVE? ALSO NORMAL"**: in a study of 89 healthy people, the other side moved too in 86% of them when they
  raised one brow ([UT Health San Antonio](https://scholars.uthscsa.edu/en/publications/descriptive-study-of-facial-motor-cocontractions-during-voluntary/)).
- **"One side's easier, right?"** stays a question. No study found says it's true of everyone.
- These come from search summaries of the papers, not the full papers. Read them before quoting a number in a reel.
- **The droop chip stays.** A face that suddenly droops on one side is a stroke warning sign
  ([American Stroke Association](https://www.stroke.org/en/about-stroke/stroke-symptoms-act-fast)), so a reel that
  calls uneven faces normal must say so. It's on the "normal" shot, not the scan shot: the scan must never look like a
  check for it.
- **The scan** (docs/face-scan.md): Balance compares how far the left and right side move in the brow raise, eye
  squint and smile. The app's words: "how evenly both sides move", "Not a medical test". Never "symmetry score",
  "fix your asymmetry" or a promise that the number rises.
- **Crop the scan result to the two rows.** The top of that screen shows "+3 since Oct 10", which reads as a promise.
- **Don't say "not your looks"** about the whole scan: since 1.0.1 it can add an AI rating. The chip says face shape.
- No flaw is pinned on the viewer: "Nobody's is" is on the cover with the hook. No price, nothing about free.
- `reels/screens/scan-result.jpg` is the October screen. Check that 1.0.1's rows still look like that.

## Voice

Recorded on 22 Dec 2026 (one Gemini request, `narrator-take.wav`). The first cut put lines 3 to 6 in the wrong
places; the clips were cut again from the same take.

```json
{
  "cast": {
    "narrator": { "voice": "Puck", "style": "A young American guy, about 24, daring a friend to try something on TikTok: playful, quick, a grin in the voice. 'Nobody's is.' is a relaxed shrug. The commands ('Raise just your left eyebrow', 'Now just your right', 'Smirk left. Smirk right.') are crisp and teasing. 'That's normal.' is warm and sure. The FaceRep line is light and factual, not a sales voice. The last question is a challenge" }
  },
  "lines": [
    { "id": "n-1", "who": "narrator", "text": "Your face isn't symmetrical. Nobody's is." },
    { "id": "n-2", "who": "narrator", "text": "Try it. Raise just your left eyebrow." },
    { "id": "n-3", "who": "narrator", "text": "Now just your right." },
    { "id": "n-4", "who": "narrator", "text": "Now smirk left. Smirk right." },
    { "id": "n-5", "who": "narrator", "text": "One side's easier, right? That's normal." },
    { "id": "n-6", "who": "narrator", "text": "FaceRep's face scan checks that: how evenly both sides move." },
    { "id": "n-7", "who": "narrator", "text": "Which side won: left or right?" }
  ]
}
```

## Post text

Instagram (Reel):
Your face isn't symmetrical. Nobody's is 🤨 Raise one eyebrow, then the other. Which side won: left or right? 👇
(Uneven is normal. A sudden droop on one side isn't: get help fast.)
#looksmax #facesymmetry #eyebrowchallenge #facerep
Turn the AI label on (AI pictures and AI voice). Pin a comment: "Left or right? 👇"

YouTube (Short):
Your face isn't symmetrical. Nobody's is 🤨 #shorts
Raise one eyebrow, then the other. Uneven is normal; a sudden droop on one side isn't, so get help fast. FaceRep is on
the App Store.
#looksmax #facesymmetry #facerep #shorts
Altered or synthetic content: No (an illustrated guy, not a real person, place or event).

TikTok:
Your face isn't symmetrical. Nobody's is 🤨 Left or right? FaceRep is on the App Store.
#looksmax #facesymmetry #facerep
AI-generated content: On (AI pictures and AI voice).
