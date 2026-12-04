"""Voiced reels: python3 story.py [name ...] [--stills DIR] [--captions]. Scripts are in stories.py, voice in voice.py.
--captions makes a reel without its voice (captions at reading pace, the beat up front), e.g. when the speech quota is out.

A shot lasts as long as its line is spoken (plus a breath), or its `min`. The sound is the voice, the app's beeps and a
soft beat made by code (beat.py) that ducks under the voice.
"""
import os
import subprocess
import sys
import wave

import numpy as np
from PIL import Image

import captions
import draw
import shots
from beat import beat
from stories import END, STORIES
from voice import RATE, voice

HERE = os.path.dirname(__file__)
OUT = os.path.join(HERE, "out")
FPS = 30
SOUNDS = os.path.join(HERE, "../app/assets/sounds")


def timeline(story, spans):
    """Each shot gets start, dur and its line's voice span on the reel's clock."""
    t, out, said = 0.0, [], iter(spans)
    for shot in story["shots"]:
        s = dict(shot)
        if s.get("say"):
            a, b = next(said)
            s["voice"] = (a, b)
            s["dur"] = max(s.get("min", 0), (b - a) + s.get("pad", 0.22))
        else:
            s["dur"] = s.get("min", 1.0)
        s["start"] = t
        s["words"] = captions.chunks(captions.timed(s["say"], t + 0.05, t + 0.05 + (b - a))) if s.get("say") else []
        t += s["dur"]
        out.append(s)
    # a loop that goes on in the next shot keeps playing instead of starting again
    for prev, cur in zip(out, out[1:]):
        same = prev["show"] == cur["show"] and prev["show"][0] == "clip" and cur["show"][3] == "loop"
        cur["from"] = prev.get("from", 0) + prev["dur"] if same else 0
    return out, t


def chip_for(show, t):
    kind, guide, ex, mode = show
    word = "Massage" if ex == "27-temple-circles" else "Squeeze"
    if mode == "in" or mode == "hold":
        return word
    if mode == "out":
        return "Relax"
    if mode == "loop":
        if ex == "27-temple-circles":
            return word
        r = t % 3.97
        return None if r < 0.4 else word if r < 2.6 else "Relax"
    return None


def frame(s, t):
    show, local = s["show"], t - s["start"]
    kind = show[0]
    if kind == "rep":
        img, theme = shots.rep_canvas(show[1], local), "red"
    elif kind == "clip":
        img = shots.clip_canvas(show[1], show[2], show[3], local + s.get("from", 0), s["dur"], s.get("zoom", 0),
                                s.get("speed", 1.0))
        theme = "page"
    elif kind == "split":
        img, theme = shots.split_canvas(show[1], show[2], local, s["dur"], s.get("speed", 1.0)), "page"
    elif kind == "versus":
        img, theme = shots.versus_canvas(show[1], show[2], show[3], local, s["dur"]), "red"
        img.alpha_composite(draw.chip(s["say"].strip("."), True, 960))
    else:
        img, theme = shots.end_canvas(END, local), "red"
    if s.get("label"):
        img.alpha_composite(draw.headline(s["label"], "", top=170, size=10))
    if s.get("pill"):
        img.alpha_composite(draw.chip(s["pill"], True))
    elif kind in ("clip", "split") and s.get("chip", True) and not s.get("count") and not s.get("badge"):
        word = chip_for(("clip", "man") + tuple(show[1]) if kind == "split" else show, local + s.get("from", 0))
        if word:
            img.alpha_composite(draw.chip(word, word != "Relax"))
    if s.get("count"):
        img.alpha_composite(shots.count_ring(s["count"], max(0, 1 - local / s["dur"])))
    if s.get("badge"):
        img.alpha_composite(shots.badge(s["badge"]))
    if kind not in ("versus", "end") and s["words"]:
        cap = captions.caption(s["words"], t, theme, top=s.get("cap_top", 300 if kind == "clip" else 240))
        if cap:
            img.alpha_composite(cap)
    return img.convert("RGB")


def _beep(name):
    with wave.open(f"{SOUNDS}/{name}.wav") as w:
        pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
        rate = w.getframerate()
    return np.interp(np.arange(0, len(pcm), rate / RATE), np.arange(len(pcm)), pcm)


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
        mode = s["show"][3] if s["show"][0] == "clip" else s["show"][1][1] if s["show"][0] == "split" else None
        name = "count" if s.get("count") else "go" if mode == "in" else "release" if mode == "out" else \
            "done" if s["show"][0] == "end" else None
        if name:
            b = _beep(name)[:n - at]
            fx[at:at + len(b)] += b
    talking = np.convolve(np.abs(vo) > 0.02, np.ones(int(0.25 * RATE)) / (0.25 * RATE), "same")
    bed = np.zeros(n, np.float32)
    b = beat(total, RATE)[:n]
    bed[:len(b)] = b
    bed *= (0.16 - 0.09 * np.clip(talking[:n] * 3, 0, 1)) if story["model"] else 0.6
    out = 0.9 * vo + 0.32 * fx + bed
    return np.clip(out / max(1, np.abs(out).max()), -1, 1)


def make(name, stills=None, silent=False):
    story = dict(STORIES[name], model=None) if silent else STORIES[name]
    pcm, spans = voice([s["say"] for s in story["shots"] if s.get("say")], story["voice"], story["model"],
                       preview=bool(stills) or not story["model"])
    plan, total = timeline(story, spans)
    os.makedirs(OUT, exist_ok=True)
    video, audio, out = f"{OUT}/{name}.video.mp4", f"{OUT}/{name}.wav", f"{OUT}/{name}.mp4"
    enc = None if stills else subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{draw.W}x{draw.H}", "-r",
         str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", video],
        stdin=subprocess.PIPE)
    i, frames = 0, int(total * FPS)
    for k in range(frames):
        t = k / FPS
        while i + 1 < len(plan) and t >= plan[i + 1]["start"]:
            i += 1
        if stills:
            if k % 10 == 0:
                os.makedirs(stills, exist_ok=True)
                frame(plan[i], t).save(f"{stills}/{name}-{k // 10:03d}.png")
            continue
        enc.stdin.write(frame(plan[i], t).tobytes())
    if enc:
        enc.stdin.close()
        enc.wait()
        with wave.open(audio, "wb") as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(RATE)
            w.writeframes((mix(story, plan, total, pcm) * 32767).astype(np.int16).tobytes())
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video, "-i", audio, "-c:v", "copy", "-c:a", "aac", "-ar",
                        "48000", "-b:a", "160k", "-shortest", "-movflags", "+faststart", out], check=True)
        os.remove(video)
        os.remove(audio)
    print(f"{name}: {total:.1f} s, {len(plan)} shots{'' if stills else ' -> ' + out}")


if __name__ == "__main__":
    args = sys.argv[1:]
    stills, silent = None, "--captions" in args
    args = [a for a in args if a != "--captions"]
    if "--stills" in args:
        i = args.index("--stills")
        stills = args[i + 1]
        del args[i:i + 2]
    for n in args or STORIES:
        make(n, stills, silent)
