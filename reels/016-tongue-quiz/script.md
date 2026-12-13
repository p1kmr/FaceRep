# 016 · Tongue check: 1, 2 or 3?

The remake of `015-tongue-check` (the owner, 11 Dec: "not that much eye catching"). Same guy (014's AI pictures,
copied into `art/`), same narrator (Gemini, Puck) and the same steps, now as a quiz people answer in the comments.
30 s, 1080 x 1920, the phonk beat (`page/sound.js`). The mouth X-ray is `page/xray.js`.

What changed from 015, and why:

- **The first frame is the cover**: TONGUE CHECK in a yellow box over his profile with the X-ray already open. 015
  opened on a calm grey profile.
- **A freeze in the first 2 s**: on "Don't move it." the picture freezes, drained of colour, with a red DON'T MOVE IT
  stamp, a record scratch and no beat. Then the beat drops back in with the answers.
- **A quiz**: three answers (1 low, 2 tip up, 3 whole tongue up) that viewers match to their own tongue, and "Comment
  your number" at the end. A number is easier to comment than 015's "where your tongue was".
- **Darker picture, bigger words**: a contrast grade and vignette so the cyan X-ray pops; Anton words in boxes; a
  checklist with green ticks; the N spot pulses and bursts when the tip lands.
- **The real app**: the face scan is the app's own result screen in a phone, not a drawn card.
- **The phonk beat**, as in the looksmax reels, in place of 015's soft lo-fi bed.

## Shots

| Shot | Picture | On screen | Narrator |
|---|---|---|---|
| Cover + hook | 01-straight close, X-ray open, tongue low; a scan line sweeps down | TONGUE CHECK | "Where's your tongue right now?" |
| Freeze | the same, colour drained, punch in, white flash | DON'T MOVE IT (red) | "Don't move it." |
| Quiz | his profile blurred; three cards of his lower face with the X-ray, sliding in on each number | WHICH ONE ARE YOU?, 1 LOW, 2 TIP UP, 3 WHOLE TONGUE UP; on "try this" 3 lights up | "One: low, behind your bottom teeth. Two: just the tip up. Three: the whole tongue up." "If you're a one or a two, try this." |
| Lift | close on the X-ray: tip up to the N spot (a pulsing ring, a burst when it lands), then the whole tongue, the back part glows | TIP ON THE N SPOT, WHOLE TONGUE UP, BACK PART TOO | "Put the tip where you'd say the letter N." "Then lift your whole tongue flat to the roof of your mouth, back part too." |
| Breathe | the X-ray fades, air streams into his nose | ✓ LIPS CLOSED, ✓ TEETH LIGHTLY TOUCHING, ✓ NOSE BREATHING | "Lips closed, teeth lightly touching, breathe through your nose." |
| Desk | 03-desk | LIGHT, NOT HARD | "It's a resting spot, not a hard press." |
| App | his X-ray, tongue up; the ring fills like a hold | the Mewing card (JAWLINE · MEWING · 4 reps · hold 20s · relax 5s), 4 X 20 S, App Store card | "In FaceRep it's called mewing: four holds of twenty seconds." |
| Face scan | the app's face scan result (reels/screens/scan-result) in a phone | FACE SCAN, App Store card | "And the face scan measures how your face moves." |
| Ask | the three answers again | 1, 2 OR 3?, COMMENT YOUR NUMBER, App Store card | "So, one, two or three? Comment your number." |

## Facts (checked in the FaceRep repo)

- Mewing is a real FaceRep exercise in the jawline program (`app/src/constants/exercises.ts`: `04-mewing`, 4 reps,
  hold 20 s, relax 5 s). Its steps (`worker/content/locales/en/exercises.json`): tip where it sits for "n", the whole
  tongue up, back part included, lips closed, teeth touching lightly, not a hard press, breathe through the nose. The
  narrator says only these.
- Answer 3 is the position the app's Mewing steps teach. The reel never calls 1 or 2 wrong or bad, and never says
  how many people are which.
- The face scan (docs/face-scan.md, docs/store-listing.md): it measures how far the face moves (Movement) and how
  evenly both sides move (Balance). The screen is the app's own, with its demo data.
- No promise: it never says mewing changes the jaw or the face (CLAUDE.md: no bone or face-shape claims), and
  nothing free is mentioned.
- The X-ray is a drawing of where the tongue sits, not a picture of him changing.
- The card's app name is `APP_NAME` in `reel.js`: "FaceRep: Looksmax Face Workout" (1.0.1's name, the owner's pick).
  Post after 1.0.1 is released.

## Post

The post texts are in `reels/all-reels-for-gdrive/26 Tongue check.txt` (Instagram, YouTube, TikTok).
