# Reel 021 "5 looksmax face exercises, ranked": draws every frame in Pillow and pipes them to ffmpeg.
# Same look as reels/page/explain.js (Anton captions with one yellow keyword, cyan scan, label chips, App Store card),
# redrawn in Python because this session has no Chrome for render.mjs.
# Usage: python3 -I reel.py <reels_dir> <art_dir> <out_dir> [--stills]
import math, random, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

REELS, ART, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
sys.path.insert(0, f"{REELS}/lib")
import scanfx as fx  # the shared scan and X-ray look
STILLS = "--stills" in sys.argv
W, H, FPS = 1080, 1920, 30
CYAN, YELLOW, RED, INK = (62, 216, 228), (255, 210, 51), (255, 90, 79), (11, 13, 16)
ANTON = f"{REELS}/assets/Anton-Regular.ttf"
UI_B, UI_M = "/usr/share/fonts/opentype/inter/Inter-Bold.otf", "/usr/share/fonts/opentype/inter/Inter-Medium.otf"
_fonts = {}
def font(size, path=ANTON):
    # Cache fonts: loading a TTF per frame is slow.
    key = (path, size)
    if key not in _fonts:
        _fonts[key] = ImageFont.truetype(path, size)
    return _fonts[key]

clamp = lambda x, a=0.0, b=1.0: max(a, min(b, x))
ease_out = lambda x: 1 - (1 - clamp(x)) ** 3
def ease_back(x):
    # Overshoots a little then settles: the "pop" of chips and badges.
    x = clamp(x); c = 1.70158
    return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2

# ---------- timeline (seconds) ----------
END = 23.0
SECTIONS = [  # (start, end, key)
    (0.0, 2.0, "hook"), (2.0, 5.6, "mewing"), (5.6, 9.2, "fish"), (9.2, 12.8, "lift"),
    (12.8, 16.4, "clench"), (16.4, 20.0, "tuck"), (20.0, END, "card"),
]
# Captions: (start, end, [(word, keyword?)]). 2-3 words, one keyword yellow, like explain.js.
CAPS = [
    (2.25, 3.05, [("TONGUE", 0), ("UP,", 1)]),
    (3.05, 3.85, [("LIPS", 0), ("CLOSED", 1)]),
    (3.85, 4.75, [("TRAINS", 0), ("HOW", 0), ("IT", 0), ("RESTS", 1)]),
    (4.75, 5.6, [("WON'T", 0), ("MOVE", 0), ("BONE", 1)]),
    (5.85, 6.8, [("SUCK", 0), ("CHEEKS", 0), ("IN", 1)]),
    (6.8, 8.1, [("WORKS", 0), ("YOUR", 0), ("CHEEKS", 1)]),
    (8.1, 9.2, [("HOLD", 0), ("5", 1)]),
    (9.45, 10.3, [("LOOK", 0), ("UP", 1)]),
    (10.3, 11.2, [("LOWER", 0), ("LIP", 0), ("OVER", 1)]),
    (11.2, 12.8, [("TRAINS", 0), ("UNDER", 0), ("THE", 0), ("JAW", 1)]),
    (13.05, 13.95, [("HALF", 1), ("STRENGTH", 0)]),
    (13.95, 15.1, [("HITS", 0), ("THE", 0), ("MASSETER", 1)]),
    (15.1, 16.4, [("CLICKS?", 0), ("SKIP", 1), ("IT", 1)]),
    (16.65, 17.55, [("CHIN", 0), ("BACK", 1)]),
    (17.55, 18.75, [("EARS", 0), ("OVER", 0), ("SHOULDERS", 1)]),
    (18.75, 20.0, [("JAW", 0), ("ANGLE", 0), ("SHOWS", 1)]),
    (20.35, END, [("REAL", 0), ("REPS,", 0), ("NO", 0), ("GADGETS", 1)]),
]
NUMBERS = {"mewing": ("5", "MEWING"), "fish": ("4", "FISH FACE"), "lift": ("3", "CHIN LIFT"),
           "clench": ("2", "JAW CLENCH"), "tuck": ("1", "CHIN TUCK")}

# ---------- pictures, fitted to cover 1080x1920 ----------
def cover(path):
    # Scale to cover the frame (crop the overflow evenly); returns the image and the picture->frame mapping.
    im = Image.open(path).convert("RGBA")
    s = max(W / im.width, H / im.height)
    nw, nh = round(im.width * s), round(im.height * s)
    im = im.resize((nw, nh), Image.LANCZOS)
    ox, oy = (nw - W) // 2, (nh - H) // 2
    im = im.crop((ox, oy, ox + W, oy + H))
    return im, (lambda x, y: (x * s - ox, y * s - oy))

FRONT, PF = cover(f"{REELS}/019-jawline/art/01-front.png")
FISH, PFISH = cover(f"{ART}/03-fish-face.png")
LIFT, PLIFT = cover(f"{ART}/04-chin-lift.png")
PROFILE, PPRO = cover(f"{REELS}/014-phone-neck/art/01-straight.png")
ICON = Image.open(f"{REELS}/assets/icon.png").convert("RGBA")

# ---------- drawing helpers ----------
def glow(draw_fn, blur=12):
    # Shapes on a clear layer plus a blurred copy under them: the neon look of the scan marks.
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw_fn(ImageDraw.Draw(layer))
    halo = layer.filter(ImageFilter.GaussianBlur(blur))
    return Image.alpha_composite(Image.alpha_composite(halo, halo), layer)

def fade(layer, a):
    # Multiplies a layer's alpha by a (0-1); cheap enough per frame.
    if a >= 0.999: return layer
    out = layer.copy()
    out.putalpha(layer.getchannel("A").point(lambda v: int(v * clamp(a))))
    return out

def zoom(img, t0, t, z0=1.0, z1=1.06, fx=540, fy=900):
    # Slow push-in over the section (Ken Burns), centred on (fx, fy), so stills feel alive.
    z = z0 + (z1 - z0) * ease_out((t - t0) / 3.6)
    if abs(z - 1) < 1e-3: return img.copy()
    w, h = W / z, H / z
    x0, y0 = clamp(fx - w / 2, 0, W - w), clamp(fy - h / 2, 0, H - h)
    return img.resize((W, H), Image.BILINEAR, box=(x0, y0, x0 + w, y0 + h))

def map_zoom(pt, t0, t, z0=1.0, z1=1.06, fx=540, fy=900):
    # Where a frame point lands after zoom(): keeps overlays glued to the face while the camera pushes in.
    z = z0 + (z1 - z0) * ease_out((t - t0) / 3.6)
    w, h = W / z, H / z
    x0, y0 = clamp(fx - w / 2, 0, W - w), clamp(fy - h / 2, 0, H - h)
    return ((pt[0] - x0) * z, (pt[1] - y0) * z)

def scan_line(img, y, alpha=1.0):
    # The bright cyan bar of the scan with a soft glow, plus a faint blue tint above it (already scanned).
    over = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(over)
    if y > 0: d.rectangle([0, 0, W, y], fill=(10, 60, 110, int(45 * alpha)))
    if y < -30: return Image.alpha_composite(img, over)
    for i, a in [(26, 40), (14, 80), (6, 160)]:
        d.rectangle([0, y - i, W, y + i], fill=CYAN + (int(a * alpha),))
    d.rectangle([0, y - 3, W, y + 3], fill=(235, 253, 255, int(255 * alpha)))
    return Image.alpha_composite(img, over)

def brackets(d, box, color=CYAN, ln=70, w=8, a=255):
    x0, y0, x1, y1 = box
    for cx, cy, sx, sy in [(x0, y0, 1, 1), (x1, y0, -1, 1), (x0, y1, 1, -1), (x1, y1, -1, -1)]:
        d.line([(cx, cy), (cx + sx * ln, cy)], fill=color + (a,), width=w)
        d.line([(cx, cy), (cx, cy + sy * ln)], fill=color + (a,), width=w)

def chip(img, xy, text, t, at, color=CYAN, size=46):
    # A label chip that pops in at `at` and types its text, like explain.js's chips.
    p = (t - at) / 0.35
    if p <= 0: return
    n = max(1, int(len(text) * clamp(p * 1.4)))
    f = font(size)
    d = ImageDraw.Draw(img, "RGBA")
    tw = d.textlength(text, font=f)
    x, y = xy
    k = ease_back(p)
    pad = 22
    w, h = (tw + pad * 2) * k, (size + 26)
    d.rounded_rectangle([x, y, x + max(w, 20), y + h], radius=18, fill=(12, 18, 28, 225), outline=color, width=4)
    if k > 0.6:
        d.text((x + pad, y + 8), text[:n], font=f, fill=(255, 255, 255))

def dot(d, pt, r=12, color=CYAN, a=255, w=5):
    x, y = pt
    d.ellipse([x - r, y - r, x + r, y + r], outline=color + (a,), width=w)

def caption(img, t):
    # The caption that is on at t: pops in (scale), white Anton with black stroke, keyword yellow.
    for a, b, words in CAPS:
        if a <= t < b:
            p = (t - a) / 0.12
            size = int(104 * (0.85 + 0.15 * ease_back(p)))
            f = font(size)
            d = ImageDraw.Draw(img)
            total = sum(d.textlength(w + " ", font=f) for w, _ in words) - d.textlength(" ", font=f)
            if total > W - 80:  # long lines shrink to fit
                f = font(int(size * (W - 80) / total)); total = W - 80
            x = (W - total) / 2
            for w, hi in words:
                d.text((x, 1540), w, font=f, fill=YELLOW if hi else (255, 255, 255), stroke_width=8, stroke_fill=INK)
                x += d.textlength(w + " ", font=f)

def big_words(img, text, t, at, y=330, size=118, box=YELLOW, color=INK):
    # Big title in a tilted-free yellow box that slams in at `at` (scale 1.35 -> 1 with a tiny shake).
    p = (t - at) / 0.18
    if p <= 0: return
    k = 1.35 - 0.35 * ease_out(p)
    shake = (math.sin((t - at) * 90) * 8 * (1 - clamp(p))) if p < 1 else 0
    f = font(size)
    tmp = ImageDraw.Draw(img)
    tw = tmp.textlength(text, font=f)
    bw, bh = int(tw + 60), int(size * 1.28)
    tile = Image.new("RGBA", (bw, bh), (0, 0, 0, 0))
    td = ImageDraw.Draw(tile)
    td.rounded_rectangle([0, 0, bw - 1, bh - 1], radius=18, fill=box + (255,))
    td.text((30, int(size * 0.06)), text, font=f, fill=color)
    tile = tile.resize((max(1, int(bw * k)), max(1, int(bh * k))), Image.BILINEAR)
    img.alpha_composite(tile, (int(540 - tile.width / 2 + shake), int(y - tile.height / 2)))

def badge(img, n, t, at):
    # The rank number: yellow disc with a dark ring, top left, slammed in.
    p = (t - at) / 0.2
    if p <= 0: return
    k = ease_back(p)
    r = int(78 * k)
    if r < 4: return
    d = ImageDraw.Draw(img, "RGBA")
    cx, cy = 120, 330
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=YELLOW + (255,), outline=INK + (255,), width=9)
    f = font(int(118 * k))
    d.text((cx, cy + 4), n, font=f, fill=INK, anchor="mm")

def app_tag(img):
    # Small FaceRep mark top right on every exercise: the real icon + name.
    ic = ICON.resize((84, 84), Image.LANCZOS)
    m = Image.new("L", (84, 84), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, 83, 83], radius=19, fill=255)
    img.paste(ic, (W - 84 - 330, 120), m)
    ImageDraw.Draw(img).text((W - 330 + 18, 136), "FACEREP", font=font(54), fill=(255, 255, 255), stroke_width=5, stroke_fill=INK)

def flash(img, t, at, dur=0.09):
    # White flash on a cut.
    if 0 <= t - at < dur:
        a = int(200 * (1 - (t - at) / dur))
        img.alpha_composite(Image.new("RGBA", (W, H), (255, 255, 255, a)))

def vignette():
    v = Image.new("L", (W, H), 0)
    ImageDraw.Draw(v).ellipse([-300, -200, W + 300, H + 200], fill=255)
    v = v.filter(ImageFilter.GaussianBlur(160))
    dark = Image.new("RGBA", (W, H), (3, 5, 9, 150))
    dark.putalpha(v.point(lambda x: int((255 - x) * 0.55)))
    return dark
VIG = vignette()

# ---------- the scan look (reels/lib/scanfx.py): graded pictures and their X-rays, made once ----------
def looks(img):
    return fx.grade(img), fx.xray_of(img)
FRONT_G, FRONT_X = looks(FRONT)
FISH_G, FISH_X = looks(FISH)
LIFT_G, LIFT_X = looks(LIFT)
PRO_G, PRO_X = looks(PROFILE)

def cam(base, xr, pmap, t0, t, z0, z1, fx_, fy_):
    # One camera for a picture and its X-ray, so the X-ray lines up under the lens; P maps picture px to frame px.
    img, x = zoom(base, t0, t, z0, z1, fx_, fy_), zoom(xr, t0, t, z0, z1, fx_, fy_)
    P = lambda a, b: map_zoom(pmap(a, b), t0, t, z0, z1, fx_, fy_)
    return img, x, P

def scale_of(t0, t, z0, z1, s):
    # Picture px to frame px at time t (cover scale s times the zoom): for radii and widths.
    return s * (z0 + (z1 - z0) * ease_out((t - t0) / 3.6))

def glow_layer(draw_fn, blur=10):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw_fn(ImageDraw.Draw(layer, "RGBA"))
    out = layer.filter(ImageFilter.GaussianBlur(blur))
    out.alpha_composite(layer)
    return out

# Muscles on the front picture (019's 01-front.png, picture px): centre lines and widths, left then right.
MASSETER = [([(226, 700), (214, 790), (206, 885)], [58, 74, 62]), ([(642, 700), (654, 790), (662, 885)], [58, 74, 62])]
BUCC_FRONT = [([(336, 832), (282, 820), (230, 812)], [30, 38, 34]), ([(530, 832), (584, 820), (636, 812)], [30, 38, 34])]
FRONT_LM = [(290, 565), (350, 568), (515, 568), (580, 565), (300, 515), (565, 515), (435, 470), (435, 640), (435, 705),
            (392, 742), (480, 742), (335, 832), (530, 832), (435, 805), (435, 866), (435, 1015), (195, 830), (300, 950),
            (565, 950), (670, 830), (215, 670), (655, 670), (370, 925), (500, 925)]
# The fish face (03-fish-face.png): the buccinator, from the mouth corner back into the hollow of each cheek.
BUCC_FISH = [([(352, 806), (300, 800), (250, 795), (205, 800)], [30, 40, 44, 36]),
             ([(428, 806), (480, 800), (530, 795), (575, 800)], [30, 40, 44, 36])]
# The chin lift (04-chin-lift.png): the platysma, two sheets from under the jaw down to the collarbone.
PLATYSMA = [([(590, 758), (556, 860), (515, 960), (478, 1045)], [62, 74, 84, 92]),
            ([(478, 748), (446, 852), (404, 952), (356, 1030)], [54, 64, 72, 80])]
# The mouth X-ray on the profile (014's 01-straight.png), the same points as page/xray.js.
ROOF = [(548, 553), (530, 542), (506, 534), (476, 531), (446, 535), (419, 543), (396, 555)]
TOP_TEETH, LOW_TEETH = (546, 545), (544, 569)
TONGUE_LOW = [(540, 581), (528, 575), (506, 572), (478, 571), (450, 574), (423, 580), (398, 588)]
TONGUE_UP = [(545, 556), (531, 548), (507, 540), (477, 537), (447, 541), (420, 548), (397, 559)]
UNDER = [(390, 630), (430, 612), (465, 608), (498, 605), (523, 597), (539, 588)]
EAR, SHOULDER, C7 = (300, 478), (300, 873), (262, 782)

def mix(a, b, k): return a + (b - a) * k
def tongue_top(tip, body):
    return [(mix(x, TONGUE_UP[i][0], mix(tip, body, min(1, i / 2))), mix(y, TONGUE_UP[i][1], mix(tip, body, min(1, i / 2))))
            for i, (x, y) in enumerate(TONGUE_LOW)]

# ---------- sections ----------
def sec_hook(t):
    # The cover: the scanner bar already halfway down his face, X-ray above it, then it runs to the bottom, the
    # landmarks join up as it passes them, and the five worked muscles light up red one after another.
    img, xr, P = cam(FRONT_G, FRONT_X, PF, 0, t, 1.0, 1.05, 540, 950)
    y0, y1 = 820, 2000
    pos = y0 + (y1 - y0) * ease_out(t / 0.95)
    img = fx.sweep(img, xr, pos, alpha=1 - clamp((t - 0.9) / 0.2))
    pts = [P(*p) for p in FRONT_LM]
    # When the bar passes each point (the inverse of the bar's motion); points already above it start shown.
    times = []
    for _, y in pts:
        f = clamp((y - y0) / (y1 - y0))
        times.append(-1 if y < y0 else 0.95 * (1 - (1 - f) ** (1 / 3)))
    fx.landmarks(img, pts, t, times=times, alpha=0.9)
    s = scale_of(0, t, 1.0, 1.05, 1.25)
    groups = [MASSETER, BUCC_FRONT]
    def draw(d):
        for gi, g in enumerate(groups):
            for line, widths in g:
                at = 0.75 + 0.18 * gi
                a = clamp((t - at) / 0.12)
                if a <= 0: continue
                k = 0.5 + 0.5 * math.sin((t - at) * 14)
                fx.muscle(d, [P(*p) for p in line], [w * s for w in widths], k=k, s=1, alpha=a)
    img.alpha_composite(glow_layer(draw, 12))
    img.alpha_composite(VIG)
    pct = int(100 * clamp(t / 0.95))
    fx.readout(img, (70, 1450), f"SCANNING FACE {pct:3d}%" if t < 1.05 else "5 MOVES FOUND", t, -1.0, size=40, cps=60)
    big_words(img, "5 LOOKSMAX", t, -0.3, y=300, size=130)  # already in place on the first frame (the cover)
    big_words(img, "FACE EXERCISES", t, -0.3, y=470, size=104, box=(255, 255, 255))
    chip(img, (380, 1560), "RANKED", t, 0.75, color=YELLOW, size=80)
    return img

def sec_mewing(t):
    # The tongue-check X-ray (016's look): close on his profile, the window over his mouth, the tongue low and red,
    # then the tip and the whole tongue rise flat to the roof of the mouth and turn cyan; the back part glows.
    t0 = 2.0; lt = t - t0
    img, xr, P = cam(PRO_G, PRO_X, PPRO, t0, t, 1.22, 1.34, 700, 860)
    s = scale_of(t0, t, 1.22, 1.34, 1.5)
    tip = ease_out((lt - 0.55) / 0.45)
    body = ease_out((lt - 0.9) / 0.6)
    back = clamp((lt - 1.7) / 0.3) * (0.6 + 0.4 * math.sin((lt - 1.7) * 9))
    def inside(d, T, ss):
        Q = lambda a, b: T(*P(a, b))
        w = s * ss
        top = fx.smooth([Q(*p) for p in tongue_top(tip, body)], 6)
        under = fx.smooth([Q(*p) for p in UNDER], 6)
        up = min(tip, body)
        d.polygon(top + under, fill=(235, int(mix(95, 120, up)), int(mix(120, 140, up)), 225))
        mid = [(x, y + 14 * w) for x, y in top]  # a lighter band under the edge: the tongue's upper surface
        d.line(mid, fill=(255, 170, 185, 150), width=int(10 * w), joint="curve")
        d.line(top, fill=(CYAN if up > 0.5 else RED) + (255,), width=int(7 * w), joint="curve")
        if back > 0:
            d.line(top[len(top) // 2:], fill=YELLOW + (int(255 * back),), width=int(12 * w), joint="curve")
        for (x, y), h in [(TOP_TEETH, 18), (LOW_TEETH, 17)]:
            a, b = Q(x, y), Q(x + 10, y + h)
            d.rounded_rectangle([a, b], radius=int(4 * w), fill=(240, 246, 255, 240))
        r = fx.smooth([Q(*p) for p in ROOF], 4)  # the roof of the mouth, dashed
        for i in range(len(r) - 1):
            if i % 3 != 2: d.line([r[i], r[i + 1]], fill=(255, 255, 255, 230), width=int(5 * w))
    c = P(494, 566)
    img = fx.lens(img, xr, c, 128 * s, clamp(lt / 0.4), t, inside=inside, label="X-RAY", ring=CYAN)
    img.alpha_composite(VIG)
    fx.readout(img, (70, 445), "TONGUE ▸ ROOF OF MOUTH" if lt > 1.0 else "TONGUE ▸ LOW", t, t0 + 0.4, size=36)
    if lt < 1.0: chip(img, (70, 1340), "TONGUE LOW", t, t0 + 0.35, color=RED)
    else: chip(img, (70, 1340), "TONGUE UP", t, t0 + 1.0, color=CYAN)
    return img

def sec_fish(t):
    # An X-ray lens on each cheek: the buccinator pulls in and stays in, a yellow ring counts the hold.
    t0 = 5.6; lt = t - t0
    img, xr, P = cam(FISH_G, FISH_X, PFISH, t0, t, 1.0, 1.07, 540, 1060)
    s = scale_of(t0, t, 1.0, 1.07, W / 768)
    hold = clamp((lt - 0.9) / 2.6)
    k = ease_out((lt - 0.35) / 0.4) * (0.85 + 0.15 * math.sin(lt * 20))
    for i, (line, widths) in enumerate(BUCC_FISH):
        def inside(d, T, ss, line=line, widths=widths):
            fx.muscle(d, [T(*P(*p)) for p in line], [w * s * ss for w in widths], k=k, s=ss)
        c = P(*((268, 800) if i == 0 else (512, 800)))
        img = fx.lens(img, xr, c, 88 * s, clamp((lt - 0.1 * i) / 0.4), t + i, inside=inside, progress=hold,
                      label="CHEEK MUSCLE" if i == 0 else None)
    img.alpha_composite(VIG)
    fx.readout(img, (70, 445), f"HOLD {min(5, int(hold * 5) + (1 if hold > 0 else 0))}/5" if lt > 0.9 else "BUCCINATOR", t, t0 + 0.4, size=36)
    return img

def sec_lift(t):
    # One big lens on the front of his neck: the platysma's two sheets tighten each time he pushes his lip over.
    t0 = 9.2; lt = t - t0
    img, xr, P = cam(LIFT_G, LIFT_X, PLIFT, t0, t, 1.0, 1.07, 640, 1150)
    s = scale_of(t0, t, 1.0, 1.07, W / 768)
    k = ease_out((lt - 0.9) / 0.3) * (0.55 + 0.45 * math.sin((lt - 0.9) * 7))
    def inside(d, T, ss):
        for line, widths in PLATYSMA:
            fx.muscle(d, [T(*P(*p)) for p in line], [w * s * ss for w in widths], k=max(0, k), s=ss, fibers=9)
    img = fx.lens(img, xr, P(512, 892), 158 * s, clamp(lt / 0.45), t, inside=inside, label="PLATYSMA")
    # Look up: an arrow by his face.
    a = int(255 * clamp((lt - 0.3) / 0.3))
    x, y = P(720, 470)
    d = ImageDraw.Draw(img, "RGBA")
    d.line([(x, y + 90), (x, y - 20)], fill=(255, 255, 255, a), width=9)
    d.polygon([(x, y - 56), (x - 24, y - 16), (x + 24, y - 16)], fill=(255, 255, 255, a))
    img.alpha_composite(VIG)
    fx.readout(img, (70, 445), "NECK ▸ UNDER THE JAW", t, t0 + 0.5, size=36)
    return img

def sec_clench(t):
    # A lens on each jaw corner: the masseters tighten at half strength, a meter that stops at 50%.
    t0 = 12.8; lt = t - t0
    img, xr, P = cam(FRONT_G, FRONT_X, PF, t0, t, 1.0, 1.07, 540, 1000)
    s = scale_of(t0, t, 1.0, 1.07, 1.25)
    k = 0.5 * ease_out((lt - 0.4) / 0.4) * (0.75 + 0.25 * math.sin((lt - 0.4) * 6))
    for i, (line, widths) in enumerate(MASSETER):
        def inside(d, T, ss, line=line, widths=widths):
            fx.muscle(d, [T(*P(*p)) for p in line], [w * s * ss for w in widths], k=k, s=ss)
        c = P(*((215, 792) if i == 0 else (653, 792)))
        img = fx.lens(img, xr, c, 100 * s, clamp((lt - 0.1 * i) / 0.4), t + i, inside=inside,
                      label="MASSETER" if i == 0 else None)
    if lt > 0.5:  # the strength meter, half full
        d = ImageDraw.Draw(img, "RGBA")
        x0, y0 = 960, 430
        d.rounded_rectangle([x0, y0, x0 + 50, y0 + 300], radius=22, fill=(4, 12, 24, 200), outline=(255, 255, 255, 255), width=5)
        f = clamp((lt - 0.5) / 0.6) * 0.5
        d.rounded_rectangle([x0 + 9, y0 + 291 - 282 * f, x0 + 41, y0 + 291], radius=15, fill=YELLOW + (255,))
        d.text((x0 + 25, y0 + 340), "50%", font=font(56), fill=YELLOW, anchor="mm", stroke_width=6, stroke_fill=INK)
    img.alpha_composite(VIG)
    fx.readout(img, (70, 445), "JAW ▸ HALF STRENGTH", t, t0 + 0.5, size=36)
    return img

def spine(d, T, base, ang, seg, s, color):
    # Seven neck vertebrae stacked up from C7 at base; ang (degrees) tips the stack forward, more toward the top.
    x, y = base
    heading = -90.0
    pts = []
    for i in range(7):
        heading += ang / 7
        h = math.radians(heading)
        nx, ny = x + math.cos(h) * seg, y + math.sin(h) * seg
        pts.append(((x + nx) / 2, (y + ny) / 2, heading))
        x, y = nx, ny
    for cx, cy, hd in pts:
        h = math.radians(hd + 90)  # across the neck
        u, v = (math.cos(h), math.sin(h)), (math.cos(math.radians(hd)), math.sin(math.radians(hd)))
        bw, bh = 19, 11  # half width across, half height along
        body = [(cx + u[0] * a * bw + v[0] * b * bh, cy + u[1] * a * bw + v[1] * b * bh) for a, b in [(-1, -1), (1, -1), (1, 1), (-1, 1)]]
        d.polygon([T(*p) for p in body], fill=color + (210,), outline=(255, 255, 255, 255), width=int(2 * s))
        sp = [(cx - u[0] * bw, cy - u[1] * bw), (cx - u[0] * (bw + 20) + v[0] * 6, cy - u[1] * (bw + 20) + v[1] * 6)]
        d.line([T(*p) for p in sp], fill=color + (230,), width=int(6 * s))
    return (x, y)

def sec_tuck(t):
    # A lens on his neck shows the neck bones tipped forward (red), then gliding back into a straight stack (cyan)
    # as he tucks his chin; then the ear-over-shoulder line and the jaw's angle.
    t0 = 16.4; lt = t - t0
    img, xr, P = cam(PRO_G, PRO_X, PPRO, t0, t, 1.0, 1.07, 600, 1000)
    s = scale_of(t0, t, 1.0, 1.07, 1.5)
    back = ease_out((lt - 0.6) / 0.9)
    ang = 34 * (1 - back)
    col = tuple(int(mix(a, b, back)) for a, b in zip(RED, CYAN))
    def inside(d, T, ss):
        def Q(a, b):
            fxp, fyp = P(a, b)
            return T(fxp, fyp)
        # Work in picture px: Q maps them; widths scale with s*ss.
        top = spine(d, Q, C7, ang, 31, s * ss, col)
        d.ellipse([Q(top[0] - 16, top[1] - 16), Q(top[0] + 16, top[1] + 16)], outline=(255, 255, 255, 230), width=int(4 * s * ss))
    img = fx.lens(img, xr, P(292, 668), 150 * s, clamp(lt / 0.45), t, inside=inside, label="NECK", ring=col)
    d = ImageDraw.Draw(img, "RGBA")
    ca = int(255 * clamp((lt - 1.5) / 0.4))
    if ca:
        layer = glow_layer(lambda g: (g.line([P(*EAR), P(*SHOULDER)], fill=CYAN + (ca,), width=9),
                                      [dot(g, P(*p), 20, CYAN, ca, 8) for p in (EAR, SHOULDER)]), 8)
        img.alpha_composite(layer)
    ja = int(255 * clamp((lt - 2.2) / 0.4))
    if ja:
        chin, angle, neck = P(565, 628), P(465, 670), P(427, 740)
        layer = glow_layer(lambda g: (g.line([chin, angle, neck], fill=CYAN + (ja,), width=9, joint="curve"),
                                      g.arc([angle[0] - 70, angle[1] - 70, angle[0] + 70, angle[1] + 70], -10, 122, fill=YELLOW + (ja,), width=8)), 8)
        img.alpha_composite(layer)
    img.alpha_composite(VIG)
    fx.readout(img, (70, 445), "NECK ▸ STACKED" if lt > 1.5 else "NECK ▸ TIPPED FORWARD", t, t0 + 0.4, size=36,
               color=CYAN if lt > 1.5 else RED)
    if lt < 1.5: chip(img, *[(560, 330 + 140)], "HEAD FORWARD", t, t0 + 0.3, color=RED)
    else: chip(img, (560, 470), "EARS OVER SHOULDERS", t, t0 + 1.5, color=CYAN, size=40)
    return img

def sec_card(t):
    lt = t - 20.0
    # Pale blue studio gradient (explain.js colours), the guy small behind, then the App Store card.
    top, bot = np.array([211, 223, 241]), np.array([180, 198, 227])
    g = (top + (bot - top) * np.linspace(0, 1, H)[:, None]).astype(np.uint8)
    img = Image.fromarray(np.repeat(g[:, None, :], W, axis=1), "RGB").convert("RGBA")
    face = FRONT.resize((int(W * 0.62), int(H * 0.62)), Image.LANCZOS)
    m = Image.new("L", face.size, 0)
    ImageDraw.Draw(m).ellipse([60, 180, face.width - 60, face.height - 120], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(40))
    img.paste(face, ((W - face.width) // 2, 230), m)
    d = ImageDraw.Draw(img, "RGBA")
    # Card.
    p = clamp(lt / 0.4)
    k = ease_back(p)
    cw, ch = 940, 200
    cx, cy = 540, 1330 + 60 * (1 - p)
    card = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    cd = ImageDraw.Draw(card)
    cd.rounded_rectangle([0, 0, cw - 1, ch - 1], radius=46, fill=(255, 255, 255, 255))
    ic = ICON.resize((132, 132), Image.LANCZOS)
    im = Image.new("L", (132, 132), 0)
    ImageDraw.Draw(im).rounded_rectangle([0, 0, 131, 131], radius=30, fill=255)
    card.paste(ic, (30, 34), im)
    cd.text((190, 52), "FaceRep: Looksmax Face Workout", font=font(38, UI_B), fill=(17, 19, 23))
    cd.text((190, 112), 'Search "FaceRep" on the App Store', font=font(29, UI_M), fill=(110, 115, 124))
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle([cx - cw / 2 + 10, cy - ch / 2 + 24, cx + cw / 2 - 10, cy + ch / 2 + 24], radius=46, fill=(20, 30, 60, int(70 * p)))
    img.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(24)))
    s = 0.94 + 0.06 * k
    card = card.resize((int(cw * s), int(ch * s)), Image.BILINEAR)
    card = fade(card, clamp(p * 1.6))
    img.alpha_composite(card, (int(cx - card.width / 2), int(cy - card.height / 2)))
    big_words(img, "ON THE APP STORE", t, 20.25, y=1130, size=96, box=INK, color=(255, 255, 255))
    return img


SEC_FN = {"hook": sec_hook, "mewing": sec_mewing, "fish": sec_fish, "lift": sec_lift, "clench": sec_clench,
          "tuck": sec_tuck, "card": sec_card}

def frame(t):
    for a, b, key in SECTIONS:
        if a <= t < b or (key == "card" and t >= a):
            break
    img = SEC_FN[key](t)
    if key in NUMBERS:
        n, title = NUMBERS[key]
        badge(img, n, t, a + 0.05)
        big_words(img, title, t, a + 0.12, y=330, size=112)
    caption(img, t)
    if key != "hook": flash(img, t, a)  # no flash on the cover frame
    return img.convert("RGB")

def frame_bytes(i):
    return frame(i / FPS).tobytes()

# ---------- sound: a phonk-style beat made in code, 120 BPM, with hits on each cut ----------
SR = 44100
def sound():
    n = int(END * SR)
    out = np.zeros(n)
    tt = np.arange(n) / SR
    beat = 0.5
    def add(at, sig):
        i = int(at * SR)
        j = min(n, i + len(sig))
        if i < n: out[i:j] += sig[: j - i]
    def kick():
        x = np.arange(int(0.35 * SR)) / SR
        f = 45 + 110 * np.exp(-x * 30)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 7) * 0.9
    def hat(open_=False):
        x = np.arange(int((0.12 if open_ else 0.04) * SR)) / SR
        rng = np.random.default_rng(1)
        s = rng.standard_normal(len(x))
        s = s - np.convolve(s, np.ones(4) / 4, "same")  # crude high-pass
        return s * np.exp(-x * (25 if open_ else 90)) * 0.18
    def cowbell(freq, dur=0.18):
        x = np.arange(int(dur * SR)) / SR
        s = np.sign(np.sin(2 * np.pi * freq * x)) * 0.5 + np.sign(np.sin(2 * np.pi * freq * 1.48 * x)) * 0.5
        return s * np.exp(-x * 14) * 0.12
    def bass(freq, dur):
        x = np.arange(int(dur * SR)) / SR
        return np.tanh(np.sin(2 * np.pi * freq * x) * 2.2) * np.exp(-x * 2.2) * 0.42
    def hit():
        x = np.arange(int(0.5 * SR)) / SR
        rng = np.random.default_rng(3)
        return (rng.standard_normal(len(x)) * np.exp(-x * 14) * 0.35 + np.sin(2 * np.pi * 55 * x) * np.exp(-x * 6) * 0.6)
    def whoosh():
        x = np.arange(int(0.35 * SR)) / SR
        rng = np.random.default_rng(5)
        env = np.sin(np.pi * x / x[-1]) ** 2
        return rng.standard_normal(len(x)) * env * 0.12
    notes = [55.0, 55.0, 65.4, 49.0]  # A1 A1 C2 G1
    mel = [880, 0, 988, 0, 1047, 988, 880, 0, 784, 0, 880, 0, 988, 0, 880, 0]
    for i in range(int(END / beat) + 1):
        at = i * beat
        if at >= END - 0.3: break
        add(at, kick()) if i % 2 == 0 or i % 8 == 7 else None
        add(at + beat / 2, hat())
        add(at, hat(i % 4 == 2))
        if at >= 2.0:
            fq = mel[i % 16]
            if fq: add(at, cowbell(fq))
        if i % 4 == 0:
            add(at, bass(notes[(i // 4) % 4], beat * 4))
    for a, _, _ in SECTIONS[1:]:
        add(a - 0.3, whoosh()); add(a, hit())
    # Duck the beat a little in the last second and fade out.
    out *= np.clip((END - tt) / 1.2, 0, 1)
    out = out / max(1e-6, np.abs(out).max()) * 0.85
    pcm = (out * 32767).astype(np.int16)
    with wave.open(f"{OUT}/beat.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())

if STILLS:
    times = [0.0, 1.2, 4.2, 8.0, 11.0, 14.6, 17.0, 19.0]
    shots = [frame(t) for t in times]
    for t, s in zip(times, shots):
        s.save(f"{OUT}/still-{t:04.1f}.jpg", quality=88)
    sheet = Image.new("RGB", (270 * len(shots), 480))
    for i, s in enumerate(shots):
        sheet.paste(s.resize((270, 480)), (270 * i, 0))
    sheet.save(f"{OUT}/sheet.jpg", quality=88)
    print("stills ok")
else:
    sound()
    ff = subprocess.Popen(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
                           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", f"{OUT}/beat.wav",
                           "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
                           "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", f"{OUT}/021-five-exercises.mp4"],
                          stdin=subprocess.PIPE)
    total = int(END * FPS)
    from multiprocessing import Pool
    with Pool() as pool:  # frames drawn in parallel, written in order
        for i, buf in enumerate(pool.imap(frame_bytes, range(total), chunksize=6)):
            ff.stdin.write(buf)
            if i % 60 == 0: print(f"frame {i}/{total}", flush=True)
    ff.stdin.close(); ff.wait()
    print("video ok", ff.returncode)
