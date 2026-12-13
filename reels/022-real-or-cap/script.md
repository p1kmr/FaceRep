# 022 · Real or cap

Script 8 of the hook scripts doc ("FaceRep reels: rulebook and hook scripts"), a myth check. About 27 s with the voice, 1080 x 1920, the phonk beat made in code (page/sound.js), narrator Puck (`voice.json`). Four looksmax
trends get a stamp each: CAP in red, HALF in yellow, DON'T in red, REAL in cyan.

- **The guy**: the explainer guy from 014–019, no new pictures: `019-jawline/art/01-front.png` straight on and
  `014-phone-neck/art/01-straight.png` in profile.
- **The scan** is the shared look in `reels/page/scanfx/` (024's, ported from `reels/lib/scanfx.py`): the scanner
  bar and face mesh on the cover, then X-ray lenses with a radar beam over the jaw bone, the chewing muscles, the
  cheekbones and the neck.
- **Render `reel.js`**, the browser renderer like 024, from the repo root on the Mac:
  `node reels/render.mjs reels/022-real-or-cap` (add `--stills` for the stills and a contact sheet). The pictures are
  copied into `art/` (`01-front.png` from 019, `02-straight.png` from 014), because render.mjs serves only the reel's
  own art. `reel.py` (Pillow + numpy + ffmpeg) is kept next to it as the first version; it is no longer the one to
  render.

## Shots

| Time | Shot | On screen | Narrator |
|---|---|---|---|
| 0–2.1 | hook | Cover: LOOKSMAX TRENDS, REAL OR CAP? over his face; the scanner bar runs down, the X-ray shows above it and face points join into a mesh. A cyan REAL stamp on "Real", a red CAP on "cap". CHECKING TRENDS, then 4 TRENDS FOUND. | Looksmax trends. Real or cap? |
| 2.1–8.1 | mewing | MEWING, RESHAPES YOUR JAW? An X-ray lens on the corner of his jaw: the bone in white. On "reshapes" the promised bigger jaw flickers on outside it in cyan; on "Cap." the ring turns red, the red CAP stamp lands, the promised jaw falls away and the bone stays put (NO CHANGE). | Mewing reshapes your jaw? Cap. There's no proof it moves adult bone. It's tongue posture. |
| 8.1–14.8 | gum | HARD GUM, FOR A JAWLINE? A lens on each jaw corner: the masseters bunch up like chewing, hotter on "jaw muscle". The yellow HALF stamp. On "cracked teeth" the rings turn red and a red X lands on his mouth. | Hard gum for a jawline? Half. It can grow your jaw muscle, but dentists warn about cracked teeth and jaw strain. |
| 14.8–18.6 | bonesmash | BONESMASHING? in red. The picture drains to grey-red; a lens on each cheekbone shows the bone, then a red X over it. The red DON'T stamp with a record scratch, a red flash and the beat cut until "Doctors". | Bonesmashing? Don't. Doctors say it can break bones. |
| 18.6–23.1 | tuck | CHIN TUCK, FOR YOUR PROFILE? His profile; a lens on his neck: the neck bones tipped forward in red glide back into a straight stack in cyan on "Real.", with the cyan REAL stamp and a ding. Then the ear-over-shoulder line and the jaw angle. | Chin tuck for your profile? Real. Ears over shoulders, and your jaw angle shows. |
| 23.1–27.3 | outro | The four verdicts as a scoreboard over his blurred face, REAL REPS ONLY, the App Store card and ON THE APP STORE. | Real reps only. FaceRep, on the App Store. |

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

The voice in `voice/` is one Gemini take (Puck, 13 Dec, made on the Mac), every clip checked with whisper (it hears "jaw strains" at the end of n-3: same meaning, kept).
`WORDS` in the reel's code are measured from that take, so the shots and captions follow the real clips. A new take
costs a Gemini request: only when the owner asks. From the repo root on the Mac:

    node --env-file=../.env reels/voice.mjs reels/022-real-or-cap
    node reels/words.mjs reels/022-real-or-cap

then paste the printed lines over `WORDS`.

render.mjs mixes `voice/n-1.wav` to `voice/n-6.wav` over the beat (page/voice.js). The beat is page/sound.js, from
the cues in `reel.js`: a hit on each verdict, a whoosh into each section, the beat cut from DON'T until "Doctors"
with a record scratch, and a ding on REAL and on the App Store card. Tick the platform's AI label when posting.
