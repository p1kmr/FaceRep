# Cole without his blue background: a transparent PNG at the same size, so every camera and face spot still fits.
#   python3 reels/cutout.py <in.png> <out.png>          (front pictures; --keep-edges: don't fade the shirt at the picture's sides;
#                                                        --body: a whole Cole, so the blue between an arm and his body goes too)
# The blue is found from the picture's edges inwards, so his blue eyes stay. Along his outline each pixel is taken as part background, part
# ink, so no blue rim is left. Nothing inside him changes.
import sys
import numpy as np
from PIL import Image

src, dst = sys.argv[1:3]
a = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
h, w, _ = a.shape
r, g, b = a[..., 0], a[..., 1], a[..., 2]
# how blue a pixel is: the background has b - r of about 60 to 105, skin and hair are below 0, black ink is about 0
blue = b - r
like = (blue > 34) & (b > 120)
# flood from the edges
out = np.zeros((h, w), bool)
out[0], out[:, 0], out[:, -1] = like[0], like[:, 0], like[:, -1]
while True:
    n = out.copy()
    n[1:] |= out[:-1]; n[:-1] |= out[1:]; n[:, 1:] |= out[:, :-1]; n[:, :-1] |= out[:, 1:]
    n &= like
    if (n == out).all(): break
    out = n
# islands of background closed in by locks of hair (at least 6 px, above the brows, truly the background's blue)
seen = out.copy()
body = '--body' in sys.argv
for y in range(0, h if body else 470):
    for x in np.flatnonzero(like[y] & ~seen[y]):
        if seen[y, x]: continue
        stack, part = [(y, x)], []
        seen[y, x] = True
        while stack:
            p = stack.pop(); part.append(p)
            for q in ((p[0]+1, p[1]), (p[0]-1, p[1]), (p[0], p[1]+1), (p[0], p[1]-1)):
                if 0 <= q[0] < h and 0 <= q[1] < w and like[q] and not seen[q]: seen[q] = True; stack.append(q)
        if len(part) >= (30 if body and y >= 470 else 6):
            ys, xs = zip(*part)
            if body and (a[ys, xs, 0].mean() < 135 or a[ys, xs, 2].mean() < 222): continue  # his irises are a darker blue: they stay
            out[ys, xs] = True
def grow(m, k):
    for _ in range(k):
        n = m.copy(); n[1:] |= m[:-1]; n[:-1] |= m[1:]; n[:, 1:] |= m[:, :-1]; n[:, :-1] |= m[:, 1:]; m = n
    return m
# the background's own colour next to every edge pixel: the mean of the sure background within 6 px
sure = ~grow(~out, 1)
acc, cnt = np.zeros_like(a), np.zeros((h, w), np.float32)
R = 6
for dy in range(-R, R + 1):
    for dx in range(-R, R + 1):
        m = np.zeros((h, w), np.float32); c = np.zeros_like(a)
        ys, xs = slice(max(0, dy), h + min(0, dy)), slice(max(0, dx), w + min(0, dx))
        yt, xt = slice(max(0, -dy), h + min(0, -dy)), slice(max(0, -dx), w + min(0, -dx))
        m[yt, xt] = sure[ys, xs]; c[yt, xt] = a[ys, xs] * sure[ys, xs][..., None]
        acc += c; cnt += m
bg = acc / np.maximum(cnt, 1)[..., None]
edge = grow(out, 2) & ~sure & (cnt > 0)
# mixed pixels: background to ink (or hair). How much background: from the blueness that skin, hair and ink don't have
share = np.clip((blue + 2) / np.maximum(bg[..., 2] - bg[..., 0] + 2, 1), 0, 1)
alpha = np.where(sure, 0, 1).astype(np.float32)
alpha[edge] = 1 - share[edge]
alpha = np.where(alpha < 0.04, 0, np.where(alpha > 0.97, 1, alpha))
# a mixed pixel takes the darkest solid colour within 3 px, his outline, so no light dots are left round his hair on a dark sky
solid = alpha >= 1
if body: solid &= ~(grow(out, 5) & (blue > 10))  # pale blue specks left in a rough outline
light = np.where(solid, a.sum(-1), 1e6)
col, best = a.copy(), light.copy()
for dy in range(-3, 4):
    for dx in range(-3, 4):
        ys, xs = slice(max(0, dy), h + min(0, dy)), slice(max(0, dx), w + min(0, dx))
        yt, xt = slice(max(0, -dy), h + min(0, -dy)), slice(max(0, -dx), w + min(0, -dx))
        less = light[ys, xs] < best[yt, xt]
        less &= ~solid[yt, xt]
        col[yt, xt] = np.where(less[..., None], a[ys, xs], col[yt, xt])
        best[yt, xt] = np.where(less, light[ys, xs], best[yt, xt])
alpha[(alpha > 0) & ~solid & (best > 9e5)] = 0
if body: # these pictures come with a rougher edge: the outline is evened out over about 3 px (his front pictures never had that)
    soft = alpha.copy()
    for axis in (0, 1):
        padded = np.pad(soft, [(4, 4) if i == axis else (0, 0) for i in (0, 1)], mode='edge')
        weights = np.exp(-(np.arange(-4, 5) ** 2) / (2 * 1.7 ** 2)); weights /= weights.sum()
        soft = sum(wt * np.take(padded, np.arange(soft.shape[axis]) + i, axis=axis) for i, wt in enumerate(weights))
    p = np.clip((soft - 0.38) / 0.3, 0, 1)
    p = p * p * (3 - 2 * p)
    alpha = np.where(best > 9e5, alpha * solid, p).astype(np.float32)
# the shirt fades out along the picture's sides and bottom, into the one that page/cole/cut.js draws under it
if '--keep-edges' not in sys.argv and not body:
    ramp = np.clip(np.minimum(np.arange(w), w - 1 - np.arange(w)) / 34, 0, 1)
    alpha[1040:] *= ramp[None, :]
    alpha *= np.clip((h - 1 - np.arange(h)) / 90, 0, 1)[:, None]
Image.fromarray(np.dstack([col, alpha * 255]).round().astype(np.uint8), 'RGBA').save(dst, optimize=True)
print(dst, f'{(alpha == 0).mean():.0%} background, {((alpha > 0) & (alpha < 1)).sum()} soft edge pixels')
