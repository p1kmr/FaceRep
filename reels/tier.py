"""The tier-list reel's scene: the moves ranked in rows S, A, B, C by how hard they are, then a surprise NOPE row.

tier_canvas(k, phase, t, run, mascot):
  k None: the empty board with Rep below (the intro). "all": every card in its row (the closing question).
  k 0..4: move k. The guide holds it on top (both guides for Fish Face) and the board is below. phase "show": its
  card waits above the rows. "land": the card drops into its row. "stuck": no row fits, so the card shakes while
  each row lights up in turn. "new": the NOPE row slides in and the card slams into it.
Ranked by how hard a move is to do: a game, never a claim about what a move does.
"""
import math
from functools import lru_cache

from PIL import Image, ImageDraw, ImageFilter

import draw
import scenes
import shots
from make import soften
from rep import draw_rep

W, H = draw.W, draw.H
DARK, STRIP = (22, 24, 29), (44, 47, 55)
ROWS = {"NOPE": ((17, 20, 24), draw.RED), "S": (draw.RED, draw.WHITE), "A": (draw.RED_END, draw.WHITE),
        "B": ((255, 166, 61), draw.INK), "C": ((255, 211, 92), draw.INK)}       # label fill, letter colour
MOVES = [("19-pout", "woman", "Pout", "C"), ("06-cheek-lift", "man", "Cheek Lift", "B"),
         ("09-brow-lift", "woman", "Brow Lift", "A"), ("07-fish-face", "both", "Fish Face", "S"),
         ("16-wide-eyes", "woman", "Wide Eyes", "NOPE")]             # exercise, guide on top, name, row
RH, GAP, LX, LW = 160, 10, 36, 160          # row height and gap, the labels' left edge and width
CW, CH = 600, 140                           # a card
SPLIT, BOTTOM, WAIT_Y = 950, 1880, 1110     # a move shot's board top, the last row's bottom, a waiting card's centre
SLOT_X = LX + LW + 16 + CW // 2


def _rows(order, top):
    return {r: top + i * (RH + GAP) for i, r in enumerate(order)}


def _board(img, ys, lit=None, flash=None, slide=0):
    """The rows; `lit` outlines one, `flash` = (row, 0..1) whitens its label, `slide` moves NOPE in from the left."""
    d = ImageDraw.Draw(img)
    for r, y in ys.items():
        x = LX - (slide if r == "NOPE" else 0)
        fill, ink = ROWS[r]
        a = flash[1] if flash and flash[0] == r else 0
        fill = tuple(int(c + (255 - c) * a) for c in fill)
        d.rounded_rectangle((x, y, x + W - 2 * LX, y + RH), 24, fill=(70, 22, 24) if r == "NOPE" else STRIP)
        d.rounded_rectangle((x, y, x + LW, y + RH), 24, fill=fill, outline=draw.RED if r == "NOPE" else None, width=6)
        d.text((x + LW / 2, y + RH / 2 + 4), r, font=draw.font(54 if r == "NOPE" else 104), fill=ink, anchor="mm")
        if lit == r:
            d.rounded_rectangle((x - 4, y - 4, x + W - 2 * LX + 4, y + RH + 4), 28, outline=draw.WHITE, width=7)


@lru_cache(maxsize=8)
def _card(k):
    """A move's card: the guide holding it, and its name."""
    ex, guide, name, _ = MOVES[k]
    img = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((0, 0, CW - 1, CH - 1), 24, fill=draw.WHITE)
    s = CH - 20
    face = shots.frames("man" if guide == "both" else guide, ex)[62].crop((130, 330, 590, 790))
    mask = Image.new("L", (s, s), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, s - 1, s - 1), 18, fill=255)
    img.paste(face.resize((s, s), Image.LANCZOS), (10, 10), mask)
    d.text((s + 34, CH / 2 + 3), name.upper(), font=draw.font(70), fill=draw.INK, anchor="lm")
    return img


@lru_cache(maxsize=1)
def _shadow():
    img = Image.new("RGBA", (CW + 80, CH + 80), (0, 0, 0, 0))
    ImageDraw.Draw(img).rounded_rectangle((40, 52, 40 + CW, 52 + CH), 24, fill=(0, 0, 0, 150))
    return img.filter(ImageFilter.GaussianBlur(14))


def _put(img, k, cx, cy, s=1.0, shadow=False):
    card = _card(k)
    if s != 1:
        card = card.resize((int(CW * s), int(CH * s)), Image.BILINEAR)
    if shadow:
        img.alpha_composite(_shadow(), (int(cx - CW / 2 - 40), int(cy - CH / 2 - 40)))
    img.alpha_composite(card, (int(cx - card.width / 2), int(cy - card.height / 2)))


@lru_cache(maxsize=130)
def _face(guide, ex, f):
    pic = shots.frames(guide, ex)[f].crop((0, 140, 720, 925)).resize((864, 942), Image.LANCZOS)
    return soften([pic], (864, 942), 60, 90)[0]


def _top(img, k, run):
    """The guide on top: into the move over 1.2 s, then holding it (breathing)."""
    ex, guide, _, _ = MOVES[k]
    f = round(12 + 36 * shots.ease(run / 1.2)) if run < 1.2 else round(50 + 26 * shots.wave(run - 1.2, 2.0))
    if guide == "both":
        img.paste(shots.panel("man", ex, f), (0, 40))
        img.paste(shots.panel("woman", ex, f), (540, 40))
    else:
        img.paste(_face(guide, ex, f), (108, 0))


def _full(k, t, run, mascot):
    """The intro (k None) and the closing question (k "all"): the board on dark, Rep below."""
    img = Image.new("RGBA", (W, H), DARK + (255,))
    ys = _rows(("NOPE", "S", "A", "B", "C") if k == "all" else ("S", "A", "B", "C"), 470)
    _board(img, ys)
    if k == "all":
        for i, m in enumerate(MOVES):
            _put(img, i, SLOT_X, ys[m[3]] + RH / 2)
    size, cy = (400, 1600) if k == "all" else (520, 1480)
    pose, scale = shots.rep_pose(mascot, run)
    s = max(8, int(size * scale))
    img.alpha_composite(draw_rep(pose, s, seed=int(run * 30)), ((W - s) // 2, cy - s // 2))
    if k == "all":
        img.alpha_composite(scenes.bubble(t, cx=850, cy=1420))
    return img


def tier_canvas(k, phase, t, run, mascot="hello"):
    if k is None or k == "all":
        return _full(k, t, run, mascot)
    img = Image.new("RGBA", (W, H), draw.PAGE + (255,))
    _top(img, k, run)
    d = ImageDraw.Draw(img)
    d.rectangle((0, SPLIT, W, H), fill=DARK)
    d.rectangle((0, SPLIT - 8, W, SPLIT), fill=draw.RED)
    order = ("S", "A", "B", "C")
    slide = 0
    if phase == "new":
        order, slide = ("NOPE",) + order, int(W * (1 - shots.ease(t / 0.35)))
    ys = _rows(order, BOTTOM - len(order) * RH - (len(order) - 1) * GAP)
    row = MOVES[k][3]
    land = {"land": 0.3, "new": 0.75}.get(phase)
    lit = None
    if phase == "stuck" and 0.15 <= t < 1.43:
        lit = "SABC"[int((t - 0.15) / 0.32)]
    _board(img, ys, lit, (row, max(0.0, 1 - (t - land) / 0.45)) if land and t >= land else None, slide)
    for i in range(k):
        _put(img, i, SLOT_X, ys[MOVES[i][3]] + RH / 2)
    bob = 6 * math.sin(run * 5)
    if phase == "show":
        _put(img, k, 540, WAIT_Y + bob, 0.6 + 0.4 * shots.ease(t / 0.22), shadow=True)
    elif phase == "stuck":
        _put(img, k, 540 + 12 * math.sin(t * 38), WAIT_Y, shadow=True)
    elif phase == "land":
        p = shots.ease(t / 0.3)
        pop = 1 + 0.08 * max(0.0, 1 - (t - 0.3) / 0.15) if t >= 0.3 else 1
        _put(img, k, 540 + (SLOT_X - 540) * p, WAIT_Y + (ys[row] + RH / 2 - WAIT_Y) * p, pop, shadow=p < 1)
    else:                                   # "new": the card lifts, then slams into NOPE with a flash
        up = shots.ease((t - 0.4) / 0.2) * (1 - shots.ease((t - 0.6) / 0.15))
        p = shots.ease((t - 0.6) / 0.15)
        _put(img, k, 540 + (SLOT_X - 540) * p, WAIT_Y + (ys["NOPE"] + RH / 2 - WAIT_Y) * p, 1 + 0.25 * up,
             shadow=t < 0.75)
        if 0.75 <= t < 1.0:
            a = int(150 * (1 - (t - 0.75) / 0.25))
            img.alpha_composite(Image.new("RGBA", (W, H - SPLIT), (255, 255, 255, a)), (0, SPLIT))
    return img


def cover():
    """The cover's picture: the board with four moves ranked and Wide Eyes still waiting (no NOPE row: no spoiler)."""
    img = Image.new("RGBA", (W, H), DARK + (255,))
    ys = _rows(("S", "A", "B", "C"), 1010)
    _board(img, ys)
    for i in range(4):
        _put(img, i, SLOT_X, ys[MOVES[i][3]] + RH / 2)
    _put(img, 4, 540, 905, 1.0, shadow=True)
    return img
