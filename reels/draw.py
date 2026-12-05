"""Drawing for the promo reels: headlines, chips and the end card (PIL). Colours are the app's theme tokens."""
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.join(os.path.dirname(__file__), "..")
FONT = os.path.join(ROOT, "app/assets/fonts/Anton-Regular.ttf")
MARK = os.path.join(ROOT, "app/assets/brand/mark.png")

W, H = 1080, 1920
PAGE = (251, 253, 250)        # the drawings' page colour, so the clips sit on the canvas without an edge
INK = (17, 20, 24)            # theme light `text`
RED = (229, 50, 45)           # theme light `primary`
RED_END = (255, 107, 44)      # theme light `primaryEnd`
WHITE = (255, 255, 255)

_fonts = {}


def font(size):
    if size not in _fonts:
        _fonts[size] = ImageFont.truetype(FONT, size)
    return _fonts[size]


def _words(line):
    """'Train your *face*' -> [('Train your ', False), ('face', True)]"""
    parts = line.split("*")
    return [(p, i % 2 == 1) for i, p in enumerate(parts) if p]


def headline(label, text, top=190, size=112, hi=RED, color=INK, label_color=RED):
    """A label line and a headline of 1–3 lines (\\n), centred; *word* is highlighted. Transparent layer."""
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    y = top
    if label:
        f = font(52)
        d.text((W / 2, y), label.upper(), font=f, fill=label_color, anchor="mt")
        y += 78
    f = font(size)
    for line in text.upper().split("\n"):
        pieces = _words(line)
        width = sum(d.textlength(p, font=f) for p, _ in pieces)
        x = (W - width) / 2
        for p, lit in pieces:
            d.text((x, y), p, font=f, fill=hi if lit else color)
            x += d.textlength(p, font=f)
        y += int(size * 1.12)
    return layer


def chip(word, red, cy=1585):
    """A pill with the workout player's own cue word (Squeeze / Relax / Massage)."""
    f = font(64)
    probe = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
    tw = probe.textlength(word.upper(), font=f)
    pw, ph = int(tw + 110), 112
    x0, y0 = int((W - pw) / 2), cy - ph // 2
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle((x0, y0 + 14, x0 + pw, y0 + ph + 14), ph // 2, fill=(0, 0, 0, 70))
    layer.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(18)))
    d = ImageDraw.Draw(layer)
    d.rounded_rectangle((x0, y0, x0 + pw, y0 + ph), ph // 2, fill=RED if red else WHITE)
    d.text((W / 2, cy + 2), word.upper(), font=f, fill=WHITE if red else INK, anchor="mm")
    return layer


def tag(word, cx, cy):
    """A small dark pill naming a guide in the split reel (HIM / HER)."""
    f = font(46)
    probe = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
    pw, ph = int(probe.textlength(word, font=f) + 64), 76
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.rounded_rectangle((cx - pw // 2, cy - ph // 2, cx + pw // 2, cy + ph // 2), ph // 2, fill=INK)
    d.text((cx, cy + 1), word, font=f, fill=WHITE, anchor="mm")
    return layer


def end_card(lines, mark=True):
    """Brand gradient, the barbell-smile mark, the name and what is free. Returns an RGB image."""
    grad = Image.linear_gradient("L").resize((W, H)).rotate(-20, expand=False, fillcolor=255)
    img = Image.composite(Image.new("RGB", (W, H), (178, 30, 26)), Image.new("RGB", (W, H), RED), grad)
    if mark:
        logo = Image.open(MARK).convert("RGBA")
        white = Image.new("RGBA", logo.size, WHITE + (255,))
        white.putalpha(logo.getchannel("A"))
        mw = 520
        white = white.resize((mw, int(logo.height * mw / logo.width)), Image.LANCZOS)
        img.paste(white, ((W - mw) // 2, 470), white)
    d = ImageDraw.Draw(img)
    d.text((W / 2, 900), "FACEREP", font=font(190), fill=WHITE, anchor="mt")
    d.text((W / 2, 1140), lines[0], font=font(60), fill=INK, anchor="mt")
    pill = chip(lines[1], red=False, cy=1330)
    img.paste(pill, (0, 0), pill)
    if len(lines) > 2:
        d.text((W / 2, 1450), lines[2], font=font(48), fill=WHITE, anchor="mt")
    return img


STICK = 3.0   # seconds the trend sticker stays at the start of a reel


def sticker(word, t, cy=145, angle=-4):
    """A tilted red sticker with the owner's label ("LOOKSMAX"), popping in at a reel's start, gone after STICK s.
    A label, not a promise: it never comes with words about how anyone will look."""
    base = _sticker_base(word, angle)
    grow = min(1.0, t / 0.22)
    s = (0.55 + 0.53 * grow) if grow < 1 else 1.08 - 0.08 * min(1.0, (t - 0.22) / 0.15)
    a = max(0.0, min(1.0, (STICK - t) / 0.3))
    pic = base.resize((max(2, int(base.width * s)), max(2, int(base.height * s))), Image.BILINEAR)
    if a < 1:
        pic.putalpha(pic.getchannel("A").point(lambda v: int(v * a)))
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    layer.alpha_composite(pic, (int(W / 2 - pic.width / 2), int(cy - pic.height / 2)))
    return layer


_stickers = {}


def _sticker_base(word, angle):
    if (word, angle) not in _stickers:
        f = font(88)
        probe = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
        pw, ph = int(probe.textlength(word, font=f) + 100), 124
        img = Image.new("RGBA", (pw + 60, ph + 60), (0, 0, 0, 0))
        shade = Image.new("RGBA", img.size, (0, 0, 0, 0))
        ImageDraw.Draw(shade).rounded_rectangle((30, 42, 30 + pw, 42 + ph), 30, fill=(0, 0, 0, 90))
        img.alpha_composite(shade.filter(ImageFilter.GaussianBlur(10)))
        d = ImageDraw.Draw(img)
        d.rounded_rectangle((30, 30, 30 + pw, 30 + ph), 30, fill=RED, outline=WHITE, width=8)
        d.text((30 + pw / 2, 30 + ph / 2 + 3), word, font=f, fill=WHITE, anchor="mm")
        _stickers[(word, angle)] = img.rotate(angle, expand=True, resample=Image.BICUBIC)
    return _stickers[(word, angle)]
