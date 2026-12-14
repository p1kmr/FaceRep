# Maps a canvas font string to a cairo toy face, and writes advance widths at 100 px for the node recorder.
import re, json, sys
import cairocffi as cairo
def face(font):
    size = float(re.search(r'(\d+(?:\.\d+)?)px', font).group(1)) if 'px' in font else 10.0
    if 'Anton' in font: fam, w = 'Anton', cairo.FONT_WEIGHT_NORMAL
    elif re.search(r'Menlo|mono', font, re.I): fam, w = 'DejaVu Sans Mono', cairo.FONT_WEIGHT_BOLD
    elif 'Avenir' in font or re.match(r'\s*(800|900|bold)\b', font): fam, w = 'Inter ExtraBold', cairo.FONT_WEIGHT_NORMAL
    elif re.match(r'\s*(600|700)\b', font): fam, w = 'Inter SemiBold', cairo.FONT_WEIGHT_NORMAL
    else: fam, w = 'Inter', cairo.FONT_WEIGHT_NORMAL
    return fam, w, size
KEYS = {'anton': '100px Anton', 'mono': 'bold 100px Menlo', 'cap': '800 100px "Avenir Next"', 'ui': '600 100px -apple-system', 'sans': '100px sans-serif'}
if __name__ == '__main__':
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, 10, 10); c = cairo.Context(s)
    chars = [chr(i) for i in range(32, 127)] + list('·▸✓✕—’')
    out = {}
    for k, f in KEYS.items():
        fam, w, size = face(f)
        c.select_font_face(fam, cairo.FONT_SLANT_NORMAL, w); c.set_font_size(size)
        out[k] = {ch: c.text_extents(ch)[4] for ch in chars}
    json.dump(out, open(sys.argv[1], 'w'))
