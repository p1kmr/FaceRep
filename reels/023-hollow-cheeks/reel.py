# Reel 023 "Hollow cheeks" (script.md): draws every frame in Pillow with the shared scan look (reels/lib/scanfx.py,
# the X-ray sweep, lenses, muscles, landmarks and readouts that reel 021 uses) and pipes them to ffmpeg.
# Script 9 of the owner's Doc: sucking your cheeks in isn't hollow cheeks; cheeks are muscle and fat; you can train
# the muscle, you can't pick where fat goes; FaceRep's Fish Face and Cheek Lift.
# Usage: python3 -I reels/023-hollow-cheeks/reel.py reels reels/023-hollow-cheeks/out [--stills]
# Voice: if reels/023-hollow-cheeks/voice/n-1.wav ... n-6.wav exist (node --env-file=.env reels/voice.mjs
# reels/023-hollow-cheeks), each clip is mixed in at its line's start and its captions are stretched to the clip.
import math, os, subprocess, sys, wave
import numpy as np
from PIL import ImageOps, Image, ImageDraw, ImageFilter, ImageFont

REELS, OUT = sys.argv[1], sys.argv[2]
HERE = f"{REELS}/023-hollow-cheeks"
sys.path.insert(0, f"{REELS}/lib")
import scanfx as fx  # the shared scan and X-ray look
STILLS = "--stills" in sys.argv
os.makedirs(OUT, exist_ok=True)
W, H, FPS = 1080, 1920, 30
CYAN, YELLOW, RED, INK, WHITE = (62, 216, 228), (255, 210, 51), (255, 90, 79), (11, 13, 16), (255, 255, 255)
FAT = (255, 196, 110)
ANTON = f"{REELS}/assets/Anton-Regular.ttf"
UI_B, UI_M = "/usr/share/fonts/opentype/inter/Inter-Bold.otf", "/usr/share/fonts/opentype/inter/Inter-Medium.otf"
_fonts = {}
def font(size, path=ANTON):
    key = (path, size)
    if key not in _fonts: _fonts[key] = ImageFont.truetype(path, size)
    return _fonts[key]
clamp = lambda x, a=0.0, b=1.0: max(a, min(b, x))
ease_out = lambda x: 1 - (1 - clamp(x)) ** 3
def ease_back(x):
    x = clamp(x); c = 1.70158
    return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2
def smooth(t, a, b):
    x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x)

# ---------- the voice lines and when each word is said ----------
# ESTIMATES until the voice exists (Gemini via reels/voice.mjs); with voice/ present they are stretched per clip.
WORDS = {
    "n-1": [["Sucking",0.06,0.54],["your",0.56,0.89],["cheeks",0.91,1.34],["in",1.36,1.57],["isn't",1.59,1.91],["hollow",1.93,2.36],["cheeks.",2.38,2.81]],
    "n-2": [["Your",0.06,0.38],["cheeks",0.4,0.83],["are",0.85,1.12],["muscle",1.14,1.57],["and",1.59,1.85],["fat.",1.87,2.14]],
    "n-3": [["You",0.06,0.33],["can",0.35,0.61],["train",0.63,1.01],["the",1.03,1.29],["muscle.",1.31,1.74],["You",2.04,2.31],["can't",2.33,2.65],["pick",2.67,2.99],["where",3.01,3.38],["fat",3.4,3.67],["goes.",3.69,4.01]],
    "n-4": [["Fish",0.06,0.38],["face",0.4,0.72],["works",0.74,1.12],["the",1.14,1.4],["muscles",1.42,1.9],["inside",1.92,2.36],["your",2.38,2.7],["cheeks.",2.72,3.15]],
    "n-5": [["Cheek",0.06,0.44],["lift",0.46,0.78],["works",0.8,1.17],["the",1.19,1.46],["ones",1.48,1.8],["that",1.82,2.14],["raise",2.16,2.53],["your",2.55,2.87],["smile.",2.89,3.27]],
    "n-6": [["Train",0.06,0.44],["the",0.46,0.72],["muscle,",0.74,1.17],["skip",1.35,1.67],["the",1.69,1.96],["posing.",1.98,2.41],["FaceRep,",2.71,3.19],["on",3.37,3.58],["the",3.6,3.87],["App",3.89,4.15],["Store.",4.17,4.55]],
}
VOICE = {k: f"{HERE}/voice/{k}.wav" for k in WORDS}
HAS_VOICE = all(os.path.exists(p) for p in VOICE.values())
def clip_len(path):
    with wave.open(path) as w: return w.getnframes() / w.getframerate()
if HAS_VOICE:  # stretch each line's estimated word times to its real clip
    for k, ws in WORDS.items():
        f = clip_len(VOICE[k]) / ws[-1][2]
        WORDS[k] = [[w, a * f, b * f] for w, a, b in ws]
HOLD = 0.6  # after the fish face line he keeps holding while the timer ticks
V = {}
at = 0.15
for k, ws in WORDS.items():
    V[k] = at
    at += ws[-1][2] + 0.18 + (HOLD if k == "n-4" else 0)
Wd = lambda k, i: V[k] + WORDS[k][i][1]
LINE_END = lambda k: V[k] + WORDS[k][-1][2]
NOT = Wd("n-1", 4)          # "isn't": the freeze
END = LINE_END("n-6") + 1.2
LOOP = 0.35                 # the last LOOP seconds fade into the first frame, so it loops

# Captions: 2-3 words, *keyword* in yellow, on the words' own times (as page/explain.js's captions()).
CHUNKS = {
    "n-1": ["*Sucking* your", "*cheeks* in", "isn't *hollow cheeks.*"],
    "n-2": ["Your cheeks are", "*muscle* and *fat.*"],
    "n-3": ["You can *train*", "the *muscle.*", "You *can't pick*", "where *fat* goes."],
    "n-4": ["*Fish face* works", "the *muscles*", "inside your *cheeks.*"],
    "n-5": ["*Cheek lift* works", "the ones that", "*raise* your *smile.*"],
    "n-6": ["*Train the muscle,*", "skip the *posing.*", "*FaceRep,* on the", "*App Store.*"],
}
def build_caps():
    out = []
    for k, chunks in CHUNKS.items():
        i, hi = 0, False
        for ch in chunks:
            words = []
            for raw in ch.split(" "):
                if raw.startswith("*"): hi = True
                text = raw.replace("*", "").rstrip(".,:;!?")
                words.append((text.upper(), hi))
                if raw.endswith("*"): hi = False
            spoken = [w.rstrip(".,:;!?").upper() for w, _, _ in WORDS[k][i:i + len(words)]]
            assert spoken == [w for w, _ in words], (k, spoken, words)
            out.append([V[k] + WORDS[k][i][1], V[k] + WORDS[k][i + len(words) - 1][2], words])
            i += len(words)
        assert i == len(WORDS[k]), k
    out.sort()
    for j, c in enumerate(out):  # each stays up 0.5 s after its last word, or until the next
        c[1] = min(out[j + 1][0] if j + 1 < len(out) else 1e9, c[1] + 0.5)
    return out
CAPS = build_caps()

# ---------- pictures (864 x 1536, so x1.25 fills the frame) ----------
S0 = 1.25
def load(path):
    return Image.open(path).convert("RGBA").resize((W, H), Image.LANCZOS)
PF = lambda x, y: (x * S0, y * S0)  # picture px -> frame px (before the camera)
FRONT_SRC = Image.open(f"{HERE}/art/01-front.png").convert("RGB")
FISH = load(f"{HERE}/art/02-fish.png")
FRONT = load(f"{HERE}/art/01-front.png")
ICON = Image.open(f"{REELS}/assets/icon.png").convert("RGBA")
SCREEN = Image.open(f"{REELS}/screens/workout-mirror-man.jpg").convert("RGBA")

# ---------- the cheek lift, drawn from his front picture ----------
# Soft bumps (picture px): (cx, cy, rx, ry, ux, uy); what sits at a bump's centre moves by (-ux, -uy) at full lift.
# Cheeks up, mouth corners up and out, the lower lip a touch, the lower lids squeeze a little: a closed-lip smile
# with the cheeks raised. Nothing else in his face moves, so he stays exactly the same guy.
BUMPS = [(300, 710, 100, 85, 0, 30), (566, 710, 100, 85, 0, 30), (333, 842, 46, 36, 18, 26),
         (532, 842, 46, 36, -18, 26), (433, 860, 70, 30, 0, 6), (310, 606, 58, 22, 0, 9), (556, 606, 58, 22, 0, 9)]
def shift(x, y):
    ux = uy = 0.0
    for cx, cy, rx, ry, dx, dy in BUMPS:
        g = math.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2))
        ux += dx * g; uy += dy * g
    return ux, uy
def moved(p, k):  # where a picture point sits at lift k (the content moves by -u)
    ux, uy = shift(*p)
    return (p[0] - ux * k, p[1] - uy * k)
def lifted_src(k):
    a = np.asarray(FRONT_SRC).astype(np.float32)
    h, w, _ = a.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    ux = np.zeros((h, w), np.float32); uy = np.zeros((h, w), np.float32)
    for cx, cy, rx, ry, dx, dy in BUMPS:
        g = np.exp(-(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2))
        ux += dx * g * k; uy += dy * g * k
    sx = np.clip(xx + ux, 0, w - 1.001); sy = np.clip(yy + uy, 0, h - 1.001)
    x0 = sx.astype(int); y0 = sy.astype(int); fx_ = (sx - x0)[..., None]; fy_ = (sy - y0)[..., None]
    o = (a[y0, x0] * (1 - fx_) * (1 - fy_) + a[y0, x0 + 1] * fx_ * (1 - fy_) + a[y0 + 1, x0] * (1 - fx_) * fy_
         + a[y0 + 1, x0 + 1] * fx_ * fy_)
    img = Image.fromarray(o.clip(0, 255).astype(np.uint8)).convert("RGBA")
    # A faint smile crease and a sheen on the raised cheeks.
    over = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(over)
    for m in (1, -1):
        X = lambda x: 433 + m * (x - 433)
        d.line([(X(x), y) for x, y in [(392, 735), (382, 760), (366, 790), (348, 815), (330, 832)]],
               fill=(95, 55, 45, int(60 * k)), width=5, joint="curve")
        d.ellipse([X(305) - 60, 640, X(305) + 60, 740], fill=(255, 236, 220, int(34 * k)))
    img.alpha_composite(over.filter(ImageFilter.GaussianBlur(4)))
    return img.resize((W, H), Image.LANCZOS)
# The app screen's camera mirror (the box at the lower right) shows a stock face that isn't our guy, so put him in
# it, mirrored like a selfie camera and doing the cheek lift, the same exercise the screen shows.
def put_him_in_mirror(screen):
    box = (636, 1080, 1006, 1577)  # the mirror's inner rect in the 1080 x 2346 screen
    bw, bh = box[2] - box[0], box[3] - box[1]
    face = lifted_src(1.0).convert("RGB")
    cw = 900; ch = round(cw * bh / bw); cx, top = 541, 330  # his head and shoulders, in frame px
    face = face.crop((cx - cw // 2, top, cx + cw // 2, top + ch)).resize((bw, bh), Image.LANCZOS)
    face = ImageOps.mirror(face)
    mask = Image.new("L", (bw, bh), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, bw - 1, bh - 1], radius=34, fill=255)
    screen = screen.copy()
    screen.paste(face, box[:2], mask)
    return screen
SCREEN = put_him_in_mirror(SCREEN)
LIFT_STEPS = 12
_lift = {}
def lift_looks(k):
    i = round(clamp(k) * LIFT_STEPS)
    if i not in _lift:
        im = lifted_src(i / LIFT_STEPS)
        _lift[i] = (fx.grade(im), fx.xray_of(im))
    return _lift[i]

# ---------- camera ----------
def zoom(img, t0, t, z0, z1, cx, cy, dur=3.6):
    z = z0 + (z1 - z0) * ease_out((t - t0) / dur)
    w, h = W / z, H / z
    x0, y0 = clamp(cx - w / 2, 0, W - w), clamp(cy - h / 2, 0, H - h)
    return img.resize((W, H), Image.BILINEAR, box=(x0, y0, x0 + w, y0 + h)), (x0, y0, z)
def cam(base, xr, t0, t, z0, z1, cx, cy):
    # One camera for a picture and its X-ray; P maps picture px to frame px, s is the picture->frame scale now.
    img, (x0, y0, z) = zoom(base, t0, t, z0, z1, cx, cy)
    x, _ = zoom(xr, t0, t, z0, z1, cx, cy)
    P = lambda a, b: ((a * S0 - x0) * z, (b * S0 - y0) * z)
    return img, x, P, S0 * z

FISH_G, FISH_X = fx.grade(FISH), fx.xray_of(FISH)
FRONT_G, FRONT_X = lift_looks(0)
def frozen(img):
    # The freeze: colour drained, harder contrast, darker.
    g = img.convert("L").convert("RGBA")
    g = Image.blend(img, g, 0.8)
    a = np.asarray(g).astype(np.float32)
    a[..., :3] = np.clip((a[..., :3] - 128) * 1.3 + 128 - 30, 0, 255)
    return Image.fromarray(a.astype(np.uint8), "RGBA")

# ---------- drawing helpers (021's look) ----------
def vignette():
    v = Image.new("L", (W, H), 0)
    ImageDraw.Draw(v).ellipse([-300, -200, W + 300, H + 200], fill=255)
    v = v.filter(ImageFilter.GaussianBlur(160))
    dark = Image.new("RGBA", (W, H), (3, 5, 9, 150))
    dark.putalpha(v.point(lambda x: int((255 - x) * 0.6)))
    return dark
VIG = vignette()
def glow_layer(draw_fn, blur=10):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw_fn(ImageDraw.Draw(layer, "RGBA"))
    out = layer.filter(ImageFilter.GaussianBlur(blur))
    out.alpha_composite(layer)
    return out
def fade(layer, a):
    if a >= 0.999: return layer
    out = layer.copy()
    out.putalpha(layer.getchannel("A").point(lambda v: int(v * clamp(a))))
    return out
def big_words(img, text, t, at, y=330, size=118, box=YELLOW, color=INK, rot=0):
    # A big title in a box that slams in at `at` (1.35 -> 1 with a tiny shake), optionally tilted.
    p = (t - at) / 0.18
    if p <= 0: return
    k = 1.35 - 0.35 * ease_out(p)
    shake = math.sin((t - at) * 90) * 8 * (1 - clamp(p))
    f = font(size)
    tw = ImageDraw.Draw(img).textlength(text, font=f)
    bw, bh = int(tw + 60), int(size * 1.28)
    tile = Image.new("RGBA", (bw, bh), (0, 0, 0, 0))
    td = ImageDraw.Draw(tile)
    td.rounded_rectangle([0, 0, bw - 1, bh - 1], radius=18, fill=box + (255,))
    td.text((30, int(size * 0.06)), text, font=f, fill=color)
    tile = tile.resize((max(1, int(bw * k)), max(1, int(bh * k))), Image.BILINEAR)
    if rot: tile = tile.rotate(rot, resample=Image.BICUBIC, expand=True)
    img.alpha_composite(tile, (int(540 - tile.width / 2 + shake), int(y - tile.height / 2)))
def chip(img, xy, text, t, at, color=CYAN, size=46):
    p = (t - at) / 0.35
    if p <= 0: return
    n = max(1, int(len(text) * clamp(p * 1.4)))
    f = font(size)
    d = ImageDraw.Draw(img, "RGBA")
    tw = d.textlength(text, font=f)
    x, y = xy
    k = ease_back(p)
    pad = 22
    w, h = (tw + pad * 2) * k, size + 26
    d.rounded_rectangle([x, y, x + max(w, 20), y + h], radius=18, fill=(12, 18, 28, 225), outline=color, width=4)
    if k > 0.6: d.text((x + pad, y + 8), text[:n], font=f, fill=WHITE)
def caption(img, t, y=1540):
    for a, b, words in CAPS:
        if a <= t < b:
            p = (t - a) / 0.12
            size = int(104 * (0.85 + 0.15 * ease_back(p)))
            f = font(size)
            d = ImageDraw.Draw(img)
            total = sum(d.textlength(w + " ", font=f) for w, _ in words) - d.textlength(" ", font=f)
            if total > W - 80:
                f = font(int(size * (W - 80) / total)); total = W - 80
            x = (W - total) / 2
            for w, hi in words:
                d.text((x, y), w, font=f, fill=YELLOW if hi else WHITE, stroke_width=8, stroke_fill=INK)
                x += d.textlength(w + " ", font=f)
def flash(img, t, at, dur=0.09):
    if 0 <= t - at < dur:
        img.alpha_composite(Image.new("RGBA", (W, H), (255, 255, 255, int(200 * (1 - (t - at) / dur)))))
def app_tag(img):
    # The scan's brand: the real icon and FACEREP SCAN, top left.
    ic = ICON.resize((88, 88), Image.LANCZOS)
    m = Image.new("L", (88, 88), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, 87, 87], radius=20, fill=255)
    img.paste(ic, (60, 120), m)
    ImageDraw.Draw(img).text((166, 132), "FACEREP SCAN", font=font(54), fill=WHITE, stroke_width=5, stroke_fill=INK)
def dashed_ellipse(d, c, rx, ry, k, color=RED, width=9):
    # A dashed ring drawn on round from the top (0-1).
    n = 40
    for i in range(int(n * clamp(k))):
        if i % 2: continue
        a0, a1 = -90 + i * 360 / n, -90 + (i + 1) * 360 / n
        d.arc([c[0] - rx, c[1] - ry, c[0] + rx, c[1] + ry], a0, a1, fill=color + (255,), width=width)
def arrow_up(d, x, y0, y1, a, color=YELLOW):
    d.line([(x, y0), (x, y1 + 20)], fill=color + (a,), width=11)
    d.polygon([(x, y1 - 14), (x - 26, y1 + 26), (x + 26, y1 + 26)], fill=color + (a,))
def fat_pad(d, T, c, rx, ry, s, alpha=1.0, hot=0.0):
    # The cheek's fat pad as a soft warm blob with little round lobules; hot 0..1 turns it red ("can't pick").
    col = tuple(int(a + (b - a) * hot) for a, b in zip(FAT, RED))
    cx, cy = T(*c)
    d.ellipse([cx - rx * s, cy - ry * s, cx + rx * s, cy + ry * s], fill=col + (int(120 * alpha),),
              outline=(255, 240, 220, int(230 * alpha)), width=max(1, int(3 * s)))
    for i in range(14):
        a = i * 2.4
        r = (0.25 + 0.6 * ((i * 37) % 10) / 10)
        x, y = cx + math.cos(a) * rx * r * s * 0.8, cy + math.sin(a) * ry * r * s * 0.8
        q = 11 * s
        d.ellipse([x - q, y - q, x + q, y + q], fill=col + (int(150 * alpha),), outline=(255, 245, 230, int(160 * alpha)))

# ---------- face points (picture px, 864 x 1536) ----------
FRONT_LM = [(290, 565), (350, 568), (515, 568), (580, 565), (300, 515), (565, 515), (435, 470), (435, 640), (435, 705),
            (392, 742), (480, 742), (335, 832), (530, 832), (435, 805), (435, 866), (435, 1015), (195, 830), (300, 950),
            (565, 950), (670, 830), (215, 670), (655, 670), (370, 925), (500, 925), (290, 700), (576, 700),
            (250, 760), (616, 760)]
FISH_LM = [(318, 570), (550, 570), (300, 520), (565, 520), (432, 470), (432, 640), (432, 720), (372, 820), (492, 820),
           (432, 790), (432, 865), (432, 985), (210, 760), (655, 760), (300, 790), (566, 790), (245, 900), (620, 900)]
mirror = lambda pts: [(866 - x, y) for x, y in pts]
# Muscles (centre line, widths in picture px). Zygomaticus: cheekbone down to the mouth corner. Buccinator: from
# the mouth corner back into the cheek.
ZYGO = [(228, 660), (262, 712), (298, 770)], [24, 30, 24]
BUCC_FRONT = [(336, 832), (282, 820), (230, 812)], [30, 38, 34]
BUCC_FISH = [(345, 812), (305, 806), (265, 802), (228, 804)], [26, 34, 36, 30]
FATPAD = (588, 772)  # the right cheek's fat pad (his left), on the front picture

# ---------- sections ----------
def sec_hook(t):
    # Cover: him doing fish face, the scanner bar a third of the way down with the X-ray above it, HOLLOW CHEEKS?.
    # It runs down and the face points join up. On "isn't": everything freezes drained of colour, red rings on his
    # sucked-in cheeks, THAT'S NOT / HOLLOW CHEEKS stamped, a white flash, a record scratch.
    if t < NOT:
        img, xr, P, s = cam(FISH_G, FISH_X, 0, t, 1.12, 1.2, 540, 980)
        y0, y1, dur = 700, 2000, NOT - 0.1
        pos = y0 + (y1 - y0) * ease_out(t / dur)
        img = fx.sweep(img, xr, pos, alpha=1 - clamp((t - dur + 0.15) / 0.15))
        pts = [P(*p) for p in FISH_LM]
        times = [-1 if y < y0 else dur * (1 - (1 - clamp((y - y0) / (y1 - y0))) ** (1 / 3)) for _, y in pts]
        fx.landmarks(img, pts, t, times=times, alpha=0.9)
        img.alpha_composite(VIG)
        app_tag(img)
        fx.readout(img, (70, 1380), f"SCANNING CHEEKS {int(100 * clamp(t / dur)):3d}%", t, -1.0, size=40, cps=80)
        big_words(img, "HOLLOW CHEEKS?", t, -1, y=330, size=140)
        return img
    lt = t - NOT
    img, _, P, s = cam(FISH_G, FISH_X, 0, NOT, 1.12, 1.2, 540, 980)
    z = 1 + 0.08 * ease_out(lt / 0.12)  # a punch in
    img = img.resize((W, H), Image.BILINEAR, box=(540 - 540 / z, 960 - 960 / z, 540 + 540 / z, 960 + 960 / z))
    Pz = lambda a, b: (540 + (P(a, b)[0] - 540) * z, 960 + (P(a, b)[1] - 960) * z)
    img = frozen(img)
    img.alpha_composite(VIG)
    k = clamp(lt / 0.3)
    img.alpha_composite(glow_layer(lambda d: [dashed_ellipse(d, Pz(*c), 95 * s * z, 125 * s * z, k)
                                              for c in [(292, 790), (574, 790)]], 10))
    fx.readout(img, (70, 1380), "POSE ▸ NOT HOLLOW CHEEKS", t, NOT + 0.15, color=RED, size=40, cps=60)
    big_words(img, "THAT'S NOT", t, NOT, y=270, size=120, box=RED, color=WHITE, rot=4)
    big_words(img, "HOLLOW CHEEKS", t, NOT + 0.06, y=440, size=132, rot=4)
    flash(img, t, NOT, 0.12)
    return img

def sec_scan(t):
    # "Your cheeks are muscle and fat": his front picture, the scan sweeps down with the X-ray behind it and the
    # face points joining up; an X-ray lens opens on each cheek: MUSCLE (zygomaticus and buccinator in red) and FAT
    # (the fat pad, warm). "You can train the muscle": the muscle pulses. "You can't pick where fat goes": the fat
    # lens turns red.
    t0 = V["n-2"]; lt = t - t0
    img, xr, P, s = cam(FRONT_G, FRONT_X, t0, t, 1.12, 1.22, 540, 1000)
    sweep_d = 1.0
    if lt < sweep_d + 0.2:
        pos = -40 + 2060 * ease_out(lt / sweep_d)
        img = fx.sweep(img, xr, pos, alpha=1 - clamp((lt - sweep_d) / 0.2))
    pts = [P(*p) for p in FRONT_LM]
    times = [t0 + sweep_d * (1 - (1 - clamp((y + 40) / 2060)) ** (1 / 3)) for _, y in pts]
    fx.landmarks(img, pts, t, times=times, alpha=0.85 * (1 - 0.5 * clamp((t - Wd("n-2", 3)) / 0.3)))
    train = clamp((t - Wd("n-3", 2)) / 0.2) * (1 - clamp((t - Wd("n-3", 5)) / 0.2))
    pick = clamp((t - Wd("n-3", 6)) / 0.25)
    pulse = 0.5 + 0.5 * math.sin((t - Wd("n-3", 2)) * 12)
    def muscle_in(d, T, ss):
        k = 0.15 + 0.85 * train * pulse
        for line, widths in (ZYGO, BUCC_FRONT):
            fx.muscle(d, [T(*P(*p)) for p in line], [w * s * ss for w in widths], k=k, s=ss)
    def fat_in(d, T, ss):
        fat_pad(d, lambda a, b: T(*P(a, b)), FATPAD, 50, 58, s * ss, hot=pick)
    img = fx.lens(img, xr, P(276, 765), 88 * s, clamp((t - Wd("n-2", 3)) / 0.4), t, inside=muscle_in,
                  label="MUSCLE", progress=0)
    img = fx.lens(img, xr, P(590, 772), 88 * s, clamp((t - Wd("n-2", 5)) / 0.4), t + 1, inside=fat_in,
                  label="FAT", ring=tuple(int(a + (b - a) * pick) for a, b in zip(CYAN, RED)))
    img.alpha_composite(VIG)
    app_tag(img)
    if t < Wd("n-3", 2):
        fx.readout(img, (70, 1380), "CHEEK ▸ MUSCLE + FAT", t, Wd("n-2", 3), size=40)
    elif t < Wd("n-3", 5):
        fx.readout(img, (70, 1380), "MUSCLE ▸ TRAINABLE", t, Wd("n-3", 2), size=40)
    else:
        fx.readout(img, (70, 1380), "FAT ▸ NO SPOT REDUCTION", t, Wd("n-3", 6), color=RED, size=40)
    if t < V["n-3"]: big_words(img, "MUSCLE + FAT", t, Wd("n-2", 3), y=330, size=130)
    elif t < Wd("n-3", 5): big_words(img, "TRAIN THE MUSCLE", t, Wd("n-3", 2), y=330, size=112)
    else:
        big_words(img, "CAN'T PICK", t, Wd("n-3", 6), y=290, size=120, box=RED, color=WHITE)
        big_words(img, "WHERE FAT GOES", t, Wd("n-3", 8), y=450, size=104, box=WHITE)
    return img

def sec_fish(t):
    # "Fish face works the muscles inside your cheeks": an X-ray lens on each cheek, the buccinator pulls in and
    # stays in, the yellow rings and a big timer count the hold from 5.
    t0 = V["n-4"]; lt = t - t0
    img, xr, P, s = cam(FISH_G, FISH_X, t0, t, 1.2, 1.28, 540, 1000)
    hold_from = t0 + 0.4
    hold = clamp((t - hold_from) / 5.0)
    k = ease_out((lt - 0.3) / 0.4) * (0.85 + 0.15 * math.sin(lt * 20))
    for i, (line, widths) in enumerate([BUCC_FISH, (mirror(BUCC_FISH[0]), BUCC_FISH[1])]):
        def inside(d, T, ss, line=line, widths=widths):
            fx.muscle(d, [T(*P(*p)) for p in line], [w * s * ss for w in widths], k=k, s=ss)
        c = P(*((282, 805) if i == 0 else (584, 805)))
        img = fx.lens(img, xr, c, 72 * s, clamp((lt - 0.1 * i) / 0.4), t + i, inside=inside, progress=hold,
                      label="BUCCINATOR" if i == 0 else None)
    img.alpha_composite(VIG)
    # The big hold timer, top right: seconds left.
    if t >= hold_from:
        e = t - hold_from
        left = max(1, 5 - int(e))
        bump = 1 + 0.2 * math.exp(-(e % 1) / 0.08)
        d = ImageDraw.Draw(img, "RGBA")
        cx, cy = 900, 560
        d.ellipse([cx - 95, cy - 95, cx + 95, cy + 95], fill=(4, 12, 24, 200))
        d.arc([cx - 80, cy - 80, cx + 80, cy + 80], 0, 360, fill=(255, 255, 255, 50), width=14)
        d.arc([cx - 80, cy - 80, cx + 80, cy + 80], -90, -90 + 360 * hold, fill=YELLOW + (255,), width=14)
        d.text((cx, cy + 6), str(left), font=font(int(100 * bump)), fill=WHITE, anchor="mm")
    fx.readout(img, (70, 1380), f"HOLD {min(5, int((t - hold_from)) + 1)}/5" if t >= hold_from else "BUCCINATOR",
               t, t0 + 0.3, size=40)
    big_words(img, "FISH FACE", t, Wd("n-4", 0), y=300, size=140)
    big_words(img, "HOLD 5", t, Wd("n-4", 1) + 0.2, y=470, size=100, box=WHITE)
    return img

def sec_lift(t):
    # "Cheek lift works the ones that raise your smile": his front picture; his cheeks lift into a closed-lip smile
    # (drawn in code, lifted_src), the zygomaticus in each lens shortens as he lifts, the face points ride up with
    # his cheeks, yellow arrows.
    t0 = V["n-5"]; lt = t - t0
    k = smooth(t, Wd("n-5", 1), Wd("n-5", 6))
    base, xray = lift_looks(k)
    img, xr, P, s = cam(base, xray, t0, t, 1.2, 1.28, 540, 960)
    pts = [P(*moved(p, k)) for p in FRONT_LM]
    fx.landmarks(img, pts, t, at=t0, gap=0.01, alpha=0.6)
    for i in range(2):
        m = (lambda pts_: pts_) if i == 0 else mirror
        line, widths = ZYGO
        line = [moved(p, k) for p in m(line)]
        def inside(d, T, ss, line=line, widths=widths):
            fx.muscle(d, [T(*P(*p)) for p in line], [w * s * ss for w in widths], k=k, s=ss)
        c = P(*moved(((262, 712) if i == 0 else (604, 712)), k))
        img = fx.lens(img, xr, c, 74 * s, clamp((lt - 0.15 - 0.1 * i) / 0.4), t + i, inside=inside,
                      label="ZYGOMATICUS" if i == 0 else None)
    a = int(255 * clamp((k - 0.05) * 3))
    if a:
        def arrows(d):
            for x in (120, 960):
                y = 900 - 120 * k
                arrow_up(d, x, y + 150, y, a)
        img.alpha_composite(glow_layer(arrows, 8))
    img.alpha_composite(VIG)
    fx.readout(img, (70, 1380), "CHEEKS ▸ LIFTING" if k > 0.2 else "ZYGOMATICUS", t, t0 + 0.3, size=40)
    big_words(img, "CHEEK LIFT", t, Wd("n-5", 0), y=300, size=140)
    return img

_bg = None
def backdrop():
    global _bg
    if _bg is None:
        b = FRONT.filter(ImageFilter.GaussianBlur(22))
        b = Image.blend(Image.new("RGBA", (W, H), INK + (255,)), b, 0.4)
        glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(glow).ellipse([90, 300, 990, 1500], fill=CYAN + (40,))
        b.alpha_composite(glow.filter(ImageFilter.GaussianBlur(160)))
        _bg = b
    return _bg.copy()
def phone(img, shot, cx, cy, w, rot):
    # The app's real screen in a dark phone body with rounded corners, tilted a little.
    sh = int(w * shot.height / shot.width)
    scr = shot.resize((w, sh), Image.LANCZOS)
    m = Image.new("L", (w, sh), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, w - 1, sh - 1], radius=int(w * 0.11), fill=255)
    pad = 16
    body = Image.new("RGBA", (w + 2 * pad, sh + 2 * pad), (0, 0, 0, 0))
    ImageDraw.Draw(body).rounded_rectangle([0, 0, w + 2 * pad - 1, sh + 2 * pad - 1], radius=int(w * 0.13), fill=(18, 20, 26, 255),
                                           outline=(90, 96, 110, 255), width=4)
    body.paste(scr, (pad, pad), m)
    body = body.rotate(rot, resample=Image.BICUBIC, expand=True)
    sh_ = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(sh_).rounded_rectangle([cx - body.width / 2 + 20, cy - body.height / 2 + 40, cx + body.width / 2 - 20,
                                           cy + body.height / 2 + 40], radius=80, fill=(0, 0, 0, 140))
    img.alpha_composite(sh_.filter(ImageFilter.GaussianBlur(40)))
    img.alpha_composite(body, (int(cx - body.width / 2), int(cy - body.height / 2)))
def store_card(img, p, y=1660):
    # The App Store card (021's): the real icon, the app's name and Search "FaceRep" on the App Store.
    if p <= 0: return
    k = ease_back(p)
    cw, ch = 940, 200
    cy = y + 60 * (1 - clamp(p))
    card = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    cd = ImageDraw.Draw(card)
    cd.rounded_rectangle([0, 0, cw - 1, ch - 1], radius=46, fill=(255, 255, 255, 255))
    ic = ICON.resize((132, 132), Image.LANCZOS)
    im = Image.new("L", (132, 132), 0)
    ImageDraw.Draw(im).rounded_rectangle([0, 0, 131, 131], radius=30, fill=255)
    card.paste(ic, (30, 34), im)
    cd.text((190, 52), "FaceRep: Looksmax Face Workout", font=font(38, UI_B), fill=(17, 19, 23))
    cd.text((190, 112), 'Search "FaceRep" on the App Store', font=font(29, UI_M), fill=(110, 115, 124))
    s = 0.94 + 0.06 * k
    card = fade(card.resize((int(cw * s), int(ch * s)), Image.BILINEAR), clamp(p * 1.6))
    img.alpha_composite(card, (int(540 - card.width / 2), int(cy - card.height / 2)))

def sec_outro(t):
    # "Train the muscle, skip the posing. FaceRep, on the App Store.": the app's workout with the camera mirror in a
    # phone springing up over his blurred face, then the App Store card.
    t0 = V["n-6"]; lt = t - t0
    img = backdrop()
    phone(img, SCREEN, 540, 2400 - 1560 * ease_back(lt / 0.5), 430, 2.5)
    if t < Wd("n-6", 3): big_words(img, "TRAIN THE MUSCLE", t, Wd("n-6", 0), y=200, size=106)
    else: big_words(img, "SKIP THE POSING", t, Wd("n-6", 3), y=200, size=106, box=WHITE)
    store_card(img, clamp((t - Wd("n-6", 6)) / 0.35))
    return img

SECTIONS = [(0.0, sec_hook), (V["n-2"], sec_scan), (V["n-4"], sec_fish), (V["n-5"], sec_lift), (V["n-6"], sec_outro)]
def frame(t, loop=True):
    a, fn = [s for s in SECTIONS if t >= s[0]][-1]
    img = fn(t)
    if fn is not sec_hook: flash(img, t, a)
    caption(img, t, y=1440 if fn is sec_outro else 1540)
    back = clamp((t - (END - LOOP)) / LOOP)
    if loop and back > 0:  # the loop: fade back to the cover
        img = Image.blend(img, frame(0.0, loop=False).convert("RGBA"), back)
    return img.convert("RGB")
def frame_bytes(i): return frame(i / FPS).tobytes()

# ---------- sound: 021's phonk-style beat, with the freeze, the hold's ticks and the voice ----------
SR = 44100
def sound():
    n = int(END * SR)
    out = np.zeros(n)
    tt = np.arange(n) / SR
    beat = 0.5
    def add(at, sig, gain=1.0):
        i = int(at * SR); j = min(n, i + len(sig))
        if 0 <= i < n: out[i:j] += sig[: j - i] * gain
    def kick():
        x = np.arange(int(0.35 * SR)) / SR
        f = 45 + 110 * np.exp(-x * 30)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 7) * 0.9
    def hat(open_=False):
        x = np.arange(int((0.12 if open_ else 0.04) * SR)) / SR
        s = np.random.default_rng(1).standard_normal(len(x))
        s = s - np.convolve(s, np.ones(4) / 4, "same")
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
        return rng.standard_normal(len(x)) * np.exp(-x * 14) * 0.35 + np.sin(2 * np.pi * 55 * x) * np.exp(-x * 6) * 0.6
    def whoosh():
        x = np.arange(int(0.35 * SR)) / SR
        return np.random.default_rng(5).standard_normal(len(x)) * np.sin(np.pi * x / x[-1]) ** 2 * 0.12
    def scratch():
        # A record scratch: noise through a fast swept band, back and forth.
        x = np.arange(int(0.45 * SR)) / SR
        noise = np.random.default_rng(7).standard_normal(len(x))
        f = 600 + 1800 * np.abs(np.sin(2 * np.pi * 4.5 * x))
        tone = np.sin(2 * np.pi * np.cumsum(f) / SR)
        return (noise * 0.25 + tone * 0.5) * np.exp(-x * 4) * 0.5
    def tick():
        x = np.arange(int(0.05 * SR)) / SR
        return np.sin(2 * np.pi * 2600 * x) * np.exp(-x * 120) * 0.35
    def ding():
        x = np.arange(int(0.6 * SR)) / SR
        return (np.sin(2 * np.pi * 1568 * x) + 0.4 * np.sin(2 * np.pi * 2349 * x)) * np.exp(-x * 7) * 0.18
    quiet = lambda at: NOT <= at < V["n-2"]  # no beat from the freeze until "Your cheeks"
    notes = [55.0, 55.0, 65.4, 49.0]
    mel = [880, 0, 988, 0, 1047, 988, 880, 0, 784, 0, 880, 0, 988, 0, 880, 0]
    for i in range(int(END / beat) + 1):
        at = i * beat
        if at >= END - 0.3: break
        if quiet(at): continue
        if i % 2 == 0 or i % 8 == 7: add(at, kick())
        add(at + beat / 2, hat()); add(at, hat(i % 4 == 2))
        if at >= V["n-2"] and mel[i % 16]: add(at, cowbell(mel[i % 16]))
        if i % 4 == 0: add(at, bass(notes[(i // 4) % 4], min(beat * 4, max(0.05, NOT - at)) if at < NOT else beat * 4))
    add(0, hit())
    add(NOT - 0.03, scratch())
    for a, _ in SECTIONS[1:]:
        add(a - 0.3, whoosh()); add(a, hit())
    for e in range(5):
        at = V["n-4"] + 0.4 + e
        if at < V["n-5"]: add(at, tick())
    for at in [Wd("n-2", 3), Wd("n-2", 5), Wd("n-6", 6)]: add(at, ding())
    beat_mix = out / max(1e-6, np.abs(out).max()) * 0.85
    if HAS_VOICE:  # the voice on top, the beat ducked under it
        voice = np.zeros(n)
        for k, path in VOICE.items():
            with wave.open(path) as w:
                pcm = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
                if w.getnchannels() == 2: pcm = pcm.reshape(-1, 2).mean(axis=1)
                rate = w.getframerate()
            if rate != SR: pcm = np.interp(np.arange(int(len(pcm) * SR / rate)) * rate / SR, np.arange(len(pcm)), pcm)
            i = int(V[k] * SR); j = min(n, i + len(pcm)); voice[i:j] += pcm[: j - i]
        env = np.convolve(np.abs(voice) > 0.02, np.ones(int(0.15 * SR)) / int(0.15 * SR), "same")
        beat_mix = beat_mix * (1 - 0.6 * np.clip(env * 3, 0, 1)) * 0.55 + voice * 0.95
    beat_mix *= np.clip((END - tt) / 1.0, 0, 1)
    beat_mix = beat_mix / max(1e-6, np.abs(beat_mix).max()) * 0.9
    with wave.open(f"{OUT}/sound.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((beat_mix * 32767).astype(np.int16).tobytes())

if __name__ == "__main__":
    if STILLS:
        times = [0.0, 1.2, NOT + 0.3, V["n-2"] + 0.5, Wd("n-2", 5) + 0.5, Wd("n-3", 3), Wd("n-3", 9), V["n-4"] + 1.5,
                 V["n-4"] + 3.4, V["n-5"] + 0.6, V["n-5"] + 2.8, V["n-6"] + 1.5, V["n-6"] + 4.0, END - 0.1]
        shots = [frame(t) for t in times]
        for t, s in zip(times, shots): s.save(f"{OUT}/still-{t:05.2f}.jpg", quality=88)
        sheet = Image.new("RGB", (216 * 7, 384 * 2))
        for i, s in enumerate(shots): sheet.paste(s.resize((216, 384)), (216 * (i % 7), 384 * (i // 7)))
        sheet.save(f"{OUT}/sheet.jpg", quality=88)
        print("stills ok", round(END, 2), "s")
    else:
        sound()
        ff = subprocess.Popen(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
                               "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", f"{OUT}/sound.wav",
                               "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
                               "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart",
                               f"{OUT}/023-hollow-cheeks.mp4"], stdin=subprocess.PIPE)
        total = int(END * FPS)
        from multiprocessing import Pool
        with Pool() as pool:
            for i, buf in enumerate(pool.imap(frame_bytes, range(total), chunksize=6)):
                ff.stdin.write(buf)
                if i % 90 == 0: print(f"frame {i}/{total}", flush=True)
        ff.stdin.close(); ff.wait()
        print("video ok", ff.returncode, round(END, 2), "s")
