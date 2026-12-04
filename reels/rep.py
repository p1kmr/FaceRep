"""Rep: the barbell-smile logo as a character, drawn by code (never AI). Two dot eyes and a barbell for a mouth.

draw_rep(pose, size) returns an RGBA picture. A pose is a dict of numbers, 0 = the logo as it is:
  lift   eyes jump up (Brow Lift)            wide   eyes grow, with pupils (Wide Eyes)
  smile  the bar bends deeper, eyes squint (Cheek Lift)
  pout   the plates slide in, the bar makes a small kiss ring (Pout)
  curl   the whole barbell is lifted (a rep)  tired  eyelids half down
  blink  eyes close                           look   pupils left (-1) .. right (1)
  squash body squash (+) / stretch (-)        shake  tremble in px (straining)
"""
import math
import random

from PIL import Image, ImageDraw

S = 2  # drawn at twice the size, then scaled down: smooth edges


def _lerp(a, b, t):
    return a + (b - a) * t


def _bar(d, x0, x1, y, dip, thick, color):
    """The bar: a curve from the left plate to the right one, dipping `dip` px in the middle."""
    pts, r = [], thick / 2
    n = int(abs(x1 - x0) / 3) + 2
    for i in range(n):
        t = i / (n - 1)
        x, yy = _lerp(x0, x1, t), y + dip * 4 * t * (1 - t)
        pts.append((x, yy))
        d.ellipse((x - r, yy - r, x + r, yy + r), fill=color)
    return pts


def _plates(d, cx, y, side, color, k):
    """One end of the barbell: a big plate, a small plate and the end of the handle. side = -1 left, 1 right."""
    x = cx
    for w, h, gap in ((68, 115, 10), (45, 77, 0), (35, 22, 0)):
        w, h = w * k, h * k
        x0, x1 = (x - w, x) if side < 0 else (x, x + w)
        d.rounded_rectangle((x0, y - h, x1, y + h), radius=min(w, h) * 0.3, fill=color)
        x = x0 - gap * k if side < 0 else x1 + gap * k
    return x


def draw_rep(pose=None, size=600, color=(255, 255, 255), pupil=(229, 50, 45), seed=0):
    p = {"lift": 0, "wide": 0, "smile": 0, "pout": 0, "curl": 0, "tired": 0, "blink": 0, "look": 0, "squash": 0,
         "shake": 0}
    p.update(pose or {})
    W = size * S
    img = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    k = W / 660                                   # the logo's own units (mark.png is about 660 wide)
    rnd = random.Random(seed)
    jx, jy = (rnd.uniform(-1, 1) * p["shake"] * S, rnd.uniform(-1, 1) * p["shake"] * S)
    cx, cy = W / 2 + jx, W / 2 + jy
    sq = 1 + 0.12 * p["squash"]

    # eyes
    er = 65 * k * (1 + 0.38 * p["wide"]) * (1 - 0.08 * p["smile"])
    ey = cy - 135 * k * (1 / sq) - 95 * k * p["lift"] - 30 * k * p["curl"]
    for side in (-1, 1):
        ex = cx + side * 112 * k * (1 + 0.1 * p["wide"])
        rx, ry = er * sq, er / sq * (1 + 0.15 * p["lift"])
        closed = max(p["blink"], 0.55 * p["tired"])
        if p["smile"] > 0.5 and p["blink"] < 0.5:
            # happy squint: an upside-down arc
            w = 36 * k
            d.arc((ex - rx, ey - ry * 0.6, ex + rx, ey + ry * 1.2), 200, 340, fill=color, width=int(w))
            continue
        if closed > 0.9:
            d.rounded_rectangle((ex - rx, ey - 9 * k, ex + rx, ey + 9 * k), radius=9 * k, fill=color)
            continue
        d.ellipse((ex - rx, ey - ry, ex + rx, ey + ry), fill=color)
        if p["wide"] > 0.05:
            pr = er * 0.34 * min(1, p["wide"] * 1.5)
            px = ex + p["look"] * er * 0.35
            d.ellipse((px - pr, ey - pr, px + pr, ey + pr), fill=pupil)
        if closed > 0.05:
            # an eyelid: cut the top of the eye away (drawn in the background's absence: clear pixels)
            lid = ey - ry + 2 * ry * closed
            d.rectangle((ex - rx - 2, ey - ry - 2, ex + rx + 2, lid), fill=(0, 0, 0, 0))

    # mouth: the barbell
    lift = 50 * k * p["curl"]
    by = cy + 67 * k / sq - lift - 30 * k * p["smile"]
    half = _lerp(171, 100, p["pout"]) * k
    dip = (72 + 50 * p["smile"]) * k * (1 - p["pout"]) * sq
    thick = 50 * k
    tilt = 22 * k * p["smile"]
    for side in (-1, 1):
        _plates(d, cx + side * half, by - tilt, side, color, k * (1 - 0.12 * p["pout"]))
    _bar(d, cx - half - 2 * k, cx + half + 2 * k, by - tilt - 12 * k, dip, thick, color)
    if p["pout"] > 0.1:
        r = 46 * k * p["pout"]
        d.ellipse((cx - r, by - 12 * k - r * 1.15, cx + r, by - 12 * k + r * 1.15), fill=color)
        ri = r * 0.45
        d.ellipse((cx - ri, by - 12 * k - ri * 1.2, cx + ri, by - 12 * k + ri * 1.2), fill=(0, 0, 0, 0))
    return img.resize((size, size), Image.LANCZOS)


def wave(t, period=1.0):
    """0 → 1 → 0 smoothly over one period (a rep)."""
    return 0.5 - 0.5 * math.cos(2 * math.pi * (t % period) / period)
