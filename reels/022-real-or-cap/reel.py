# Reel 022 "Real or cap?" (script.md): four looksmax trends checked one by one, each with a stamp: mewing reshapes
# your jaw (CAP, red), hard gum for a jawline (HALF, yellow), bonesmashing (DON'T, red), chin tuck for your profile
# (REAL, cyan); then a scoreboard of the four and the App Store card. About 24 s.
# Drawn in Pillow and piped to ffmpeg like 021, with the shared scan look (reels/lib/scanfx.py): the scanner bar,
# the face mesh, X-ray lenses and muscles. The guy is the explainer guy: 019's front picture and 014's profile.
# Usage: python3 -I reels/022-real-or-cap/reel.py reels reels/022-real-or-cap/out [--stills]
# Voice: voice.json (Gemini, like 014-020) or ElevenLabs, saved as voice/n-1.wav ... voice/n-6.wav. Then run
#   node reels/words.mjs reels/022-real-or-cap
# and paste its lines over WORDS below (its output is valid Python here too). Until then WORDS are estimates and
# the video has the beat only.
import math, os, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

REELS, OUT = sys.argv[1], sys.argv[2]
HERE = f"{REELS}/022-real-or-cap"
sys.path.insert(0, f"{REELS}/lib")
import scanfx as fx  # the shared scan and X-ray look
STILLS = "--stills" in sys.argv
W, H, FPS = 1080, 1920, 30
CYAN, YELLOW, RED, INK, WHITE = (62, 216, 228), (255, 210, 51), (255, 90, 79), (11, 13, 16), (255, 255, 255)
STAMP_RED = (229, 50, 45)
ANTON = f"{REELS}/assets/Anton-Regular.ttf"
UI_B, UI_M = "/usr/share/fonts/opentype/inter/Inter-Bold.otf", "/usr/share/fonts/opentype/inter/Inter-Medium.otf"
APP_NAME = "FaceRep: Looksmax Face Workout"
_fonts = {}
def font(size, path=ANTON):
    # Cache fonts: loading a TTF per frame is slow.
    key = (path, size)
    if key not in _fonts: _fonts[key] = ImageFont.truetype(path, size)
    return _fonts[key]

clamp = lambda x, a=0.0, b=1.0: max(a, min(b, x))
ease_out = lambda x: 1 - (1 - clamp(x)) ** 3
def ease_back(x):
    # Overshoots a little then settles: the "pop" of chips and stamps.
    x = clamp(x); c = 1.70158
    return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2
def smooth(t, a, b):
    x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x)
def mix(a, b, k): return a + (b - a) * k

# ---------- timing: each voice clip's words (ESTIMATES until words.mjs, see the top) ----------
WORDS = {
  'n-1': [["Looksmax",0.06,0.46],["trends.",0.46,0.78],["Real",1,1.23],["or",1.23,1.38],["cap?",1.38,1.57]],
  'n-2': [["Mewing",0.06,0.38],["reshapes",0.38,0.78],["your",0.78,1.01],["jaw?",1.01,1.2],["Cap.",1.42,1.61],["There's",1.83,2.15],["no",2.15,2.3],["proof",2.3,2.57],["it",2.57,2.72],["moves",2.72,2.99],["adult",2.99,3.27],["bone.",3.27,3.5],["It's",3.72,3.91],["tongue",3.91,4.23],["posture.",4.23,4.59]],
  'n-3': [["Hard",0.06,0.29],["gum",0.29,0.48],["for",0.48,0.67],["a",0.67,0.77],["jawline?",0.77,1.13],["Half.",1.35,1.59],["It",1.81,1.95],["can",1.95,2.14],["grow",2.14,2.37],["your",2.37,2.6],["jaw",2.6,2.79],["muscle,",2.79,3.11],["but",3.21,3.4],["dentists",3.4,3.81],["warn",3.81,4.04],["about",4.04,4.31],["cracked",4.31,4.67],["teeth",4.67,4.95],["and",4.95,5.14],["jaw",5.14,5.33],["strain.",5.33,5.64]],
  'n-4': [["Bonesmashing?",0.06,0.64],["Don't.",0.86,1.09],["Doctors",1.31,1.67],["say",1.67,1.86],["it",1.86,2],["can",2,2.19],["break",2.19,2.47],["bones.",2.47,2.74]],
  'n-5': [["Chin",0.06,0.29],["tuck",0.29,0.52],["for",0.52,0.71],["your",0.71,0.95],["profile?",0.95,1.31],["Real.",1.53,1.76],["Ears",1.98,2.21],["over",2.21,2.44],["shoulders,",2.44,2.89],["and",2.99,3.18],["your",3.18,3.41],["jaw",3.41,3.6],["angle",3.6,3.87],["shows.",3.87,4.15]],
  'n-6': [["Real",0.06,0.29],["reps",0.29,0.52],["only.",0.52,0.76],["FaceRep,",0.98,1.34],["on",1.44,1.58],["the",1.58,1.77],["App",1.77,1.96],["Store.",1.96,2.24]],
}
V, at = {}, 0.15  # when each clip starts: one after another, 0.18 s apart
for k in WORDS:
    V[k] = at; at += WORDS[k][-1][2] + 0.18
Wd = lambda k, i: V[k] + WORDS[k][i][1]  # when word i of clip k starts
END_OF = lambda k: V[k] + WORDS[k][-1][2]
CAP, HALF, DONT, REAL = Wd('n-2', 4), Wd('n-3', 5), Wd('n-4', 1), Wd('n-5', 5)  # the four verdicts
END = round(END_OF('n-6') + 1.6, 2)
SECTIONS = [(0.0, "hook"), (V['n-2'], "mewing"), (V['n-3'], "gum"), (V['n-4'], "bonesmash"), (V['n-5'], "tuck"),
            (V['n-6'], "outro")]

# Captions carry only the reason after each verdict (the big words on screen say the question and the verdict).
# Each chunk is a run of the clip's words; the word marked * is yellow. Times follow WORDS.
CHUNKS = {
    'n-2': [(5, ["THERE'S", "NO*", "PROOF*"]), (8, ["IT", "MOVES", "ADULT*", "BONE*"]), (12, ["IT'S", "TONGUE*", "POSTURE*"])],
    'n-3': [(6, ["IT", "CAN", "GROW"]), (9, ["YOUR", "JAW*", "MUSCLE*"]), (12, ["BUT", "DENTISTS", "WARN"]),
            (15, ["ABOUT", "CRACKED*", "TEETH*"]), (18, ["AND", "JAW*", "STRAIN*"])],
    'n-4': [(2, ["DOCTORS", "SAY"]), (4, ["IT", "CAN", "BREAK*", "BONES*"])],
    'n-5': [(6, ["EARS*", "OVER", "SHOULDERS*"]), (9, ["AND", "YOUR", "JAW*", "ANGLE*", "SHOWS"])],
}
CAPS = []
for k, chunks in CHUNKS.items():
    for i, (first, words) in enumerate(chunks):
        last = first + len(words) - 1
        for j, w in enumerate(words):  # the chunk's words must be the clip's words, so a pasted WORDS can't drift
            said = WORDS[k][first + j][0].upper().rstrip(".,?:;!")
            assert said == w.rstrip("*"), f"caption {k}: {w} is not {said}"
        CAPS.append([V[k] + WORDS[k][first][1], V[k] + WORDS[k][last][2] + 0.4, [(w.rstrip("*"), w.endswith("*")) for w in words]])
CAPS.sort()
for i in range(len(CAPS) - 1): CAPS[i][1] = min(CAPS[i][1], CAPS[i + 1][0])

# ---------- pictures, fitted to cover 1080x1920 ----------
def cover(path):
    # Scale to cover the frame (crop the overflow evenly); returns the image and the picture->frame mapping.
    im = Image.open(path).convert("RGBA")
    s = max(W / im.width, H / im.height)
    nw, nh = round(im.width * s), round(im.height * s)
    im = im.resize((nw, nh), Image.LANCZOS)
    ox, oy = (nw - W) // 2, (nh - H) // 2
    return im.crop((ox, oy, ox + W, oy + H)), (lambda x, y: (x * s - ox, y * s - oy)), s

FRONT, PF, SF = cover(f"{REELS}/019-jawline/art/01-front.png")       # 864 x 1536, straight on
PROFILE, PP, SP = cover(f"{REELS}/014-phone-neck/art/01-straight.png")  # 720 x 1280, his profile
ICON = Image.open(f"{REELS}/assets/icon.png").convert("RGBA")
FRONT_G, FRONT_X = fx.grade(FRONT), fx.xray_of(FRONT)  # the shared scan look, made once per picture
PRO_G, PRO_X = fx.grade(PROFILE), fx.xray_of(PROFILE)
COLD = Image.blend(FRONT_G.convert("L").convert("RGBA"), Image.new("RGBA", (W, H), (70, 6, 10, 255)), 0.28)  # bonesmashing

# Points on the front picture (picture px, page/jaw/face.js and 021): his jaw, the masseters, face points, cheekbones.
FRONT_JAW = [(183, 740), (187, 800), (190, 822), (200, 840), (217, 860), (232, 880), (251, 900), (270, 920), (290, 940),
             (312, 960), (332, 980), (357, 1000), (390, 1013), (432, 1016)]  # his right side, ear to chin
JAW_DREAM = []  # the jaw the trend promises: pushed out and squared off at the corner
for i, (x, y) in enumerate(FRONT_JAW):
    corner = math.exp(-((i - 3) / 2.5) ** 2)
    JAW_DREAM.append((x - 30 * corner - 6, y + 22 * corner + 4))
MASSETER = [([(226, 700), (214, 790), (206, 885)], [58, 74, 62]), ([(642, 700), (654, 790), (662, 885)], [58, 74, 62])]
FRONT_LM = [(290, 565), (350, 568), (515, 568), (580, 565), (300, 515), (565, 515), (435, 470), (435, 640), (435, 705),
            (392, 742), (480, 742), (335, 832), (530, 832), (435, 805), (435, 866), (435, 1015), (195, 830), (300, 950),
            (565, 950), (670, 830), (215, 670), (655, 670), (370, 925), (500, 925)]
CHEEKBONE = [[(178, 690), (215, 672), (258, 674), (292, 692)], [(686, 690), (649, 672), (606, 674), (572, 692)]]
EAR, SHOULDER, C7 = (300, 478), (300, 873), (262, 782)  # on the profile (021's points)

# ---------- drawing helpers (the explain.js look, as in 021) ----------
def zoom(img, t0, t, z0, z1, fx_, fy_, d=3.6):
    # Slow push-in over the section, centred on (fx_, fy_) in frame px.
    z = z0 + (z1 - z0) * ease_out((t - t0) / d)
    w, h = W / z, H / z
    x0, y0 = clamp(fx_ - w / 2, 0, W - w), clamp(fy_ - h / 2, 0, H - h)
    return img.resize((W, H), Image.BILINEAR, box=(x0, y0, x0 + w, y0 + h)), (lambda p: ((p[0] - x0) * z, (p[1] - y0) * z)), z

def cam(base, xr, pmap, t0, t, z0, z1, fx_, fy_):
    # One camera for a picture and its X-ray, so the X-ray lines up under the lens. P maps picture px to frame px,
    # z is the zoom (frame px per cover px).
    img, M, z = zoom(base, t0, t, z0, z1, fx_, fy_)
    x, _, _ = zoom(xr, t0, t, z0, z1, fx_, fy_)
    return img, x, (lambda a, b: M(pmap(a, b))), z

def glow_layer(draw_fn, blur=10):
    # Shapes on a clear layer over a blurred copy of them: the neon look of the scan marks.
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw_fn(ImageDraw.Draw(layer, "RGBA"))
    out = layer.filter(ImageFilter.GaussianBlur(blur))
    out.alpha_composite(layer)
    return out

def vignette():
    v = Image.new("L", (W, H), 0)
    ImageDraw.Draw(v).ellipse([-300, -200, W + 300, H + 200], fill=255)
    v = v.filter(ImageFilter.GaussianBlur(160))
    dark = Image.new("RGBA", (W, H), (3, 5, 9, 150))
    dark.putalpha(v.point(lambda x: int((255 - x) * 0.55)))
    return dark
VIG = vignette()

def chip(img, xy, text, t, at, color=CYAN, size=44, until=1e9):
    # A label chip that pops in at `at` and types its text.
    p = (t - at) / 0.35
    if p <= 0 or t >= until: return
    n = max(1, int(len(text) * clamp(p * 1.4)))
    f = font(size)
    d = ImageDraw.Draw(img, "RGBA")
    tw = d.textlength(text, font=f)
    x, y = xy
    if x == "c": x = 540 - (tw + 44) / 2
    k = ease_back(p)
    d.rounded_rectangle([x, y, x + max((tw + 44) * k, 20), y + size + 26], radius=18, fill=(12, 18, 28, 225), outline=color, width=4)
    if k > 0.6: d.text((x + 22, y + 8), text[:n], font=f, fill=WHITE)

def caption(img, t):
    # The caption that is on at t: pops in, white Anton with a black stroke, keywords yellow.
    for a, b, words in CAPS:
        if a <= t < b:
            size = int(100 * (0.85 + 0.15 * ease_back((t - a) / 0.12)))
            f = font(size)
            d = ImageDraw.Draw(img)
            total = sum(d.textlength(w + " ", font=f) for w, _ in words) - d.textlength(" ", font=f)
            if total > W - 80: f = font(int(size * (W - 80) / total)); total = W - 80
            x = (W - total) / 2
            for w, hi in words:
                d.text((x, 1560), w, font=f, fill=YELLOW if hi else WHITE, stroke_width=8, stroke_fill=INK)
                x += d.textlength(w + " ", font=f)

def big_words(img, text, t, at, y=330, size=118, box=YELLOW, color=INK):
    # A title in a box that slams in at `at` (scale 1.35 -> 1 with a tiny shake).
    p = (t - at) / 0.18
    if p <= 0: return
    k = 1.35 - 0.35 * ease_out(p)
    shake = (math.sin((t - at) * 90) * 8 * (1 - clamp(p))) if p < 1 else 0
    f = font(size)
    tw = ImageDraw.Draw(img).textlength(text, font=f)
    bw, bh = int(tw + 60), int(size * 1.28)
    tile = Image.new("RGBA", (bw, bh), (0, 0, 0, 0))
    td = ImageDraw.Draw(tile)
    td.rounded_rectangle([0, 0, bw - 1, bh - 1], radius=18, fill=box + (255,))
    td.text((30, int(size * 0.06)), text, font=f, fill=color)
    tile = tile.resize((max(1, int(bw * k)), max(1, int(bh * k))), Image.BILINEAR)
    img.alpha_composite(tile, (int(540 - tile.width / 2 + shake), int(y - tile.height / 2)))

def question(img, t, small, big, at, big_box=YELLOW, big_color=INK):
    # The trend being checked, top of the frame: a white line over a big one.
    big_words(img, small, t, at, y=250, size=80, box=WHITE)
    big_words(img, big, t, at + 0.06, y=400, size=124, box=big_box, color=big_color)

_stamps = {}
def stamp(img, t, text, at, xy=(540, 1040), color=STAMP_RED, rot=-9, size=200, alpha=1.0):
    # A rubber stamp: the verdict in Anton inside a double border, tilted, slammed on at `at` from twice its size
    # in 0.12 s with a shake. Its tile is drawn once and kept.
    if t < at: return
    key = (text, color, size, rot)
    if key not in _stamps:
        f = font(size)
        tw = ImageDraw.Draw(img).textlength(text, font=f)
        bw, bh = int(tw + size * 0.75), int(size * 1.32)
        S = 2
        tile = Image.new("RGBA", (bw * S, bh * S), (0, 0, 0, 0))
        d = ImageDraw.Draw(tile)
        d.rounded_rectangle([6, 6, bw * S - 6, bh * S - 6], radius=int(size * 0.14 * S), fill=(8, 10, 14, 170),
                            outline=color + (255,), width=int(size * 0.075 * S))
        m = int(size * 0.13 * S)
        d.rounded_rectangle([m, m, bw * S - m, bh * S - m], radius=int(size * 0.08 * S), outline=color + (255,), width=int(size * 0.026 * S))
        d.text((bw * S / 2, bh * S / 2 + size * 0.04 * S), text, font=font(size * S), fill=color + (255,), anchor="mm")
        tile = tile.resize((bw, bh), Image.LANCZOS).rotate(rot, Image.BICUBIC, expand=True)
        glow = Image.new("RGBA", tile.size, color + (0,))
        glow.putalpha(tile.getchannel("A").point(lambda v: int(v * 0.6)))
        glow = glow.filter(ImageFilter.GaussianBlur(14))
        both = Image.new("RGBA", (tile.width + 60, tile.height + 60), (0, 0, 0, 0))
        both.alpha_composite(glow, (30, 30)); both.alpha_composite(tile, (30, 30))
        _stamps[key] = both
    tile = _stamps[key]
    s = t - at
    k = 1 + 1.0 * (1 - ease_out(s / 0.12))
    jolt = 14 * (1 - clamp((s - 0.12) / 0.18)) if s > 0.12 else 0
    sz = (max(1, int(tile.width * k)), max(1, int(tile.height * k)))
    tl = tile.resize(sz, Image.BILINEAR) if k != 1 else tile
    a = clamp(s / 0.05) * alpha
    if a < 1:
        tl = tl.copy(); tl.putalpha(tl.getchannel("A").point(lambda v: int(v * a)))
    x, y = xy
    img.alpha_composite(tl, (int(x - tl.width / 2 + jolt * math.sin(s * 90)), int(y - tl.height / 2 + jolt * math.cos(s * 70))))

def flash(img, t, at, dur=0.1, color=(255, 255, 255), peak=200):
    if 0 <= t - at < dur:
        img.alpha_composite(Image.new("RGBA", (W, H), color + (int(peak * (1 - (t - at) / dur)),)))

def red_x(d, c, r, t, at, w=13):
    # A red X in a ring, drawn on over 0.3 s from `at`.
    k = ease_out((t - at) / 0.3)
    if k <= 0: return
    x, y = c
    d.arc([x - r, y - r, x + r, y + r], -90, -90 + 360 * k, fill=RED + (255,), width=w)
    a, b, q = clamp(k * 2), clamp(k * 2 - 1), r * 0.55
    d.line([(x - q, y - q), (x - q + 2 * q * a, y - q + 2 * q * a)], fill=RED + (255,), width=w)
    if b > 0: d.line([(x + q, y - q), (x + q - 2 * q * b, y - q + 2 * q * b)], fill=RED + (255,), width=w)

def dashed(d, pts, color, width, on=3, off=2):
    # A dashed line along a smooth curve: `on` segments drawn, `off` skipped.
    for i in range(len(pts) - 1):
        if i % (on + off) < on: d.line([pts[i], pts[i + 1]], fill=color, width=width)

# ---------- sections ----------
def sec_hook(t):
    # The cover: the scanner bar halfway down his face, X-ray above it, running to the bottom; face points join
    # into a mesh as it passes. LOOKSMAX TRENDS / REAL OR CAP? are on from the first frame. Little REAL and CAP
    # stamps on the words.
    img, xr, P, z = cam(FRONT_G, FRONT_X, PF, 0, t, 1.0, 1.05, 540, 950)
    y0, y1, dur = 820, 2000, 1.2
    pos = y0 + (y1 - y0) * ease_out(t / dur)
    img = fx.sweep(img, xr, pos, alpha=1 - clamp((t - dur + 0.1) / 0.2))
    pts = [P(*p) for p in FRONT_LM]
    times = [-1 if y < y0 else dur * (1 - (1 - clamp((y - y0) / (y1 - y0))) ** (1 / 3)) for _, y in pts]
    fx.landmarks(img, pts, t, times=times, alpha=0.9)
    img.alpha_composite(VIG)
    n = min(4, 1 + int(t / 0.3))
    fx.readout(img, (70, 1440), f"CHECKING TRENDS {n}/4" if t < 1.5 else "4 TRENDS FOUND", t, -1.0, size=40, cps=60)
    question(img, t, "LOOKSMAX TRENDS", "REAL OR CAP?", -0.4)
    stamp(img, t, "REAL", Wd('n-1', 2), (300, 1020), CYAN, rot=10, size=130)
    stamp(img, t, "CAP", Wd('n-1', 4), (780, 1130), STAMP_RED, rot=-8, size=130)
    return img

def sec_mewing(t):
    # A lens on the corner of his jaw: the jaw bone in white. On "reshapes" the promised jaw flickers on in cyan,
    # bigger and squarer. On "Cap." the ring turns red, the promised jaw falls away, and the bone hasn't moved.
    t0 = V['n-2']; lt = t - t0
    img, xr, P, z = cam(FRONT_G, FRONT_X, PF, t0, t, 1.15, 1.28, 420, 1120)
    s = SF * z  # picture px to frame px
    capped = t >= CAP
    ring = RED if capped else CYAN
    dream = (smooth(t, Wd('n-2', 1), Wd('n-2', 1) + 0.15) * (0.7 + 0.3 * math.sin(t * 38))) if not capped else 1 - clamp((t - CAP) / 0.5)
    drop = 70 * ease_out((t - CAP) / 0.5) if capped else 0
    def inside(d, T, ss):
        Q = lambda a, b: T(*P(a, b))
        bone = fx.smooth([Q(*p) for p in FRONT_JAW], 6)
        if dream > 0.02:  # the promised extra jaw: a glowing band outside the bone, its edge dashed
            g = fx.smooth([Q(x, y + drop / s) for x, y in JAW_DREAM], 6)
            d.polygon(g + bone[::-1], fill=ring + (int(110 * dream),))
            dashed(d, g, ring + (int(255 * dream),), int(10 * ss))
        d.line(bone, fill=(240, 246, 255, 255), width=int(15 * ss), joint="curve")  # the bone, where it always was
        d.line(bone, fill=(150, 200, 230, 255), width=int(5 * ss), joint="curve")
    img = fx.lens(img, xr, P(282, 905), 165 * s, clamp((lt - 0.15) / 0.45), t, inside=inside, ring=ring,
                  label="JAW BONE" if not capped else "NO CHANGE")
    img.alpha_composite(VIG)
    question(img, t, "MEWING", "RESHAPES YOUR JAW?", t0 + 0.02, big_box=WHITE)
    fx.readout(img, (70, 540), "TREND ▸ BIGGER JAW" if not capped else "ADULT BONE ▸ NO PROOF IT MOVES", t,
               t0 + 0.4 if not capped else CAP + 0.1, size=36, color=CYAN if not capped else RED)
    stamp(img, t, "CAP", CAP, (720, 1240))
    return img

def sec_gum(t):
    # A lens on each jaw corner: the masseters bunch up and let go like chewing, hotter on "jaw muscle". HALF in
    # yellow: the muscle part is true. Then the warnings, in red: CRACKED TEETH, JAW STRAIN.
    t0 = V['n-3']; lt = t - t0
    img, xr, P, z = cam(FRONT_G, FRONT_X, PF, t0, t, 1.0, 1.08, 540, 1000)
    s = SF * z
    strong = 0.55 + 0.45 * smooth(t, Wd('n-3', 10) - 0.2, Wd('n-3', 11))
    k = strong * (0.5 + 0.5 * abs(math.sin(lt * math.pi * 2.4)))  # chewing
    warn = t >= Wd('n-3', 16)
    ring = RED if warn else YELLOW
    for i, (line, widths) in enumerate(MASSETER):
        def inside(d, T, ss, line=line, widths=widths):
            fx.muscle(d, [T(*P(*p)) for p in line], [w * s * ss for w in widths], k=k, s=ss)
        img = fx.lens(img, xr, P(*((215, 792) if i == 0 else (653, 792))), 100 * s, clamp((lt - 0.15 - 0.1 * i) / 0.4),
                      t + i, inside=inside, ring=ring, label="MASSETER" if i == 0 else None,
                      progress=(0.5 + 0.5 * math.sin(lt * math.pi * 2.4)) * strong if not warn else 0)
    if warn:  # the teeth: a red X over his mouth on "cracked teeth"
        layer = glow_layer(lambda d: red_x(d, P(432, 860), 70 * s, t, Wd('n-3', 16)), 8)
        img.alpha_composite(layer)
    img.alpha_composite(VIG)
    question(img, t, "HARD GUM", "FOR A JAWLINE?", t0 + 0.02, big_box=WHITE)
    fx.readout(img, (70, 540), "CHEW LOAD ▸ HIGH" if not warn else "WARNING ▸ TEETH + JAW JOINT", t,
               t0 + 0.4 if not warn else Wd('n-3', 16), size=36, color=YELLOW if not warn else RED)
    stamp(img, t, "HALF", HALF, (540, 1290), YELLOW, rot=7)
    return img

def sec_bonesmash(t):
    # The colour drains out and goes red. A lens on each cheekbone shows the bone, then a red X over it. Only the
    # X: the act is never shown. DON'T in red with a flash.
    t0 = V['n-4']; lt = t - t0
    img, xr, P, z = cam(COLD, FRONT_X, PF, t0, t, 1.12, 1.2, 540, 860)
    s = SF * z
    for i, bone in enumerate(CHEEKBONE):
        def inside(d, T, ss, bone=bone):
            d.line(fx.smooth([T(*P(*p)) for p in bone], 6), fill=(240, 246, 255, 255), width=int(14 * ss), joint="curve")
        c = P(*((232, 690) if i == 0 else (632, 690)))
        img = fx.lens(img, xr, c, 72 * s, clamp((lt - 0.1 - 0.1 * i) / 0.35), t + i, inside=inside, ring=RED,
                      beam=False, label="CHEEKBONE" if i == 0 else None)
        layer = glow_layer(lambda d, c=c, i=i: red_x(d, c, 62 * s, t, t0 + 0.4 + 0.15 * i), 8)
        img.alpha_composite(layer)
    img.alpha_composite(VIG)
    big_words(img, "BONESMASHING?", t, t0 + 0.02, y=330, size=136, box=STAMP_RED, color=WHITE)
    fx.readout(img, (70, 480), "WARNING ▸ CAN BREAK BONES", t, Wd('n-4', 2), size=38, color=RED)
    stamp(img, t, "DON'T", DONT, (540, 1180), STAMP_RED, rot=-7)
    flash(img, t, DONT, 0.14, (255, 60, 50), 150)
    return img

def spine(d, T, base, ang, seg, s, color):
    # Seven neck bones stacked up from C7 at base (021's drawing); ang (degrees) tips the stack forward.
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
        h = math.radians(hd + 90)
        u, v = (math.cos(h), math.sin(h)), (math.cos(math.radians(hd)), math.sin(math.radians(hd)))
        bw, bh = 19, 11
        body = [(cx + u[0] * a * bw + v[0] * b * bh, cy + u[1] * a * bw + v[1] * b * bh) for a, b in [(-1, -1), (1, -1), (1, 1), (-1, 1)]]
        d.polygon([T(*p) for p in body], fill=color + (210,), outline=(255, 255, 255, 255), width=int(2 * s))
        sp = [(cx - u[0] * bw, cy - u[1] * bw), (cx - u[0] * (bw + 20) + v[0] * 6, cy - u[1] * (bw + 20) + v[1] * 6)]
        d.line([T(*p) for p in sp], fill=color + (230,), width=int(6 * s))

def sec_tuck(t):
    # His profile; a lens on his neck: the neck bones tipped forward (red) glide back into a straight stack (cyan)
    # on "Real." with REAL in cyan; then the ear-over-shoulder line and the jaw's angle.
    t0 = V['n-5']; lt = t - t0
    img, xr, P, z = cam(PRO_G, PRO_X, PP, t0, t, 1.0, 1.07, 600, 1000)
    s = SP * z
    back = ease_out((t - REAL + 0.15) / 0.7)
    col = tuple(int(mix(a, b, back)) for a, b in zip(RED, CYAN))
    def inside(d, T, ss):
        spine(d, lambda a, b: T(*P(a, b)), C7, 34 * (1 - back), 31, s * ss, col)
    img = fx.lens(img, xr, P(292, 668), 150 * s, clamp((lt - 0.1) / 0.45), t, inside=inside,
                  label="NECK" if back < 0.5 else "STACKED", ring=col)
    ca = int(255 * clamp((t - Wd('n-5', 6)) / 0.4))
    if ca:
        def ears(g):
            g.line([P(*EAR), P(*SHOULDER)], fill=CYAN + (ca,), width=9)
            for p in (EAR, SHOULDER):
                x, y = P(*p); g.ellipse([x - 20, y - 20, x + 20, y + 20], outline=CYAN + (ca,), width=8)
        img.alpha_composite(glow_layer(ears, 8))
    ja = int(255 * clamp((t - Wd('n-5', 11)) / 0.4))
    if ja:
        chin, angle, neck = P(565, 628), P(465, 670), P(427, 740)
        def jaw(g):
            g.line([chin, angle, neck], fill=CYAN + (ja,), width=9, joint="curve")
            g.arc([angle[0] - 70, angle[1] - 70, angle[0] + 70, angle[1] + 70], -10, 122, fill=YELLOW + (ja,), width=8)
        img.alpha_composite(glow_layer(jaw, 8))
    img.alpha_composite(VIG)
    question(img, t, "CHIN TUCK", "FOR YOUR PROFILE?", t0 + 0.02, big_box=WHITE)
    fx.readout(img, (70, 540), "NECK ▸ STACKED" if back > 0.5 else "NECK ▸ TIPPED FORWARD", t, t0 + 0.4, size=36,
               color=CYAN if back > 0.5 else RED)
    stamp(img, t, "REAL", REAL, (700, 1240), CYAN, rot=-8)
    return img

BOARD = [("MEWING RESHAPES JAW", "CAP", STAMP_RED), ("HARD GUM", "HALF", YELLOW), ("BONESMASHING", "DON'T", STAMP_RED),
         ("CHIN TUCK", "REAL", CYAN)]
BLUR = FRONT_G.filter(ImageFilter.GaussianBlur(18)).point(lambda v: int(v * 0.4))
def sec_outro(t):
    # The scoreboard over his blurred face: the four trends and their stamps, REAL REPS ONLY, then the App Store card.
    t0 = V['n-6']; lt = t - t0
    img = BLUR.copy()
    img.alpha_composite(VIG)
    d = ImageDraw.Draw(img, "RGBA")
    for i, (what, verdict, color) in enumerate(BOARD):
        at = t0 + 0.08 * i
        k = ease_out((t - at) / 0.25)
        if k <= 0: continue
        y = 300 + 175 * i
        x = -80 * (1 - k)
        d.rounded_rectangle([70 + x, y - 70, 1010 + x, y + 70], radius=28, fill=(14, 18, 26, int(210 * k)))
        d.text((110 + x, y), what, font=font(58), fill=WHITE + (int(255 * k),), anchor="lm")
        stamp(img, t, verdict, at + 0.12, (870, y), color, rot=-6, size=72)
    big_words(img, "REAL REPS ONLY", t, t0 + 0.05, y=1060, size=118)
    # The App Store card, on "FaceRep".
    p = clamp((t - Wd('n-6', 3)) / 0.4)
    if p > 0:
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
        cd.text((190, 52), APP_NAME, font=font(38, UI_B), fill=(17, 19, 23))
        cd.text((190, 112), 'Search "FaceRep" on the App Store', font=font(29, UI_M), fill=(110, 115, 124))
        sc = 0.94 + 0.06 * k
        card = card.resize((int(cw * sc), int(ch * sc)), Image.BILINEAR)
        card.putalpha(card.getchannel("A").point(lambda v: int(v * clamp(p * 1.6))))
        img.alpha_composite(card, (int(cx - card.width / 2), int(cy - card.height / 2)))
        big_words(img, "ON THE APP STORE", t, Wd('n-6', 5), y=1560, size=96, box=INK, color=WHITE)
    return img

SEC_FN = {"hook": sec_hook, "mewing": sec_mewing, "gum": sec_gum, "bonesmash": sec_bonesmash, "tuck": sec_tuck,
          "outro": sec_outro}

def frame(t):
    i = max(j for j, (a, _) in enumerate(SECTIONS) if t >= a)
    a, key = SECTIONS[i]
    img = SEC_FN[key](t)
    if key != "outro": caption(img, t)
    if i: flash(img, t, a)  # a white flash on each cut, none on the cover
    return img.convert("RGB")

def frame_bytes(i):
    return frame(i / FPS).tobytes()

# ---------- sound: 021's phonk-style beat, stamps on the hits, a scratch and a drop for DON'T, the voice ----------
SR = 44100
def clip(path):
    # A voice clip as mono float samples at SR (any wav: mono or stereo, 16-bit, any rate).
    with wave.open(path) as w:
        ch, rate, n = w.getnchannels(), w.getframerate(), w.getnframes()
        a = np.frombuffer(w.readframes(n), np.int16).astype(np.float64) / 32768
    a = a.reshape(-1, ch).mean(axis=1)
    if rate != SR: a = np.interp(np.arange(int(len(a) * SR / rate)) * rate / SR, np.arange(len(a)), a)
    return a

def sound():
    n = int(END * SR)
    out = np.zeros(n)
    voice = np.zeros(n)
    tt = np.arange(n) / SR
    beat = 0.5
    def add(at, sig, into=None):
        buf = out if into is None else into
        i = int(at * SR); j = min(n, i + len(sig))
        if 0 <= i < n: buf[i:j] += sig[: j - i]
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
        x = np.arange(int(0.3 * SR)) / SR
        f = 900 + 700 * np.sin(2 * np.pi * 7 * x)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.random.default_rng(7).uniform(0.5, 1, len(x)) * np.exp(-x * 6) * 0.25
    def ding():
        x = np.arange(int(0.6 * SR)) / SR
        return (np.sin(2 * np.pi * 1568 * x) + 0.5 * np.sin(2 * np.pi * 2349 * x)) * np.exp(-x * 7) * 0.18
    notes = [55.0, 55.0, 65.4, 49.0]
    mel = [880, 0, 988, 0, 1047, 988, 880, 0, 784, 0, 880, 0, 988, 0, 880, 0]
    quiet = (DONT, Wd('n-4', 2))  # the beat drops out from DON'T until "Doctors"
    for i in range(int(END / beat) + 1):
        at = i * beat
        if at >= END - 0.3: break
        if quiet[0] - 0.05 <= at < quiet[1]: continue
        if i % 2 == 0 or i % 8 == 7: add(at, kick())
        add(at + beat / 2, hat()); add(at, hat(i % 4 == 2))
        if at >= V['n-2'] and mel[i % 16]: add(at, cowbell(mel[i % 16]))
        if i % 4 == 0: add(at, bass(notes[(i // 4) % 4], beat * 4))
    for a, _ in SECTIONS[1:]: add(a - 0.3, whoosh())
    for a in (CAP, HALF, DONT, REAL): add(a, hit())
    add(DONT - 0.05, scratch()); add(REAL + 0.05, ding()); add(Wd('n-6', 3), ding())
    out *= np.clip((END - tt) / 1.2, 0, 1)
    out = out / max(1e-6, np.abs(out).max()) * 0.8
    found = 0
    for k, at in V.items():  # the voice clips, where they exist
        p = f"{HERE}/voice/{k}.wav"
        if os.path.exists(p): add(at, clip(p), voice); found += 1
    if found:  # the beat ducks under the voice
        env = np.convolve(np.abs(voice) > 0.01, np.ones(int(0.15 * SR)) / int(0.15 * SR), "same")
        out = out * (1 - 0.55 * np.clip(env * 3, 0, 1)) * 0.6 + voice
        out = out / max(1e-6, np.abs(out).max()) * 0.9
    print(f"sound: {found}/6 voice clips" + ("" if found else " (beat only)"))
    pcm = (out * 32767).astype(np.int16)
    with wave.open(f"{OUT}/sound.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    if STILLS:
        times = [0.0, 1.3, 1.75, 2.6, 3.6, 6.0, 7.8, 8.4, 11.6, 12.9, 13.6, 15.0, 16.4, 17.2, 18.6, 19.5, 20.2, 21.6]
        shots = [frame(t) for t in times]
        for t, s in zip(times, shots): s.save(f"{OUT}/still-{t:04.1f}.jpg", quality=88)
        cols = 6
        sheet = Image.new("RGB", (270 * cols, 480 * math.ceil(len(shots) / cols)))
        for i, s in enumerate(shots): sheet.paste(s.resize((270, 480)), (270 * (i % cols), 480 * (i // cols)))
        sheet.save(f"{OUT}/sheet.jpg", quality=88)
        print("stills ok", len(shots), "END", END)
    else:
        sound()
        ff = subprocess.Popen(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
                               "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", f"{OUT}/sound.wav",
                               "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
                               "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", f"{OUT}/022-real-or-cap.mp4"],
                              stdin=subprocess.PIPE)
        total = int(END * FPS)
        from multiprocessing import Pool
        with Pool() as pool:  # frames drawn in parallel, written in order
            for i, buf in enumerate(pool.imap(frame_bytes, range(total), chunksize=6)):
                ff.stdin.write(buf)
                if i % 90 == 0: print(f"frame {i}/{total}", flush=True)
        ff.stdin.close(); ff.wait()
        print("video ok", ff.returncode)
