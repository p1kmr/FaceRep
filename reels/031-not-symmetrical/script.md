# 031 · Your face isn't symmetrical

Hook type: try this now. A "you" reel (the owner, 22 Dec 2026: content first, the promo last): the viewer tests their
own face without a mirror, hears that uneven is normal, and only then meets the app. 34 words, 17.6 s with the voice and the
pauses, 1080 x 1920, the phonk beat (`page/sound.js`), narrator Puck. Drive name: `40 Not symmetrical`.

**Changed on 24 Dec 2026: no eyebrows.** The two "raise one eyebrow" shots are gone (the owner: raised brows don't look good). The
voice wasn't recorded again: "Try it.", "Smirk left." and "Smirk right." were cut out of the old clips. **`reel.js` and this file win
over `build.md` and `target/`,** which show the first version.

- **The guy**: the explainer guy from 014-029, his front picture `01-front` (017's file). Each smirk is one side of his generated
  real smile (034's `04-real-smile`), put on `01-front` by `blend.py`; `kit/posed.js` glides into it. The right one is the cover.
- **The test needs no mirror and no hands**, because the viewer is holding the phone and watching the reel.
- **Left and right**: his picture works as the viewer's mirror, so screen left is LEFT.

## Shots

| Time | Shot | On screen | Narrator |
|---|---|---|---|
| 0-3.4 | hook | Cover: him straight on, one mouth corner higher. A dashed cyan line down the middle of his face, a level line at each mouth corner, cyan on the low side, yellow on the high side. YOUR FACE ISN'T (yellow), SYMMETRICAL (white), NOBODY'S IS (cyan, on the cover from frame 1). | Your face isn't symmetrical. Nobody's is. |
| 3.4-6.3 | smirk left | Push in on his mouth. TRY IT, then SMIRK LEFT: only that corner goes up, with a cyan arrow. Then a second of quiet with a YOU NOW timer running out, so people try it. | Try it. Smirk left. |
| 6.3-8.3 | smirk right | A hard cut, the other corner, a yellow arrow, SMIRK RIGHT, the same timer. | Smirk right. |
| 8.3-10.4 | normal | His whole face, relaxed. LEFT? and RIGHT? bounce like a vote. On "normal" a THAT'S NORMAL stamp with a ding. Chip, on screen for the whole shot: SUDDEN DROOP ON ONE SIDE? GET HELP FAST. | One side's easier, right? That's normal. |
| 10.4-14.6 | scan | His face blurred behind. Two rows lifted out of the app's real scan result: Brow raise (Left 81 · Right 91) and Smile (Left 84 · Right 92). HOW EVENLY BOTH SIDES MOVE. Small chips: MOVEMENT, NOT FACE SHAPE. NOT A MEDICAL TEST. | FaceRep's face scan checks that: how evenly both sides move. |
| 14.6-17.6 | card | 021's end card, him soft behind, ON THE APP STORE, the store card. LEFT OR RIGHT? slams on "left". 1.3 s hold, the last 0.3 s fade into the cover. | Which side won: left or right? |

The two pauses after the smirks are the reel: don't trim them (`timing`'s `after: { 'n-3': 0.9, 'n-4': 0.9 }`). The first 10 s
have no app in them.

Captions: 2-3 words, one yellow keyword, from "Try it" on, each ending at the next cut. Sound: a hit on the cover and
on each side switch, a soft tick through each pause, a ding on THAT'S NORMAL and on the store card.

## Facts and rules

- **"Nobody's is"**: studies of healthy faces say perfect left-right symmetry almost never exists and small
  differences are normal ([3D study of children's faces](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6571690/),
  [300 healthy adults](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10399867/)).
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
places; the clips were cut again from the same take. On 24 Dec the eyebrow words were cut out of n-2, n-3 and n-4 (see the top).

```json
{
  "cast": {
    "narrator": { "voice": "Puck", "style": "A young American guy, about 24, daring a friend to try something on TikTok: playful, quick, a grin in the voice. 'Nobody's is.' is a relaxed shrug. The commands ('Smirk left. Smirk right.') are crisp and teasing. 'That's normal.' is warm and sure. The FaceRep line is light and factual, not a sales voice. The last question is a challenge" }
  },
  "lines": [
    { "id": "n-1", "who": "narrator", "text": "Your face isn't symmetrical. Nobody's is." },
    { "id": "n-2", "who": "narrator", "text": "Try it." },
    { "id": "n-3", "who": "narrator", "text": "Smirk left." },
    { "id": "n-4", "who": "narrator", "text": "Smirk right." },
    { "id": "n-5", "who": "narrator", "text": "One side's easier, right? That's normal." },
    { "id": "n-6", "who": "narrator", "text": "FaceRep's face scan checks that: how evenly both sides move." },
    { "id": "n-7", "who": "narrator", "text": "Which side won: left or right?" }
  ]
}
```

## Post text

Instagram (Reel):
Your face isn't symmetrical. Nobody's is 😏 Smirk left, then right. Which side won? 👇
(Uneven is normal. A sudden droop on one side isn't: get help fast.)
#looksmax #facesymmetry #facerep
Turn the AI label on (AI pictures and AI voice). Pin a comment: "Left or right? 👇"

YouTube (Short):
Your face isn't symmetrical. Nobody's is 😏 #shorts
Smirk left, then right. Uneven is normal; a sudden droop on one side isn't, so get help fast. FaceRep is on
the App Store.
#looksmax #facesymmetry #facerep #shorts
Altered or synthetic content: No (an illustrated guy, not a real person, place or event).

TikTok:
Your face isn't symmetrical. Nobody's is 😏 Left or right? FaceRep is on the App Store.
#looksmax #facesymmetry #facerep
AI-generated content: On (AI pictures and AI voice).
