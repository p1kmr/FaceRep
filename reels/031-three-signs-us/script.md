# 031 · 3 signs (new US account)

The first reel for FaceRep's new US Instagram account (15 Dec 2026): a remake of 020-three-signs (Drive 29), whose
script it keeps word for word (owner: "keep script same, just animation character little different"). Only the guy,
his pictures and the voice change, so the new account doesn't post a copy of the old channel's file.

- **The guy: Logan**, the owner's pick from the options in `new-account/options/` (`j-logan.png`, made by Antigravity
  from words once): a flat 2D cartoon (the owner: "We need 2d no 3d"), messy golden-blond hair, blue eyes, a navy tee,
  a peach background. `art/c01-front.png` is that picture; every other picture of him is an edit of it.
- **The voice: Gemini Fenrir** (the owner's pick for the new account), not Puck. Same lines and style as 020's
  `voice.json`.
- Shots, words, studies, facts, sounds and timing rules: as in `020-three-signs/script.md`. Captions, number cards and
  chips are the same code. The cameras sit 60 px lower, because Logan's face is lower in his pictures
  (`page/signs/logan.js` has his dot mesh and brows).

## Pictures

All by Antigravity's image tool (agy), from `art/c01-front.png`, 864 x 1536 (c07: 1024 x 1024), in the order
`reels/pose.sh` runs them, with:

- `LOOK="hair (messy golden-blond textured hair, voluminous on top with a few strands on his forehead, short sides),
  plain navy crew-neck t-shirt, the same clean flat 2D cartoon style with bold even dark outlines and flat colors"`
- `BG="plain smooth peach background"`

| File | pose.sh | Change |
|---|---|---|
| c02-serious | same | Lower both eyebrows and pull them slightly together into a calm, serious, focused look, like a strong first impression. His mouth stays closed and relaxed. Nothing else changes. |
| c03-smile | same | He smiles warmly and confidently, mouth a little open showing a few top teeth, eyes slightly narrowed by the smile. Nothing else changes. |
| c04-skull | same | Turn his head and neck into a cartoon X-ray: a clean white cartoon skull and neck bones, drawn in the same flat style with bold outlines, inside a dark navy see-through glowing head shape of the same size and position, with glowing cyan eye sockets. The background stays peach. |
| c05-selfie | scene | He sits on his bed in his bedroom at night, holding his phone up in his right hand at the right side of the picture, the back of the phone toward us, looking at its screen with a cringing face: brows pulled up and together, teeth clenched in an awkward grimace. Head and shoulders and the phone in view, his face in the upper middle of the picture. Warm lamp light, a poster and a window behind him. |
| c06-campus | scene | He walks toward us on a sunny American college campus with red-brick buildings, green lawns and autumn trees, seen from the waist up, calm and serious, his face in the upper middle of the picture. Behind him two students, a guy and a girl, glance back at him. |
| c07-grid | Figma generate_image, gemini-3.1-flash-image, 1024 x 1024, from words (not Logan, so no edit needed) | Nine different young American men about 20 in a 3 x 3 grid with thin white gaps, flat 2D style, different hair, skin tones, face shapes and tee colors. |
| c08-average | Figma generate_image, gemini-3.1-flash-image, 768 x 1376 scaled to 864 x 1536, from words | A young man whose face looks like a smooth blend of many faces, short light-brown hair, brown eyes, a grey tee, Logan's framing, peach background. |

c07 and c08 were made on 15 Dec in the Figma file "FaceRep reel 031 Logan poses". Figma's Gemini can't edit a picture (a test serious pose came out as another guy: dark eyes, darker skin, thick black brows), so Logan's own poses stay agy edits.
c02-c06 were made on 15 Dec (all on the first try, the same Logan). SERIOUS_BROWS is read off c02 (`page/signs/logan.js`);
the selfie's view is moved right (478, 720) and DELETE PHOTO? points at his phone (785, 800). The backdrop behind the
photos, the mirror and the phone is peach (`peach()` in reel.js), like his pictures, in place of the old blue sky.

## Voice

`voice.json`: one Gemini take (`node --env-file=../.env reels/voice.mjs reels/031-three-signs-us`), 13 clips, every
clip checked with whisper. Whisper hears "FaceRad's" (n-8) and "FaceRad" (n-9) where Puck's 020 clips read
"Facerep": the brand name needs fixing before the render.
