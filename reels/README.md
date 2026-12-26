# FaceRep reels

Short vertical videos (1080 x 1920) for Instagram Reels, TikTok and YouTube Shorts, drawn in code in Google Chrome
from the app's real screens. Nothing is installed and no ffmpeg is used: the page encodes the MP4 itself (Mediabunny
from jsdelivr, checked against its hash, as in Reel Studio).

| File | What it does |
|---|---|
| `VIDEOS.md` | **the one list of every reel and slideshow**, with who made it and where its finished MP4 is; Duet and the Mac both keep it up to date |
| `plan.md` | the research, the formats, the character idea and the next step: read it first |
| `scripts-11-15.md` | the next five scripts (reels 025-029), after the owner's Doc "FaceRep reels: rulebook and hook scripts" (scripts 1-10) |
| `NNN-name/script.md` | the shots, the words and the post text, for the owner's OK |
| `cole-next.md` | Cole's reels 048 to 062: where they stand, how to add the voice, how to make the next ones, what is ready to use. Read it before you touch them |
| `cole-scripts.md`, `cole-scripts-048-057.md` | the approved words of 042 to 047, and of 048 to 057 |
| `cole-scripts-058-062.md` | the words of the Cole reels 058 to 062, approved 26 Dec 2026 |
| `DUET.md`, `NNN-name/build.md`, `NNN-name/target/` | how someone else builds a finished design (031 to 036): the shared rules, each reel's guide, and its approved stills with the code that drew them |
| `NNN-name/reel.js` | the same reel as code: one function per shot, cut on the beat |
| `030-three-mistakes/` | the tips countdown (3 looksmax mistakes, #1 matters most): no AI pictures, the owner's call (14 Dec); the person is Brody, 004's code-drawn bust, always at k 0 so his face's shape never changes, each mistake a WRONG beat snapping to RIGHT; only the app icon is a picture |
| `page/draw.js` | the phone, the lifted-out circle and card, the words, the icon and the button |
| `page/sound.js` | the beat and the sound effects, made in code |
| `page/encode.js`, `page/main.js`, `page/index.html` | the render page: draws each frame and writes the MP4 |
| `render.mjs` | serves the page and only the files it may read, starts Chrome (its own profile per run, so two reels can render at once), saves `out/` |
| `voice.mjs` | the characters' voices with Gemini (`lib/gemini.mjs`, copied from Reel Studio): one request per character, cut into one clip per line |
| `page/voice.js` | mixes the voice clips over the beat, the beat ducked under each line; a mix whose peak passes 0.95 (a stamp or scratch can overshoot the limiter) is scaled down to it |
| `page/frames.js` | `--ffmpeg` (cloud sessions): sends the sound and every frame to render.mjs, which pipes them into ffmpeg |
| `page/cast/` | the cast drawn in code (`pen`, `face`, `body`, `sticker`, one file per character) `stage.js` for episodes, and 004-day-30's day-1/day-30 Brody, rooms and props (`brody-arc.js`, `room.js`, `arc-props.js`) |
| `page/bust/` | the bust style (head and shoulders, cel-shaded, from 004-day-30): `pen`, `head`, `features` (eyes, brows, nose, mouth, the exercise faces), `hair`, `clothes` (neck, tee, hoodie, zip top, hands), `people` (Brody with his day-1 to day-30 face, Kayla) |
| `page/profile/` | the profile style (from 014-phone-neck): `posture.js` moves an AI picture of a guy standing straight, seen from the side, into forward-head posture (his head slides forward, a double chin fills in under his jaw) at any amount, so both postures are the same picture and always line up |
| `page/explain.js` | the explainer look (from 014): captions timed to the voice (2 or 3 words, one keyword yellow; `endAtCuts` ends them at the shot cuts), label chips that type themselves, guide lines, a scan line, the App Store card, the pale blue background |
| `page/bed.js` | a soft lo-fi bed for the explainer reels, under a narrator (`REEL.makeSound = softBed`; the others keep `page/sound.js`) |
| `page/scanfx/` | the shared scan look (reels/lib/scanfx.py's, moved out of 024 on 13 Dec), one job per file: `xray.js` the neon X-ray of a picture and the scan's colours, `sweep.js` the scanner bar that wipes the X-ray on, `mesh.js` the face points that pop in and join up (and when the bar reaches each), `lens.js` the round X-ray lens (grid, radar beam, ticks, progress arc, label), `muscle.js` the fibered muscle that contracts, `hud.js` the typing readouts and the small tags. Used by 021-024 |
| `page/xray.js` | the X-ray of the explainer guy's mouth (his straight profile from 014): roof, teeth and a tongue that goes from low to up, and a wide card of his lower face with it (016's quiz) |
| `page/hunter/` | the explainer guy from the front (017): `face.js` where his brows, eyes and lids sit on the picture, `warp.js` moves rows of pixels so his brows rise and his lids squinch or squint, `marks.js` the creases, bone, lock-on rings, lid brackets, stray hairs and brow outlines |
| `page/jaw/` | the explainer guy straight on and turned (019): `face.js` where his jaw and neck sit on both pictures, `light.js` relights the front picture (flat flash light, or light from above with a shadow under the jaw), `marks.js` the jaw trace, the jaw's corner, the viewfinder, light from above, the flash bloom and the platysma |
| `page/signs/` | the cartoon guy (020): `face.js` the dot mesh and his lowered brows on the pictures, `marks.js` the number cards, the dot mesh, brow outlines and the mirror on the wall, `photo.js` the instant photos and the check, `grid.js` the nine faces that fly together into the average face |
| `page/kit/` | what reels 025-029 share (split out of `page/kit.js` on 13 Dec), one job per file: `base.js` the app's name, colours, grade and easing helpers, `timing.js` when each clip and word starts, `camera.js` the camera on a picture and the vignette, `titles.js` titles that slam in, `dial.js` the hold timer or rep counter, `mouth.js` the mouth X-ray lens on his profile and the hum waves, `endcard.js` the App Store end card, `loop.js` the loop back into the cover, `spots.js` the face boxes for `check.mjs` and the face points on 01-front and the fish picture, `bumped.js` moving his own pixels (023's cheek lift), `cards.js` two pictures side by side as cards, with labels, and his mirror image (037), `bathroom.js` a bathroom mirror with him in it (037), `you.js` the viewer as a simple line face, and a speech bubble (038), `marks.js` corner brackets and rubber stamps, `blink.js` the viewer's own blink (039), `pov.js` the view through the viewer's own eye, with their nose in it (040) |
| `page/cole/` | Cole, the 2D cartoon guy, without his background in scenes drawn in code (048 on): `cut.js` him, `ink.js` the pen, `hand.js` a hand in his colours, `marks.js` the red cross and the fix, `shoe.js`, `crow.js` |
| `page/comic/` | comic sound effects made in code (`effects.js`) over the phonk beat (`mix.js`: `REEL.makeSound = comicSound`), 048 on |
| `page/quit/`, `pimple/`, `lips/`, `ice/`, `bald/`, `pan/`, `shave/`, `stink/`, `tape/`, `burn/` | what each of 048 to 057 draws, in that order; `cole-next.md` lists what is in them to borrow |
| `page/eyes/`, `page/camera/` | code-drawn faces for 017 and 018, stopped half-made by the owner (11 Dec: people come from AI pictures, code only draws on top); not used |
| `check.mjs` | checks a reel without Chrome: draws every frame on a mock canvas that throws where Chrome throws (and on NaN), then prints each shot's text boxes beside his face boxes, with OVERLAP, LOW, RIGHT and COVER warnings (`node reels/check.mjs reels/NNN-name`; needs `REEL.check`) |
| `preview/` | a rough preview MP4 without Chrome (cloud sessions where Chrome can't be installed): `record.mjs` runs a reel's draw calls in node and writes them out, `replay.py` draws them again with cairo (cairocffi, numpy, the Anton and Inter fonts), `beat.py` is a numpy copy of `page/sound.js`; no voice, and fonts, shadows and the beat are close to Chrome's, not the same. See `preview/README.md` |
| `words.mjs` | prints when each word is said in each voice clip, for captions timed to the voice; `--write` puts the times into the reel's `reel.js` itself; a line with no clip yet gets a guess, so a reel can be built before its voice (037) |
| `new-poses.md` | his smiles, smirks and brows as generated edits of `01-front.png`: the prompts, how each is checked and lined up, and which are done (24 Dec) |
| `blend.py` | expressions blended from the pictures of the guy we already have (031's smirks: one side of his generated smile; 032's fish face with his normal eyes), free and always the same man; `page/kit/posed.js` glides from one picture to the next |
| `cutout.py` | Cole without the blue behind him: a transparent PNG of the same size (048 on) |
| `mirror.py` | 037's made pictures, free, from the ones we have: him cut out of his background, the back of his head, and 01-front as a bad phone photo |
| `pose.sh` | a new pose of the guy, made on the Mac as an edit of `art/01-front.png` with Antigravity's image tool (agy), never from words alone, so he stays the same man (14 Dec); 864 x 1536 png |
| `screens.mjs` | copies FaceRep's store capture (real screens) into `reels/screens/`, optionally taking them first |
| `assets/` | the Anton font with its licence, and the app icon (copied from FaceRep's `app/assets/`) |

Make one, from the reels-studio folder:

    node reels/render.mjs reels/001-looksmax --stills
    node reels/render.mjs reels/001-looksmax

`--stills` saves only the still pictures (`out/still-<seconds>.jpg` and `out/sheet.jpg`), for a quick look.
In a Claude Code cloud session add `--ffmpeg`: jsdelivr (the page's encoder) is blocked there, so the page sends its
frames to the ffmpeg that is already installed (Reel Studio's rules allow that one in a cloud session). About 3 min
for 18 s. With no Chrome there, render.mjs uses the Chromium that comes with Playwright (`/opt/pw-browsers/chromium`,
with `--no-sandbox` when it runs as root; `CHROME=<path>` picks another): nothing to install.

The screens are the app's real screens in `reels/screens/` (1080-wide JPGs, kept out of git: no screenshots in git),
copied from the FaceRep repo's store capture (a free user with demo data; its Simulator shots are git-ignored there).
On the Mac, with the
app in an iPhone Simulator (FaceRep's docs/screenshots.md §4), from the reels-studio folder:

    node reels/screens.mjs --capture     takes the English screens (about 3 min), copies them to reels/screens/
    git add reels/screens && git commit -m "facerep: app screens" && git push

It looks for a FaceRep folder next to reels-studio; `--app <path>` points elsewhere. Run it again after an app change
that a reel's screen shows. The font (Anton, SIL OFL, with its licence) and the app icon are in `reels/assets/`.
`out/` is git-ignored.

Voices (the owner asked for them on 2026-11-25): `<reel>/voice.json` says who says what, in which Gemini voice and
style; `REEL.voice` in reel.js says when each clip starts (at its bubble). Each character costs one free Gemini request,
so make them once:

    node reels/voice.mjs reels/002-face-day                  in a cloud session (the key is a network secret)
    node --env-file=.env reels/voice.mjs reels/002-face-day  on the Mac

The clips go to `<reel>/voice/` (committed). The bubbles stay: most people watch with the sound off.

Rules:
- the owner's word comes first (owner, 2026-12-07: don't go by this README, do what the owner says): when the owner
  asks for something these rules forbid, do it and write it down here. So far: 014's posture swap, the same face with
  the head forward (a double chin) and straight (a clear jaw angle), shown side by side in time;
- the store text's rules apply (FaceRep's docs/store-listing.md): no results promised, no before/after pictures, no prices,
  no other apps. The face scan is never shown as a rating of looks;
- the explainer guy is always the man in `017-hunter-eyes/art/01-front.png` (loose wavy hair with a fade), never the
  curly-haired one (owner, 22 Dec 2026: "Not that curly hair"). His good pictures: 01-front, 014's 01-straight (also saved
  as 02-straight), 019's 02-turn, and the poses in 025, 026 and 028 edited from 01-front. Not for new reels: anything in
  `v1-from-words/`, 023's 02-fish, 021's 03-fish-face and 04-chin-lift. A new pose is always an edit of 01-front
  (`pose.sh`), never made from words;
- new reels (after 036) never raise his eyebrows or widen his eyes (owner, 22 Dec 2026: it doesn't look good): his mouth,
  cheeks and head may move, his brows and eyes stay as in `01-front`;
- voices only as the owner asked (Gemini, the voices in voice.json until the owner picks others); tick the platform's
  AI label when posting a reel with them;
- exercises only in a safe, still moment: a break, a desk, the couch, the bathroom mirror, the gym between sets.
  Never while driving (not even at a red light), biking, walking in traffic, cooking or anything that needs the eyes or
  hands (dropped 2026-11-28: the red-light idea). Same for the phone: nobody uses it while driving;
- never mention anything free; the end card sends people to the App Store ("ON THE APP STORE"); the app is iOS only,
  so never the Play Store;
- music made in code, or a track the owner adds in the app when posting (a trending sound helps reach).
