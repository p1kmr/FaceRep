# 015 · Tongue check

Remade as `016-tongue-quiz` (11 Dec, the owner: "not that much eye catching"); 016 is the one to post. This
first version stays as it was.

Same format and same guy as 014-phone-neck (its three AI pictures, copied into `art/`): one narrator (Gemini, Puck),
captions of 2 or 3 words with one keyword in yellow, his profile. Code draws an X-ray window over his mouth (the roof
of the mouth, the teeth, his tongue) and moves the tongue from low to flat against the roof: the tip first, then the
whole tongue. 26 s, 1080 x 1920, the soft lo-fi bed.

## Shots

| Shot | Picture | On screen | Narrator |
|---|---|---|---|
| Hook | 01-straight, close, creeping in | captions | "Where's your tongue right now?" |
| You too | 02-phone | captions | "Don't move it." |
| Low | 01-straight, X-ray opens: tongue low, red edge | chip TONGUE LOW | "If it's resting low, behind your bottom teeth, try this." |
| The tip | X-ray: the tip rises behind the top teeth | chip TIP BEHIND TOP TEETH | "Put the tip where you'd say the letter N." |
| Whole tongue | X-ray: the whole tongue lies flat on the roof (cyan), its back part glows | chips WHOLE TONGUE UP, BACK PART TOO | "Then lift your whole tongue flat to the roof of your mouth, back part too." |
| Breathe | X-ray fades; air streams into his nose | chips LIPS CLOSED, TEETH TOUCHING, NOSE BREATHING | "Lips closed, teeth lightly touching, breathe through your nose." |
| Desk | 03-desk | chip LIGHT, NOT HARD | "It's a resting spot, not a hard press." |
| The app | The exercise page's words: JAWLINE · MEWING · 4 reps · hold 20s · relax 5s; App Store card | chip 4 x 20 S | "In FaceRep it's called mewing: four holds of twenty seconds, in the jawline program." |
| The face scan | FACE SCAN card: the six moves light up, then a level chart of Movement and Balance; App Store card | chip 6 MOVES | "Then try the face scan: six quick moves, and it charts how your face moves." |
| The ask | Profile, X-ray with the tongue up | App Store card | "Comment where your tongue was." |

## Facts (checked in the FaceRep repo)

- Mewing is a real FaceRep exercise in the jawline program (`app/src/constants/exercises.ts`: `04-mewing`, 4 reps,
  hold 20 s, relax 5 s). Its steps (`worker/content/locales/en/exercises.json`): tip where it sits for "n", the whole
  tongue up, back part included, lips closed, teeth touching lightly, light contact, not a hard press, breathe
  through the nose. The narrator says only these.
- The face scan (docs/face-scan.md): six moves, Movement and Balance in a chart; the lines stay level (no promise
  that the numbers rise).
- No promise: it never says mewing changes the jaw or the face (CLAUDE.md: no bone or face-shape claims).
- The X-ray is a drawing of where the tongue sits, not a picture of him changing.
- The card's app name is `APP_NAME` in `reel.js` (the live App Store name).

## Post text

Instagram (Reel):
Where's your tongue right now? 👅 Tip behind your top teeth, whole tongue flat on the roof, lips closed, breathe through your nose. Comment where yours was 👇 FaceRep is on the App Store.
#looksmax #mewing #jawline #tongueposture #facerep
Turn the AI label on (AI pictures and AI voice).

YouTube (Short):
Where's your tongue right now? 👅 #shorts
Tongue posture in 30 seconds: tip behind your top teeth, whole tongue flat on the roof of your mouth, lips closed, breathe through your nose. A resting spot, not a hard press. FaceRep, on the App Store.
#mewing #jawline #tongueposture #facerep #shorts
Altered or synthetic content: No (an illustrated guy, not a real person, place or event).

TikTok:
Where's your tongue right now? 👅 Tip behind your top teeth, whole tongue up, lips closed, nose breathing. FaceRep is on the App Store.
#mewing #tongueposture #looksmax #facerep
AI-generated content: On (AI pictures and AI voice).

Pin this comment: Be honest: where was your tongue? 👀

## Posted as

`26 Tongue check` in `reels/all-reels-for-gdrive/`: the video, `covers/26 Tongue check.png` (the first frame) and
`26 Tongue check.txt` (upload steps and settings for each app).
