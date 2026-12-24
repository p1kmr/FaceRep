#!/usr/bin/env python3
"""Expressions for the reels' guy, blended from pictures we already have: 031's brows and smirks until their generated pictures
come (new-poses.md), and 032's fish face with his normal eyes. 034's two smiles are generated pictures since 24 Dec 2026. Every source is an edit of 017's 01-front.png made with pose.sh, in the same
framing, so he stays the same man: only the part inside a soft mask comes from another picture of him.

  python3 reels/blend.py        writes the six pictures listed in OUT (864 x 1536)

Needs numpy and Pillow. "Left" and "right" are the sides of the picture, as the viewer sees them."""
from pathlib import Path
import numpy as np
from PIL import Image

R = Path(__file__).resolve().parent
load = lambda p: np.asarray(Image.open(R / p).convert('RGB'), dtype=np.float32)
FRONT, SMILE, FISH = (load(p) for p in ('017-hunter-eyes/art/01-front.png', '028-fish-level-2/art/03-smiling-fish.png',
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


def blend(base, other, mask, tone=0.0):
    """other inside the mask. tone: how much of the slow colour difference between the two is taken away first."""
    other = other + tone * (blur(base, 60) - blur(other, 60))
    return base + (other - base) * mask[..., None]


def lift(a, bumps):
    """Moves pixels up by soft ovals [cx, cy, rx, ry, up]."""
    dy = sum(up * np.clip(1 - ((X - cx) / rx) ** 2 - ((Y - cy) / ry) ** 2, 0, 1) ** 2 for cx, cy, rx, ry, up in bumps)
    y = np.clip(Y + dy, 0, H - 1.001)
    y0 = y.astype(int); f = (y - y0)[..., None]; x = X.astype(int)
    return a[y0, x] * (1 - f) + a[y0 + 1, x] * f


mouth = oval(MID, 850, 285, 235, 0.45) * step(Y, 640, 735)  # mouth, smile lines and cheeks, below the eyes
left = 1 - step(X, MID - 48, MID + 48)
raised = lift(FISH, [[305, 497, 135, 62, 20], [560, 497, 135, 62, 20]])
brow_l = oval(300, 520, 150, 118, 0.45)
brow_r = oval(566, 520, 150, 118, 0.45)

smirk_l, smirk_r = blend(FRONT, SMILE, mouth * left, 0.7), blend(FRONT, SMILE, mouth * (1 - left), 0.7)
OUT = {
    '031-not-symmetrical/art/03-brow-left.png': blend(FRONT, raised, brow_l, 0.7),
    '031-not-symmetrical/art/04-brow-right.png': blend(FRONT, raised, brow_r, 0.7),
    '031-not-symmetrical/art/05-smirk-left.png': smirk_l,
    '031-not-symmetrical/art/06-smirk-right.png': smirk_r,
    '031-not-symmetrical/art/07-uneven.png': blend(smirk_r, raised, brow_r, 0.7),
    '032-face-shape/art/02-fish.png': blend(FRONT, FISH, step(Y, 625, 700), 0.7),  # no wide eyes or high brows
}
if __name__ == '__main__':
    for name, a in OUT.items():
        Image.fromarray(np.clip(a + 0.5, 0, 255).astype(np.uint8)).save(R / name)
        print('OK', name)
