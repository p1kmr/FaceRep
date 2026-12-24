# 032 · You can't train your face shape

Hook type: stop or myth, then a 3-2-1 countdown. A "you" reel (the owner, 22 Dec 2026: content first, the promo last):
a face-exercise app says what exercises can't do, then shows three things you can train, ending on the one you can see
right away. 69 words, about 25 s with the estimated voice, 1080 x 1920, the phonk beat (`page/sound.js`), narrator
Puck. The voice is recorded. **How to build it: `build.md`, which wins over this file.** Drive name when made: `41 Face shape`.

- **The guy**: the explainer guy from 014-029. `01-front` (017), `02-fish` (028's fish mouth
  with 01-front's normal eyes, `blend.py`) and `01-straight` (014, his profile).
- **The cheek lift is his real smile** (`art/03-real-smile.png`, a generated edit of 01-front, `../new-poses.md`; `kit/posed.js`
  glides into it).
- **Code moves his own pixels**: 014's `posture()` for head forward and back. His face
  shape never changes; only outlines drawn on top do.

## Shots

| Time | Shot | On screen | Narrator |
|---|---|---|---|
| 0-3.6 | hook | Cover: him straight on. Dashed face-shape outlines flick round his face like a slot machine: SQUARE, ROUND, DIAMOND, OVAL. The scan line drops; on "bone" every outline falls off the frame and his own jaw line stays, in white, with a hit. YOU CAN'T TRAIN (red), YOUR FACE SHAPE (yellow). Chip: BONE STAYS PUT. | You can't train your face shape. Exercises don't change bone. |
| 3.6-7.4 | open loop | Three fast cuts, under a second each: his smile, the fish face, his profile cropped to the ear. YOU CAN TRAIN THESE. On "Number one" the profile goes dark behind a big 1 and SHOWS RIGHT AWAY. | But you can train these three. Number one shows right away. |
| 7.4-11.6 | three | Number card 3, SMILE MUSCLES. Then his cheeks lift with the words, the zygomaticus drawn on both sides and shortening. Chip: CHEEK LIFT · ZYGOMATICUS. | Three: smile muscles. Lips closed, smile wide, cheeks up toward your eyes. |
| 11.6-15.1 | two | Number card 2, CHEEKS. His cheeks go in, the buccinator lights up in a lens on each side. Chip: FISH FACE · BUCCINATOR. | Two: cheeks. Suck them in and pucker like a fish. |
| 15.1-20.0 | one | Number card 1 (dark), POSTURE. His profile, head forward: red line under the chin, HEAD FORWARD. On "Ears" his head glides back, a cyan line locks from ear to shoulder, his jaw line draws on, EARS OVER SHOULDERS. A ding. Chip: CHIN TUCK · DEEP NECK FLEXORS. | One: your posture. Head forward, your jaw hides. Ears over shoulders, there it is. |
| 20.0-21.6 | same | The same profile goes forward and back once more, on the beat. SAME BONES (white), SAME FACE (yellow). | Same bones. Same face. |
| 21.6-25.8 | card | 021's end card, him soft behind, ON THE APP STORE, the store card. WHICH ONE FIRST? slams on "Which". 1.4 s hold, the last 0.3 s fade into the cover. | All three are in FaceRep. Which one first? |

The app isn't named until 21.6 s. Rulebook rule 3 shows it just before number 1; the owner asked for the promo last, so
this reel doesn't.

Captions: 2-3 words, one yellow keyword, from "But you can" on, each ending at the next cut. Sound: ticks on the
outlines, a hit when they fall and on each number card, a ding on "there it is" and on the store card.

## Facts and rules

| Shot | Exercise | Muscle (app label) | The app's words |
|---|---|---|---|
| 3 | Cheek Lift (`06-cheek-lift`) | Zygomaticus | "Smile wide with closed lips and lift your cheeks toward your eyes." |
| 2 | Fish Face (`07-fish-face`) | Buccinator | "Suck your cheeks in and pucker your lips." |
| 1 | Chin Tuck (`11-chin-tuck`) | Deep neck flexors | "Glide your head straight back... until your ears line up over your shoulders." |

- **"Exercises don't change bone"** is the app's own line: "Exercises can tone muscles and improve posture. They can't
  change bone structure, and results differ for everyone."
- **The hook says "train", not "change".** "You can't change your face shape" isn't true: weight, age and surgery can.
- **Posture is the only before and after**, the same picture both ways, allowed by rulebook rule 5 and already in 014.
  "There it is" means his jaw line shows from the side, as in 022. Never "sharper", "slimmer" or "lose your double
  chin". Repeating the switch on "Same bones. Same face." makes it plain nothing about him changed.
- No sharper, wider or slimmer version of him is ever drawn. The outlines are loose dashed shapes that fall away.
- No jaw-loading move, so no jaw caution is needed. No rating, no price, nothing about free.
- Close to 022 (mewing and bone, chin tuck), so leave at least a week between them if 022 is posted again.

## Voice

Recorded on 22 Dec 2026 (one Gemini request, `narrator-take.wav`). voice.mjs tends to cut "Three:", "Two:" and
"One:" onto the line before (025): check each one.

```json
{
  "cast": {
    "narrator": { "voice": "Puck", "style": "A young American guy, about 24, telling a friend the truth on TikTok: confident, fast, a little amused, almost no pauses inside a line. The first line is flat and blunt, like bad news. 'But you can train these three' lifts, the good news. 'Three:', 'Two:' and 'One:' land crisp. 'Head forward, your jaw hides' is a small tease, 'there it is' is pleased. 'Same bones. Same face.' is two dry beats. The last question is relaxed and friendly" }
  },
  "lines": [
    { "id": "n-1", "who": "narrator", "text": "You can't train your face shape. Exercises don't change bone." },
    { "id": "n-2", "who": "narrator", "text": "But you can train these three. Number one shows right away." },
    { "id": "n-3", "who": "narrator", "text": "Three: smile muscles. Lips closed, smile wide, cheeks up toward your eyes." },
    { "id": "n-4", "who": "narrator", "text": "Two: cheeks. Suck them in and pucker like a fish." },
    { "id": "n-5", "who": "narrator", "text": "One: your posture. Head forward, your jaw hides. Ears over shoulders, there it is." },
    { "id": "n-6", "who": "narrator", "text": "Same bones. Same face." },
    { "id": "n-7", "who": "narrator", "text": "All three are in FaceRep. Which one first?" }
  ]
}
```

## Post text

Instagram (Reel):
You can't train your face shape 🦴 Exercises don't change bone. Here are three things you can train. Which one first:
3, 2 or 1? 👇
#looksmax #faceshape #jawline #posture #facerep
Turn the AI label on (AI pictures and AI voice). Pin a comment: "3, 2 or 1? 👇"

YouTube (Short):
You can't train your face shape 🦴 #shorts
Exercises don't change bone. Three things you can train: smile muscles, cheeks and posture. FaceRep is on the App Store.
#looksmax #faceshape #jawline #facerep #shorts
Altered or synthetic content: No (an illustrated guy, not a real person, place or event).

TikTok:
You can't train your face shape 🦴 Train these three. Which one first? FaceRep is on the App Store.
#looksmax #faceshape #facerep
AI-generated content: On (AI pictures and AI voice).
