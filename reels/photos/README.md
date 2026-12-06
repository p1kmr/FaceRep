# FaceRep photo posts

Picture posts (TikTok photo mode, Instagram carousels): a hook picture, then the app. Each picture is an HTML page
(1080 x 1920) that Google Chrome saves as a PNG. Nothing is installed.

| File | What it is |
|---|---|
| `render.mjs` | makes the PNGs and copies the post text into `reels/all-reels-for-gdrive/photo-posts/<NN Name>/` |
| `app.html` | the shared app picture: "Train your face like your body", two phones with the real workout screens, the icon |
| `NN-name/1.html` | the post's hook picture |
| `NN-name/pictures.txt` | the pages in posting order, one per line (usually `1.html` then `../app.html`) |
| `NN-name/post.txt` | how to post, caption, hashtags, settings, pinned comment, time |
| `NN-name/art/` | the post's AI picture, if any (Figma AI, the anime look of reels 010 and 011) |

Make them, from the FaceRep folder:

    node reels/photos/render.mjs                    every post
    node reels/photos/render.mjs 02-leo-thinking    one post

The output folder is git-ignored: `photo-posts/01 Every muscle/` holds `1.png`, `2.png` and `post.txt`, ready to
drag into Google Drive. The screens come from `reels/screens/` (not in git, see reels/README.md).

A new post: copy a post folder to the next number, change `1.html` and `post.txt`, then render it.

Rules (the reels' rules, reels/README.md):
- no results promised ("work on your jawline", never "get a jawline"), no before/after pictures, no prices, never
  "free", no other apps, no adult or misleading bait;
- Leo's picture prompt starts with the same words as in `010-his-secret/script.md`, so he stays the same;
- AI-generated content On in TikTok when a picture is AI-made; "Your brand" disclosure On (sounds then come from
  the Commercial Music Library).
