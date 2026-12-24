#!/usr/bin/env python3
"""Reel 037's made pictures, all from pictures of him we already have, so he stays the same man and nothing is paid:

  05-reflection.png  019's turned head cut out of its blue background (transparent), for the bathroom mirror
  06-back.png        the back of his head and shoulders, out of focus (transparent), standing in front of the mirror
  07-bad-photo.png   01-front as a bad phone photo: the phone too close (a bigger nose, smaller ears), a hard flash and its
                     shadow on the wall, tired eyes. Only a bad photo of him: never shown as what he looked like "before"

  python3 reels/mirror.py        (about 10 s; needs numpy and Pillow)

"Left" and "right" are the sides of the picture, as the viewer sees them."""
from pathlib import Path
import numpy as np
from PIL import Image

R = Path(__file__).resolve().parent
OUT = R / '037-mirror-face/art'
load = lambda p: np.asarray(Image.open(R / p).convert('RGB'), dtype=np.float64)


def step(v, a, b):
    """0 at a, 1 at b, smooth in between."""
    u = np.clip((v - a) / (b - a), 0, 1)
    return u * u * (3 - 2 * u)


def spot(X, Y, cx, cy, rx, ry):
    """1 at (cx, cy), fading out over the radii rx and ry."""
    return np.exp(-(((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2) * 1.2)


def blur(a, r):
    """Three box blurs in a row, close to a Gaussian of r pixels."""
    for axis in (0, 1):
        for _ in range(3):
            pad = [(0, 0)] * a.ndim
            pad[axis] = (r + 1, r)
            c, n = np.cumsum(np.pad(a, pad, mode='edge'), axis=axis), a.shape[axis]
            a = (np.take(c, range(2 * r + 1, n + 2 * r + 1), axis) - np.take(c, range(n), axis)) / (2 * r + 1)
    return a


def reach(mask, seeds):
    """The part of mask that is connected to the seed points."""
    on = np.zeros_like(mask)
    for s in seeds:
        on[s] = mask[s]
    before = -1
    while on.sum() != before:
        before = on.sum()
        for axis, back in ((0, 0), (0, 1), (1, 0), (1, 1)):
            a, m = np.moveaxis(on, axis, 0), np.moveaxis(mask, axis, 0)
            for i in (range(a.shape[0] - 2, -1, -1) if back else range(1, a.shape[0])):
                a[i] |= a[i + (1 if back else -1)] & m[i]
    return on


def cutout(img, seeds):
    """Him without the smooth blue background: his colours (no blue rim) and how solid each pixel is, 0 to 1."""
    H, W = img.shape[:2]
    Y, X = np.mgrid[0:H, 0:W]
    x, y = X / W - 0.5, Y / H - 0.5
    P = np.stack([np.ones_like(x), x, y, x * y, x * x, y * y, x ** 3, y ** 3, x * x * y, x * y * y], -1).reshape(-1, 10)
    sure = (img[..., 2] - img[..., 0] > 18) & (img.sum(-1) > 270)
    for _ in range(4):  # the background as one smooth colour surface
        at = np.flatnonzero(sure.ravel())[::7]
        k = np.linalg.lstsq(P[at], img.reshape(-1, 3)[at], rcond=None)[0]
        ground = (P @ k).reshape(H, W, 3)
        off = np.sqrt(((img - ground) ** 2).sum(-1))
        sure = off < 16
    a = np.clip((off - 14) / 61, 0, 1)
    gaps = (Y < 640) & (img[..., 2] > img[..., 0] + 6) & (a < 0.97)  # blue between the strands of hair
    a = np.where(reach(a < 0.92, seeds) | gaps, a, 1)
    own = np.clip((img - (1 - a[..., None]) * ground) / np.maximum(a[..., None], 0.06), 0, 255)
    solid = (a > 0.97).astype(float)
    w = blur(solid, 4) + 1e-3
    near = blur(img * solid[..., None], 4) / w[..., None]
    k = np.clip((a - 0.55) / 0.4, 0, 1)[..., None]
    return np.where((w > 0.03)[..., None], own * k + near * (1 - k), own), a


def sample(img, x, y):
    """img at the points (x, y), smoothly."""
    H, W = img.shape[:2]
    x, y = np.clip(x, 0, W - 1.001), np.clip(y, 0, H - 1.001)
    x0, y0 = x.astype(int), y.astype(int)
    fx, fy = (x - x0)[..., None], (y - y0)[..., None]
    return (img[y0, x0] * (1 - fx) + img[y0, x0 + 1] * fx) * (1 - fy) + (img[y0 + 1, x0] * (1 - fx) + img[y0 + 1, x0 + 1] * fx) * fy


def bad_photo(colours, a):
    """01-front taken by a phone held too close, with the flash on."""
    rng = np.random.default_rng(3)
    H, W = a.shape
    Y, X = np.mgrid[0:H, 0:W].astype(float)
    C, both = colours / 255, lambda cx, *rest: [(cx, *rest), (866 - cx, *rest)]
    skin = step((C[..., 0] - C[..., 2])[..., None], 0.10, 0.26) * step(C.mean(-1, keepdims=True), 0.22, 0.42)
    low = blur(C, 26)
    C = C * (1 - skin * 0.45) + (C - low + np.maximum(low, 0) ** 0.75) * skin * 0.45  # a flash flattens the face
    add = lambda cx, cy, rx, ry, s: (s * spot(X, Y, cx, cy, rx, ry))[..., None] * skin
    for m in both(320, 604, 58, 14, 0.36) + both(320, 620, 72, 26, 0.14):  # tired: shadows under the eyes
        C = C * (1 - add(*m) * np.array([0.72, 0.95, 0.82]))
    for m in [(433, 715, 80, 40, 0.16)] + both(270, 740, 70, 60, 0.10):  # a little red
        C = C * (1 - add(*m) * np.array([-0.1, 0.8, 0.8]))
    for m in [(433, 620, 20, 70, 0.20), (433, 700, 36, 20, 0.26), (433, 420, 110, 46, 0.14), (433, 950, 46, 24, 0.12)] + both(290, 670, 50, 36, 0.09):
        C = C + add(*m) * np.array([1, 0.97, 0.9])  # shiny
    # The lens: near the nose everything grows, the ears and the hair shrink away. Then the lids and the mouth corners sag.
    dx, dy = X - 433, Y - 690
    r = np.hypot(dx, dy) / 520
    grow = 1 + 0.46 * np.exp(-(r * 1.35) ** 2) - 0.14 * step(r, 0.45, 1.3)
    x, y = 433 + dx / grow, 690 + dy / grow
    for cx, cy, rx, ry, ux, uy in [(320, 545, 66, 16, 0, 12), (546, 545, 66, 16, 0, 12), (335, 836, 36, 26, -2, 11), (531, 836, 36, 26, 2, 11),
                                   (210, 860, 90, 110, -8, 12), (656, 860, 90, 110, 8, 12), (433, 1010, 170, 60, 0, 18)]:
        w = spot(x, y, cx, cy, rx, ry)
        x, y = x - ux * w, y - uy * w
    im = sample(np.dstack([C, a]), x, y)
    a, L = np.clip(im[..., 3:], 0, 1) * (y > 1)[..., None], np.clip(im[..., :3], 0, None)
    L = L * (1.2 - 0.5 * step(np.hypot(dx / 430, (dy + 30) / 600)[..., None], 0.1, 1.5)) * np.array([1.03, 1.0, 0.9])
    m = L.mean(-1, keepdims=True)
    L = (1 - np.exp(-(m + (L - m) * 0.95) * 1.3)) * 1.14 + 0.02  # the same skin, only washed out by the flash
    wall = np.array([0.74, 0.69, 0.57]) * (1.08 - 0.62 * step(np.hypot(dx / 620, dy / 900), 0.1, 1.3))[..., None]
    shadow = np.zeros((H, W))
    shadow[30:, 44:] = a[:-30, :-44, 0]
    wall = wall * (1 - 0.6 * blur(shadow, 7)[..., None])
    out = L * a + wall * (1 - a)
    out = blur(out, 1) * 0.6 + out * 0.4
    grain = rng.normal(0, 1, (H, W, 1)) * 0.016 + blur(rng.normal(0, 1, (H, W, 3)), 1) * 0.05
    return (out + grain * (1.2 - out.mean(-1, keepdims=True))) * 255


def back(colours, a):
    """The back of his head: his hair carried on down over the face, a faded neck, the back of his collar; dark and blurred."""
    H, W = a.shape
    Y, X = np.mgrid[0:H, 0:W].astype(float)
    fold = 110 + np.abs((Y - 110) % 420 - 210)  # up and down through the hair above his forehead
    hair = sample(colours, 433 + (X - 433) * 0.68, np.where(Y < 300, Y, fold))
    edge = 690 + 26 * np.cos((X - 433) / 90)
    fade = step(Y, edge - 190, edge)[..., None]
    neck = np.array([196, 140, 104]) * (1.0 - 0.4 * np.abs((X - 433) / 260) ** 2)[..., None]
    skin = hair * (1 - fade) + (hair * 0.12 + neck * 0.88) * fade
    ears = ((np.abs(X - 433) > 236) & (Y > 500) & (Y < 760))[..., None]
    skin = np.where(ears, colours * 0.95, skin)
    collar = step(Y, 1075 - 60 * ((X - 433) / 260) ** 2 - 3, 1075 - 60 * ((X - 433) / 260) ** 2 + 3)[..., None]
    shirt = np.array([24, 24, 27]) * (1.25 - 0.4 * step(Y, 1080, 1500))[..., None]
    out = np.dstack([(skin * (1 - collar) + shirt * collar) * 0.78, a * 255])
    pad = 60
    big = np.pad(out, ((pad, 0), (pad, pad), (0, 0)), mode='edge')
    big[:pad, :, 3] = 0
    big[:, :pad, 3] = big[:, pad:pad + 1, 3]
    big[:, -pad:, 3] = big[:, -pad - 1:-pad, 3]
    al = big[..., 3:] / 255
    soft = blur(al, 7)
    return np.dstack([blur(big[..., :3] * al, 7) / np.maximum(soft, 1e-3), soft * 255])


def save(name, a):
    Image.fromarray(np.clip(a + 0.5, 0, 255).astype(np.uint8)).save(OUT / name, optimize=True)
    print('OK', name)


if __name__ == '__main__':
    corners = [(5, 5), (5, 858), (700, 5), (700, 858)]
    c, a = cutout(load('019-jawline/art/02-turn.png'), corners + [(1000, 850)])
    save('05-reflection.png', np.dstack([c, a * 255]))
    c, a = cutout(load('017-hunter-eyes/art/01-front.png'), corners)
    save('06-back.png', back(c, a))
    save('07-bad-photo.png', bad_photo(c, a))
