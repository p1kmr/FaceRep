# 024 · My face routine, sped up

Script 10 of the owner's reel scripts ("my face routine sped up", 22 s), 13 Dec 2026. Five FaceRep moves in fast
cuts, one every 3.3 s, each with a rep counter (or a hold timer) that runs fast, then the App Store card. 22 s,
1080 x 1920, the phonk beat (`page/sound.js`), narrator Puck (Gemini). The look follows 016-tongue-quiz, the one the
owner liked: a darker grade and vignette so the cyan pops, Anton words in yellow boxes, a white flash on each cut,
one yellow burst when each counter finishes.

- **The guy**: the explainer guy from 014–019.
  - `art/01-front.png` is 017's picture of him straight on; `art/02-straight.png` is 014's profile.
  - `art/03-chin-lift.png` (profile, head back, lip over lip) and `art/04-jawline-sweep.png` (front, knuckles under
    his chin) are new: 864 x 1536, made with Figma's image tool (Google, gemini-3.1-flash-image) from his look in
    words, 13 Dec. The tool takes no reference picture, so three of the five moves reuse his existing pictures.
- **Code on the pictures**, never a drawn face: the mewing X-ray (`page/xray.js`), the chin tucks
  (`page/profile/posture.js` glides his head back, 014's spec), the eye squeeze (`page/hunter/warp.js` closes his lids).
- **The scan** is the shared look from `reels/lib/scanfx.py` (made 13 Dec after the owner asked for a more
  eye-catching scan, modeled on the tongue-check X-ray), ported into `reel.js` because this reel draws in the page:
  his picture as a neon X-ray, a scanner bar that wipes it on, face points that join into a mesh as the bar passes,
  an X-ray lens with a radar beam, tick ring and yellow progress arc, the platysma as fibered muscle that tightens on
  each rep, and HUD lines that type themselves.

## Shots

| Time | Shot | On screen | Narrator |
|---|---|---|---|
| 0–2.1 | hook | Cover: MY LOOKSMAX FACE ROUTINE (yellow), ▶▶ SPED UP (red); the scanner bar already at his nose with his face X-rayed above it. It runs down, the face points join into a mesh, the X-ray fades to the photo: SCANNING FACE → 5 MOVES FOUND. | My looksmax face routine, sped up. |
| 2.1–5.4 | mewing | 1/5. His profile, the X-ray over his mouth: the tongue goes up to the roof and glows cyan. MEWING, JAWLINE · 4 HOLDS OF 20 S, TONGUE UP, LIPS CLOSED; a hold timer 20 S → 0. | Mewing: whole tongue on the roof, lips closed. |
| 5.4–8.6 | chin tuck | 2/5. His profile; his head glides back ten times, a cyan line from his ear to his shoulder. CHIN TUCK, JAWLINE · 10 REPS, EARS OVER SHOULDERS; 0/10 → 10/10. | Ten chin tucks. Ears over your shoulders. |
| 8.6–11.9 | chin lift | 3/5. The new head-back picture tips back with each rep; an X-ray lens (PLATYSMA) on the front of his neck, the muscle tightening on each rep, its yellow arc filling. CHIN LIFT, HEAD BACK, LIP OVER LIP; 0/10 → 10/10. | Chin lift: head back, lip over lip. |
| 11.9–15.1 | jawline sweep | 4/5. The new knuckles picture; eight cyan streaks run along his jaw from his chin to his ears. JAWLINE SWEEP, MASSAGE · 8 REPS, CHIN TO EARS; 0/8 → 8/8. | Jawline sweep: knuckles from chin to ears. |
| 15.1–18.4 | eye squeeze | 5/5. His front picture close; ten times his lids close fast and open slowly, cyan rings on his eyes. EYE SQUEEZE, EYES · 10 REPS; 0/10 → 10/10. | Eye squeeze, then let go slowly. |
| 18.4–22 | outro | His front picture, the scan once more from the top (ROUTINE ▸ 5/5 DONE), FULL ROUTINE and the App Store card; the last 0.4 s fades into the cover, so the loop is seamless. | The full routine's in FaceRep, on the App Store. |

The times follow the voice clips (below).

## Facts (checked in the FaceRep repo)

- All five are real FaceRep exercises (`app/src/constants/exercises.ts`; words from
  `worker/content/locales/en/exercises.json` and the app's locales): Mewing (`04-mewing`, jawline, 4 reps, hold 20 s:
  "Rest your whole tongue gently on the roof of your mouth, back part included", lips closed, teeth touching
  lightly), Chin Tuck (`11-chin-tuck`, jawline, 10 reps), Chin Lift (`02-chin-lift`, jawline, 10 reps: "Tilt your
  head back and push your lower lip over your top lip"), Jawline Sweep (`25-jawline-sweep`, massage, 8 reps: "Glide
  your knuckles from your chin along your jaw to your ears"), Eye Squeeze (`10-eye-squeeze`, eyes, 10 reps: "Squeeze
  your eyes shut tightly, then release slowly"). The on-screen numbers are the app's.
- The owner's script said "teeth apart" for mewing; the app's steps say lips closed and teeth lightly touching, so
  the reel says "lips closed" and nothing about teeth.
- Chin Lift is a free exercise; the other four are Premium in the app (016 named Mewing the same way). The reel says
  nothing about what's free.
- No promise: nothing says any move changes the jaw, the bones or the face shape (CLAUDE.md). "Sped up" is the
  reel's speed, not a shortcut.
- The scan here is decoration on his picture: no score, no rating, no looks words. The muscle in the lens is a drawing
  of where the platysma is, not a picture of him changing.
- The card's app name is `APP_NAME` in `reel.js`: "FaceRep: Looksmax Face Workout".

## Voice and rendering (on the Mac)

The voice in `voice/` is one Gemini take (Puck, 13 Dec, made on the Mac), every clip checked with whisper.
`WORDS` in the reel's code are measured from that take, so the shots and captions follow the real clips. A new take
costs a Gemini request: only when the owner asks. From the repo root on the Mac:

    node --env-file=../.env reels/voice.mjs reels/024-face-routine
    node reels/words.mjs reels/024-face-routine

then paste the printed lines over `WORDS`.

Render with `node reels/render.mjs reels/024-face-routine` (add `--stills` for the stills). The finished video is
`all-reels-for-gdrive/33 Face routine.mp4`.

## Post text

Instagram (Reel):
My looksmax face routine, sped up ⏩ Mewing, chin tucks, chin lift, jawline sweep, eye squeeze. Which one do you skip? 👇 FaceRep is on the App Store.
#looksmax #faceroutine #mewing #jawline #facerep
Turn the AI label on (AI pictures and AI voice).

YouTube (Short):
My looksmax face routine, sped up ⏩ #shorts
Five moves: mewing, chin tucks, chin lift, jawline sweep and eye squeeze. The full routine is in FaceRep, on the App Store.
#looksmax #mewing #jawline #facerep #shorts
Altered or synthetic content: No (an illustrated guy, not a real person, place or event).

TikTok:
My looksmax face routine, sped up ⏩ Which one do you skip? FaceRep is on the App Store.
#looksmax #faceroutine #mewing #facerep
AI-generated content: On (AI pictures and AI voice).
