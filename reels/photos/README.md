# FaceRep photo posts

Picture posts (TikTok photo mode, Instagram carousels): a hook picture, then the app. Each picture is an HTML page
(1080 x 1920) that Google Chrome saves as a PNG. Nothing is installed.

| File | What it is |
|---|---|
| `render.mjs` | makes the PNGs and the video, and copies the post text into `reels/all-reels-for-gdrive/photo-posts/<NN Name>/` |
| `slideshow.swift` | turns the PNGs into `slideshow.mp4` (macOS's own AVFoundation, run by `render.mjs`) |
| `app.html` | the shared app picture: "Train your face like your body", two phones with the real workout screens, the icon |
| `NN-name/1.html` | the post's hook picture |
| `NN-name/pictures.txt` | the pages in posting order, one per line (usually `1.html` then `../app.html`) |
| `NN-name/post.txt` | how to post, caption, hashtags, settings, pinned comment, time |
| `NN-name/art/` | the post's AI picture, if any (Figma AI, the anime look of reels 010 and 011) |

Make them, from the FaceRep folder:

    node reels/photos/render.mjs                    every post
    node reels/photos/render.mjs 02-leo-thinking    one post

The output folder is git-ignored: `photo-posts/01 Every muscle/` holds `1.png`, `2.png`, `slideshow.mp4` and
`post.txt`, ready to drag into Google Drive. The screens come from `reels/screens/` (not in git, see reels/README.md).

## The video (slideshow.mp4)

TikTok posts `slideshow.mp4`, the short looping slideshow of 2020 TikTok: picture 1 for 2 s, a 0.5 s slide left to
the app (2.5 s), a slide left back to picture 1 (1.5 s); 7 s in all, 1080 x 1920, 30 fps, H.264. It ends on
picture 1, so the loop can't be seen: viewers watch it again, and TikTok counts the replays. It is silent; the sound
is added in TikTok (Commercial Music Library). The timings are at the top of `slideshow.swift`. The PNGs stay for
Instagram carousels.

A new post: copy a post folder to the next number, change `1.html` and `post.txt`, then render it.

## Hooks (picture 1)

The owner wants every first picture to be scroll-stopping bait. Picture 2 must answer what picture 1 teases.

- Kinds that work: a curiosity gap ("The one muscle you skip every day 😳"), a Leo meme ("Me trying to looksmax
  without FaceRep"), a do-it-now challenge ("Raise your eyebrows. Hold 5 seconds. Can't? 😳"), a quiz ("Guess which
  muscle this works 👇"), a hot take ("Guys train everything except the thing people look at first").
- The look: one line of 8 words or fewer in Anton, two colours at most plus one emoji, a face with an expression (Leo
  or the app's drawings), text in the upper middle, clear of the top 150 px, the right 140 px and the bottom 450 px
  (TikTok's buttons and caption). No "swipe": the post may play as a slideshow.
- Never: adult or sexual bait, fake "banned"/"removed" warnings, fake notifications or prizes, "free", before/after,
  promised results. TikTok keeps misleading bait out of For You, and a strike hits the account with the App Store link.

Rules (the reels' rules, reels/README.md):
- no results promised ("work on your jawline", never "get a jawline"), no before/after pictures, no prices, never
  "free", no other apps, no adult or misleading bait;
- Leo's picture prompt starts with the same words as in `010-his-secret/script.md`, so he stays the same;
- AI-generated content On in TikTok when a picture is AI-made; "Your brand" disclosure On (sounds then come from
  the Commercial Music Library).
