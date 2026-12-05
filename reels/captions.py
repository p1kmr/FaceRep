"""Spoken-word captions: a line is shown 1–3 words at a time, the word being said lit up, with a small pop.

Times are spread over the line's voice by word length (Gemini gives no word times). Numbers stay digits.
"""
from functools import lru_cache

from PIL import Image, ImageDraw

import draw

W, H = draw.W, draw.H
THEMES = {"page": (draw.INK, draw.RED), "red": (draw.WHITE, draw.INK), "dark": (draw.WHITE, draw.RED),
          "face": (draw.INK, draw.RED)}        # face: over a guide's hair, so the words get a white outline


def timed(line, start, end):
    words = [w[:-1] if len(w) == 2 and w[0].isdigit() and w[1] == "." else w for w in line.split()]  # "3." -> "3"
    weights = [len(w) + 2 for w in words]
    total, at, out = sum(weights), start, []
    for w, k in zip(words, weights):
        d = (end - start) * k / total
        out.append((w, at, at + d))
        at += d
    return out


def chunks(words, max_chars=15, max_words=3):
    out, cur = [], []
    for i, w in enumerate(words):
        n = sum(len(x[0]) + 1 for x in cur) + len(w[0])
        if cur and (n > max_chars or len(cur) >= max_words or cur[-1][0][-1] in ".?!,:"):
            out.append(cur)
            cur = []
        cur.append(w)
    if cur:
        out.append(cur)
    return out


@lru_cache(maxsize=512)
def _render(words, lit, theme, top, size):
    color, hi = THEMES[theme]
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    f = draw.font(size)
    text = [w.upper() for w in words]
    space = d.textlength(" ", font=f)
    lines, cur = [], []
    for i, w in enumerate(text):
        if cur and sum(d.textlength(text[j], font=f) + space for j in cur) + d.textlength(w, font=f) > W - 120:
            lines.append(cur)
            cur = []
        cur.append(i)
    lines.append(cur)
    y = top
    for ln in lines:
        width = sum(d.textlength(text[j], font=f) for j in ln) + space * (len(ln) - 1)
        x = (W - width) / 2
        for j in ln:
            fill = hi if j == lit else color
            if theme == "red":                             # a soft shadow keeps white words clear on red
                d.text((x + 4, y + 6), text[j], font=f, fill=(90, 10, 8, 120))
            edge = {"stroke_width": 10, "stroke_fill": draw.WHITE} if theme == "face" else {}
            d.text((x, y), text[j], font=f, fill=fill, **edge)
            x += d.textlength(text[j], font=f) + space
        y += int(size * 1.1)
    return layer


def caption(groups, t, theme="page", top=230, size=124):
    """groups: chunks() of a line's timed words. Returns a layer, or None when nothing is said at t."""
    for g in groups:
        if g[0][1] - 0.05 <= t < g[-1][2] + 0.25 or (g is groups[-1] and g[0][1] <= t):
            lit = next((i for i, w in enumerate(g) if w[1] <= t < w[2]), -1)
            pop = min(1.0, (t - g[0][1] + 0.05) / 0.12)
            layer = _render(tuple(w[0] for w in g), lit, theme, top, size)
            if pop < 1:
                s = 0.88 + 0.12 * pop
                small = layer.resize((int(W * s), int(H * s)), Image.BILINEAR)
                out = Image.new("RGBA", (W, H), (0, 0, 0, 0))
                out.alpha_composite(small, (int(W * (1 - s) / 2), int((top + 60) * (1 - s))))
                return out
            return layer
    return None
