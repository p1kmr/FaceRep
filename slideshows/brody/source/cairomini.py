"""A tiny cairo binding (ctypes on the system libcairo): paths from SVG strings, fills, strokes, clips, gradients."""
import ctypes as C, math, re
from PIL import Image
import numpy as np
L = C.CDLL('libcairo.so.2')
D, P, I = C.c_double, C.c_void_p, C.c_int
def fn(name, res, *args):
    f = getattr(L, 'cairo_' + name); f.restype = res; f.argtypes = list(args); return f
F = {n: fn(n, None, P) for n in ['save', 'restore', 'new_path', 'close_path', 'fill_preserve', 'stroke_preserve', 'clip', 'paint', 'destroy', 'push_group', 'pop_group_to_source', 'new_sub_path', 'reset_clip', 'surface_flush', 'surface_mark_dirty', 'surface_destroy', 'pattern_destroy', 'fill', 'stroke']}
for n, k in dict(translate=2, scale=2, rotate=1, move_to=2, line_to=2, curve_to=6, set_source_rgba=4, set_line_width=1, arc=5, paint_with_alpha=1).items(): F[n] = fn(n, None, P, *[D] * k)
F['set_line_cap'] = fn('set_line_cap', None, P, I); F['set_line_join'] = fn('set_line_join', None, P, I)
F['set_source'] = fn('set_source', None, P, P); F['set_dash'] = fn('set_dash', None, P, P, I, D)
F['set_operator'] = fn('set_operator', None, P, I)
create = fn('create', P, P); surf_new = fn('image_surface_create', P, I, I, I)
get_data = fn('image_surface_get_data', C.POINTER(C.c_ubyte), P); get_stride = fn('image_surface_get_stride', I, P)
lin = fn('pattern_create_linear', P, D, D, D, D); rad = fn('pattern_create_radial', P, D, D, D, D, D, D)
stop = fn('pattern_add_color_stop_rgba', None, P, D, D, D, D, D)

def rgba(s, a=1):
    s = str(s).strip()
    if s.startswith('#'):
        h = s[1:]
        if len(h) == 3: h = ''.join(c * 2 for c in h)
        v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)] + [int(h[6:8], 16) / 255 if len(h) == 8 else 1]
    else:
        v = [float(x) for x in re.findall(r'[\d.]+', s)]; v = [v[0] / 255, v[1] / 255, v[2] / 255, v[3] if len(v) > 3 else 1]
    v[3] *= a; return v

TOK = re.compile(r'[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?')
class Ctx:
    def __init__(s, w, h):
        s.w, s.h = w, h; s.surf = surf_new(0, w, h); s.c = create(s.surf); s.a = 1.0; s.stack = []
    def __getattr__(s, n):
        f = F[n]; return lambda *a: f(s.c, *a)
    def save(s): F['save'](s.c); s.stack.append(s.a)
    def restore(s): F['restore'](s.c); s.a = s.stack.pop()
    def path(s, d):
        t = TOK.findall(d); i = 0; cmd = 'M'; x = y = sx = sy = 0.0; s.new_path()
        def num(k):
            nonlocal i
            v = [float(z) for z in t[i:i + k]]; i += k; return v
        while i < len(t):
            if t[i].isalpha(): cmd = t[i]; i += 1
            r = cmd.islower(); u = cmd.upper(); ox, oy = (x, y) if r else (0, 0)
            if u == 'Z': s.close_path(); x, y = sx, sy; continue
            if u == 'M': x, y = num(2); x += ox; y += oy; sx, sy = x, y; s.move_to(x, y); cmd = 'l' if r else 'L'
            elif u == 'L': x, y = num(2); x += ox; y += oy; s.line_to(x, y)
            elif u == 'H': x = num(1)[0] + ox; s.line_to(x, y)
            elif u == 'V': y = num(1)[0] + oy; s.line_to(x, y)
            elif u == 'C':
                a = num(6); a = [a[j] + (ox, oy)[j % 2] for j in range(6)]; s.curve_to(*a); x, y = a[4], a[5]
            elif u == 'Q':
                qx, qy, ex, ey = [v + (ox, oy)[j % 2] for j, v in enumerate(num(4))]
                s.curve_to(x + 2 / 3 * (qx - x), y + 2 / 3 * (qy - y), ex + 2 / 3 * (qx - ex), ey + 2 / 3 * (qy - ey), ex, ey); x, y = ex, ey
            else: raise ValueError(cmd)
    def shape(s, p):
        """p: an SVG string, ['e',x,y,rx,ry,rot] or ['r',x,y,w,h,r]."""
        if isinstance(p, str): return s.path(p)
        s.new_path()
        if p[0] == 'e':
            F['save'](s.c); s.translate(p[1], p[2]); s.rotate(p[5] if len(p) > 5 else 0); s.scale(max(p[3], 1e-6), max(p[4], 1e-6)); s.arc(0, 0, 1, 0, 2 * math.pi); F['restore'](s.c)
        else:
            _, x, y, w, h, r = p; r = min(r, w / 2, h / 2)
            s.arc(x + w - r, y + r, r, -math.pi / 2, 0); s.arc(x + w - r, y + h - r, r, 0, math.pi / 2); s.arc(x + r, y + h - r, r, math.pi / 2, math.pi); s.arc(x + r, y + r, r, math.pi, 1.5 * math.pi); s.close_path()
    def src(s, col, alpha=1):
        if isinstance(col, dict):
            g = (lin if col['k'] == 'lin' else rad)(*map(float, col['p']))
            for o, cc in col['s']: stop(g, o, *rgba(cc, alpha * s.a))
            F['set_source'](s.c, g); L.cairo_pattern_destroy(C.c_void_p(g))
        else: s.set_source_rgba(*rgba(col, alpha * s.a))
    def fillp(s, p, col, alpha=1): s.shape(p); s.src(col, alpha); s.fill(); s.new_path()
    def strokep(s, p, w, col, alpha=1, dash=None, cap=1):
        s.shape(p); s.src(col, alpha); s.set_line_width(w); s.set_line_cap(cap); s.set_line_join(1)
        if dash: s.set_dash((D * len(dash))(*dash), len(dash), 0)
        F['stroke'](s.c); s.new_path()
        if dash: s.set_dash(None, 0, 0)
    def clipp(s, p): s.shape(p); F['clip'](s.c); s.new_path()
    def image(s):
        L.cairo_surface_flush(C.c_void_p(s.surf)); st = get_stride(s.surf)
        a = np.ctypeslib.as_array(get_data(s.surf), (s.h, st // 4, 4))[:, :s.w].astype(np.uint16)
        al = a[..., 3:4]; rgb = np.where(al > 0, np.minimum(255, (a[..., :3] * 255 + al // 2) // np.maximum(al, 1)), 0)
        return Image.fromarray(np.dstack([rgb[..., 2], rgb[..., 1], rgb[..., 0], al[..., 0]]).astype(np.uint8), 'RGBA')
    def free(s): F['destroy'](s.c); L.cairo_surface_destroy(C.c_void_p(s.surf))

def play(c, ops):
    """Draw a list recorded by art.mjs."""
    for o in ops:
        k = o[0]
        if k == 'save': c.save()
        elif k == 'restore': c.restore()
        elif k in ('translate', 'scale', 'rotate'): getattr(c, k)(*o[1:])
        elif k == 'fill': c.fillp(o[1], o[2], o[3])
        elif k == 'stroke': c.strokep(o[1], o[2], o[3], o[4], o[5] if len(o) > 5 else None)
        elif k == 'clip': c.clipp(o[1])
