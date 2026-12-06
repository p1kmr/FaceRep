"""Promo reels (9:16, 20–30 s) made from the app's exercise clips. Usage: python3 make.py [name ...] [--stills DIR]

Only free exercises (constants/exercises.ts FREE_EXERCISE_IDS): a Premium exercise's drawings never leave the Worker.
The words are in reels.py and follow the Text and Health rules (no results, no looks, no face-shape claims).
"""
import os
import subprocess
import sys
import wave

import numpy as np
from PIL import Image

import draw
from reels import FREE, REELS

HERE = os.path.dirname(__file__)
CLIPS = os.path.join(HERE, "../videos")
SOUNDS = os.path.join(HERE, "../app/assets/sounds")
OUT = os.path.join(HERE, "out", "silent")   # the first four reels without a voice (kept; the voiced ones: follow.py)
FPS, RATE = 30, 44100
REP = 119                          # frames in one clip: relaxed 0.4 s, squeeze 1.2, hold 1.0, release 1.0, rest 0.3
SQUEEZE, RELAX = 0.4, 2.6          # seconds into a rep (videos/tools/make.py TIMING)
END = 3 * FPS
FADE = 8


def clip_frames(guide, ex):
    assert ex in FREE, f"{ex} is not a free exercise"
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{CLIPS}/{guide}/{ex}.mp4", "-f", "rawvideo", "-pix_fmt",
                          "rgb24", "-"], check=True, capture_output=True).stdout
    n = len(raw) // (720 * 1280 * 3)
    return [Image.frombytes("RGB", (720, 1280), raw[i * 720 * 1280 * 3:(i + 1) * 720 * 1280 * 3]) for i in range(n)][:REP]


def feather(size, side, bottom):
    """A mask that fades a drawing's cut edges into the page (his drawings run to the frame's edge)."""
    w, h = size
    x = np.minimum(np.arange(w), np.arange(w)[::-1]) / side
    y = (h - 1 - np.arange(h)) / bottom
    m = np.clip(np.minimum(x[None, :], y[:, None]), 0, 1)
    return Image.fromarray((255 * m * m * (3 - 2 * m)).astype(np.uint8))


def soften(frames, size, side=70, bottom=160):
    page, mask = Image.new("RGB", size, draw.PAGE), feather(size, side, bottom)
    return [Image.composite(f, page, mask) for f in frames]


def single(frames):
    s = soften([f.resize((972, 1728), Image.LANCZOS) for f in frames], (972, 1728))
    return lambda k: (s[k], (54, 330))


def split(man, woman):
    def prep(f):
        return f.crop((60, 120, 660, 1100)).resize((540, 882), Image.LANCZOS)
    m, w = (soften([prep(f) for f in g], (540, 882), 50, 140) for g in (man, woman))

    def at(k):
        img = Image.new("RGB", (1080, 882), draw.PAGE)
        img.paste(m[k], (0, 0))
        img.paste(w[k], (540, 0))
        return img, (0, 600)
    return at


def fade(layer, a):
    if a >= 1:
        return layer
    out = layer.copy()
    out.putalpha(out.getchannel("A").point(lambda v: int(v * a)))
    return out


def frames_of(reel):
    """Yields (RGB frame, beeps) for the whole reel; beeps are (sound, seconds from the reel's start)."""
    t0, first = 0, True
    tags = draw.tag("HIM", 270, 1525), draw.tag("HER", 810, 1525)
    chips = {}
    last = None
    for seg in reel["segments"]:
        if seg.get("split"):
            pic = split(clip_frames("man", seg["ex"]), clip_frames("woman", seg["ex"]))
        else:
            pic = single(clip_frames(reel["guide"], seg["ex"]))
        word = "Massage" if seg["ex"] == "27-temple-circles" else "Squeeze"
        for rep in range(seg["reps"]):
            hook = first and rep == 0 and reel.get("hook")
            label, text = hook if hook else (seg["label"], seg["text"])
            head = draw.headline(label, text, top=190 if label else 268)
            for k in range(REP):
                t = k / FPS
                img = Image.new("RGB", (draw.W, draw.H), draw.PAGE)
                frame, pos = pic(k)
                img.paste(frame, pos)
                img = img.convert("RGBA")
                new_text = hook or rep == 0 or (first and rep == 1 and reel.get("hook"))
                img.alpha_composite(fade(head, (k + 1) / FADE if new_text else 1))
                if seg.get("split"):
                    img.alpha_composite(tags[0])
                    img.alpha_composite(tags[1])
                cy = 1660 if seg.get("split") else 1585
                if t >= SQUEEZE:
                    key = (word if t < RELAX else "Relax", cy)
                    if key not in chips:
                        chips[key] = draw.chip(key[0], key[0] != "Relax", cy)
                    img.alpha_composite(chips[key])
                if t0 + t < draw.STICK:
                    img.alpha_composite(draw.sticker(reel.get("sticker", "LOOKSMAX"), t0 + t))
                last = img.convert("RGB")
                yield last, []
            yield None, [("go", t0 + SQUEEZE), ("release", t0 + RELAX)]
            t0 += REP / FPS
        first = False
    card = draw.end_card(reel["end"])
    yield None, [("done", t0 + 0.1)]
    for k in range(END):
        yield (Image.blend(last, card, min(1, (k + 1) / FADE)) if k < FADE else card), []


def sound(name):
    with wave.open(f"{SOUNDS}/{name}.wav") as w:
        return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32)


def write_audio(beeps, seconds, path):
    track = np.zeros(int(seconds * RATE) + RATE, dtype=np.float32)
    for name, at in beeps:
        s, i = sound(name), int(at * RATE)
        track[i:i + len(s)] += s[:len(track) - i]
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(np.clip(track[:int(seconds * RATE)], -32768, 32767).astype(np.int16).tobytes())


def make(name, stills=None):
    reel = REELS[name]
    os.makedirs(OUT, exist_ok=True)
    video, audio, out = f"{OUT}/{name}.video.mp4", f"{OUT}/{name}.wav", f"{OUT}/{name}.mp4"
    enc = None if stills else subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1080x1920", "-r", str(FPS),
         "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", video],
        stdin=subprocess.PIPE)
    beeps, n = [], 0
    for frame, b in frames_of(reel):
        beeps += b
        if frame is None:
            continue
        if stills and n % FPS == 15:
            os.makedirs(stills, exist_ok=True)
            frame.save(f"{stills}/{name}-{n // FPS:02d}.png")
        elif enc:
            enc.stdin.write(frame.tobytes())
        n += 1
    if enc:
        enc.stdin.close()
        enc.wait()
        write_audio(beeps, n / FPS, audio)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video, "-i", audio, "-c:v", "copy", "-c:a", "aac", "-b:a",
                        "128k", "-shortest", "-movflags", "+faststart", out], check=True)
        os.remove(video)
        os.remove(audio)
    print(f"{name}: {n / FPS:.1f} s{'' if stills else ' -> ' + out}")


if __name__ == "__main__":
    args = sys.argv[1:]
    stills = None
    if "--stills" in args:
        i = args.index("--stills")
        stills = args[i + 1]
        del args[i:i + 2]
    for name in args or REELS:
        make(name, stills)
