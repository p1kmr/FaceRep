# 06-side-cut.png (reels/cutout.py --keep-edges) has light dots outside his outline, seen on a dark wall. In the last 2 px before the
# transparent part, a light pixel takes the darkest colour next to it, half see-through. Nothing further in changes.
#   python3 -I clean-edge.py art/06-side-cut.png
import sys
import numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1])).astype(np.float32).copy()
h, w, _ = a.shape
clear = np.pad(a[..., 3] < 8, 3)
light = np.pad(np.where(a[..., 3] > 200, a[..., :3].sum(-1), 9e9), 3, constant_values=9e9)
rgb = np.pad(a[..., :3], ((3, 3), (3, 3), (0, 0)))
near, best, col = np.zeros((h, w), bool), np.full((h, w), 9e9), a[..., :3].copy()
for dy in range(-3, 4):
    for dx in range(-3, 4):
        s = (slice(3 + dy, 3 + dy + h), slice(3 + dx, 3 + dx + w))
        if max(abs(dx), abs(dy)) <= 2: near |= clear[s]
        m = light[s] < best
        best[m] = light[s][m]; col[m] = rgb[s][m]
fix = near & (a[..., 3] >= 8) & (a[..., :3].sum(-1) > best + 60) & (best < 260)
a[fix, :3] = col[fix]
a[fix, 3] = np.minimum(a[fix, 3], 150)
Image.fromarray(a.round().astype(np.uint8), 'RGBA').save(sys.argv[1], optimize=True)
print(fix.sum(), 'pixels')
