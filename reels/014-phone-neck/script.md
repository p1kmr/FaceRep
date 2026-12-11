# 014 · Phone neck

The first reel in the explainer format the owner sent on 2026-12-07 (a looksmax app's posture reel, studied in
`/Users/pawankumar/personal/.facerep-sample-analysis/`): no face on camera, one narrator, captions of 2 or 3 words with
one keyword in yellow, and one guy in profile whose head moves between forward and straight. Our own words and our own
pictures; the format only. The guy is three AI pictures (`art/`, the words below): standing straight, on his phone,
and at his desk at night. Code moves the straight picture into forward-head posture (`page/profile/posture.js`): his
head slides forward over a leaning neck and a double chin fills in under his jaw. Both postures are the same picture,
so they line up exactly and his head can glide between them. Code adds the guide lines, the label chips, the scan
line, the app's real Coach screen with its Posture Check reminder, and an App Store card. 29 s, 1080 x 1920, a soft
lo-fi bed (`page/bed.js`). Voice: Gemini, one narrator (Puck).

## Shots

| Time | Shot | Picture | On screen | Narrator |
|---|---|---|---|---|
| 0–3.5 s | Hook | 01-straight, close: head forward, a double chin (code); his head glides back on "your posture" | captions | "That double chin might not be fat. It might be your posture." |
| 3.5–4.8 s | On his phone | 02-phone: head to waist, looking down at his phone; the camera follows his head down | captions | "When your head drifts forward," |
| 4.8–8 s | The pouch | 01-straight, closer, head forward; a red line along the skin under the chin; on "even lean guys" the camera pulls back to all of him | chip DOUBLE CHIN | "the skin under your chin bunches up. Even lean guys get one." |
| 8–10.2 s | Head back | A scan line wipes down: above it his head is already back; a line from his ear down to his shoulder | chip EARS OVER SHOULDERS | "Now pull your head back over your shoulders." |
| 10.2–13.6 s | The angle | Close, straight; a cyan line along the jaw and down the neck; then he flicks forward and back on each word of "same face, two seconds" | chip JAW ANGLE | "Watch the angle under your jaw. Same face, two seconds." |
| 13.6–17.6 s | The cause | 03-desk: his desk at night, laptop and lamp; the camera creeps in on his head | chip HOURS A DAY | "Phone, laptop, desk: hours a day with your head pushed forward." |
| 17.6–22.5 s | The fix | Close: he glides his head straight back (an arrow in front of his chin), holds, two quick reps | chip CHIN TUCK, HOLD 5 S, x10 REPS | "The fix is a chin tuck. Glide your head straight back, hold five seconds, ten reps." |
| 22.5–26.4 s | The app | The app's real Coach screen in a phone; its Posture Check reminder lifts out (a ding); the App Store card | App Store card: FaceRep: Face Yoga & Jawline · Search "FaceRep" on the App Store · GET | "It's in FaceRep's jawline program, and the coach can remind you to check your posture." |
| 26.4–29 s | The ask | Close: he sits up straight | App Store card | "Comment if you just sat up straight." |

The captions come from the voice: `node reels/words.mjs reels/014-phone-neck` prints when each word is said, and
`reel.js` checks that its caption chunks match the clips' words.

## Post text

Posted as `25 Phone neck` in `reels/all-reels-for-gdrive/`: the video, `covers/25 Phone neck.png` (the first frame)
and `25 Phone neck.txt`, which has the full upload steps and settings for each app.

Instagram (Reel):
That double chin might be your phone 📱 Pull your head back and watch your jaw. Then try Chin Tucks: hold 5 seconds, 10 reps. Comment if you just sat up straight 👇 FaceRep is on the App Store.
#looksmax #jawline #posture #chintuck #facerep
Turn the AI label on (AI pictures and AI voice).

YouTube (Short):
That double chin might be your posture 😳 #shorts
Phone neck pushes your head forward. Try Chin Tucks: glide your head straight back, hold 5 seconds, 10 reps. FaceRep: Face Yoga & Jawline, on the App Store.
#jawline #posture #chintuck #facerep #shorts
Altered or synthetic content: No (an illustrated guy, not a real person, place or event).

TikTok:
That double chin might be your posture 📱 For phone neck, try Chin Tucks: glide your head straight back, hold 5 seconds, 10 reps. FaceRep is on the App Store.
#posture #techneck #chintuck #facerep
AI-generated content: On (AI pictures and AI voice).

Pin this comment: Did you just sit up straight? 👀

## The guy (AI pictures, Cursor's image tool, described in words, never a named artist or studio)

01-straight, from words only: "Vertical 9:16 semi-realistic digital illustration in a polished webtoon / manhwa style:
soft painterly cel shading, clean thin line art, realistic human proportions and anatomy. A lean, good-looking young
man about 20 years old shown in a pure side profile facing right, framed from mid-chest up, his head in the upper half
of the frame. Thick dark brown textured messy hair with a skin fade on the side, natural light-tan skin, plain black
crew-neck t-shirt. Calm expression, eyes looking straight ahead. Plain smooth pale blue-grey studio background with a
soft gradient, gentle front light. No text, no logos, no watermark."

02-phone and 03-desk were made with 01-straight as the reference picture ("the same young man as in the reference
image: same face, same hair, same skin, same black t-shirt, same style"), then the pose: standing still, looking down
at a phone held in both hands at chest height; at a wooden desk at night, typing on a laptop, a warm lamp on the
right, the room dark blue. We see the back of the phone and of the laptop, never a screen.

The image tool wouldn't draw a natural double chin (it drew none, or a swollen lump), so code makes it on the straight
picture; the numbers are `FORWARD` in `reel.js`.

## Facts (checked in the FaceRep repo)

- Chin Tuck is a real FaceRep exercise in the jawline program (`app/src/constants/exercises.ts`: `11-chin-tuck`,
  program `jawline`, 10 reps, hold 5 s). Its cue (`worker/content/locales/en/exercises.json`): "Glide your head straight
  back", so the narrator's words are the app's.
- The Coach screen is the app's real screen (`reels/screens/coach.jpg`): "Remind me to check my posture at 3 PM on
  weekdays" and its reminder card, Posture Check, Weekdays · 3:00 PM. The store listing also names posture-break
  reminders.
- The app's name on the card is the App Store name, FaceRep: Face Yoga & Jawline; iOS only, so only the App Store.
- The two postures are the same picture: only his head and the skin under his chin move. The app is never shown
  changing a face, and no result is promised; the change on screen is posture, which anyone can check in a mirror.
- Not shown: the Chin Tuck exercise screen. It isn't in `reels/screens/` yet (`node reels/screens.mjs --capture` on the
  Mac with the Simulator, after adding it to the store capture).

## The owner's decisions

- 2026-12-07: the posture swap stays (the double chin next to the clear jaw angle). The owner: the README's rules
  don't overrule the owner; do what the owner says.
- 2026-12-07: the first sample was drawn in code, as the owner asked. The owner: it doesn't look human. So the guy is
  AI pictures now, with the double chin made in code on the straight picture; the owner OK'd that chin. The drawn
  version is kept outside the repo in `.facerep-sample-analysis/code-drawn/`.
