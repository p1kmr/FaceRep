"""What a shot shows: Rep on red, an exercise clip, Rep beside a guide, or the end card. Each returns an RGBA canvas.

Clip modes follow the clips' own timing (videos/tools/make.py): `in` plays relaxed → squeeze over the shot, `hold`
breathes around the held pose, `out` releases, `loop` plays whole reps, `still` shows the relaxed drawing.
"""
import math
import subprocess
from functools import lru_cache

import numpy as np
from PIL import Image

import draw
from make import CLIPS, soften
from reels import FREE
from rep import draw_rep, wave

W, H = draw.W, draw.H
IN, HOLD, OUT, REP = (12, 48), (50, 76), (78, 112), 119


# Bounded caches: a clip's frames are about 330 MB, and one process may render many reels (three at once ran out of
# memory with unbounded caches).
@lru_cache(maxsize=6)
def frames(guide, ex):
    assert ex in FREE, f"{ex} is not a free exercise"
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{CLIPS}/{guide}/{ex}.mp4", "-f", "rawvideo", "-pix_fmt",
                          "rgb24", "-"], check=True, capture_output=True).stdout
    size = 720 * 1280 * 3
    return [Image.frombytes("RGB", (720, 1280), raw[i * size:(i + 1) * size]) for i in range(len(raw) // size)][:REP]


@lru_cache(maxsize=240)
def big(guide, ex, k):
    return soften([frames(guide, ex)[k].resize((972, 1728), Image.LANCZOS)], (972, 1728))[0]


def ease(x):
    x = min(1, max(0, x))
    return x * x * (3 - 2 * x)


def playhead(mode, t, dur):
    if mode == "still":
        return 0
    if mode == "in":
        return round(IN[0] + (IN[1] - IN[0]) * ease(t / max(0.4, min(dur, 1.4))))
    if mode == "hold":
        a, b = HOLD
        return round(a + (b - a) * wave(t, 2.0))
    if mode == "out":
        return min(REP - 1, round(OUT[0] + t * 30))
    return int(t * 30) % REP


@lru_cache(maxsize=None)
def red():
    grad = Image.linear_gradient("L").resize((W, H)).rotate(-20, fillcolor=255)
    return Image.composite(Image.new("RGB", (W, H), (178, 30, 26)), Image.new("RGB", (W, H), draw.RED),
                           grad).convert("RGBA")


def rep_pose(anim, t):
    """Rep's moves over time, by name."""
    blink = 1 if ((t + 1.3) % 2.6) < 0.12 else 0          # never on the first frame
    hop = abs(math.sin(t * math.pi * 1.8))
    if anim == "hello":
        pop = min(1, t / 0.35)
        return {"squash": -0.6 * (1 - pop) + 0.15 * hop * (t < 1.2), "blink": blink, "smile": 0.3 * wave(t, 2)}, pop
    if anim == "curl":
        return {"curl": wave(t, 0.9), "squash": 0.2 * wave(t, 0.9), "blink": blink}, 1
    if anim == "no":
        return {"look": math.sin(t * 9), "wide": 0.25, "blink": blink}, 1
    if anim == "strain":
        return {"wide": 0.9 + 0.1 * math.sin(t * 20), "shake": 5, "look": 0.3 * math.sin(t * 3)}, 1
    if anim == "tired":
        return {"tired": 0.7 + 0.3 * wave(t, 2.2), "squash": 0.25, "blink": blink}, 1
    if anim == "laugh":
        return {"smile": 1, "squash": 0.3 * abs(math.sin(t * 14)), "shake": 2.5, "curl": 0.3 * hop}, 1
    if anim == "proud":
        return {"smile": 1, "squash": 0.15 * hop}, 1
    if anim in ("lift", "wide", "smile", "pout"):
        return {anim: ease(wave(t, 2.2) * 1.6), "blink": blink if anim != "smile" else 0, "look": 0}, 1
    return {"blink": blink}, 1


def rep_canvas(anim, t, size=780, cy=1010, bg=None, seed=0):
    img = (bg or red()).copy()
    pose, scale = rep_pose(anim, t)
    s = max(8, int(size * scale))
    pic = draw_rep(pose, s, seed=int(t * 30) + seed)
    img.alpha_composite(pic, ((W - s) // 2, cy - s // 2))
    return img


def clip_canvas(guide, ex, mode, t, dur, zoom=0.0, speed=1.0):
    img = Image.new("RGBA", (W, H), draw.PAGE + (255,))
    pic = big(guide, ex, playhead(mode, t * speed, dur))
    if zoom:
        z = 1 + zoom * ease(t / max(dur, 0.1))
        w, h = int(972 * z), int(1728 * z)
        img.paste(pic.resize((w, h), Image.BILINEAR), (54 - (w - 972) // 2, 330 - int((h - 1728) * 0.33)))
    else:
        img.paste(pic, (54, 330))
    return img


@lru_cache(maxsize=480)
def panel(guide, ex, k):
    """One guide's half of a side-by-side shot: face and shoulders, edges faded into the page."""
    return soften([frames(guide, ex)[k].crop((60, 120, 660, 1100)).resize((540, 882), Image.LANCZOS)],
                  (540, 882), 50, 140)[0]


def split_canvas(him, her, t, dur, speed=1.0):
    """Him on the left, her on the right; each side is (exercise, mode)."""
    img = Image.new("RGBA", (W, H), draw.PAGE + (255,))
    for x, guide, (ex, mode) in ((0, "man", him), (540, "woman", her)):
        img.paste(panel(guide, ex, playhead(mode, t * speed, dur)), (x, 600))
    img.alpha_composite(draw.tag("HIM", 270, 560))
    img.alpha_composite(draw.tag("HER", 810, 560))
    return img


def amount(k):
    """How far into the move a clip frame is: 0 relaxed .. 1 held."""
    if k <= IN[0] or k >= 108:
        return 0.0
    if k < IN[1]:
        return ease((k - IN[0]) / (IN[1] - IN[0]))
    return 1.0 if k <= OUT[0] else ease((108 - k) / (108 - OUT[0]))


def versus_canvas(guide, ex, anim, t, dur):
    """Rep on red above, the guide doing the same move below, both in time."""
    img = Image.new("RGBA", (W, H), draw.PAGE + (255,))
    k = playhead("loop", t + 0.25, dur)
    face = frames(guide, ex)[k].crop((0, 170, 720, 810)).resize((W, 960), Image.LANCZOS)
    img.paste(face, (0, H - 960))
    top = red().copy()
    pic = draw_rep({anim: amount(k), "blink": 0}, 600, seed=int(t * 30))
    top.alpha_composite(pic, ((W - 600) // 2, 560 - 300))
    img.paste(top.crop((0, 0, W, 960)), (0, 0))
    return img


def end_canvas(lines, t):
    img = rep_canvas("proud", t, size=560, cy=640)
    card = draw.end_card(lines, mark=False).convert("RGBA")
    mask = Image.new("L", (W, H), 0)
    mask.paste(255, (0, 880, W, H))
    img.paste(card, (0, 0), mask)
    return img


def count_ring(n, frac, cy=1560):
    """The workout player's timer ring with a big number: frac 1 → 0 as the second runs out."""
    from PIL import ImageDraw
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    r = 120
    box = (W // 2 - r, cy - r, W // 2 + r, cy + r)
    d.ellipse(box, fill=(255, 255, 255, 235))
    d.arc(box, 0, 360, fill=(235, 236, 240), width=18)
    d.arc(box, -90, -90 + int(360 * frac), fill=draw.RED, width=18)
    d.text((W // 2, cy + 4), str(n), font=draw.font(150), fill=draw.INK, anchor="mm")
    return layer


def badge(word, cy=1590):
    """A red pill with a cross: shows the wrong way to do a move."""
    from PIL import ImageDraw
    layer = draw.chip("    " + word, True, cy)
    d = ImageDraw.Draw(layer)
    f = draw.font(64)
    tw = d.textlength("    " + word.upper(), font=f)
    x = W / 2 - tw / 2 + 26
    d.line((x - 22, cy - 22, x + 22, cy + 22), fill=draw.WHITE, width=12)
    d.line((x - 22, cy + 22, x + 22, cy - 22), fill=draw.WHITE, width=12)
    return layer
