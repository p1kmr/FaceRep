# Cuts the AI pictures out of their flat background: flood from the border over background-coloured pixels, soft edge, colour cleaned.
import sys, numpy as np
from PIL import Image
RAW, OUT = sys.argv[1], sys.argv[2]
def bgmap(a):
    h, w, _ = a.shape; y, x = np.mgrid[0:h, 0:w]; x = x / w - .5; y = y / h - .5
    m = np.zeros((h, w), bool); b = 24; m[:b] = m[-b:] = True; m[:, :b] = m[:, -b:] = True
    for _ in range(3):
        F = np.stack([np.ones_like(x), x, y, x * x, y * y, x * y], -1); X = F[m][::7]; fit = np.zeros_like(a)
        for k in range(3):
            c, *_ = np.linalg.lstsq(X, a[..., k][m][::7], rcond=None); fit[..., k] = F @ c
        m = np.abs(a - fit).max(-1) < 5
    return fit
def flood(ok):
    r = np.zeros_like(ok); r[0] = ok[0]; r[-1] = ok[-1]; r[:, 0] = ok[:, 0]; r[:, -1] = ok[:, -1]; n = r.sum()
    while True:
        for _ in range(12):
            g = r.copy(); g[1:] |= r[:-1]; g[:-1] |= r[1:]; g[:, 1:] |= r[:, :-1]; g[:, :-1] |= r[:, 1:]; r = g & ok
        if r.sum() == n: return r
        n = r.sum()
def grow(m, k):
    for _ in range(k):
        g = m.copy(); g[1:] |= m[:-1]; g[:-1] |= m[1:]; g[:, 1:] |= m[:, :-1]; g[:, :-1] |= m[:, 1:]; m = g
    return m
def cut(im, t=6.0, hi=24.0):
    a = np.asarray(im.convert('RGB')).astype(float); bg = bgmap(a); d = np.sqrt(((a - bg) ** 2).sum(-1))
    out = flood(d < t); edge = grow(out, 2) & ~out
    al = np.ones(d.shape); al[out] = 0; al[edge] = np.clip((d[edge] - t * .5) / (hi - t * .5), .0, 1)
    k = np.maximum(al, .15)[..., None]; col = np.where(edge[..., None], np.clip((a - (1 - k) * bg) / k, 0, 255), a)
    return Image.fromarray(np.dstack([col, al * 255]).round().astype('uint8'), 'RGBA')
def clean(im, whole):
    """Drops specks: for a statue all but the biggest piece, for an object slices of its neighbours and dust far from it."""
    a = np.asarray(im).copy(); q = 3; m = a[..., 3] > 40; h, w = (m.shape[0] + q - 1) // q, (m.shape[1] + q - 1) // q
    p = np.zeros((h * q, w * q), bool); p[:m.shape[0], :m.shape[1]] = m; g = p.reshape(h, q, w, q).any((1, 3)); lab = np.zeros((h, w), int); sizes = [0]; edge = [False]
    for y0, x0 in zip(*np.where(g)):
        if lab[y0, x0]: continue
        k = len(sizes); st = [(y0, x0)]; lab[y0, x0] = k; n = 0; e = False
        while st:
            y, x = st.pop(); n += 1; e |= y in (0, h - 1) or x in (0, w - 1)
            for v, u in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1), (y + 1, x + 1), (y - 1, x - 1), (y + 1, x - 1), (y - 1, x + 1)):
                if 0 <= v < h and 0 <= u < w and g[v, u] and not lab[v, u]: lab[v, u] = k; st.append((v, u))
        sizes.append(n); edge.append(e)
    big = max(sizes); keep = np.array([k > 0 and (n == big or (not whole and not e and n > big * .0008)) for k, (n, e) in enumerate(zip(sizes, edge))])
    a[~np.repeat(np.repeat(keep[lab], q, 0), q, 1)[:m.shape[0], :m.shape[1]], 3] = 0
    return Image.fromarray(a, 'RGBA')
def trim(im):
    a = np.asarray(im)[..., 3] > 40; ys = np.where(a.sum(1) > 1)[0]; xs = np.where(a.sum(0) > 1)[0]
    return im.crop((max(xs[0] - 2, 0), max(ys[0] - 2, 0), xs[-1] + 3, ys[-1] + 3))
def single(n): trim(clean(cut(Image.open(f'{RAW}/{n}.png')), True)).save(f'{OUT}/{n}.png')
SHEETS = {
 'sheet-a': (4, 3, 'sunscreen sleep cigarette cream foamwash fruit ice guasha gummies - tanning brush'),
 'sheet-b': (4, 3, 'cap pillowcase towel makeup hairwax helmet milk magnifier dna hourglass dry hand-stop'),
 'sheet-c': (4, 3, 'toothpaste cloud clock foam-fingers steelwool heat kettle family blotting makeup-pad harshwash dumbbell'),
 'sheet-d': (4, 3, 'razor soap meshsponge sugarscrub oldsunscreen toner mirror bin cleanser moisturizer yellowsunscreen bubble-fingers'),
 'sheet-e': (3, 2, 'nose-pimple blot-forehead pillowcases calendar water stethoscope')}
def sheet(s):
    nx, ny, names = SHEETS[s]; im = cut(Image.open(f'{RAW}/{s}.png')); W, H = im.size
    for i, n in enumerate(names.split()):
        if n == '-': continue
        x, y = i % nx, i // nx; trim(clean(im.crop((x * W // nx, y * H // ny, (x + 1) * W // nx, (y + 1) * H // ny)), False)).save(f'{OUT}/{n}.png')
if __name__ == '__main__':
    from multiprocessing import Pool
    with Pool(4) as p:
        a = p.map_async(single, ['statue-sunglasses', 'iceberg', 'statue-toothpaste', 'statue-doctor', 'statue-shiny', 'statue-shower', 'statue-sweatband'], 1); b = p.map_async(sheet, list(SHEETS), 1); a.get(); b.get()
