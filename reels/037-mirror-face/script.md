# 037 · You've never seen your real face

Hook type: "you" and a negative (the owner, 22 Dec 2026: content first, the promo last; approved 24 Dec). 70 words, about
26 s, 1080 x 1920, the phonk beat, narrator Puck. Drive name when made: `46 Mirror face`.

**The voice isn't recorded yet**, so the times in `reel.js` are a guess at Puck's usual speed. To finish it on the Mac, from the
repo root (one free Gemini request):

```bash
node --env-file=.env reels/voice.mjs reels/037-mirror-face && node reels/words.mjs reels/037-mirror-face --write && node reels/render.mjs reels/037-mirror-face
```

`--write` puts the real word times into `reel.js`; every shot, title, caption and sound moves with them. Then commit
`voice/` and `reel.js`.

The viewer sees himself: good in the bathroom mirror, bad in a photo somebody took. The reel says why (the mirror flips you, the
light, the phone too close) and ends kindly.

**Changed on 24 Dec after the owner's two notes.** First the mirror and the photo looked the same: his front face is so even that
flipping it shows nothing, so his head is turned (019's `02-turn`). Then he looked too good in both and the mirror didn't look like a
mirror: now it's a real bathroom mirror (`page/kit/bathroom.js`), the photo is a bad one, and lines 3, 4 and 6 are new.

| Shot | On screen | Narrator |
|---|---|---|
| hook | The cover: him at the bathroom mirror, seen from behind, looking good in it. YOU'VE NEVER SEEN / YOUR REAL FACE. A band of light crosses the glass on "real". | You've never seen your real face. |
| flips | Closer, the lamp off, him the right way round, labelled REAL YOU. On "flips" he turns over, the lamp comes on, and both FLIPS IT and REAL YOU end up written backwards. Then EVERY MORNING and a counter that runs to 7,300 TIMES. | The mirror flips it. Every morning. Your whole life. |
| photo | A flash, and a print of the bad photo drops in: YOU, IN A PHOTO. NOT FLIPPED, BAD LIGHT, TOO CLOSE slam one by one and knock the print. | Then someone takes a photo. Not flipped. Bad light. Phone too close. |
| shock | IN THE MIRROR and IN A PHOTO side by side. SAME GUY, then THAT'S ME? and the photo shakes. | And you think: that's what I look like? |
| study | WHICH ONE? One good photo of him, flipped and not, like playing cards: YOU PICK ticks the mirror one, FRIENDS PICK the real one. Chip: ONE SMALL STUDY, 1977. | In one study, people picked their mirror face. Their friends picked the real one. |
| kind | The bad photo fills the frame: YOU DON'T LOOK BAD. A second flash, and it's him in good light, smiling: YOU'RE NOT USED TO YOU. Chip: SAME FACE. BETTER LIGHT. | So you don't look bad. You're just not used to you. |
| card | 021's end card. MIRROR OR PHOTO? | Training that face? That's FaceRep. Mirror you, or photo you? |

## Facts and rules

- **The study**: Mita, Dermer and Knight, 1977, "Reversed facial images and the mere-exposure hypothesis" (Journal of Personality
  and Social Psychology 35, 597-601). People more often liked their mirror image, their friends the normal one. It was small, so
  the chip stays on screen and nothing says "science proves" or "everyone". Read the paper before quoting a number.
- **7,300** is only 20 years x 365 mornings.
- **"Phone too close"**: held at about 30 cm, a phone makes the nose look wider than it is (Ward and others, 2018, JAMA Facial
  Plastic Surgery: about 30% in their model). The reel gives no number.
- **The bad photo is only a bad photo**, never a "before": no training, no weeks, nothing about FaceRep near it, and the chip SAME
  FACE. BETTER LIGHT. stays when the good one comes. His skin stays the same colour in both. Never cut it straight to the app card.
- "Not flipped": normal photos aren't flipped. Some selfie cameras do save flipped pictures, so expect that comment. A good
  answer: "True, some selfies are flipped too. Turn that off and look again 👀".
- No face rating, no "attractive", no "better side", no promise that FaceRep changes how photos look.
- His brows and eyes stay still (the owner, 22 Dec 2026). The only new expression is 034's generated smile.
- Pictures: `mirror.py` makes three from the ones we have (free, always the same man): `05-reflection` (019's turn without its
  background), `06-back` (the back of his head, blurred), `07-bad-photo` (01-front with a close lens, a flash and tired eyes). The
  rest: 019's turn, 017's `01-front`, 034's real smile, `02-straight`.

## Post text

Instagram (Reel):
You've never seen your real face 🪞 The mirror flips it. Then someone takes a photo 💀 Mirror you, or photo you? 👇
#mirrorface #looksmax #selfie #facerep
Turn the AI label on (AI pictures and AI voice). Pin a comment: "Mirror you or photo you? 👇"

YouTube (Short):
You've never seen your real face 🪞 #shorts
The mirror flips your face, photos don't, and bad light and a close phone do the rest. In one small 1977 study, people liked their mirror
face and their friends liked the real one. FaceRep is on the App Store.
#mirrorface #looksmax #facerep #shorts
Altered or synthetic content: No (an illustrated guy, not a real person, place or event).

TikTok:
You've never seen your real face 🪞 Mirror you, or photo you? FaceRep is on the App Store.
#mirrorface #looksmax #facerep
AI-generated content: On (AI pictures and AI voice).
