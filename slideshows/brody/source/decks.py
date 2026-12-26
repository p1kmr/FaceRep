"""The five slideshows. Every slide is drawn for TikTok (1080x1920) and for Instagram (1080x1440)."""
import sys, os, math, random
from kit import *

# ---------------------------------------------------------------- backgrounds
def party(s):
    s.bg('#1FA3B8', '#0E5E7E', '#7DE3EA'); rnd = random.Random(4)
    s.layer(lambda c: [c.fillp(['e', rnd.uniform(0, 1080), rnd.uniform(0, s.H), r, r], rnd.choice(['#FFFFFF', '#FFD93B', '#A6F2FF']), .16) for r in [rnd.uniform(24, 90) for _ in range(26)]], blur=3)
def teal(s): s.bg('#1FA3B8', '#0E5E7E', '#5FD3DE')
def red(s): s.bg('#FF6B35', '#C4241C', '#FF9A5A'); s.rays('#FFFFFF', alpha=.10)
def redflat(s): s.bg('#F2552C', '#B7211A', '#FF8A4D')
def warm(s): s.bg('#FF9D2E', '#E0641A', '#FFC46B')
def indigo(s): s.bg('#4A46B5', '#231F66', '#7C78E8')
def night(s):
    s.bg('#2B2A78', '#15133F', '#5551C4'); rnd = random.Random(7)
    s.layer(lambda c: [c.fillp(['e', rnd.uniform(0, 1080), rnd.uniform(0, s.H), r, r], '#FFFFFF', .7) for r in [rnd.uniform(1.5, 4) for _ in range(60)]])
def morning(s):
    s.bg('#5B4FC0', '#F08A5D', '#FFC58A')
def green(s): s.bg('#17A077', '#0A5A48', '#55D6A8')
def room(s): s.bg('#0F3B38', '#061C1E')

FRONT = 2.16                                   # the size of a front portrait
def eye_y(s): return s.a0 + 476                # its eye line

# ---------------------------------------------------------------- A: freezes in photos (call-out)
def brackets(s, x0, y0, x1, y1, l=92, w=11, col=WHITE):
    s.layer(lambda c: [c.strokep(f'M {x} {y + sy * l} L {x} {y} L {x + sx * l} {y}', w, col) for x, y, sx, sy in ((x0, y0, 1, 1), (x1, y0, -1, 1), (x0, y1, 1, -1), (x1, y1, -1, -1))])
def frost(s, a=.8):
    rnd = random.Random(2)
    def d(c):
        for i in range(70):
            side = rnd.randrange(4); L = rnd.uniform(60, 210); w = rnd.uniform(16, 52)
            if side == 0: p = rnd.uniform(s.a0 - 40, s.H); q = f'M 0 {p - w} L {L} {p} L 0 {p + w} Z'
            elif side == 1: p = rnd.uniform(s.a0 - 40, s.H); q = f'M {s.W} {p - w} L {s.W - L} {p} L {s.W} {p + w} Z'
            else: p = rnd.uniform(0, s.W); L *= .8; q = f'M {p - w} {s.H} L {p} {s.H - L} L {p + w} {s.H} Z'
            c.fillp(q, rnd.choice(['#E9FBFF', '#BFEFFF', '#FFFFFF']), rnd.uniform(.35, .8) * a)
    s.layer(d)
def a1(s):
    party(s); y = eye_y(s) + 14; s.art('freeze', 540, y, FRONT)
    brackets(s, 150, y - 480, 930, y + 372, 100, 13)
    s.layer(lambda c: c.strokep(['r', 322, y - 128, 436, 392, 14], 6, YEL))
    s.label('3', 210, y - 408, 64, INK, YEL, pad=(30, 18))
    s.headline(['Guys who *freeze*', '*in photos,*', 'this is for you'])
def a2(s):
    teal(s); y = eye_y(s); s.art('freeze', 540, y, FRONT); frost(s)
    s.ring(858 + s.o, y + 222, 112, .82, '9', 'SECONDS')
    s.headline(["It's not your face.", 'You held the smile', '*too long*'])
def a3(s):
    teal(s); y = eye_y(s); s.art('breathe', 480 + s.o, y, FRONT); o = s.o - 126; y += 14
    def puff(c):
        for x, yy, r in ((690, y + 200, 34), (752, y + 206, 50), (826, y + 188, 62), (900, y + 214, 48), (846, y + 240, 50), (772, y + 236, 40)): c.fillp(['e', x + o, yy, r + 5, r + 5], '#0E4B66', .9)
        for x, yy, r in ((690, y + 200, 34), (752, y + 206, 50), (826, y + 188, 62), (900, y + 214, 48), (846, y + 240, 50), (772, y + 236, 40)): c.fillp(['e', x + o, yy, r, r], '#F3FDFF')
    s.layer(puff)
    s.headline(['Close your eyes.', 'Breathe out.', '*Open, then smile*'])
def mirror_edit(scr):
    """The mirror shows whoever holds the phone. The store picture's person is swapped for the drawn Brody."""
    x0, y0, x1, y1 = 637, 1080, 1006, 1578; w, h = x1 - x0, y1 - y0
    c = m.Ctx(w, h); c.fillp(['r', 0, 0, w, h, 0], '#2A7F95'); c.save(); c.translate(w / 2, h * .5); c.scale(.98, .98); m.play(c, ART['cheekSmile']); c.restore()
    c.strokep(f'M 28 32 L 42 46 M 28 44 L 28 32 L 40 32 M 26 24 L 26 24', 5, WHITE)
    c.strokep(f'M {w - 44} 22 L {w - 24} 42 M {w - 24} 22 L {w - 44} 42', 5, WHITE); im = c.image().convert('RGB'); c.free()
    mk = Image.new('L', (w * 2, h * 2), 0); ImageDraw.Draw(mk).rounded_rectangle((0, 0, w * 2 - 1, h * 2 - 1), 104, fill=255); scr = scr.copy(); scr.paste(im, (x0, y0), mk.resize((w, h), Image.LANCZOS)); return scr
def a4(s):
    teal(s); s.screen('workout-mirror-man', 440 + s.o, s.a0 - 4, 540, -3, edit=mirror_edit)
    s.lift('workout-mirror-man', (630, 1074, 1012, 1584), 814 + s.o, s.a0 + 530, 330, 4, edit=mirror_edit)
    s.headline(['Cheeks up too.', "*Practice it* in", "FaceRep's mirror"])
def a5(s):
    teal(s); y = s.a0 + 430; s.art('sidePhoto', 480 + s.o, y, 2.0); o = s.o
    s.arrow([(780 + o, y + 40), (850 + o, y + 34), (940 + o, y + 40)], 26); s.arrow([(800 + o, y + 170), (850 + o, y + 240), (790 + o, y + 330)], 26)
    s.headline(['Face a little', 'forward. *Chin a*', '*little down*'])
def teeth(s, x, y, gap):
    """A close-up of a mouth, in a card."""
    s.card(x, y, 440, 470, 44, '#F2C4A0')
    d = f'M {x + 40} {y + 190} Q {x + 220} {y + 130} {x + 400} {y + 190} Q {x + 420} {y + 260} {x + 390} {y + 320} Q {x + 220} {y + 390} {x + 50} {y + 320} Q {x + 20} {y + 260} {x + 40} {y + 190} Z'
    def dr(c):
        c.fillp(f'M {x + 18} {y + 186} Q {x + 220} {y + 96} {x + 422} {y + 186} Q {x + 446} {y + 262} {x + 408} {y + 338} Q {x + 220} {y + 426} {x + 32} {y + 338} Q {x - 6} {y + 262} {x + 18} {y + 186} Z', '#D9907F')
        c.fillp(d, '#4A1820'); c.save(); c.clipp(d); mid = y + 258; g = gap / 2
        for i in range(8):
            xx = x + 20 + i * 50
            c.fillp(['r', xx + 2, mid - 150 - g, 46, 150, 14], WHITE); c.strokep(['r', xx + 2, mid - 150 - g, 46, 150, 14], 3, '#BDB2AA')
            c.fillp(['r', xx + 2, mid + g, 46, 150, 14], '#FBF7F2'); c.strokep(['r', xx + 2, mid + g, 46, 150, 14], 3, '#BDB2AA')
        c.restore(); c.strokep(d, 7, '#4A2C22')
    s.layer(dr); s.tick(x + 220, y + 470, 58, gap > 0)
def a6(s):
    teal(s); y = s.a0 + (130 if s.fmt == 'tiktok' else 170); teeth(s, 40 if s.fmt == 'tiktok' else 60, y, 0); teeth(s, 500 if s.fmt == 'tiktok' else 580, y, 26)
    s.headline(["Don't bite down.", '*Leave a tiny gap*'], maxsize=150)
def checklist(s, items, y, rh=112, fs=50):
    x, w = s.l, s.r - s.l
    s.card(x, y, w, rh * len(items) + 36, 40)
    for i, t in enumerate(items): yy = y + 18 + rh * i + rh / 2; s.tick(x + 72, yy, 31); s.text(t, x + 130, yy, fs, face='Bold', anchor='lm')
def a7(s):
    teal(s); checklist(s, ['Eyes closed, breathe out', 'Push your cheeks up', 'Face forward, chin down', 'Teeth slightly apart'], s.a0 + 70, 128, 54); s.appline()
    s.headline(['Save this for your', '*next photo*'])

# ---------------------------------------------------------------- B: workout mistakes (listicle)
def b1(s):
    red(s); y = eye_y(s); s.art('strain', 540, y, FRONT)
    for i, (x, dy) in enumerate(((150, 40), (932, 60), (140, 300), (944, 316))): s.tick(x, y + dy, 62, False, ring=False)
    s.headline(['4 *face workout*', '*mistakes* every', 'beginner should stop'])
def b2(s):
    redflat(s); y = eye_y(s); s.art('cheekSmile', 480 + s.o, y, FRONT); s.ring(838 + s.o, y + 196, 138, .8, '5', 'SECONDS')
    s.headline(['1. *Too fast.*', 'Hold each rep', 'about 5 seconds'])
def b3(s):
    redflat(s); y = eye_y(s); s.art('strain', 440 + s.o, y, FRONT)
    s.layer(lambda c: [c.fillp(['e', 440 + s.o + k * 150, y + 168, 34, 62, k * .15], '#FF2A1C', .55) for k in (-1, 1)], blur=9)
    x, t, h = s.r - 116, y - 210, 560; s.card(x, t, 112, h, 40)
    def bar(c):
        c.fillp(['r', x + 24, t + 24, 64, h - 48, 26], '#EDE7E1'); c.save(); c.clipp(['r', x + 24, t + 24, 64, h - 48, 26]); c.fillp(['r', x, t + h / 2, 112, h, 0], GREEN); c.restore(); c.strokep(f'M {x - 26} {t + h / 2} L {x + 138} {t + h / 2}', 10, INK)
    s.layer(bar); s.tick(x + 56, t + 92, 36, False); s.label('50%', x + 30, t + h / 2 - 2, 46, INK, YEL, anton=True, pad=(20, 12), outline=INK)
    s.label('Jaw pain or clicking? Skip jaw moves.', (s.l + s.r - 150) / 2, s.a1 - 30, 34, INK, WHITE, 'Bold')
    s.headline(['2. *Too hard.* On your', 'jaw, use half', 'your strength'])
def b4(s):
    redflat(s); s.screen('workout-man', 420 + s.o, s.a0 - 4, 540, -3)
    s.lift('workout-man', (50, 1885, 720, 2205), 690 + s.o, s.a0 + 770, 600, 3)
    s.headline(['3. *Guessing.*', 'FaceRep counts every', 'rep and every hold'])
def week(s, y, done, ok):
    w = s.r - s.l; s.card(s.l, y, w, 210, 44)
    for i, n in enumerate('MTWTFSS'):
        x = s.l + w * (i + .64) / 7.28; s.text(n, x, y + 48, 42, face='Bold', fill='#6A625C')
        s.layer(lambda c: (c.fillp(['e', x, y + 128, 45, 45], GREEN if i in done else '#EDE7E1'), c.strokep(['e', x, y + 128, 45, 45], 5, INK if i in done else '#CFC7BF'), c.strokep(f'M {x - 19} {y + 130} L {x - 4} {y + 145} L {x + 22} {y + 112}', 12, WHITE) if i in done else None))
    s.tick(s.r - 16, y + 2, 46, ok)
def b5(s):
    redflat(s); y = s.a0 + 130; week(s, y, {2}, False); s.arrow([(s.cx, y + 246), (s.cx, y + 280), (s.cx, y + 336)], 26); week(s, y + 372, set(range(7)), True)
    s.headline(['4. *Once a week.*', 'Do a few minutes', 'a day instead'])
def b6(s):
    redflat(s); y = s.a0 + 70
    for i, (t, ok) in enumerate((('Trains muscle', 1), ('Burns face fat', 0), ('Changes bones', 0))):
        yy = y + i * 236; s.card(s.l, yy, s.r - s.l, 190, 44, WHITE if ok else '#F3D9D3'); x = s.l; s.tick(x + 112, yy + 95, 60, bool(ok)); s.text(t, x + 210, yy + 95, 82, anton=True, anchor='lm', fill=INK if ok else '#7A3A32')
        if not ok: w = font(ANTON, 82).getlength(t); s.layer(lambda c: c.strokep(f'M {x + 196} {yy + 104} L {x + 224 + w} {yy + 88}', 13, RED))
    s.headline(['*It trains muscle.*', "It won't burn fat", 'or change bones'])
def b7(s):
    redflat(s); y = s.a0 + (30 if s.fmt == 'tiktok' else 70)
    for i, t in enumerate(('Too fast', 'Too hard', 'Guessing', 'Once a week')):
        w = (s.r - s.l - 24) / 2; x, yy = s.l + (i % 2) * (w + 24), y + (i // 2) * 300; s.card(x, yy, w, 264, 44); s.text(str(i + 1), x + w / 2, yy + 92, 132, anton=True, fill=RED); s.text(t, x + w / 2, yy + 208, 48, face='ExtraBold')
    s.appline(); s.headline(['Which one', '*is yours?*'])

# ---------------------------------------------------------------- C: mouth smile vs cheek smile (comparison)
def split(s):
    s.layer(lambda c: (c.fillp(['r', 0, 0, 541, s.H, 0], dict(k='lin', p=[0, 0, 0, s.H], s=[[0, '#7F93AB'], [1, '#475A73']])), c.fillp(['r', 540, 0, 540, s.H, 0], dict(k='lin', p=[0, 0, 0, s.H], s=[[0, '#FFB03A'], [1, '#EE7320']]))))
def c1(s):
    split(s); y = eye_y(s) - 18
    for name, x0 in (('mouthSmile', 0), ('cheekSmile', 540)):
        def d(c): c.save(); c.clipp(['r', x0, 0, 540, s.H, 0]); c.translate(x0 + 270, y); c.scale(1.66, 1.66); m.play(c, ART[name]); c.restore()
        s.layer(d)
    s.layer(lambda c: c.strokep(f'M 540 {s.a0 - 14} L 540 {s.H}', 12, WHITE, cap=0))
    s.label('MOUTH', 270, y + 322, 62, WHITE, INK, anton=True, pad=(30, 18)); s.label('CHEEKS', 810, y + 322, 62, INK, YEL, anton=True, pad=(30, 18))
    s.headline(['Mouth smile vs cheek', 'smile. *Only one*', '*reaches your eyes*'])
def c2(s):
    warm(s); y = eye_y(s); s.art('mouthSmile', 540, y, FRONT); brackets(s, 366, y - 68, 714, y + 58, 40, 9, YEL); s.tick(826, y - 4, 50, False); s.tick(826, y + 184, 50, True)
    s.headline(['Your mouth', 'is smiling.', "*Your eyes aren't*"])
def c3(s):
    warm(s); s.screen('workout', 500 + s.o, s.a0 - 4, 500, -3); s.lift('workout', (40, 1596, 1040, 1886), 560 + s.o, s.a0 + 742, 800, 2)
    s.headline(['Cheeks up is an', 'exercise: *Cheek Lift,*', 'in FaceRep'])
def c4(s):
    warm(s); y = eye_y(s); s.art('mouthSmile', 540, y, FRONT)
    s.arrow([(376, y + 168), (300, y + 176), (222, y + 128)]); s.arrow([(704, y + 168), (780, y + 176), (858, y + 128)])
    s.headline(['Try it now.', 'Lips closed.', '*Smile wide*'])
def c5(s):
    warm(s); y = eye_y(s); s.art('cheekSmile', 540, y, FRONT)
    s.arrow([(252, y + 250), (240, y + 160), (266, y + 66)]); s.arrow([(828, y + 250), (840, y + 160), (814, y + 66)])
    s.headline(['Now push your', 'cheeks up, *toward*', '*your eyes*'])
def c6(s):
    warm(s); y = s.a0 + 240; w = s.r - s.l; g = (w - 230) / 5.55; s.ring(s.cx - 226, y, 184, .8, '5', 'HOLD'); s.ring(s.cx + 226, y, 184, .6, '3', 'RELAX', CYAN); s.card(s.l, y + 270, w, 270, 44); x0 = s.l + 78
    s.layer(lambda c: [(c.fillp(['e', x0 + (i % 6) * g, y + 346 + (i // 6) * 118, 40, 40], RED if i < 11 else YEL), c.strokep(['e', x0 + (i % 6) * g, y + 346 + (i // 6) * 118, 40, 40], 5, INK)) for i in range(12)])
    s.text('x12', s.r - 92, y + 405, 92, anton=True)
    s.headline(['Hold *5 seconds.*', 'Relax for 3.', '*Repeat 12 times*'])
def c7(s):
    warm(s); y = s.a0 + (396 if s.fmt == 'tiktok' else 456); X = s.cx; s.art('cheekSmile', X, y, 1.72); brackets(s, X - 148, y - 58, X + 148, y + 50, 36, 9, YEL)
    s.label('YES', X - 350, y + 40, 88, WHITE, GREEN, anton=True, pad=(36, 24), outline=INK); s.label('NO', X + 350, y + 40, 88, WHITE, RED, anton=True, pad=(44, 24), outline=INK)
    s.appline(); s.headline(['Did your', '*eyes move?*'])

# ---------------------------------------------------------------- D: puffy mornings (regret reveal)
def window(s, x, y, w, h, day=True):
    def d(c):
        c.fillp(['r', x, y, w, h, 18], dict(k='lin', p=[0, y, 0, y + h], s=[[0, '#7FC4FF'], [1, '#FFE0A3']] if day else [[0, '#0E0D33'], [1, '#2F2C86']]))
        c.save(); c.clipp(['r', x, y, w, h, 18])
        if day: c.fillp(['e', x + w * .62, y + h * .74, w * .2, w * .2], '#FFD93B')
        else: c.fillp(['e', x + w * .66, y + h * .32, w * .16, w * .16], '#FFF3C4'); c.fillp(['e', x + w * .6, y + h * .28, w * .14, w * .14], '#17153F')
        c.restore(); c.strokep(['r', x, y, w, h, 18], 18, '#FFF6EA'); c.strokep(f'M {x + w / 2} {y} L {x + w / 2} {y + h} M {x} {y + h / 2} L {x + w} {y + h / 2}', 10, '#FFF6EA')
    s.layer(d)
def d1(s):
    morning(s); window(s, 54, s.a0 + 20, 270, 330); y = eye_y(s) + 6; s.art('puffy', 580, y, FRONT); s.art('clock', 176, s.a1 - 140, 1.12)
    s.headline(['If you *wake up*', '*puffy,* fix this', 'before bed'])
def bed(s, M, pillows=1, water=False):
    """He lies on his back, seen from the side: his side portrait turned a quarter. M: the top of the mattress."""
    K = 1.42; line = '#2B2550'; up = 118 * pillows; hx, hy = 330, M - up - 176; tilt = -90 + (13 if pillows > 1 else 3)
    def base(c): c.fillp(['r', 18, M - 330, 50, s.H, 16], '#8A5A34'); c.strokep(['r', 18, M - 330, 50, s.H, 16], 6, line)
    s.layer(base)
    for i in range(pillows): s.art(['pillow', 'pillow2'][i], 316 - i * 6, M - 62 - i * 118, 1.16, -2 * i, shadow=.15)
    s.art('sideSleep', hx, hy, K, tilt, shadow=.18); sx = hx + 262 * K + (6 if pillows > 1 else 0); top = hy - 90 * K + (70 if pillows > 1 else 0)
    q = f'M {sx - 34} {M + 20} C {sx - 60} {M - up * .5}, {sx - 40} {top + 60}, {sx + 40} {top + 6} C {sx + 130} {top - 50}, {sx + 240} {top - 10}, 1140 {top + 60} L 1140 {M + 20} Z'
    fold = f'M {sx - 40} {M + 30} C {sx - 66} {M - up * .5}, {sx - 46} {top + 60}, {sx + 40} {top + 6} C {sx + 58} {top - 4}, {sx + 76} {top - 12}, {sx + 96} {top - 18} C {sx + 30} {top + 70}, {sx + 24} {M - up * .6}, {sx + 50} {M + 30} Z'
    s.layer(lambda c: (c.fillp(q, '#E5533D'), c.save(), c.clipp(q), [c.strokep(f'M {sx + 150 + i * 120} {top - 60} C {sx + 120 + i * 120} {top + 160}, {sx + 170 + i * 120} {M - 60}, {sx + 140 + i * 120} {M + 20}', 9, '#C23C2A') for i in range(4)], c.fillp(fold, '#FFF6EA'), c.strokep(fold, 5, line), c.restore(), c.strokep(q, 6, line)))
    s.layer(lambda c: (c.fillp(['r', -20, M, 1120, s.H, 0], '#EDEBFF'), c.fillp(['r', -20, M, 1120, 40, 0], '#D3CFF6'), c.strokep(f'M 0 {M} L 1080 {M}', 6, line), c.fillp(['r', -20, M + 150, 1120, 84, 0], '#8A5A34'), c.fillp(['r', -20, M + 212, 1120, 22, 0], '#6E4526'), c.strokep(f'M 0 {M + 150} L 1080 {M + 150} M 0 {M + 234} L 1080 {M + 234}', 6, line), c.fillp(['r', -20, M + 237, 1120, s.H, 0], '#17143F')))
    if water:
        for x, yy, k, deg in ((hx + 70, hy - 262, 1.7, 0), (hx - 30, hy - 236, 1.2, 0), (hx + 158, hy - 226, 1.3, 0), (hx + 196, hy - 316, .9, 0)): s.art('drop', x, yy, k, deg, shadow=.15)
def d2(s):
    night(s); window(s, 740, s.a0 + 10, 230, 270, False); bed(s, s.a0 + 690, 1, True)
    s.headline(["Usually it's not fat.", "It's *water,* from", 'lying flat all night'])
def d3(s):
    indigo(s); s.screen('today', 540, s.a0 - 4, 560, -3)
    s.headline(['FaceRep trains muscle.', 'For the water,', '*do this tonight:*'])
def d4(s):
    indigo(s); y = s.a0 + 330; s.art('salt', 440, y, 2.5, -24); rnd = random.Random(3)
    s.tick(790, y + 150, 100, False); s.label('Salt makes your body hold on to water', s.cx, s.a1 - 60, 38, INK, WHITE, 'Bold')
    s.headline(['*Less salt*', 'at dinner'], maxsize=172)
def d5(s):
    night(s); bed(s, s.a0 + 710, 2)
    s.label('+1 PILLOW', 750, s.a0 + 70, 66, INK, YEL, anton=True, pad=(34, 20), outline=INK, deg=4)
    s.headline(['Sleep with your', '*head a little higher*'], maxsize=150)
def d6(s):
    morning(s); window(s, 720, s.a0 + 10, 290, 340); y = eye_y(s) + 6; s.art('awake', 470, y, FRONT); s.label('SAME DAY', 846 + s.o * 1.2, s.a1 - 90, 58, INK, YEL, anton=True, pad=(30, 18), outline=INK, deg=-4)
    s.headline(['It usually', '*goes down* once', "you're up"])
def d7(s):
    indigo(s); y = s.a0 + (10 if s.fmt == 'tiktok' else 60); checklist(s, ['Less salt at dinner', 'Head a little higher', 'Get up and move'], y + 60, rh=128, fs=58)
    s.label('Puffy all day, or it stays? Ask a doctor.', s.cx, y + 566, 37, WHITE, '#17153F', 'Bold'); s.appline()
    s.headline(['Puffy this morning?', '*Yes or no*'])

# ---------------------------------------------------------------- E: phone neck (open loop)
def glowphone(s, x, y, k=1.0):
    s.layer(lambda c: c.fillp(['e', x, y, 330 * k, 330 * k], dict(k='rad', p=[x, y, 10, x, y, 330 * k], s=[[0, '#A8F0FFcc'], [1, '#A8F0FF00']])))
def sidephone(s, x, y, deg=-28, k=1.0):
    """The phone from its side, in a hand, the screen towards him."""
    def d(c):
        c.save(); c.translate(x, y); c.rotate(math.radians(deg)); c.scale(k, k)
        b = 'M -78 -150 Q -80 -166 -62 -164 L 12 -146 Q 26 -142 26 -128 L 26 118 Q 26 132 12 134 L -62 146 Q -80 148 -78 130 Z'; c.fillp(b, '#1F2333'); c.strokep(b, 8, '#0B0D16')
        g = 'M -66 -144 L 6 -128 L 6 118 L -66 130 Z'; c.fillp(g, '#E9FCFF'); c.save(); c.clipp(g); c.fillp('M -70 -150 L 10 -134 L 10 -86 L -70 -98 Z', '#37D6F5')
        for n, yy in enumerate((-70, -30, 10)): c.fillp(['r', -56 if n % 2 == 0 else -34, yy, 42, 24, 10], '#9BE3F2' if n % 2 == 0 else '#FFD93B')
        c.restore()
        arm = 'M 6 40 C 60 40, 90 90, 120 170 L 210 520 L 60 560 L 0 200 C -30 150, -40 90, 6 40 Z'
        c.fillp('M 90 150 C 130 130, 170 160, 190 210 L 300 700 L 110 740 L 50 260 Z', '#26355A'); c.strokep('M 90 150 C 130 130, 170 160, 190 210 L 300 700 L 110 740 L 50 260 Z', 7, '#4A2C22')
        h = 'M 20 -4 C 50 -24, 84 10, 100 60 C 124 100, 150 130, 150 180 C 130 230, 80 240, 54 214 C 30 180, 14 140, 8 96 Z'; c.fillp(h, '#F2C4A0'); c.strokep(h, 6, '#4A2C22')
        for yy in (20, 56, 92): c.fillp(['r', -28, yy, 66, 34, 17], '#F2C4A0'); c.strokep(['r', -28, yy, 66, 34, 17], 5, '#4A2C22')
        c.restore()
    s.layer(d)
def spine(s, x, y, sc, name, col):
    e = ART[name + '.pts']['ear']; ex, ey = x + e[0] * sc, y + e[1] * sc; sx, sy = x - 30 * sc if name == 'sideLean' else ex, y + 312 * sc
    s.layer(lambda c: (c.strokep(f'M {ex} {ey} L {sx} {sy}', 20, INK), c.strokep(f'M {ex} {ey} L {sx} {sy}', 11, col, dash=[30, 22]), [(c.fillp(['e', a, b, 22, 22], col), c.strokep(['e', a, b, 22, 22], 6, INK)) for a, b in ((ex, ey), (sx, sy))]))
    return ex, ey, sx, sy
def e1(s):
    room(s); y = s.a0 + 340; glowphone(s, 900, y + 330, 1.35); s.art('sideLean', 236, y, 2.0); sidephone(s, 968, y + 436, -22, 1.02)
    s.layer(lambda c: c.fillp(['e', 566, y + 260, 260, 220], dict(k='rad', p=[566, y + 260, 10, 566, y + 260, 260], s=[[0, '#8FEAFF55'], [1, '#8FEAFF00']])))
    s.headline(['Someone explain how', '*one phone* turned', 'into *this neck*'])
def e2(s):
    green(s); K = 1.72; x, y = 340 + s.o * .6, s.a0 + 268; s.art('sideLean', x, y, K); spine(s, x, y, K, 'sideLean', '#FF4B45')
    j = ART['sideLean.pts']['jaw']; s.layer(lambda c: c.strokep(['e', x + j[0] * K - 6, y + j[1] * K - 6, 84, 84], 11, YEL))
    s.headline(['Look down: your head', 'drifts forward and', '*your jaw hides*'])
def e3(s):
    green(s); s.screen('coach', 540 + s.o, s.a0 - 4, 480, -3); s.lift('coach', (36, 1490, 1044, 1930), 540 + s.o, s.a0 + 698, 840, 2)
    s.headline(['FaceRep can', 'remind you: *posture*', '*check, 3 PM*'])
def e4(s):
    green(s); y = s.a0 + 424; s.layer(lambda c: (c.save(), c.translate(400 + s.o, y), c.scale(1.9, 1.9), m.play(c, ART['sideHalf']), c.restore()), alpha=.35); s.art('sideStraight', 400 + s.o, y, 1.9)
    s.arrow([(980 + s.o, y + 40), (860 + s.o, y + 34), (720 + s.o, y + 40)], 34, head=62)
    s.headline(['Try this now:', 'glide your head', '*straight back*'])
def e5(s):
    green(s); K = 1.6; x, y = 500, s.a0 + 332; s.art('sideStraight', x, y, K); a = spine(s, x, y, K, 'sideStraight', CYAN)
    s.label('EARS', 176, a[1], 54, INK, CYAN, anton=True, pad=(28, 16), outline=INK); s.label('SHOULDERS', 206, a[3] - 30, 54, INK, CYAN, anton=True, pad=(28, 16), outline=INK); s.tick(s.r - 100, a[1] + 40, 80, True)
    s.headline(['Stop when your *ears*', 'are over your', '*shoulders*'])
def e6(s):
    green(s); y = s.a0 + 400; s.art('sideStraight', 400 + s.o, y, 1.9); s.ring(822 + s.o, y - 20, 150, .8, '5', 'SECONDS'); s.label('x10', 822 + s.o, y + 262, 104, INK, YEL, anton=True, pad=(38, 24), outline=INK)
    s.headline(['Hold *5 seconds.* Do 10.', "That's a *chin tuck*"], maxsize=140)
def e7(s):
    green(s); y = s.a0 + (396 if s.fmt == 'tiktok' else 456); s.art('soft', s.cx, y, 1.72); s.appline(); s.headline(['Did you just', '*sit up straight?*'])

DECKS = {'01-freeze-in-photos': [a1, a2, a3, a4, a5, a6, a7], '02-workout-mistakes': [b1, b2, b3, b4, b5, b6, b7], '03-mouth-vs-cheek-smile': [c1, c2, c3, c4, c5, c6, c7],
         '04-puffy-morning': [d1, d2, d3, d4, d5, d6, d7], '05-phone-neck': [e1, e2, e3, e4, e5, e6, e7]}
def one(job):
    deck, i, fmt = job; s = Slide(fmt); DECKS[deck][i](s); p = f'{HERE}/out/{deck}/{fmt}'; os.makedirs(p, exist_ok=True); s.save(f'{p}/{i + 1}.png'); return deck, i + 1, fmt, s.boxes
if __name__ == '__main__':
    from multiprocessing import Pool
    only = sys.argv[1:]; jobs = [(d, i, f) for d in DECKS for i in range(7) for f in FMT if not only or any(d.startswith(o.split(':')[0]) and (':' not in o or str(i + 1) in o.split(':')[1]) for o in only)]
    with Pool(os.cpu_count()) as p: res = p.map(one, jobs)
    prev = {}
    try: prev = json.load(open(HERE + '/out/boxes.json'))
    except Exception: pass
    for d, i, f, b in res: prev[f'{d}/{f}/{i}'] = b
    json.dump(prev, open(HERE + '/out/boxes.json', 'w')); print(len(res), 'slides')
