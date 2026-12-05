"""The reel's sound: the voice, the app's beeps (at the player's cues, a timer's seconds, the clock's end) and a soft
beat made by code (beat.py) that ducks under the voice; with no voice the beat comes up front.
"""
import os
import wave

import numpy as np

from beat import beat
from voice import RATE

SOUNDS = os.path.join(os.path.dirname(__file__), "../app/assets/sounds")


def _beep(name):
    with wave.open(f"{SOUNDS}/{name}.wav") as w:
        pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
        rate = w.getframerate()
    return np.interp(np.arange(0, len(pcm), rate / RATE), np.arange(len(pcm)), pcm)


def cues(plan):
    """Beeps: the player's cue at the start of a shot (or the shot's own `beep`, `beep_at` s in), each second of a timer, the clock's end."""
    out = []
    for s in plan:
        show = s["show"]
        mode = show[3] if show[0] == "clip" else show[1][1] if show[0] == "split" else None
        name = s.get("beep") or ("count" if s.get("count") else "go" if mode == "in" else "release" if mode == "out"
                                 else "done" if show[0] == "end" else None)
        out += [(s["start"] + s.get("beep_at", 0), name)] if name else []
        out += [(s["start"] + s["dur"] * i / s["timer"], "count") for i in range(s.get("timer", 0))]
        c = s.get("clock")
        if c and c[2] == c[3] - 1:
            out += [(c[1] - k, "count") for k in (3, 2, 1)] + [(c[1], "done")]
    return out


def mix(story, plan, total, pcm):
    n = int(total * RATE) + 1
    vo, fx = np.zeros(n, np.float32), np.zeros(n, np.float32)
    v = pcm.astype(np.float32) / 32768
    v /= max(1e-6, np.abs(v).max())
    for s in plan:
        at = int(s["start"] * RATE)
        if s.get("voice"):
            a, b = (int(x * RATE) for x in s["voice"])
            seg = v[a:b][:n - at - int(0.05 * RATE)]
            vo[at + int(0.05 * RATE):at + int(0.05 * RATE) + len(seg)] += seg
    for when, name in cues(plan):
        at = int(when * RATE)
        b = _beep(name)[:max(0, n - at)]
        fx[at:at + len(b)] += b
    talking = np.convolve(np.abs(vo) > 0.02, np.ones(int(0.25 * RATE)) / (0.25 * RATE), "same")
    bed = np.zeros(n, np.float32)
    b = beat(total, RATE)[:n]
    bed[:len(b)] = b
    bed *= (0.16 - 0.09 * np.clip(talking[:n] * 3, 0, 1)) if story["model"] else 0.6
    out = 0.9 * vo + 0.32 * fx + bed
    return np.clip(out / max(1, np.abs(out).max()), -1, 1)
