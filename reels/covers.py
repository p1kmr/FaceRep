"""Cover images (thumbnails) for the reels: one 1080x1920 PNG each in out/covers/, picked as the reel's cover when
posting. Drawn from the same parts as the reels (the guides' drawings, Rep, the game scenes): no AI pictures.

The profile grid shows only the middle 3:4 (y 240..1680), so the headline, the face and the sticker stay inside it.
Words follow the reels' rules: a hook or a question, never a result or a looks claim; "LOOKSMAX" is a label.
python3 covers.py [name ...]   (no names: every reel)
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFilter

import draw
import scenes
import shots
import tier
from games import CARDS

W, H = draw.W, draw.H
OUT = os.path.join(os.path.dirname(__file__), "out", "covers")
HELD = 62        # a clip frame in the middle of the hold

# name: (headline, picture). Headline lines split by \n, *word* in the second colour.
COVERS = {
    "train-your-face": ("Train your *face*\nlike your body", ("clip", "woman", "06-cheek-lift", HELD)),
    "for-him-for-her": ("For *him*.\nFor *her*.", ("split", "19-pout", HELD, HELD)),
    "desk-break": ("Give your *face*\na break", ("clip", "man", "27-temple-circles", 40)),
    "just-follow": ("Just *listen*\nand follow", ("clip", "woman", "19-pout", HELD)),
    "eyebrow-test": ("Can you\ndo *this*?", ("clip", "woman", "16-wide-eyes", HELD)),
    "meet-rep": ("Meet *Rep*", ("rep", "proud", 0.0)),
    "do-it-with-me": ("Do this\n*with me*", ("clip", "woman", "07-fish-face", HELD)),
    "screen-day": ("Screens\n*all day*?", ("rep", "tired", 0.5)),
    "him-vs-her": ("Him *vs* her", ("split", "09-brow-lift", HELD, HELD)),
    "keep-up": ("Can you\n*keep up*?", ("clip", "man", "09-brow-lift", HELD), "Speed 3.5x"),
    "dont-laugh": ("Try not\nto *laugh*", ("split", "07-fish-face", HELD, HELD)),
    "she-walks-in": ("POV: she\n*walks in*", ("split", "07-fish-face", HELD, 0)),
    "guess-the-move": ("Guess the\n*move*", ("rep", "lift", 1.1)),
    "pick-a-card": ("Pick a\n*card*", ("cards",)),
    "camera-off": ("Camera *off*?", ("call",)),
    "twenty-seconds": ("Got *20*\nseconds?", ("clip", "man", "19-pout", HELD), "0:20"),
    "skip-the-hacks": ("Skip the\nhacks", ("rep", "no", 0.2)),
    "tier-list": ("Face workout\n*tier list*", ("tier",)),
}
STICKER = {"skip-the-hacks": "LOOKSMAXXING?"}     # its first line is the trend word as a question


def picture(kind, *a):
    """The background and how the headline goes on it: (canvas, headline top, "page" | "red" | "dark")."""
    if kind == "clip":
        guide, ex, k = a
        img = Image.new("RGBA", (W, H), draw.PAGE + (255,))
        img.paste(shots.big(guide, ex, k), (54, 520))
        return img, 420, "page"
    if kind == "split":
        ex, kh, kw = a
        img = Image.new("RGBA", (W, H), draw.PAGE + (255,))
        img.paste(shots.panel("man", ex, kh), (0, 930))
        img.paste(shots.panel("woman", ex, kw), (540, 930))
        img.alpha_composite(draw.tag("HIM", 270, 898))
        img.alpha_composite(draw.tag("HER", 810, 898))
        return img, 420, "page"
    if kind == "rep":
        anim, t = a
        return shots.rep_canvas(anim, t, size=840, cy=1220), 420, "red"
    if kind == "tier":
        return tier.cover(), 420, "dark"
    if kind == "cards":
        img = scenes.cards_canvas(None, CARDS, 1.3)
        return _shift(img, 110), 420, "red"
    img = scenes.call_canvas("busted", 1.0)
    return _shift(img, 80), 400, "dark"


def _shift(img, dy):
    """Move a scene down by dy (its top edge colour fills the gap)."""
    out = Image.new("RGBA", (W, H), img.getpixel((4, 4)))
    out.paste(img.crop((0, 0, W, H - dy)), (0, dy))
    return out


def title(img, text, top, bg):
    """The headline: Anton, each line fitted to the width; outlined on the drawings' page, shadowed on red or dark."""
    d = ImageDraw.Draw(img)
    lines = text.upper().split("\n")
    size = 170 if len(lines) > 1 else 190
    while max(d.textlength(ln.replace("*", ""), font=draw.font(size)) for ln in lines) > W - 100:
        size -= 4
    f, y = draw.font(size), top
    color, hi = {"page": (draw.INK, draw.RED), "red": (draw.WHITE, draw.INK), "dark": (draw.WHITE, draw.RED)}[bg]
    on_red = bg != "page"
    shade = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shade)
    for ln in lines:
        x = (W - d.textlength(ln.replace("*", ""), font=f)) / 2
        for part, lit in draw._words(ln):
            if on_red:
                sd.text((x + 8, y + 12), part, font=f, fill=(90, 10, 8, 200))
            else:
                sd.text((x, y + 10), part, font=f, fill=(0, 0, 0, 70), stroke_width=14, stroke_fill=(0, 0, 0, 70))
            x += d.textlength(part, font=f)
        y += int(size * 1.08)
    img.alpha_composite(shade.filter(ImageFilter.GaussianBlur(8)))
    d, y = ImageDraw.Draw(img), top
    for ln in lines:
        x = (W - d.textlength(ln.replace("*", ""), font=f)) / 2
        for part, lit in draw._words(ln):
            kw = {} if on_red else {"stroke_width": 14, "stroke_fill": draw.WHITE}
            d.text((x, y), part, font=f, fill=hi if lit else color, **kw)
            x += d.textlength(part, font=f)
        y += int(size * 1.08)
    return y


def cover(name):
    text, pic, *extra = COVERS[name]
    img, top, bg = picture(*pic)
    bottom = title(img, text, top, bg)
    if name == "skip-the-hacks":           # HACKS struck through, as in the reel
        d = ImageDraw.Draw(img)
        f = draw.font(170)
        half = d.textlength("HACKS", font=f) / 2 + 30
        y = bottom - 170 * 1.08 + 138
        d.line((W / 2 - half, y + 26, W / 2 + half, y - 26), fill=draw.INK, width=30)
    if extra:
        img.alpha_composite(draw.chip(extra[0], True, cy=1600))
    if pic[0] == "rep" and pic[1] == "lift":
        img.alpha_composite(scenes.bubble(0.4, cx=880, cy=760))
    word = STICKER.get(name, "LOOKSMAX")
    img.alpha_composite(draw.sticker(word, 1.0, cy=318, angle=-5))
    return img.convert("RGB")


def sheet(names):
    """All covers in a grid, the 3:4 grid crop of each, for a quick look."""
    cols, w = 6, 300
    h = w * 4 // 3
    rows = (len(names) + cols - 1) // cols
    out = Image.new("RGB", (cols * (w + 20) + 20, rows * (h + 20) + 20), (40, 40, 44))
    for i, n in enumerate(names):
        img = Image.open(f"{OUT}/{n}.png").crop((0, 240, W, 1680)).resize((w, h), Image.LANCZOS)
        out.paste(img, (20 + (i % cols) * (w + 20), 20 + (i // cols) * (h + 20)))
    out.save(f"{OUT}/all.png")


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    names = sys.argv[1:] or list(COVERS)
    for n in names:
        cover(n).save(f"{OUT}/{n}.png", optimize=True)
        print(n, flush=True)
    sheet(list(COVERS) if not sys.argv[1:] else names)
