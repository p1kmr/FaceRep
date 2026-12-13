# 022 · Real or cap

Script 8 of the hook scripts doc ("FaceRep reels: rulebook and hook scripts"), a myth check. 23.6 s with the
estimated word times, 1080 x 1920, 021's phonk-style beat made in code, narrator Puck (`voice.json`). Four looksmax
trends get a stamp each: CAP in red, HALF in yellow, DON'T in red, REAL in cyan.

- **The guy**: the explainer guy from 014–019, no new pictures: `019-jawline/art/01-front.png` straight on and
  `014-phone-neck/art/01-straight.png` in profile.
- **The scan** is the shared look in `reels/lib/scanfx.py` (the same as 021): the scanner bar and face mesh on the
  cover, then X-ray lenses with a radar beam over the jaw bone, the chewing muscles, the cheekbones and the neck.
- **Rendered with `reel.py`** (Pillow + numpy + ffmpeg, like 021), from the repo root:
  `python3 -I reels/022-real-or-cap/reel.py reels reels/022-real-or-cap/out` (add `--stills` for a contact sheet).
  Needs Inter fonts at `/usr/share/fonts/opentype/inter/` for the App Store card.

## Shots

| Time | Shot | On screen | Narrator |
|---|---|---|---|
| 0–1.9 | hook | Cover: LOOKSMAX TRENDS, REAL OR CAP? over his face; the scanner bar runs down, the X-ray shows above it and face points join into a mesh. A cyan REAL stamp on "Real", a red CAP on "cap". CHECKING TRENDS, then 4 TRENDS FOUND. | Looksmax trends. Real or cap? |
| 1.9–6.7 | mewing | MEWING, RESHAPES YOUR JAW? An X-ray lens on the corner of his jaw: the bone in white. On "reshapes" the promised bigger jaw flickers on outside it in cyan; on "Cap." the ring turns red, the red CAP stamp lands, the promised jaw falls away and the bone stays put (NO CHANGE). | Mewing reshapes your jaw? Cap. There's no proof it moves adult bone. It's tongue posture. |
| 6.7–12.5 | gum | HARD GUM, FOR A JAWLINE? A lens on each jaw corner: the masseters bunch up like chewing, hotter on "jaw muscle". The yellow HALF stamp. On "cracked teeth" the rings turn red and a red X lands on his mouth. | Hard gum for a jawline? Half. It can grow your jaw muscle, but dentists warn about cracked teeth and jaw strain. |
| 12.5–15.4 | bonesmash | BONESMASHING? in red. The picture drains to grey-red; a lens on each cheekbone shows the bone, then a red X over it. The red DON'T stamp with a record scratch, a red flash and the beat cut until "Doctors". | Bonesmashing? Don't. Doctors say it can break bones. |
| 15.4–19.7 | tuck | CHIN TUCK, FOR YOUR PROFILE? His profile; a lens on his neck: the neck bones tipped forward in red glide back into a straight stack in cyan on "Real.", with the cyan REAL stamp and a ding. Then the ear-over-shoulder line and the jaw angle. | Chin tuck for your profile? Real. Ears over shoulders, and your jaw angle shows. |
| 19.7–23.6 | outro | The four verdicts as a scoreboard over his blurred face, REAL REPS ONLY, the App Store card and ON THE APP STORE. | Real reps only. FaceRep, on the App Store. |

## Facts and rules

- Mewing: no study shows tongue posture moves adult bone; the reel says only that and calls it tongue posture.
- Hard gum: chewing hard gum can grow the masseter, and dentists warn about cracked teeth and jaw (TMJ) strain. The
  reel says "can grow your jaw muscle", not that it gives a jawline.
- Bonesmashing: doctors warn it can break bones. Rule 14 of the doc: it is never shown being done, only the word and
  the red X.
- Chin tuck: posture only (ears over shoulders) and that the jaw angle shows in profile; no bone or face-shape claim.
- No results promised, no looks rating, no before/after, no prices, nothing free, no other
  apps. The end card says ON THE APP STORE.

## The voice

ElevenLabs couldn't be reached from the session that made this reel, so `voice.json` follows the repo's Gemini
pipeline like 014–020. To make it on the Mac:

    node --env-file=.env reels/voice.mjs reels/022-real-or-cap
    node reels/words.mjs reels/022-real-or-cap

and paste the printed lines over `WORDS` in `reel.py` (they are valid Python as printed), then run `reel.py`
again: it mixes `voice/n-1.wav` to `voice/n-6.wav` over the beat and ducks the beat under them. To use ElevenLabs instead, save the six lines as
`voice/n-1.wav` to `voice/n-6.wav` and run `words.mjs` the same way. Until then the times in `reel.py` are
estimates and the render has the beat only. Tick the platform's AI label when posting a voiced reel.
