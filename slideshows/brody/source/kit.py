"""Slide kit: sizes, text, phone, chips, rings, arrows. Everything is drawn here; no picture is generated."""
import json, math, os; HERE = os.path.dirname(os.path.abspath(__file__))
import cairomini as m
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
R = os.path.normpath(HERE + '/../../../reels') + '/'
ART = json.load(open(HERE + '/art.json'))
ANTON = R + 'assets/Anton-Regular.ttf'; INTER = '/usr/share/fonts/opentype/inter/Inter-%s.otf'
WHITE, YEL, INK, RED, CYAN, GREEN = '#FFFFFF', '#FFD93B', '#14110F', '#E5322D', '#37D6F5', '#27C46B'
FMT = {  # ty/th: text zone, a0: top of the drawing zone, a1: last line that must stay visible
    'tiktok': dict(W=1080, H=1920, ty=178, th=420, a0=640, a1=1470, l=60, r=932, o=-56),
    'instagram': dict(W=1080, H=1440, ty=74, th=390, a0=490, a1=1385, l=76, r=1004, o=0),
}
_f = {}
def font(path, size):
    k = (path, int(size)); _f.setdefault(k, ImageFont.truetype(path, int(size))); return _f[k]

class Slide:
    def __init__(s, fmt):
        s.fmt = fmt; s.__dict__.update(FMT[fmt]); s.img = Image.new('RGBA', (s.W, s.H), '#000'); s.boxes = []
        s.zh = s.a1 - s.a0; s.cx = (s.l + s.r) / 2
    def layer(s, draw, blur=0, alpha=1):
        c = m.Ctx(s.W, s.H); draw(c); im = c.image(); c.free()
        if blur: im = im.filter(ImageFilter.GaussianBlur(blur))
        if alpha < 1: im.putalpha(im.getchannel('A').point(lambda v: int(v * alpha)))
        s.img.alpha_composite(im)
    def bg(s, top, bot, glow=None, gy=None):
        def d(c):
            c.fillp(['r', 0, 0, s.W, s.H, 0], dict(k='lin', p=[0, 0, 0, s.H], s=[[0, top], [1, bot]]))
            if glow: y = gy or s.a0 + 420; c.fillp(['r', 0, 0, s.W, s.H, 0], dict(k='rad', p=[540, y, 40, 540, y, 820], s=[[0, glow], [1, glow[:7] + '00']]))
        s.layer(d)
    def rays(s, col, n=18, y=None, alpha=.16):
        y = y or s.a0 + 430
        def d(c):
            for i in range(n):
                a = 2 * math.pi * i / n; b = a + math.pi / n
                c.fillp(f'M 540 {y} L {540 + 2200 * math.cos(a)} {y + 2200 * math.sin(a)} L {540 + 2200 * math.cos(b)} {y + 2200 * math.sin(b)} Z', col, alpha)
        s.layer(d)
    def art(s, name, x, y, sc, deg=0, flip=False, shadow=0.28, sy=None):
        def d(c):
            c.save(); c.translate(x, y); c.rotate(math.radians(deg)); c.scale(-sc if flip else sc, sy or sc); m.play(c, ART[name]); c.restore()
        if shadow:
            c = m.Ctx(s.W, s.H); d(c); im = c.image(); c.free()
            sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); a = im.getchannel('A').filter(ImageFilter.GaussianBlur(26)).point(lambda v: int(v * shadow))
            sh.putalpha(a); s.img.alpha_composite(sh, (0, 0)); base = ImageChops.offset(sh, 0, 0); s.img.alpha_composite(im)
        else: s.layer(d)
    # ---- text ------------------------------------------------------------------------------------------------------
    def headline(s, lines, maxw=900, maxsize=164, y=None, th=None):
        """lines: strings; *...* is yellow. All lines share one size: the biggest that fits the zone."""
        th = th or s.th; plain = [l.replace('*', '') for l in lines]; lh = 1.16; size = maxsize
        while True:
            f = font(ANTON, size)
            if max(f.getlength(p) for p in plain) <= maxw and len(lines) * size * lh <= th: break
            size -= 2
        f = font(ANTON, size); top = (y if y is not None else s.ty); st = max(7, size // 13)
        sh = Image.new('RGBA', s.img.size, (0, 0, 0, 0)); ds = ImageDraw.Draw(sh); lay = Image.new('RGBA', s.img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
        x0 = 9999; x1 = 0
        for pas in (0, 1):
            for i, l in enumerate(lines):
                w = f.getlength(plain[i]); x = 540 - w / 2; base = top + i * size * lh + size * 1.02; hi = False
                x0, x1 = min(x0, x), max(x1, x + w)
                for part in l.split('*'):
                    if part:
                        if pas == 0:
                            ds.text((x, base + 10), part, font=f, fill=(0, 0, 0, 150), anchor='ls', stroke_width=st, stroke_fill=(0, 0, 0, 150))
                            d.text((x, base), part, font=f, fill=INK, anchor='ls', stroke_width=st, stroke_fill=INK)
                        else: d.text((x, base), part, font=f, fill=YEL if hi else WHITE, anchor='ls')
                        x += f.getlength(part)
                    hi = not hi
        s.img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(9))); s.img.alpha_composite(lay)
        s.boxes.append(('headline', round(x0), round(top), round(x1), round(top + len(lines) * size * lh), size)); s.tsize = size
    def label(s, txt, x, y, size=40, fill=WHITE, bg=INK, face='ExtraBold', pad=(26, 15), anton=False, outline=None, bgalpha=1, deg=0):
        f = font(ANTON if anton else INTER % face, size); b = f.getbbox(txt, anchor='ls'); w = b[2] - b[0]
        cap = f.getbbox('H', anchor='ls'); ch = -cap[1]; W, H = w + 2 * pad[0], ch + 2 * pad[1] + 8
        def d(c):
            c.save(); c.translate(x, y); c.rotate(math.radians(deg))
            if bg: c.fillp(['r', -W / 2, -H / 2, W, H, H / 2 if not anton else 18], bg, bgalpha)
            if outline: c.strokep(['r', -W / 2, -H / 2, W, H, H / 2 if not anton else 18], 5, outline)
            c.restore()
        s.layer(d)
        t = Image.new('RGBA', s.img.size, (0, 0, 0, 0)); ImageDraw.Draw(t).text((x - w / 2 - b[0], y + ch / 2), txt, font=f, fill=fill, anchor='ls')
        if deg: t = t.rotate(-deg, center=(x, y), resample=Image.BICUBIC)
        s.img.alpha_composite(t); s.boxes.append((txt, round(x - W / 2), round(y - H / 2), round(x + W / 2), round(y + H / 2), size)); return W, H
    def text(s, txt, x, y, size, fill=INK, face='ExtraBold', anton=False, anchor='mm', stroke=0, sfill=INK):
        f = font(ANTON if anton else INTER % face, size); d = ImageDraw.Draw(s.img); d.text((x, y), txt, font=f, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill=sfill)
        b = d.textbbox((x, y), txt, font=f, anchor=anchor); s.boxes.append((txt, *map(round, b), size))
    def card(s, x, y, w, h, r=36, fill=WHITE, line=INK, lw=6, shadow=True):
        if shadow: s.layer(lambda c: c.fillp(['r', x, y + 14, w, h, r], '#000000', .35), blur=16)
        s.layer(lambda c: (c.fillp(['r', x, y, w, h, r], fill), c.strokep(['r', x, y, w, h, r], lw, line) if lw else None))
    def tick(s, x, y, r, ok=True, ring=True):
        def d(c):
            c.fillp(['e', x, y, r, r], GREEN if ok else RED); c.strokep(['e', x, y, r, r], max(4, r * .12), INK if ring else WHITE)
            k = r * .45
            p = f'M {x - k} {y + k * .05} L {x - k * .2} {y + k * .75} L {x + k * 1.05} {y - k * .7}' if ok else f'M {x - k} {y - k} L {x + k} {y + k} M {x + k} {y - k} L {x - k} {y + k}'
            c.strokep(p, r * .26, WHITE)
        s.layer(d)
    def ring(s, x, y, r, frac, big, small, col=RED):
        s.layer(lambda c: c.fillp(['e', x, y + 10, r + 16, r + 16], '#000000', .35), blur=14)
        def d(c):
            c.fillp(['e', x, y, r + 16, r + 16], WHITE); c.strokep(['e', x, y, r + 16, r + 16], 6, INK); c.strokep(['e', x, y, r - 16, r - 16], 20, '#ECE7E2')
            c.new_path(); c.arc(x, y, r - 16, -math.pi / 2, -math.pi / 2 + 2 * math.pi * frac); c.src(col); c.set_line_width(20); c.set_line_cap(1); m.F['stroke'](c.c)
        s.layer(d); s.text(big, x, y - r * .1, r * .85, anton=True); s.text(small, x, y + r * .46, r * .21)
    def arrow(s, pts, w=26, col=YEL, head=44, line=INK):
        """pts: a quadratic (start, control, end)."""
        (x0, y0), (cx, cy), (x1, y1) = pts; a = math.atan2(y1 - cy, x1 - cx); bx, by = x1 - head * .7 * math.cos(a), y1 - head * .7 * math.sin(a)
        hd = ' '.join(f'{"M" if i == 0 else "L"} {x1 + head * k * math.cos(a + t)} {y1 + head * k * math.sin(a + t)}' for i, (k, t) in enumerate([(.55, 0), (1.12, 2.35), (1.12, -2.35)])) + ' Z'
        def d(c):
            for ww, cc in ((w + 14, line), (w, col)):
                c.strokep(f'M {x0} {y0} Q {cx} {cy} {bx} {by}', ww, cc, cap=1 if ww == w else 1)
                c.fillp(hd, cc); c.strokep(hd, 14 if cc == line else 2, cc)
        s.layer(d)
    def screen(s, name, cx, top, w, deg=0, h=None, edit=None):
        """The app's real screen in a phone. h crops the phone's height (it runs off the bottom)."""
        k = 2; scr = Image.open(R + f'screens/{name}.jpg').convert('RGB')
        if edit: scr = edit(scr)
        iw = w - 28; ih = round(iw * scr.height / scr.width); W, H = w * k, (ih + 28) * k
        c = m.Ctx(W + 40, H + 40)
        c.fillp(['r', 20, 20, W, H, 78 * k * w / 468], '#050505'); c.strokep(['r', 20, 20, W, H, 78 * k * w / 468], 8, '#3a3a3e'); ph = c.image(); c.free()
        mk = Image.new('L', (iw * k, ih * k), 0); ImageDraw.Draw(mk).rounded_rectangle((0, 0, iw * k - 1, ih * k - 1), 64 * k * w / 468, fill=255)
        ph.paste(scr.resize((iw * k, ih * k), Image.LANCZOS), (20 + 14 * k, 20 + 14 * k), mk)
        iwid, ihei = 132 * w / 468 * k, 38 * w / 468 * k; d = ImageDraw.Draw(ph); x = 20 + W / 2; y = 20 + 34 * k * w / 468
        d.rounded_rectangle((x - iwid / 2, y, x + iwid / 2, y + ihei), ihei / 2, fill='#000')
        full = Image.new('RGBA', (ph.width + 400, ph.height + 400), (0, 0, 0, 0)); full.paste(ph, (200, 200)); full = full.rotate(-deg, resample=Image.BICUBIC)
        full = full.resize((full.width // k, full.height // k), Image.LANCZOS)
        px, py = round(cx - full.width / 2), round(top - 100 - 10)
        sh = Image.new('RGBA', s.img.size, (0, 0, 0, 0)); a = Image.new('L', s.img.size, 0); a.paste(full.getchannel('A'), (px, py + 26)); sh.putalpha(a.filter(ImageFilter.GaussianBlur(28)).point(lambda v: int(v * .55)))
        s.img.alpha_composite(sh); t = Image.new('RGBA', s.img.size, (0, 0, 0, 0)); t.paste(full, (px, py)); s.img.alpha_composite(t)
    def lift(s, name, box, cx, cy, w, deg=0, r=34, edit=None):
        """A piece of the same screen, lifted out and enlarged."""
        scr = Image.open(R + f'screens/{name}.jpg').convert('RGB')
        if edit: scr = edit(scr)
        cut = scr.crop(box); h = round(w * cut.height / cut.width); k = 2; cut = cut.resize((w * k, h * k), Image.LANCZOS).convert('RGBA')
        mk = Image.new('L', cut.size, 0); ImageDraw.Draw(mk).rounded_rectangle((0, 0, cut.width - 1, cut.height - 1), r * k, fill=255); cut.putalpha(mk)
        p = Image.new('RGBA', (cut.width + 240, cut.height + 240), (0, 0, 0, 0)); ImageDraw.Draw(p).rounded_rectangle((120 - 12, 120 - 12, 120 + cut.width + 12, 120 + cut.height + 12), (r + 6) * k, fill=YEL)
        p.alpha_composite(cut, (120, 120)); p = p.rotate(-deg, resample=Image.BICUBIC).resize((p.width // k, p.height // k), Image.LANCZOS)
        x, y = round(cx - p.width / 2), round(cy - p.height / 2); a = Image.new('L', s.img.size, 0); a.paste(p.getchannel('A'), (x, y + 20)); sh = Image.new('RGBA', s.img.size, (0, 0, 0, 0)); sh.putalpha(a.filter(ImageFilter.GaussianBlur(22)).point(lambda v: int(v * .6)))
        s.img.alpha_composite(sh); t = Image.new('RGBA', s.img.size, (0, 0, 0, 0)); t.paste(p, (x, y)); s.img.alpha_composite(t)
        s.boxes.append((f'lift:{name}', round(cx - w / 2), round(cy - h / 2), round(cx + w / 2), round(cy + h / 2), 0))
    def appline(s, y=None):
        """The quiet last-slide reminder."""
        w, h = 560, 132; x = s.cx - w / 2; y = y or s.a1 - h - 4
        s.card(x, y, w, h, 34, lw=5); ic = Image.open(R + 'assets/icon.png').convert('RGBA').resize((96, 96), Image.LANCZOS); mk = Image.new('L', (96, 96), 0); ImageDraw.Draw(mk).rounded_rectangle((0, 0, 95, 95), 22, fill=255)
        s.img.paste(ic, (round(x + 20), round(y + 18)), mk); s.text('FaceRep', x + 142, y + 46, 54, anton=True, anchor='lm'); s.text('On the App Store', x + 142, y + 98, 31, face='SemiBold', fill='#5A534E', anchor='lm')
    def save(s, path): s.img.convert('RGB').save(path, optimize=True)
