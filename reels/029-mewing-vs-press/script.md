# 029 · Mewing vs tongue press

Script 15 of `reels/scripts-11-15.md` (hook type: this vs that), built 13 Dec 2026. Two tongue moves people mix up:
mewing is a resting spot, tongue press is a rep you feel under your chin, neither one moves bone, and both are in
FaceRep's Jawline program. About 22.7 s with the estimated voice, 1080 x 1920, the phonk beat (`page/sound.js`),
narrator Puck (Gemini). The look is 021's and 024's: the darker grade and vignette, Anton titles in yellow and white
boxes, a white flash on each cut, the mouth X-ray lens on his profile.

- **The guy**: the explainer guy from 014-024. Only one picture: `art/02-straight.png`, 014's profile (the same file
  as 024's `02-straight`). No new pictures.
- **Code on the picture**, never a drawn face: 021's mouth X-ray lens (`page/scanfx/lens.js` with the tongue from
  `page/xray.js`'s points, now in `page/kit/mouth.js`), the muscle under his chin (`page/scanfx/muscle.js`), hum waves, a
  dashed line on his jaw bone.

## Shots

| Time | Shot | On screen | Narrator |
|---|---|---|---|
| 0-3.2 | hook | Cover: his profile twice, side by side, an X-ray lens over each mouth: left the whole tongue up (cyan, WHOLE TONGUE), right only the front up and pulsing (yellow glow, FRONT ONLY). MEWING (yellow) and VS TONGUE PRESS (white). A VS badge between them turns into a red "not equal" sign on "not". | Mewing and tongue press are not the same thing. |
| 3.2-8.5 | mewing | His profile, full frame, a slow push. In the lens the tongue sits low and red, then on "Whole tongue" the tip and the whole tongue rise flat to the roof and turn cyan; on "light and even" the whole edge glows softly, the same along its length. Tags: WHOLE TONGUE UP, LIGHT + EVEN, LIPS CLOSED. MEWING, RESTING SPOT, and a 20s HOLD dial beside the title (the app's hold; the ring fills faster than real time). | Mewing is a resting spot. Whole tongue on the roof, light and even, lips closed. |
| 8.5-13.7 | press | The same profile; in the lens only the front of the tongue goes up, behind his top teeth, glowing yellow, in three quick reps; a rep counter 1/10 to 3/10 beside the title. On "hum" yellow sound waves come from his throat. Tags: FRONT ONLY, BEHIND TOP TEETH. TONGUE PRESS, A REP. | Tongue press is a rep. Push the front firmly up behind your top teeth, and hum. |
| 13.7-16 | chin | Closer on his chin and neck: the muscles under his chin drawn on top, tightening in time with the hum waves. UNDER YOUR CHIN, UNDER-CHIN MUSCLES. | That one you feel under your chin. |
| 16-17.6 | bone | The split again, both lenses dimmed to grey, a grey dashed line along his jaw bone on both sides, the same on each. NEITHER ONE (white), MOVES BONE (red). | Neither one moves bone. |
| 17.6-22.7 | card | 021's end card: the pale blue studio, his profile soft behind, ON THE APP STORE and the store card ("FaceRep: Looksmax Face Workout"); JAWLINE PROGRAM on "jawline". The last 0.3 s fade into the cover, so it loops. | Both are in FaceRep's jawline program. Which were you doing? |

The times follow the estimated voice (about 3 words a second); the Mac measures the real take and the shots move with
it. Captions: 2-3 words, one yellow keyword, each ending at the next cut.

## Facts (checked against `reels/scripts-11-15.md`, from the app)

- **Mewing** (Jawline program). Cue: "Rest your whole tongue gently on the roof of your mouth, back part included."
  Step: "Keep the contact light and even: this is a resting position, not a hard press." Hold 20 s, 4 reps. The reel
  says "resting spot", "whole tongue on the roof, light and even, lips closed", and shows 20s HOLD.
- **Tongue Press** (Jawline program). Cue: "Push the front of your tongue firmly up behind your top teeth and hum."
  Step: "Hum softly and feel the muscles under your chin tighten." Hold 5 s, 10 reps. The counter shows reps of 10;
  the three reps shown are sped up and the counter stops at 3/10, so it never claims a full set.
- No promise: "Neither one moves bone." Nothing says either move changes the jaw, the bones or the face shape. The
  bone line is drawn the same on both sides, grey, to show nothing changes there.
- No rating, no score, no comparing people; the AI rating isn't mentioned. Nothing about free or price.
- The script's table put mewing on the left and the press on the right of the split; the cover keeps that split, and
  the two middle shots show each one full frame, so the lens is big enough to read.

## Voice and rendering (on the Mac)

`voice.json`: narrator Puck, the same style line as 021's, the text exactly the script's Voice column. `WORDS` in
`reel.js` are estimates. On the Mac, from the repo root:

    node --env-file=../.env reels/voice.mjs reels/029-mewing-vs-press
    node reels/words.mjs reels/029-mewing-vs-press

then paste the printed lines over `WORDS`, and render:

    node reels/render.mjs reels/029-mewing-vs-press --stills

Checked in the cloud with `node reels/check.mjs reels/029-mewing-vs-press` (a mock canvas: every frame drawn, no
errors, no NaN, no text box on his eye, brow or mouth, nothing below y 1600, nothing in the right 140 px below
y 1100, the cover's words inside y 280-1640). It can't see the picture: the stills are the real check.

The finished video: `all-reels-for-gdrive/38 Mewing vs press.mp4`.

## Post text

Instagram (Reel):
Mewing vs tongue press: not the same thing 👅 Mewing is a resting spot, tongue press is a rep. Both are in FaceRep. Which were you doing? 👇
#looksmax #mewing #jawline #facerep
Turn the AI label on (AI pictures and AI voice).

YouTube (Short):
Mewing vs tongue press: not the same thing 👅 #shorts
Mewing is a resting spot, tongue press is a rep. Both are in FaceRep's jawline program, on the App Store.
#looksmax #mewing #jawline #facerep #shorts
Altered or synthetic content: No (an illustrated guy, not a real person, place or event).

TikTok:
Mewing vs tongue press: not the same thing 👅 Which were you doing? FaceRep is on the App Store.
#looksmax #mewing #facerep
AI-generated content: On (AI pictures and AI voice).

## Voice (made on the Mac, 13 Dec)

The "j" of "jawline" in n-6 was soft (whisper heard "drawline"), so the "J" of "Jaw" from 025's n-5 (the same Puck
voice) was spliced over it, with 4 ms fades. Re-cutting n-6 from narrator-take.wav would undo that.
