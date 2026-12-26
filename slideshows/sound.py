# The sound of one slideshow video: a slow, soft beat made here note by note, a small pop for each thing that appears, a breath of air on each swipe.
# python3 sound.py cues.json sound.wav 01
import json, sys, wave
import numpy as np
SR = 48000
cues = json.load(open(sys.argv[1])); which = int(sys.argv[3]); total = cues['seconds']; n = int((total + 0.05) * SR); rng = np.random.default_rng(which)
mix = np.zeros((n, 2)); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def put(sig, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= n or i < 0: return
    s = sig[:n - i]; mix[i:i + len(s), 0] += s * gain * (1 - max(0, pan)); mix[i:i + len(s), 1] += s * gain * (1 + min(0, pan))
def low(x, f):                                     # a gentle one-pole low-pass, twice, done with the FFT
    X = np.fft.rfft(x); w = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (w / f) ** 2) ** 1.5, len(x))
def key(m, d):                                     # a soft electric piano
    t = np.arange(int(d * SR)) / SR; f = hz(m)
    s = np.sin(2 * np.pi * f * t + 1.1 * np.exp(-3 * t) * np.sin(2 * np.pi * f * t)) + .18 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-9 * t)
    return s * np.exp(-1.5 * t) * np.minimum(1, t / .008) * np.minimum(1, (d - t) / .08) * (1 + .1 * np.sin(2 * np.pi * 4.2 * t))
def bass(m, d): t = np.arange(int(d * SR)) / SR; return np.sin(2 * np.pi * hz(m) * t) * np.minimum(1, t / .01) * np.minimum(1, (d - t) / .06) * np.exp(-1.1 * t)
def kick(): t = np.arange(int(.3 * SR)) / SR; return np.sin(2 * np.pi * (46 * t + 34 * (1 - np.exp(-26 * t)) / 13)) * np.exp(-12 * t)
def noise(d): return rng.standard_normal(int(d * SR))
def rim(): t = np.arange(int(.16 * SR)) / SR; return low(noise(.16), 3800)[:len(t)] * np.exp(-34 * t) + .35 * np.sin(2 * np.pi * 420 * t) * np.exp(-42 * t)
def hat(): t = np.arange(int(.05 * SR)) / SR; x = noise(.05); return (x - low(x, 6500)) * np.exp(-85 * t)
def pop(up): t = np.arange(int(.09 * SR)) / SR; f = 430 + 60 * up; return np.sin(2 * np.pi * (f * t + 1900 * t * t)) * np.exp(-42 * t) * np.minimum(1, t / .002)
def air(): d = .42; t = np.arange(int(d * SR)) / SR; x = noise(d); return (low(x, 2300) - low(x, 380)) * np.sin(np.pi * t / d) ** 2
# Four chords, a key and a speed of its own for each slideshow.
ROOT, BPM = [(57, 78), (55, 74), (60, 80), (58, 76), (53, 82)][which - 1]
CH = [[(0, (0, 3, 7, 10, 14)), (-4, (-4, 0, 3, 7, 10)), (-9, (-9, -5, -2, 2, 7)), (-2, (-2, 2, 5, 9, 12))], [(0, (0, 4, 7, 11, 14)), (-3, (-3, 0, 4, 7, 11)), (2, (2, 5, 9, 12, 16)), (-5, (-5, -1, 2, 5, 9))]][which % 2]
beat = 60 / BPM; bar = 4 * beat; K, R, T = kick(), rim(), hat(); b = 0
while b * bar < total:
    at = b * bar; root, notes = CH[b % 4]
    for i, x in enumerate(notes): put(key(ROOT + x, bar * 1.05), at + i * .018, .085, (i - 2) * .16)
    for i, x in ((1.5, notes[3]), (2.5, notes[4])): put(key(ROOT + x + 12, beat * 2), at + i * beat, .035, .3)
    put(bass(ROOT + root - 24, beat * 1.9), at, .30); put(bass(ROOT + root - 24, beat * 1.2), at + 2.5 * beat, .22)
    if b or total > 25:
        for x in (0, 2.5): put(K, at + x * beat, .42)
        for x in (1, 3): put(R, at + x * beat, .13)
        for x in range(8): put(T, at + (x + (.12 if x % 2 else 0)) * beat / 2, .05 if x % 2 else .032, .2)
    b += 1
music = np.stack([low(mix[:, i], 5200) for i in (0, 1)], 1); mix[:] = 0
for i, x in enumerate(cues['pops']): put(pop(i % 3), x, .20)
for x in cues['swipes']: put(air(), x - .06, .34)
out = music * .9 + mix; fade = np.minimum(1, (n - np.arange(n)) / (.7 * SR))[:, None]; out *= fade
out /= np.abs(out).max() / .80; out = np.tanh(out * 1.25) / np.tanh(1.25) * .84
with wave.open(sys.argv[2], 'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((out * 32767).astype('<i2').tobytes())
