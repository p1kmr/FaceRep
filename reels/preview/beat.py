# A numpy copy of reels/page/sound.js (the phonk beat and cue sounds) for a cloud preview: no Chrome, no voice.
# Usage: python3 beat.py meta.json out.wav
import sys, json, math, wave
import numpy as np

R = 48000
meta = json.load(open(sys.argv[1]))
seconds, bpm, cues = meta['seconds'], meta['bpm'], meta['cues']
N = int(math.ceil(seconds * R))
out = np.zeros(N + R, dtype=np.float64)
bells_bus = np.zeros_like(out)

# Same noise as sound.js (an LCG), 2 s long.
x = 12345; nz = np.empty(R * 2)
for i in range(R * 2):
    x = (x * 1103515245 + 12345) & 0xFFFFFFFF
    if x >= 2 ** 31: x -= 2 ** 32
    nz[i] = ((x & 0xFFFFFFFF) / 2 ** 32) * 2 - 1

def biquad_coefs(kind, f, q):
    w = 2 * math.pi * f / R; cw, sw = math.cos(w), math.sin(w); a = sw / (2 * q)
    if kind == 'lowpass': b = [(1 - cw) / 2, 1 - cw, (1 - cw) / 2]
    elif kind == 'highpass': b = [(1 + cw) / 2, -(1 + cw), (1 + cw) / 2]
    else: b = [a, 0, -a]  # bandpass, constant 0 dB peak
    A = [1 + a, -2 * cw, 1 - a]
    return [v / A[0] for v in b], [1, A[1] / A[0], A[2] / A[0]]

def lfilter(sig, kind, f, q):
    b, a = biquad_coefs(kind, f, q)
    y = np.zeros_like(sig); x1 = x2 = y1 = y2 = 0.0
    b0, b1, b2 = b; _, a1, a2 = a
    for i, v in enumerate(sig):
        o = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
        x2, x1, y2, y1 = x1, v, y1, o
        y[i] = o
    return y

def sweep(sig, kind, f0, f1, q, length):
    # A biquad whose frequency glides exponentially from f0 to f1 over length seconds (then holds).
    y = np.zeros_like(sig); x1 = x2 = y1 = y2 = 0.0
    for i, v in enumerate(sig):
        if i % 32 == 0:
            p = min(1, i / R / length); b, a = biquad_coefs(kind, f0 * (f1 / f0) ** p, q)
        o = b[0] * v + b[1] * x1 + b[2] * x2 - a[1] * y1 - a[2] * y2
        x2, x1, y2, y1 = x1, v, y1, o
        y[i] = o
    return y

_filtered = {}
def noise_f(kind, f, q):
    k = (kind, f, q)
    if k not in _filtered: _filtered[k] = lfilter(np.tile(nz, 2), kind, f, q)
    return _filtered[k]

def env(n, peak, attack, decay):
    t = np.arange(n) / R
    e = np.where(t < attack, 0.0001 * (peak / 0.0001) ** (t / attack),
                 peak * (0.0001 / peak) ** np.clip((t - attack) / decay, 0, 1))
    e[t > attack + decay] = 0
    return e

def add(buf, t, sig):
    i = int(round(t * R))
    if i < 0: sig = sig[-i:]; i = 0
    j = min(len(buf), i + len(sig))
    if j > i: buf[i:j] += sig[: j - i]

def osc_sig(kind, f0, f1, glide, length):
    t = np.arange(int(length * R)) / R
    if f1: f = np.where(t < glide, f0 * (f1 / f0) ** (t / glide), f1)
    else: f = np.full_like(t, f0)
    ph = 2 * math.pi * np.cumsum(f) / R
    if kind == 'sine': return np.sin(ph)
    if kind == 'square': return np.sign(np.sin(ph))
    if kind == 'saw': return 2 * ((ph / (2 * math.pi)) % 1) - 1

def kick(t):
    o = osc_sig('sine', 150, 45, 0.12, 0.4); add(out, t, o * env(len(o), 0.9, 0.003, 0.3))

def bass(t, freq, length):
    o = osc_sig('sine', freq * 1.6, freq, 0.06, length + 0.02)
    o = np.tanh(2.2 * o) / math.tanh(2.2)
    tt = np.arange(len(o)) / R
    g = np.where(tt < 0.006, 0.0001 * (0.5 / 0.0001) ** (tt / 0.006),
                 np.where(tt < length * 0.5, 0.5, 0.5 * (0.0001 / 0.5) ** np.clip((tt - length * 0.5) / (length * 0.5), 0, 1)))
    add(out, t, o * g)

def burst(t, kind, freq, peak, decay, q=1):
    n = int((decay + 0.05) * R); off = int(((t * 7.3) % 1.5) * R)
    s = noise_f(kind, freq, q)[off: off + n]
    add(out, t, s * env(n, peak, 0.002, decay))

def clap(t):
    for i, d in enumerate([0, 0.011, 0.022]): burst(t + d, 'bandpass', 1500, 0.45, 0.16 if i == 2 else 0.012, 0.8)

def hat(t, open_): burst(t, 'highpass', 7500, 0.16, 0.16 if open_ else 0.03)

def bell(t, freq):
    s = osc_sig('square', freq, None, 0, 0.36) + osc_sig('square', freq * 1.48, None, 0, 0.36)
    s = lfilter(s, 'bandpass', freq * 2, 0.9) * env(len(s), 0.2, 0.002, 0.3)
    add(bells_bus, t, s)

def whoosh(cut):
    t = cut - 0.34; n = int(0.44 * R); off = int(0.2 * R)
    s = sweep(nz[off: off + n], 'bandpass', 300, 5200, 1.3, 0.34)
    tt = np.arange(n) / R; up = cut - 0.02 - t
    g = np.where(tt < up, 0.0001 * (0.4 / 0.0001) ** (tt / up), 0.4 * (0.0001 / 0.4) ** np.clip((tt - up) / 0.09, 0, 1))
    add(out, t, s * g)

def impact(t):
    o = osc_sig('sine', 95, 30, 0.5, 0.8); add(out, t, o * env(len(o), 0.85, 0.003, 0.7))
    burst(t, 'lowpass', 900, 0.45, 0.3)

def ding(t):
    for m, peak in [(1, 0.16), (2, 0.07), (3.01, 0.035)]:
        o = osc_sig('sine', 1318.5 * m, None, 0, 0.6); add(out, t, o * env(len(o), peak, 0.002, 0.55))

def scratch(t):
    for d, f0, f1, ln in [(0, 900, 2800, 0.11), (0.12, 2600, 450, 0.22)]:
        n = int((ln + 0.02) * R); off = int(0.3 * R)
        s = sweep(nz[off: off + n], 'bandpass', f0, f1, 5, ln) * env(n, 0.9, 0.01, ln - 0.01)
        o = osc_sig('saw', f0 / 6, f1 / 6, ln, ln + 0.02) * env(n, 0.22, 0.01, ln - 0.01)
        add(out, t + d, s + o)

KICK, CLAP, HATS = [0, 10], [4, 12], [0, 2, 4, 6, 8, 10, 12, 14, 15]
BELL = [[(0, 0), (3, 0), (6, 3), (8, 0), (10, 7), (12, 5), (14, 3)], [(0, 0), (3, 0), (6, 3), (8, 0), (10, 10), (12, 8), (14, 7)]]
BASS = [[(0, 0, 8), (10, 0, 6)], [(0, -4, 8), (10, -2, 6)]]
D5, D2 = 587.33, 73.42
note = lambda base, s: base * 2 ** (s / 12)
step = 60 / bpm / 4
quiet = lambda t: any(a - 1e-6 <= t < b - 1e-6 for a, b in cues.get('quiet', []))
i = 0
while i * step < cues['end'] - 1e-6:
    t = i * step; bar = (i // 16) % 2; k = i % 16
    if not quiet(t):
        if k in KICK: kick(t)
        if k in CLAP: clap(t)
        if k in HATS: hat(t, k == 14)
        for at, s in BELL[bar]:
            if at == k: bell(t, note(D5, s))
        for at, s, ln in BASS[bar]:
            if at == k: bass(t, note(D2, s), ln * step)
    i += 1
end = cues['end']
kick(end); bass(end, D2, seconds - end); bell(end, D5)
for t in cues['hits'] + [end]: impact(t)
for t in cues['cuts']: whoosh(t)
for t in cues['dings']: ding(t)
for t in cues.get('scratches', []): scratch(t)

# The cowbell echo: 0.75 of a beat, 35% feedback through a 2.4 kHz lowpass, 50% wet.
dl = int(round(60 / bpm * 0.75 * R))
wet = np.zeros_like(bells_bus); cur = bells_bus.copy()
for k in range(1, 7):
    cur = lfilter(np.concatenate([np.zeros(dl), cur[:-dl]]), 'lowpass', 2400, 0.7071)
    wet += cur * 0.5
    cur = cur * 0.35
out += bells_bus + wet

# A soft stand-in for the compressor, then the same levelling as sound.js: peak 0.9, 3 ms fade in, 0.2 s fade out.
out = out[:N]
out = np.tanh(out * 0.9) / 0.9
out *= 0.9 / np.max(np.abs(out))
n = len(out); idx = np.arange(n)
out *= np.minimum(1, np.minimum(idx / (0.003 * R), (n - 1 - idx) / (0.2 * R)))
pcm = (np.clip(out, -1, 1) * 32767).astype(np.int16)
with wave.open(sys.argv[2], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(R)
    w.writeframes(np.repeat(pcm[:, None], 2, axis=1).tobytes())
print('peak dB', 20 * math.log10(np.max(np.abs(pcm)) / 32767), 'len', n / R)
