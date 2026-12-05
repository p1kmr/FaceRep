"""Scenes for the game reels: a card pick, a plain video call, and overlays (a quiz bubble, a short timer, the clock).

cards_canvas(pick, moves, t): three cards (1, 2, 3) on red. pick None: they float; 0..2: that card comes forward and
  flips to show Rep doing its move; "all": every card flips.
strike_canvas(word, cross, t): a trend word, big, struck through when `cross`.
call_canvas(state, t): a generic video call (no real app's look), two tiles HIM and HER: "off" (camera off),
  "busted" (camera on mid-move) or "normal" (camera on, faces relaxed).
"""
import math

from PIL import Image, ImageDraw, ImageFilter

import draw
import shots
from rep import draw_rep

W, H = draw.W, draw.H
DARK, TILE, ICON = (22, 24, 29), (44, 47, 55), (196, 199, 206)
SLOTS, CW, CH, CY = (190, 540, 890), 310, 470, 1080


def _card(w, h, back, n, anim, name, t):
    """Front: dark, a big number and the mark. Back: white, Rep doing the move in red, and its name."""
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    r, k = int(w * 0.09), w / CW
    d.rounded_rectangle((0, 0, w - 1, h - 1), r, fill=draw.WHITE if back else draw.INK)
    d.rounded_rectangle((12 * k, 12 * k, w - 13 * k, h - 13 * k), r * 0.8, outline=draw.RED, width=max(2, int(5 * k)))
    if not back:
        d.text((w / 2, h * 0.44), str(n), font=draw.font(max(8, int(h * 0.42))), fill=draw.WHITE, anchor="mm")
        s = int(w * 0.34)
        img.alpha_composite(draw_rep({"smile": 0.3}, s, color=draw.RED), ((w - s) // 2, int(h * 0.78 - s / 2)))
        return img
    pose, _ = shots.rep_pose(anim, max(0.0, t))
    s = int(w * 0.8)
    img.alpha_composite(draw_rep(pose, s, color=draw.RED, pupil=draw.WHITE, seed=int(t * 30)),
                        ((w - s) // 2, int(h * 0.40 - s / 2)))
    f = draw.font(max(8, int(h * 0.085)))
    d.text((w / 2, h * 0.80), name.upper(), font=f, fill=draw.INK, anchor="mm")
    return img


def _place(img, card, cx, cy, alpha=1.0, squeeze=1.0):
    """Paste a card centred at (cx, cy), squeezed across for the flip, with a soft shadow."""
    w = max(2, int(card.width * squeeze))
    card = card.resize((w, card.height), Image.BILINEAR) if w != card.width else card
    if alpha < 1:
        card.putalpha(card.getchannel("A").point(lambda a: int(a * alpha)))
    x, y = int(cx - w / 2), int(cy - card.height / 2)
    shade = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(shade).rounded_rectangle((x, y + 24, x + w, y + card.height + 24), 30,
                                            fill=(60, 0, 0, int(90 * alpha)))
    img.alpha_composite(shade.filter(ImageFilter.GaussianBlur(22)))
    img.alpha_composite(card, (x, y))


def cards_canvas(pick, moves, t):
    img = shots.red().copy()
    for i, cx in enumerate(SLOTS):
        anim, name = moves[i]
        enter = shots.ease((t - 0.12 * i) / 0.45) if pick is None else 1
        bob = 16 * math.sin(2 * math.pi * (t * 0.55 + i / 3))
        cy = CY + bob + 500 * (1 - enter)
        if pick == "all":
            f = min(1, max(0, (t - 0.15 * i) / 0.4))
            back = f >= 0.5
            _place(img, _card(CW, CH, back, i + 1, anim, name, t - 0.15 * i - 0.2), cx, cy,
                   squeeze=abs(math.cos(math.pi * f)))
        elif pick is None or i != pick:
            gone = 0 if pick is None else shots.ease(t / 0.35)
            if gone < 1:
                _place(img, _card(CW, CH, False, i + 1, anim, name, t), cx, cy + 260 * gone, alpha=1 - gone)
    if isinstance(pick, int):
        anim, name = moves[pick]
        p, f = shots.ease(t / 0.45), min(1, max(0, (t - 0.4) / 0.4))
        z = 1 + 0.75 * p
        cx, cy = SLOTS[pick] + (540 - SLOTS[pick]) * p, CY - 30 * p
        card = _card(int(CW * z), int(CH * z), f >= 0.5, pick + 1, anim, name, t - 0.6)
        _place(img, card, cx, cy, squeeze=max(0.02, abs(math.cos(math.pi * f))))
    return img


def _cam(d, cx, cy, s, color, off):
    """A camera icon; `off` crosses it out."""
    d.rounded_rectangle((cx - s, cy - s * 0.6, cx + s * 0.45, cy + s * 0.6), s * 0.22, fill=color)
    d.polygon([(cx + s * 0.5, cy), (cx + s, cy - s * 0.5), (cx + s, cy + s * 0.5)], fill=color)
    if off:
        d.line((cx - s * 1.05, cy - s * 0.95, cx + s * 1.05, cy + s * 0.95), fill=TILE, width=int(s * 0.32))
        d.line((cx - s * 1.05, cy - s * 0.95, cx + s * 1.05, cy + s * 0.95), fill=color, width=int(s * 0.14))


def call_canvas(state, t):
    img = Image.new("RGBA", (W, H), DARK + (255,))
    d = ImageDraw.Draw(img)
    on = state != "off"
    for x, guide, word in ((40, "man", "HIM"), (550, "woman", "HER")):
        box = (x, 560, x + 490, 1480)
        if on:
            k = 62 if state == "busted" else 0
            tile = Image.new("RGBA", (490, 920), draw.PAGE + (255,))
            face = shots.panel(guide, "06-cheek-lift", k).resize((490, 800), Image.LANCZOS)
            tile.paste(face, (0, 120))
            mask = Image.new("L", (490, 920), 0)
            ImageDraw.Draw(mask).rounded_rectangle((0, 0, 489, 919), 34, fill=255)
            img.paste(tile, (x, 560), mask)
            d.rounded_rectangle(box, 34, outline=draw.RED, width=8)
        else:
            d.rounded_rectangle(box, 34, fill=TILE)
            _cam(d, x + 245, 1010, 70, ICON, True)
        d.rounded_rectangle((x + 24, 1394, x + 154, 1456), 31, fill=(0, 0, 0, 150) if on else DARK)
        d.text((x + 89, 1426), word, font=draw.font(40), fill=draw.WHITE, anchor="mm")
    for cx, fill in ((360, TILE), (540, TILE), (720, draw.RED)):
        d.ellipse((cx - 68, 1630, cx + 68, 1766), fill=fill)
    d.rounded_rectangle((345, 1662, 375, 1716), 15, fill=ICON)               # mic
    d.arc((330, 1660, 390, 1726), 20, 160, fill=ICON, width=6)
    _cam(d, 540, 1698, 34, ICON if not on else draw.WHITE, not on)
    d.rounded_rectangle((684, 1686, 756, 1710), 12, fill=draw.WHITE)        # leave
    if state == "busted" and t < 0.18:
        img.alpha_composite(Image.new("RGBA", (W, H), (255, 255, 255, int(255 * (1 - t / 0.18)))))
    return img


def strike_canvas(word, cross, t):
    """A trend word, big (lines split by \\n), with Rep shaking his head below; `cross` strikes each line through."""
    img = shots.rep_canvas("no", t, size=520, cy=1150)
    d = ImageDraw.Draw(img)
    lines, size = word.split("\n"), 260
    while max(d.textlength(ln, font=draw.font(size)) for ln in lines) > W - 110:
        size -= 4
    f, gap = draw.font(size), int(size * 1.02)
    for k, ln in enumerate(lines):
        y = 640 - gap * (len(lines) - 1) / 2 + k * gap
        d.text((W / 2 + 6, y + 9), ln, font=f, fill=(90, 10, 8), anchor="mm")
        d.text((W / 2, y), ln, font=f, fill=draw.WHITE, anchor="mm")
        half = d.textlength(ln, font=f) / 2 + 24
        p = shots.ease((t - 0.1 - 0.2 * k) / 0.3) if cross else 0
        if p > 0:
            d.line((W / 2 - half, y + 24, W / 2 - half + 2 * half * p, y - 24), fill=draw.INK, width=30)
    return img


def bubble(t, cx=850, cy=520):
    """A white thought bubble with a red question mark, bobbing beside Rep."""
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    pop = shots.ease(t / 0.25)
    r, cy = int(92 * (0.6 + 0.4 * pop)), cy + 10 * math.sin(t * 4)
    for dx, dy, rr in ((-96, 120, 22), (-130, 168, 13)):
        d.ellipse((cx + dx - rr, cy + dy - rr, cx + dx + rr, cy + dy + rr), fill=draw.WHITE)
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=draw.WHITE)
    d.text((cx, cy + 6), "?", font=draw.font(int(r * 1.45)), fill=draw.RED, anchor="mm")
    return layer


def clock(span, t):
    """The 20-second clock: story-style segments across the top and the seconds left, big."""
    a, b, i, n = span
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    gap, x0 = 14, 60
    w = (W - 2 * x0 - gap * (n - 1)) / n
    seg = (b - a) / n
    for j in range(n):
        x = x0 + j * (w + gap)
        d.rounded_rectangle((x, 56, x + w, 70), 7, fill=(226, 228, 232))
        fill = 1 if j < i else min(1, max(0, (t - a - j * seg) / seg)) if j == i else 0
        if fill:
            d.rounded_rectangle((x, 56, x + max(14, w * fill), 70), 7, fill=draw.RED)
    left = max(0, math.ceil(b - t - 1e-6))
    d.text((W / 2, 168), f"0:{left:02d}", font=draw.font(150), fill=draw.RED if left <= 3 else draw.INK, anchor="mm")
    return layer


def overlay(img, s, local, t):
    """The game overlays a shot asks for: `ask` (the bubble), `timer` (a short countdown ring), `clock`."""
    if s.get("ask"):
        img.alpha_composite(bubble(local))
    if s.get("timer"):
        tick = s["dur"] / s["timer"]
        k = min(s["timer"] - 1, int(local / tick))
        img.alpha_composite(shots.count_ring(s["timer"] - k, 1 - (local - k * tick) / tick))
    if s.get("clock"):
        img.alpha_composite(clock(s["clock"], t))
