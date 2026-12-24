#!/usr/bin/env python3
"""Expressions for the reels' guy, blended from pictures we already have: 031's two smirks (one side of 034's real smile) and
032's fish face with his normal eyes. Every source is an edit of 017's 01-front.png in the same framing, so he stays the same
man: only the part inside a soft mask comes from another picture of him. No eyebrow is ever raised (the owner, 22 Dec 2026).

  python3 reels/blend.py        writes the three pictures listed in OUT (864 x 1536)

Needs numpy and Pillow. "Left" and "right" are the sides of the picture, as the viewer sees them."""
from pathlib import Path
import numpy as np
from PIL import Image

R = Path(__file__).resolve().parent
load = lambda p: np.asarray(Image.open(R / p).convert('RGB'), dtype=np.float32)
FRONT, SMILE, FISH = (load(p) for p in ('017-hunter-eyes/art/01-front.png', '034-not-a-smile/art/04-real-smile.png',
                                        '028-fish-level-2/art/02-fish.png'))
H, W = FRONT.shape[:2]
Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
MID = 434  # the middle of his face


def step(v, a, b):
    """0 at a, 1 at b, smooth in between."""
    u = np.clip((v - a) / (b - a), 0, 1)
    return u * u * (3 - 2 * u)


def oval(cx, cy, rx, ry, soft):
    """1 inside the oval, fading to 0 over `soft` of its radius."""
    return 1 - step(np.hypot((X - cx) / rx, (Y - cy) / ry), 1 - soft, 1)


def blur(a, r):
    """Three box blurs in a row, close to a Gaussian of r pixels."""
    for axis in (0, 1):
        for _ in range(3):
            pad = [(r + 1, r) if i == axis else (0, 0) for i in range(3)]
            c = np.cumsum(np.pad(a, pad, mode='edge'), axis=axis, dtype=np.float64)
            n = a.shape[axis]
            a = (np.take(c, range(2 * r + 1, n + 2 * r + 1), axis) - np.take(c, range(n), axis)) / (2 * r + 1)
    return a.astype(np.float32)


def blend(base, other, mask, tone=0.7):
    """other inside the mask. tone: how much of the slow colour difference between the two is taken away first."""
    other = other + tone * (blur(base, 60) - blur(other, 60))
    return base + (other - base) * mask[..., None]


mouth = oval(MID, 850, 285, 235, 0.45) * step(Y, 640, 735)  # mouth, smile lines and cheeks, below the eyes
left = 1 - step(X, MID - 48, MID + 48)
OUT = {
    '031-not-symmetrical/art/05-smirk-left.png': (SMILE, mouth * left),
    '031-not-symmetrical/art/06-smirk-right.png': (SMILE, mouth * (1 - left)),
    '032-face-shape/art/02-fish.png': (FISH, step(Y, 625, 700)),  # no wide eyes or high brows
}
if __name__ == '__main__':
    for name, (other, mask) in OUT.items():
        Image.fromarray(np.clip(blend(FRONT, other, mask) + 0.5, 0, 255).astype(np.uint8)).save(R / name)
        print('OK', name)
