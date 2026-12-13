# Reel 021 "5 looksmax face exercises, ranked": draws every frame in Pillow and pipes them to ffmpeg.
# Same look as reels/page/explain.js (Anton captions with one yellow keyword, cyan scan, label chips, App Store card),
# redrawn in Python because this session has no Chrome for render.mjs.
# Usage: python3 -I reel.py <reels_dir> <art_dir> <out_dir> [--stills]
import math, random, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

REELS, ART, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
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

# ---------- face marks, built once per section ----------
def mesh_points(center, rx, ry, step=44, seed=7):
    random.seed(seed)
    cx, cy = center
    pts = []
    for gy in range(int(cy - ry), int(cy + ry), step):
        for gx in range(int(cx - rx), int(cx + rx), step):
            if ((gx - cx) / rx) ** 2 + ((gy - cy) / ry) ** 2 <= 1:
                pts.append((gx + random.uniform(-7, 7), gy + random.uniform(-7, 7)))
    return pts
FRONT_MESH = mesh_points(PF(432, 690), 300 * 1.25, 380 * 1.25)

def mesh_layer(pts, upto_y):
    return glow(lambda d: [d.ellipse([x - 4, y - 4, x + 4, y + 4], fill=CYAN + (200,)) for x, y in pts if y <= upto_y], 6)

# ---------- sections ----------
def sec_hook(t):
    img = zoom(FRONT, 0, t, 1.0, 1.05, 540, 950)
    sy = -60 + 2200 * ease_out(t / 1.4)  # scan sweeps down the face
    img.alpha_composite(fade(mesh_layer([map_zoom(p, 0, t, 1.0, 1.05, 540, 950) for p in FRONT_MESH], sy), 0.85))
    img = scan_line(img, sy, 1 - clamp((t - 1.3) / 0.4))
    d = ImageDraw.Draw(img, "RGBA")
    k = ease_back(t / 0.3)
    brackets(d, (90 + 60 * (1 - k), 520 + 60 * (1 - k), W - 90 - 60 * (1 - k), 1450 - 60 * (1 - k)), a=int(255 * clamp(k)))
    img.alpha_composite(VIG)
    big_words(img, "5 LOOKSMAX", t, 0.05, y=300, size=130)
    big_words(img, "FACE EXERCISES", t, 0.3, y=470, size=104, box=(255, 255, 255))
    chip(img, (380, 1560), "RANKED", t, 0.75, color=YELLOW, size=80)
    return img

def exercise(t, t0, base, pmap, fx, fy, marks, chips, scan=True):
    # Common shape of one ranked exercise: push-in, scan sweep, glowing marks, chips, badge and title.
    lt = t - t0
    img = zoom(base, t0, t, 1.0, 1.07, fx, fy)
    if scan and lt < 1.1:
        img = scan_line(img, -60 + 2100 * ease_out(lt / 0.9), 1 - clamp((lt - 0.8) / 0.3))
    layer = glow(lambda d: marks(d, lambda x, y: map_zoom(pmap(x, y), t0, t, 1.0, 1.07, fx, fy), lt))
    img.alpha_composite(layer)
    img.alpha_composite(VIG)
    for (x, y), text, at, col in chips:
        px, py = map_zoom(pmap(x, y), t0, t, 1.0, 1.07, fx, fy)
        chip(img, (px, py), text, t, t0 + at, color=col)
    return img

def marks_mewing(d, P, lt):
    a = int(255 * clamp((lt - 0.4) / 0.3))
    # Tongue up: a cyan arc where the roof of the mouth is, just above the closed lips, and an up arrow.
    m = P(432, 842)
    d.arc([m[0] - 95, m[1] - 45, m[0] + 95, m[1] + 75], 200, 340, fill=CYAN + (a,), width=10)
    up = clamp((lt - 0.6) / 0.5)
    d.line([(m[0], m[1] + 10), (m[0], m[1] - 70 * up)], fill=(255, 255, 255, a), width=8)
    d.polygon([(m[0], m[1] - 70 * up - 34), (m[0] - 22, m[1] - 70 * up), (m[0] + 22, m[1] - 70 * up)], fill=(255, 255, 255, a))
    jaw = [P(140, 630), P(200, 860), P(432, 985), P(668, 860), P(728, 630)]
    n = clamp((lt - 0.5) / 0.8)
    d.line(jaw[: 2 + int(3 * n)], fill=CYAN + (a,), width=8, joint="curve")
    for p in [P(300, 520), P(565, 520), P(316, 572), P(556, 572), P(432, 735), m, P(432, 985)]:
        dot(d, p, a=a)

def marks_fish(d, P, lt):
    a = int(255 * clamp((lt - 0.35) / 0.3))
    pulse = 1 + 0.12 * math.sin(lt * 9)
    for c in [(262, 795), (510, 795)]:  # the hollows the fish face pulls in
        x, y = P(*c)
        r = 58 * pulse
        d.ellipse([x - r, y - r * 1.3, x + r, y + r * 1.3], outline=CYAN + (a,), width=8)
        for i in range(6):
            ang = i * math.pi / 3 + lt * 1.5
            d.ellipse([x + math.cos(ang) * r - 5, y + math.sin(ang) * r * 1.3 - 5, x + math.cos(ang) * r + 5, y + math.sin(ang) * r * 1.3 + 5], fill=CYAN + (a,))
    dot(d, P(388, 815), 16, YELLOW, a)
    # Hold timer: 5 ticks filling around the mouth from 2.5 s.
    hold = clamp((lt - 2.5) / 1.0)
    x, y = P(388, 815)
    if hold > 0:
        d.arc([x - 60, y - 60, x + 60, y + 60], -90, -90 + 360 * hold, fill=YELLOW + (255,), width=10)

def marks_lift(d, P, lt):
    a = int(255 * clamp((lt - 0.35) / 0.3))
    n = clamp((lt - 0.5) / 1.2)
    line = [P(688, 692), P(610, 735), P(560, 770), P(548, 860), P(545, 960), P(548, 1040)]
    pts = line[: 2 + int((len(line) - 2) * n)]
    d.line(pts, fill=CYAN + (a,), width=10, joint="curve")
    for p in pts: dot(d, p, 10, CYAN, a, 4)
    # Upward arrow by the face: "look up".
    x, y = P(720, 470)
    d.line([(x, y + 90), (x, y - 20)], fill=(255, 255, 255, a), width=9)
    d.polygon([(x, y - 56), (x - 24, y - 16), (x + 24, y - 16)], fill=(255, 255, 255, a))

def marks_clench(d, P, lt):
    a = int(255 * clamp((lt - 0.35) / 0.3))
    # Masseter at each jaw corner: glowing ovals that pulse like a slow, half-strength clench.
    beat = 0.5 + 0.5 * math.sin(lt * 4.5)
    for c in [(238, 815), (626, 815)]:
        x, y = P(*c)
        r = 44 + 8 * beat
        d.ellipse([x - r, y - r * 1.6, x + r, y + r * 1.6], fill=CYAN + (int(a * (0.18 + 0.22 * beat)),), outline=CYAN + (a,), width=7)
    jaw = [P(140, 630), P(200, 860), P(432, 985), P(668, 860), P(728, 630)]
    d.line(jaw, fill=CYAN + (a,), width=7, joint="curve")
    # Strength meter, half full, top right.
    if lt > 0.5:
        x0, y0 = 760, 470
        d.rounded_rectangle([x0, y0, x0 + 46, y0 + 260], radius=20, outline=(255, 255, 255, 255), width=5)
        fill = clamp((lt - 0.5) / 0.6) * 0.5
        d.rounded_rectangle([x0 + 8, y0 + 252 - 244 * fill, x0 + 38, y0 + 252], radius=14, fill=YELLOW + (255,))

def marks_tuck(d, P, lt):
    ear, shoulder = P(300, 478), P(300, 873)
    ghost = (ear[0] + 100 * 1.5 / 1.5 * (1 - clamp((lt - 0.9) / 0.7)), ear[1])
    a = int(255 * clamp((lt - 0.3) / 0.3))
    # Red line: where the ear would sit with the head pushed forward, sliding back onto the cyan line.
    if lt < 1.8:
        ra = int(a * (1 - clamp((lt - 1.4) / 0.4)))
        gx = ear[0] + 150 * (1 - clamp((lt - 0.9) / 0.7))
        d.line([(gx, ear[1]), (gx, shoulder[1])], fill=RED + (ra,), width=8)
        dot(d, (gx, ear[1]), 18, RED, ra, 7)
    ca = int(255 * clamp((lt - 1.2) / 0.4))
    d.line([ear, shoulder], fill=CYAN + (ca,), width=9)
    dot(d, ear, 20, CYAN, ca, 8); dot(d, shoulder, 20, CYAN, ca, 8)
    chin, angle, neck = P(565, 628), P(465, 670), P(427, 740)
    ja = int(255 * clamp((lt - 1.9) / 0.4))
    d.line([chin, angle, neck], fill=CYAN + (ja,), width=9, joint="curve")
    d.arc([angle[0] - 70, angle[1] - 70, angle[0] + 70, angle[1] + 70], -10, 122, fill=YELLOW + (ja,), width=8)
    # Arrow: glide the head straight back.
    if 0.4 < lt < 1.8:
        y = P(0, 560)[1]
        x = P(700, 0)[0]
        d.line([(x + 110, y), (x, y)], fill=(255, 255, 255, a), width=10)
        d.polygon([(x - 30, y), (x + 10, y - 28), (x + 10, y + 28)], fill=(255, 255, 255, a))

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

SEC_FN = {
    "mewing": lambda t: exercise(t, 2.0, FRONT, PF, 540, 1000, marks_mewing,
                                 [((560, 900), "TONGUE UP", 0.7, CYAN)]),
    "fish": lambda t: exercise(t, 5.6, FISH, PFISH, 540, 1050, marks_fish,
                               [((560, 600), "CHEEKS", 0.7, CYAN)]),
    "lift": lambda t: exercise(t, 9.2, LIFT, PLIFT, 600, 950, marks_lift,
                               [((90, 860), "UNDER THE JAW", 0.9, CYAN)]),
    "clench": lambda t: exercise(t, 12.8, FRONT, PF, 540, 1000, marks_clench,
                                 [((40, 600), "MASSETER", 0.7, CYAN), ((470, 1010), "50%", 1.2, YELLOW)]),
    "tuck": lambda t: exercise(t, 16.4, PROFILE, PPRO, 600, 1000, marks_tuck,
                               [((60, 760), "EARS OVER SHOULDERS", 1.4, CYAN), ((420, 380), "HEAD FORWARD", 0.5, RED),
                                ((500, 760), "JAW ANGLE", 2.1, YELLOW)]),
}

def frame(t):
    for a, b, key in SECTIONS:
        if a <= t < b or (key == "card" and t >= a):
            break
    if key == "hook":
        img = sec_hook(t)
    elif key == "card":
        img = sec_card(t)
    else:
        img = SEC_FN[key](t)
        n, title = NUMBERS[key]
        badge(img, n, t, a + 0.05)
        big_words(img, title, t, a + 0.12, y=330, size=112)
    caption(img, t)
    flash(img, t, a)
    return img.convert("RGB")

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
    times = [0.9, 3.4, 7.0, 11.0, 14.5, 18.9, 21.5]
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
    for i in range(total):
        ff.stdin.write(frame(i / FPS).tobytes())
        if i % 60 == 0: print(f"frame {i}/{total}", flush=True)
    ff.stdin.close(); ff.wait()
    print("video ok", ff.returncode)
