# Replays record.mjs's canvas calls with cairo and writes raw RGB frames to stdout (for ffmpeg), or PNG stills.
# Usage: node record.mjs ... | python3 -I replay.py <icon.png> [--png-dir DIR --only 0,15,...]
import sys, json, math, re
import numpy as np
import cairocffi as cairo
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from fonts import face

ICON = sys.argv[1]
PNG_DIR = sys.argv[sys.argv.index('--png-dir') + 1] if '--png-dir' in sys.argv else None
ONLY = set(int(x) for x in sys.argv[sys.argv.index('--only') + 1].split(',')) if '--only' in sys.argv else None

NAMED = {'white': (1, 1, 1, 1), 'black': (0, 0, 0, 1), 'transparent': (0, 0, 0, 0), 'none': (0, 0, 0, 0)}
_cc = {}
def color(s):
    if s in _cc: return _cc[s]
    t = str(s).strip().lower(); out = None
    if t in NAMED: out = NAMED[t]
    elif t.startswith('#'):
        h = t[1:]
        if len(h) in (3, 4): h = ''.join(ch * 2 for ch in h)
        r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
        a = int(h[6:8], 16) / 255 if len(h) == 8 else 1
        out = (r / 255, g / 255, b / 255, a)
    else:
        m = re.match(r'rgba?\(([^)]*)\)', t)
        if m:
            v = [float(x) for x in re.split(r'[,\s/]+', m.group(1).strip()) if x]
            out = (v[0] / 255, v[1] / 255, v[2] / 255, v[3] if len(v) > 3 else 1)
    if out is None: out = (0, 0, 0, 1)
    _cc[s] = out
    return out

OPS = {'source-over': cairo.OPERATOR_OVER, 'destination-in': cairo.OPERATOR_DEST_IN, 'destination-out': cairo.OPERATOR_DEST_OUT,
       'lighter': cairo.OPERATOR_ADD, 'screen': cairo.OPERATOR_SCREEN, 'multiply': cairo.OPERATOR_MULTIPLY,
       'source-atop': cairo.OPERATOR_ATOP, 'source-in': cairo.OPERATOR_IN, 'copy': cairo.OPERATOR_SOURCE}
CAPS = {'butt': cairo.LINE_CAP_BUTT, 'round': cairo.LINE_CAP_ROUND, 'square': cairo.LINE_CAP_SQUARE}
JOINS = {'miter': cairo.LINE_JOIN_MITER, 'round': cairo.LINE_JOIN_ROUND, 'bevel': cairo.LINE_JOIN_BEVEL}
DEFAULT = {'fillStyle': '#000000', 'strokeStyle': '#000000', 'lineWidth': 1, 'lineCap': 'butt', 'lineJoin': 'miter', 'font': '10px sans-serif',
           'textAlign': 'start', 'textBaseline': 'alphabetic', 'globalAlpha': 1, 'shadowColor': 'rgba(0,0,0,0)', 'shadowBlur': 0,
           'shadowOffsetX': 0, 'shadowOffsetY': 0, 'filter': 'none', 'globalCompositeOperation': 'source-over', 'lineDashOffset': 0,
           'miterLimit': 10, 'dash': []}

def box_blur(a, r, axis):
    if r < 1: return a
    pad = [(0, 0)] * a.ndim; pad[axis] = (r + 1, r)
    p = np.pad(a, pad, mode='constant')
    cs = np.cumsum(p, axis=axis, dtype=np.float32)
    n = a.shape[axis]
    hi = np.take(cs, np.arange(2 * r + 1, 2 * r + 1 + n), axis=axis)
    lo = np.take(cs, np.arange(0, n), axis=axis)
    return (hi - lo) / (2 * r + 1)

def gauss(a, sigma):
    # Three box blurs approximate a Gaussian of this sigma.
    if sigma < 0.5: return a
    r = max(1, int(round(math.sqrt(12 * sigma * sigma / 3 + 1) / 2)))
    for _ in range(3):
        a = box_blur(a, r, 0); a = box_blur(a, r, 1)
    return a

class Canvas:
    def __init__(self, w, h):
        self.resize(w, h)
    def resize(self, w, h):
        self.w, self.h = int(w), int(h)
        self.surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, max(1, self.w), max(1, self.h))
        self.c = cairo.Context(self.surf)
        self.reset()
    def reset(self):
        self.c.restore() if False else None
        self.c = cairo.Context(self.surf)
        self.s = dict(DEFAULT); self.stack = []

CANVASES, GRADS = {}, {}
icon_surf = cairo.ImageSurface.create_from_png(ICON)

def source(cv, style, alpha):
    if isinstance(style, dict) and 'g' in style:
        g = GRADS.get(style['g'])
        return g, False
    r, g, b, a = color(style)
    return cairo.SolidPattern(r, g, b, a * alpha), True

def set_stroke_params(c, s):
    c.set_line_width(s['lineWidth']); c.set_line_cap(CAPS.get(s['lineCap'], 0)); c.set_line_join(JOINS.get(s['lineJoin'], 0))
    c.set_miter_limit(s['miterLimit'])
    d = s['dash']
    if d and any(x > 0 for x in d):
        if len(d) % 2: d = d + d
        c.set_dash(d, s['lineDashOffset'])
    else: c.set_dash([])

def blur_px(s):
    m = re.match(r'blur\(([\d.]+)px\)', str(s['filter']))
    return float(m.group(1)) if m else 0

def device_extents(c, kind):
    x0, y0, x1, y1 = c.stroke_extents() if kind == 'stroke' else c.fill_extents()
    pts = [c.user_to_device(x, y) for x, y in ((x0, y0), (x1, y0), (x0, y1), (x1, y1))]
    return min(p[0] for p in pts), min(p[1] for p in pts), max(p[0] for p in pts), max(p[1] for p in pts)

def masked(cv, kind, paint_shape, pad, color_rgba, sigma, offset=(0, 0)):
    # Draws the shape (paint_shape(ctx) with the current path) on a small surface in device space, blurs it, and
    # composites it at offset: a canvas shadow (color_rgba set) or a blur filter (color_rgba None: the shape's own paint).
    c = cv.c
    try: x0, y0, x1, y1 = device_extents(c, kind)
    except Exception: return
    if x1 <= x0 or y1 <= y0: return
    x0 = max(-pad, math.floor(x0 - pad)); y0 = max(-pad, math.floor(y0 - pad))
    x1 = min(cv.w + pad, math.ceil(x1 + pad)); y1 = min(cv.h + pad, math.ceil(y1 + pad))
    w, h = int(x1 - x0), int(y1 - y0)
    if w <= 0 or h <= 0 or w * h > 6e6: return
    tmp = cairo.ImageSurface(cairo.FORMAT_ARGB32, w, h); tc = cairo.Context(tmp)
    m = c.get_matrix(); tc.set_matrix(cairo.Matrix(m.xx, m.yx, m.xy, m.yy, m.x0 - x0, m.y0 - y0))
    tc.append_path(c.copy_path())
    paint_shape(tc)
    tmp.flush()
    a = np.ndarray((h, tmp.get_stride() // 4, 4), dtype=np.uint8, buffer=tmp.get_data())[:, :w, :].astype(np.float32)
    if color_rgba is not None:
        al = gauss(a[:, :, 3], sigma) / 255.0
        r, g, b, ca = color_rgba
        out = np.empty((h, w, 4), dtype=np.float32)
        aa = np.clip(al * ca, 0, 1)
        out[:, :, 0] = b * aa * 255; out[:, :, 1] = g * aa * 255; out[:, :, 2] = r * aa * 255; out[:, :, 3] = aa * 255
    else:
        out = np.stack([gauss(a[:, :, k], sigma) for k in range(4)], axis=2)
    res = cairo.ImageSurface(cairo.FORMAT_ARGB32, w, h)
    buf = np.ndarray((h, res.get_stride() // 4, 4), dtype=np.uint8, buffer=res.get_data())
    buf[:, :w, :] = np.clip(out, 0, 255).astype(np.uint8)
    res.mark_dirty()
    saved = c.copy_path()
    c.save(); c.identity_matrix(); c.new_path()
    c.set_source_surface(res, x0 + offset[0], y0 + offset[1])
    c.set_operator(OPS.get(cv.s['globalCompositeOperation'], cairo.OPERATOR_OVER))
    c.paint_with_alpha(min(1, cv.s['globalAlpha']))
    c.restore()
    c.new_path(); c.append_path(saved)

def has_shadow(s):
    if s['shadowBlur'] <= 0 and not s['shadowOffsetX'] and not s['shadowOffsetY']: return False
    return color(s['shadowColor'])[3] > 0

def draw(cv, kind, rule='nonzero'):
    # Fills or strokes the current path (kept), with shadow, filter, globalAlpha and composite op.
    c, s = cv.c, cv.s
    style = s['fillStyle'] if kind == 'fill' else s['strokeStyle']
    ga = min(1, max(0, s['globalAlpha']))
    if ga <= 0: return
    c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD if rule == 'evenodd' else cairo.FILL_RULE_WINDING)
    if kind == 'stroke': set_stroke_params(c, s)
    pat, solid = source(cv, style, ga)
    if pat is None: return
    def shape(tc, src=None):
        tc.set_fill_rule(c.get_fill_rule())
        if kind == 'stroke': set_stroke_params(tc, s)
        tc.set_source(src or pat)
        (tc.stroke_preserve if kind == 'stroke' else tc.fill_preserve)()
    if has_shadow(s):
        sc = color(s['shadowColor'])
        masked(cv, kind, lambda tc: shape(tc, cairo.SolidPattern(0, 0, 0, 1)), 3 * s['shadowBlur'] + 4, sc, s['shadowBlur'] / 2,
               (s['shadowOffsetX'], s['shadowOffsetY']))
    fb = blur_px(s)
    if fb > 0:
        masked(cv, kind, lambda tc: shape(tc), 3 * fb + 4, None, fb)
        return
    c.set_operator(OPS.get(s['globalCompositeOperation'], cairo.OPERATOR_OVER))
    if solid or ga >= 1:
        shape(c)
    else:
        c.push_group(); shape(c); c.pop_group_to_source(); c.paint_with_alpha(ga)
    c.set_operator(cairo.OPERATOR_OVER)

def with_temp_path(cv, build, fn):
    c = cv.c
    saved = c.copy_path(); c.new_path(); build(c); fn(); c.new_path(); c.append_path(saved)

def round_rect(c, x, y, w, h, r):
    r = r if isinstance(r, (int, float)) else (r[0] if r else 0)
    if w < 0: x, w = x + w, -w
    if h < 0: y, h = y + h, -h
    r = max(0, min(r, w / 2, h / 2))
    c.new_sub_path()
    c.arc(x + w - r, y + r, r, -math.pi / 2, 0); c.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    c.arc(x + r, y + h - r, r, math.pi / 2, math.pi); c.arc(x + r, y + r, r, math.pi, 3 * math.pi / 2)
    c.close_path()

def set_font(cv):
    fam, w, size = face(cv.s['font'])
    cv.c.select_font_face(fam, cairo.FONT_SLANT_NORMAL, w); cv.c.set_font_size(size)
    return size

def text(cv, kind, txt, x, y, maxw=None):
    c, s = cv.c, cv.s
    txt = str(txt)
    if not txt: return
    set_font(cv)
    xb, yb, tw, th, xa, ya = c.text_extents(txt)
    asc, desc, *_ = c.font_extents()
    w = xa
    sx = 1.0
    if maxw is not None and w > maxw > 0: sx = maxw / w; w = maxw
    al = s['textAlign']
    dx = -w / 2 if al == 'center' else -w if al in ('right', 'end') else 0
    bl = s['textBaseline']
    dy = (asc - desc) / 2 if bl == 'middle' else asc if bl in ('top', 'hanging') else -desc if bl in ('bottom', 'ideographic') else 0
    saved = c.copy_path(); c.new_path()
    c.save(); c.translate(x + dx, y + dy); c.scale(sx, 1); c.move_to(0, 0); c.text_path(txt); c.restore()
    draw(cv, kind)
    c.new_path(); c.append_path(saved)

def draw_image(cv, src, a):
    c, s = cv.c, cv.s
    if 'canvas' in src:
        o = CANVASES[src['canvas']]; surf, iw, ih = o.surf, o.w, o.h
    else:
        surf, iw, ih = icon_surf, icon_surf.get_width(), icon_surf.get_height()
    if len(a) == 2: sx, sy, sw, sh, dx, dy, dw, dh = 0, 0, iw, ih, a[0], a[1], iw, ih
    elif len(a) == 4: sx, sy, sw, sh, dx, dy, dw, dh = 0, 0, iw, ih, *a
    else: sx, sy, sw, sh, dx, dy, dw, dh = a
    if sw == 0 or sh == 0 or dw == 0 or dh == 0: return
    ga = min(1, max(0, s['globalAlpha']))
    def paint(ctx):
        ctx.save(); ctx.new_path(); ctx.rectangle(dx, dy, dw, dh); ctx.clip()
        ctx.translate(dx, dy); ctx.scale(dw / sw, dh / sh); ctx.translate(-sx, -sy)
        ctx.set_source_surface(surf, 0, 0); ctx.get_source().set_filter(cairo.FILTER_GOOD)
        ctx.paint_with_alpha(ga); ctx.restore()
    saved = c.copy_path()
    c.set_operator(OPS.get(s['globalCompositeOperation'], cairo.OPERATOR_OVER))
    paint(c)
    c.set_operator(cairo.OPERATOR_OVER)
    c.new_path(); c.append_path(saved)

def run(cmd):
    cid, op, *a = cmd
    if op == 'canvas': CANVASES[cid] = Canvas(a[0], a[1]); return
    if op == 'size': CANVASES[cid].resize(a[0], a[1]); return
    if op == 'grad':
        gid, kind, args = a[0], a[1], a[2:]
        GRADS[gid] = cairo.LinearGradient(*args) if kind == 'linear' else cairo.RadialGradient(*args)
        return
    if op == 'stop':
        r, g, b, al = color(a[2]); GRADS[a[0]].add_color_stop_rgba(min(1, max(0, a[1])), r, g, b, al); return
    cv = CANVASES[cid]; c, s = cv.c, cv.s
    if op == 'frame': cv.reset(); return
    if op == 'set':
        k, v = a; s[k] = v
        return
    if op == 'save': c.save(); cv.stack.append(dict(s)); return
    if op == 'restore':
        if cv.stack: c.restore(); cv.s = cv.stack.pop()
        return
    if op == 'setLineDash': s['dash'] = list(a[0]); return
    if op == 'beginPath': c.new_path(); return
    if op == 'closePath': c.close_path(); return
    if op == 'moveTo': c.move_to(a[0], a[1]); return
    if op == 'lineTo':
        if c.has_current_point(): c.line_to(a[0], a[1])
        else: c.move_to(a[0], a[1])
        return
    if op == 'bezierCurveTo':
        if not c.has_current_point(): c.move_to(a[0], a[1])
        c.curve_to(*a); return
    if op == 'quadraticCurveTo':
        if not c.has_current_point(): c.move_to(a[0], a[1])
        x0, y0 = c.get_current_point(); cx, cy, x, y = a
        c.curve_to(x0 + 2 / 3 * (cx - x0), y0 + 2 / 3 * (cy - y0), x + 2 / 3 * (cx - x), y + 2 / 3 * (cy - y), x, y); return
    if op == 'arc':
        x, y, r, a0, a1 = a[:5]; ccw = a[5] if len(a) > 5 else False
        if r < 0: return
        (c.arc_negative if ccw else c.arc)(x, y, r, a0, a1); return
    if op == 'ellipse':
        x, y, rx, ry, rot, a0, a1 = a[:7]; ccw = a[7] if len(a) > 7 else False
        if rx <= 0 or ry <= 0: return
        c.save(); c.translate(x, y); c.rotate(rot); c.scale(rx, ry)
        (c.arc_negative if ccw else c.arc)(0, 0, 1, a0, a1); c.restore(); return
    if op == 'rect': c.rectangle(*a); return
    if op == 'roundRect': round_rect(c, *a); return
    if op == 'fill': draw(cv, 'fill', a[0] if a else 'nonzero'); return
    if op == 'stroke': draw(cv, 'stroke'); return
    if op == 'clip':
        c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD if a and a[0] == 'evenodd' else cairo.FILL_RULE_WINDING); c.clip_preserve(); return
    if op == 'fillRect': with_temp_path(cv, lambda cc: cc.rectangle(*a), lambda: draw(cv, 'fill')); return
    if op == 'strokeRect': with_temp_path(cv, lambda cc: cc.rectangle(*a), lambda: draw(cv, 'stroke')); return
    if op == 'clearRect':
        saved = c.copy_path(); c.save(); c.new_path(); c.rectangle(*a); c.set_operator(cairo.OPERATOR_CLEAR); c.fill(); c.restore()
        c.new_path(); c.append_path(saved); return
    if op == 'fillText': text(cv, 'fill', *a); return
    if op == 'strokeText': text(cv, 'stroke', *a[:3]); return
    if op == 'translate': c.translate(a[0], a[1]); return
    if op == 'scale':
        if a[0] == 0 or a[1] == 0: c.scale(a[0] or 1e-6, a[1] or 1e-6)
        else: c.scale(a[0], a[1])
        return
    if op == 'rotate': c.rotate(a[0]); return
    if op == 'transform': c.transform(cairo.Matrix(*a)); return
    if op == 'setTransform':
        c.set_matrix(cairo.Matrix(*a) if len(a) == 6 else cairo.Matrix()); return
    if op == 'resetTransform': c.identity_matrix(); return
    if op == 'drawImage': draw_image(cv, a[0], a[1:]); return

head = json.loads(sys.stdin.readline())
sys.stderr.write(f"{head['frames']} frames\n")
out = sys.stdout.buffer
for n, line in enumerate(sys.stdin):
    cmds = json.loads(line)
    fi = cmds[0][2]
    for cmd in cmds: run(cmd)
    if ONLY is not None and fi not in ONLY: continue
    main = CANVASES[0]
    main.surf.flush()
    if PNG_DIR:
        main.surf.write_to_png(f'{PNG_DIR}/f{fi:04d}.png')
    else:
        arr = np.ndarray((1920, main.surf.get_stride() // 4, 4), dtype=np.uint8, buffer=main.surf.get_data())[:, :1080, :]
        out.write(np.ascontiguousarray(arr[:, :, [2, 1, 0]]).tobytes())
    if fi % 60 == 0: sys.stderr.write(f'{fi}\n')
