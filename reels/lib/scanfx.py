# Scan and X-ray effects for the Python-drawn reels (Pillow + numpy), shared by every reel that draws its frames in
# Python. Same look as the mouth X-ray in page/xray.js (reel 016, the owner's favourite): a dark navy window, a faint
# cyan grid, a glowing cyan ring, and the part that matters drawn inside it.
#
# What's here, all in frame pixels (1080 x 1920):
#   xray_of(img)            the whole picture as a neon X-ray: navy, its edges glowing cyan, scan lines. Make it once
#                           per picture, then zoom it with the same camera as the picture.
#   grade(img)              darker, punchier picture with a cool shadow tint, so cyan pops (016's grade).
#   sweep(img, xr, pos)     a scanner bar that wipes across; the X-ray shows on the side it has passed.
#   lens(img, xr, c, r, p)  a round X-ray window (opens with a spring), radar beam turning inside, tick ring, an
#                           optional yellow progress arc (a hold timer), and a callback to draw anatomy inside.
#   muscle(d, pts, w, k)    a muscle as a fibered band along a centre line; k 0..1 contracts it (shorter, thicker,
#                           hotter red). Call it inside a lens callback or on any layer.
#   landmarks(img, pts, t)  face points that pop in one after another and join into a mesh.
#   readout(img, xy, text)  a small monospace HUD line that types itself.
#
# Use: sys.path.insert(0, "<reels>/lib"); import scanfx as fx. See reels/021-five-exercises/reel.py for every effect
# in use.
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1080, 1920
CYAN, YELLOW, RED, WHITE, NAVY = (62, 216, 228), (255, 210, 51), (255, 90, 79), (240, 252, 255), (6, 18, 38)
MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"
_fonts = {}

def clamp(v, a=0.0, b=1.0): return max(a, min(b, v))
def ease_out(p): p = clamp(p); return 1 - (1 - p) ** 3
def ease_back(p):
    p = clamp(p); s = 1.7
    return 1 + (s + 1) * (p - 1) ** 3 + s * (p - 1) ** 2

def font(size, path=MONO):
    key = (path, size)
    if key not in _fonts: _fonts[key] = ImageFont.truetype(path, size)
    return _fonts[key]

# ---------- whole-picture looks ----------
def grade(img, contrast=1.18, lift=-14, cool=10):
    # Contrast around the middle, a little darker, shadows pushed toward teal: the cyan marks read better on it.
    a = np.asarray(img.convert("RGB")).astype(np.float32)
    a = (a - 128) * contrast + 128 + lift
    shadow = np.clip((140 - a.mean(axis=2, keepdims=True)) / 140, 0, 1)
    a += shadow * np.array([-cool, cool * 0.3, cool])
    out = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGB").convert("RGBA")
    return out

def xray_of(img):
    # The picture as a scanner sees it: soft tissue as faint navy-to-cyan, every edge lit up, a bloom around the
    # edges and fine horizontal scan lines. Colour map: navy -> cyan -> near white.
    g = img.convert("L")
    soft = np.asarray(g.filter(ImageFilter.GaussianBlur(2))).astype(np.float32) / 255
    edges = np.asarray(g.filter(ImageFilter.GaussianBlur(1.6)).filter(ImageFilter.FIND_EDGES)).astype(np.float32) / 255
    edges = np.clip(edges * 5.5, 0, 1)
    bloom = np.asarray(Image.fromarray((edges * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(7))).astype(np.float32) / 255
    v = np.clip(0.02 + 0.13 * soft + 0.95 * edges + 0.75 * bloom, 0, 1)
    navy, cyan, white = np.array(NAVY, np.float32), np.array(CYAN, np.float32), np.array(WHITE, np.float32)
    lo = (np.clip(v / 0.65, 0, 1) ** 1.4)[..., None]
    hi = np.clip((v - 0.6) / 0.4, 0, 1)[..., None]
    rgb = navy + (cyan - navy) * lo
    rgb = rgb + (white - rgb) * hi
    rgb[1::4] *= 0.78  # scan lines
    return Image.fromarray(rgb.astype(np.uint8), "RGB").convert("RGBA")

# ---------- the sweep ----------
def sweep(img, xr, pos, axis="y", forward=True, alpha=1.0, trail=220, seed=0):
    # A scanner bar at pos (y for axis "y", x for "x"). The X-ray xr shows on the side the bar has already passed
    # (before pos when forward). A bright core, a wide glow, a cyan trail fading behind it and sparks on the bar.
    out = img.copy()
    n = H if axis == "y" else W
    p = int(round(pos))
    a0, a1 = (0, clamp(p, 0, n)) if forward else (clamp(p, 0, n), n)
    if a1 > a0:
        box = (0, a0, W, a1) if axis == "y" else (a0, 0, a1, H)
        out.paste(xr.crop(box), box[:2])
    over = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(over)
    sign = -1 if forward else 1
    for i in range(0, trail, 6):  # the trail: cyan, fading away from the bar
        a = int(70 * (1 - i / trail) ** 2 * alpha)
        q = p + sign * i
        d.rectangle(_band(axis, q, q + 6), fill=CYAN + (a,))
    for w, a in [(34, 50), (18, 90), (8, 170)]:
        d.rectangle(_band(axis, p - w, p + w), fill=CYAN + (int(a * alpha),))
    d.rectangle(_band(axis, p - 3, p + 3), fill=WHITE + (int(255 * alpha),))
    rnd = random.Random(seed + p)
    for _ in range(26):  # sparks riding the bar
        u = rnd.uniform(0, W if axis == "y" else H)
        off = rnd.uniform(-14, 14)
        s = rnd.uniform(2, 6)
        x, y = (u, p + off) if axis == "y" else (p + off, u)
        d.ellipse([x - s, y - s, x + s, y + s], fill=WHITE + (int(rnd.uniform(120, 255) * alpha),))
    out.alpha_composite(over)
    return out

def _band(axis, a, b):
    a, b = min(a, b), max(a, b)
    return [0, a, W, b] if axis == "y" else [a, 0, b, H]

# ---------- the lens ----------
def lens(img, xr, center, r, p, t, inside=None, progress=0.0, ring=CYAN, label=None, beam=True, grid=True, ss=2):
    # A round X-ray window at center (frame px), radius r, opening with a spring over p 0..1. t (seconds) turns the
    # radar beam and the tick ring. inside(d, T, s) draws anatomy: T maps frame px to the tile, s scales widths.
    # progress 0..1 draws a yellow arc round the ring (a hold timer). Drawn at ss x size, then scaled down, so the
    # rings are smooth.
    k = ease_back(p)
    if k <= 0.02: return img
    rr = r * k
    cx, cy = center
    pad = 70
    x0, y0 = int(cx - rr - pad), int(cy - rr - pad)
    size = int(2 * (rr + pad))
    S = size * ss
    T = lambda x, y: ((x - x0) * ss, (y - y0) * ss)
    # Inside: the X-ray of this spot, the grid, the beam and the anatomy, clipped to the circle.
    tile = xr.crop((x0, y0, x0 + size, y0 + size)).resize((S, S), Image.BILINEAR)
    d = ImageDraw.Draw(tile, "RGBA")
    tc = S / 2
    R = rr * ss
    if grid:
        step = int(26 * ss)
        for g in range(int(tc - R), int(tc + R), step):
            d.line([(g, 0), (g, S)], fill=CYAN + (28,), width=ss)
            d.line([(0, g), (S, g)], fill=CYAN + (28,), width=ss)
    if beam:
        ang = t * 200 % 360
        for i in range(14):  # a radar wedge, brightest at its leading edge
            d.pieslice([tc - R, tc - R, tc + R, tc + R], ang - (i + 1) * 3, ang - i * 3, fill=CYAN + (int(60 * (1 - i / 14)),))
        e = math.radians(ang)
        d.line([(tc, tc), (tc + math.cos(e) * R, tc + math.sin(e) * R)], fill=WHITE + (150,), width=2 * ss)
    if inside:
        layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
        inside(ImageDraw.Draw(layer, "RGBA"), T, ss)
        halo = layer.filter(ImageFilter.GaussianBlur(9 * ss))
        tile.alpha_composite(halo); tile.alpha_composite(layer)
    mask = Image.new("L", (S, S), 0)
    ImageDraw.Draw(mask).ellipse([tc - R, tc - R, tc + R, tc + R], fill=255)
    clip = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    clip.paste(tile, (0, 0), mask)
    # The ring: glow, a thick ring, a thin outer ring with ticks that turn, the yellow progress arc, a label.
    rl = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    rd = ImageDraw.Draw(rl, "RGBA")
    rd.ellipse([tc - R, tc - R, tc + R, tc + R], outline=ring + (255,), width=int(7 * ss))
    R2 = R + 16 * ss
    rd.ellipse([tc - R2, tc - R2, tc + R2, tc + R2], outline=ring + (120,), width=int(2 * ss))
    for i in range(36):
        a = math.radians(i * 10 - t * 40)
        ln = (14 if i % 3 == 0 else 7) * ss
        rd.line([(tc + math.cos(a) * R2, tc + math.sin(a) * R2), (tc + math.cos(a) * (R2 + ln), tc + math.sin(a) * (R2 + ln))],
                fill=ring + (200,), width=int(2 * ss))
    if progress > 0:
        R3 = R + 34 * ss
        rd.arc([tc - R3, tc - R3, tc + R3, tc + R3], -90, -90 + 360 * clamp(progress), fill=YELLOW + (255,), width=int(10 * ss))
    glowl = rl.filter(ImageFilter.GaussianBlur(10 * ss))
    final = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    shadow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).ellipse([tc - R - 8 * ss, tc - R - 8 * ss, tc + R + 8 * ss, tc + R + 8 * ss], fill=(0, 4, 12, 150))
    final.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(14 * ss)))
    final.alpha_composite(clip)
    final.alpha_composite(glowl); final.alpha_composite(glowl); final.alpha_composite(rl)
    final = final.resize((size, size), Image.LANCZOS)
    if p < 1:  # fade in with the spring
        final.putalpha(final.getchannel("A").point(lambda v: int(v * clamp(p * 2))))
    out = img.copy()
    out.alpha_composite(final, (x0, y0)) if x0 >= 0 and y0 >= 0 else out.paste(final, (x0, y0), final)
    if label and p > 0.5:
        tag(out, (cx, cy - rr - 58), label, ring)
    return out

def tag(img, xy, text, color=CYAN, size=30):
    # A small dark pill with monospace text, centred on xy: the lens's label.
    d = ImageDraw.Draw(img, "RGBA")
    f = font(size)
    w = d.textlength(text, font=f)
    x, y = xy
    d.rounded_rectangle([x - w / 2 - 16, y - size * 0.75, x + w / 2 + 16, y + size * 0.75], radius=12,
                        fill=(4, 12, 24, 230), outline=color + (255,), width=3)
    d.text((x, y), text, font=f, fill=color, anchor="mm")

# ---------- anatomy ----------
def smooth(pts, n=6):
    # A Catmull-Rom curve through pts with n points per span: soft outlines from a few hand-placed points.
    if len(pts) < 3: return list(pts)
    P = [pts[0]] + list(pts) + [pts[-1]]
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for j in range(n):
            u = j / n
            out.append(tuple(0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u * u
                                    + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u ** 3) for k in (0, 1)))
    out.append(tuple(pts[-1]))
    return out

def _resample(vals, m):
    # Linear resample of a list of numbers to m values.
    if len(vals) == m: return list(vals)
    out = []
    for i in range(m):
        f = i * (len(vals) - 1) / (m - 1)
        a = int(f); b = min(len(vals) - 1, a + 1)
        out.append(vals[a] + (vals[b] - vals[a]) * (f - a))
    return out

def muscle(d, pts, widths, k=0.0, T=lambda x, y: (x, y), s=1, fibers=7, alpha=1.0, hot=None, taper=0.45):
    # A muscle along the centre line pts (frame px, or tile px with T) with a width at each point. Its ends taper
    # (taper 0..1, the width left at the tips) so it reads as a muscle belly. k 0..1 contracts it: about 10%
    # shorter toward its middle, 35% thicker and hotter. Fibers run along it, a light streak down the middle.
    c0 = smooth([T(*p) for p in pts], 8)
    n = len(c0)
    ws0 = _resample(widths, n)
    mx = sum(p[0] for p in c0) / n; my = sum(p[1] for p in c0) / n
    c = [(mx + (x - mx) * (1 - 0.10 * k), my + (y - my) * (1 - 0.10 * k)) for x, y in c0]
    ws = []
    for i, w in enumerate(ws0):
        f = i / (n - 1)
        bell = taper + (1 - taper) * math.sin(math.pi * f) ** 0.7  # spindle shape
        ws.append(w * bell * (1 + 0.35 * k))
    norms = []
    for i in range(n):
        ax, ay = c[max(0, i - 1)]; bx, by = c[min(n - 1, i + 1)]
        dx, dy = bx - ax, by - ay
        L = math.hypot(dx, dy) or 1
        norms.append((-dy / L, dx / L))
    def side(f):  # a line along the muscle at f -1..1 across it
        return [(c[i][0] + norms[i][0] * ws[i] / 2 * f, c[i][1] + norms[i][1] * ws[i] / 2 * f) for i in range(n)]
    base = hot if hot else (int(175 + 70 * k), int(30 + 40 * k), int(45 + 15 * k))
    a = int(215 * alpha)
    d.polygon(side(-1) + side(1)[::-1], fill=base + (a,))
    d.polygon(side(-0.45) + side(0.45)[::-1], fill=(min(255, base[0] + 40), base[1] + 35, base[2] + 30, int(120 * alpha)))
    for j in range(fibers):
        f = -0.8 + 1.6 * j / (fibers - 1)
        d.line(side(f), fill=(255, int(150 + 60 * k), int(140 + 40 * k), int(200 * alpha)), width=max(1, int(2 * s)), joint="curve")
    edge = (255, 225, 215, int(255 * alpha))
    d.line(side(-1) + side(1)[::-1] + [side(-1)[0]], fill=edge, width=max(1, int(3 * s)), joint="curve")

def landmarks(img, pts, t, at=0.0, gap=0.025, links=3, color=CYAN, alpha=1.0, times=None):
    # Points pop in one by one from `at` (gap s apart), or each at its own time in `times` (say, when a sweep
    # passes it), and each joins its nearest `links` neighbours: a face mesh.
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer, "RGBA")
    when = times if times is not None else [at + i * gap for i in range(len(pts))]
    shown = [i for i in range(len(pts)) if t >= when[i]]
    for i in shown:
        x, y = pts[i]
        near = sorted((math.dist(pts[i], pts[j]), j) for j in shown if j != i)[:links]
        for _, j in near:
            d.line([pts[i], pts[j]], fill=color + (int(120 * alpha),), width=2)
    for i in shown:
        x, y = pts[i]
        pop = ease_back((t - when[i]) / 0.15)
        r = 7 * pop
        d.ellipse([x - r, y - r, x + r, y + r], fill=WHITE + (int(255 * alpha),), outline=color + (int(255 * alpha),), width=3)
    halo = layer.filter(ImageFilter.GaussianBlur(6))
    img.alpha_composite(halo); img.alpha_composite(layer)

def readout(img, xy, text, t, at, color=CYAN, size=34, cps=28):
    # A HUD line that types itself from `at`, with a blinking block cursor.
    if t < at: return
    n = int((t - at) * cps)
    s = text[:n]
    d = ImageDraw.Draw(img, "RGBA")
    f = font(size)
    x, y = xy
    d.text((x, y), s, font=f, fill=color + (255,), stroke_width=3, stroke_fill=(2, 6, 14))
    if int(t * 4) % 2 == 0 or n < len(text):
        cx = x + d.textlength(s, font=f) + 4
        d.rectangle([cx, y + 4, cx + size * 0.55, y + size], fill=color + (220,))
