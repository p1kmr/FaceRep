"""A soft background beat made by code (no downloads, no AI): kick, clap, hats and a plucked chord loop at 112 BPM.

It sits low under the voice and ducks further while the voice speaks.
"""
import numpy as np

BPM = 112
# I–V–vi–IV in C major, one chord a bar (Hz of the three notes)
CHORDS = [(261.6, 329.6, 392.0), (196.0, 246.9, 293.7), (220.0, 261.6, 329.6), (174.6, 220.0, 261.6)]


def _env(n, rate, decay):
    return np.exp(-np.arange(n) / (rate * decay))


def beat(seconds, rate):
    n = int(seconds * rate)
    out = np.zeros(n + 4 * rate, dtype=np.float32)    # room for the last bass note to ring
    step = 60 / BPM / 2                                      # eighth notes
    rng = np.random.default_rng(7)
    for i in range(int(seconds / step) + 1):
        at = int(i * step * rate)
        beat_no, bar = i // 2, i // 8
        if i % 4 == 0:                                       # kick on beats 1 and 3
            k = int(0.25 * rate)
            t = np.arange(k) / rate
            out[at:at + k] += 0.9 * np.sin(2 * np.pi * (50 + 90 * np.exp(-t * 30)) * t) * _env(k, rate, 0.09)
        if i % 4 == 2:                                       # clap on 2 and 4
            k = int(0.15 * rate)
            out[at:at + k] += 0.32 * rng.standard_normal(k) * _env(k, rate, 0.035)
        k = int(0.05 * rate)                                 # hats on every eighth
        hat = rng.standard_normal(k)
        hat = np.diff(hat, prepend=0)
        out[at:at + k] += (0.10 if i % 2 else 0.05) * hat * _env(k, rate, 0.012)
        note = CHORDS[bar % 4][(i * 2 + beat_no) % 3] * (2 if i % 3 == 0 else 1)
        k = int(0.32 * rate)                                 # plucked arpeggio
        t = np.arange(k) / rate
        pl = np.sin(2 * np.pi * note * t) + 0.3 * np.sin(4 * np.pi * note * t)
        out[at:at + k] += 0.16 * pl * _env(k, rate, 0.12)
        if i % 8 == 0:                                       # a bass note each bar
            k = int(step * 8 * rate)
            t = np.arange(k) / rate
            out[at:at + k] += 0.28 * np.sin(2 * np.pi * CHORDS[bar % 4][0] / 4 * t) * _env(k, rate, 0.9)
    out = out[:n]
    fade = int(0.6 * rate)
    out[-fade:] *= np.linspace(1, 0, fade)
    return out / max(1e-6, np.abs(out).max())
