"""Voiced reels: python3 story.py [name ...] [--stills DIR] [--captions]. Voice in voice.py.
Scripts: stories.py and games.py.
--captions makes a reel without its voice (captions at reading pace, the beat up front), e.g. when the speech quota is out.

A shot lasts as long as its line is spoken (plus a breath), or its `min`. The sound (sound.py) is the voice, the app's
beeps and a soft beat made by code (beat.py) that ducks under the voice.
"""
import os
import subprocess
import sys
import wave

import numpy as np
from PIL import Image

import captions
import draw
import scenes
import shots
import tier
from follow import FOLLOW
from games import GAMES
from stories import END, STORIES
from sound import mix
from voice import RATE, voice

HERE = os.path.dirname(__file__)
OUT = os.path.join(HERE, "out")
FPS = 30
REELS = {**STORIES, **GAMES, **FOLLOW}


def timeline(story, spans):
    """Each shot gets start, dur and its line's voice span on the reel's clock."""
    t, out, said = 0.0, [], iter(spans)
    for shot in story["shots"]:
        s = dict(shot, sticker=story.get("sticker", "LOOKSMAX"))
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
    # a loop, Rep or a scene that goes on in the next shot keeps playing instead of starting again
    for prev, cur in zip(out, out[1:]):
        kind = prev["show"][0]
        same = prev["show"] == cur["show"] and (kind in ("rep", "cards", "call", "tier") or kind == "clip" and
                                                cur["show"][3] == "loop")
        cur["from"] = prev.get("from", 0) + prev["dur"] if same else 0
    timed = [s for s in out if s.get("clock")]          # the clock runs over every shot that asks for it
    for i, s in enumerate(timed):
        s["clock"] = (timed[0]["start"], timed[-1]["start"] + timed[-1]["dur"], i, len(timed))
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
    kind, run = show[0], local + s.get("from", 0)
    if kind == "rep":
        img, theme = shots.rep_canvas(show[1], run), "red"
    elif kind == "cards":
        img, theme = scenes.cards_canvas(show[1], show[2], run), "red"
    elif kind == "call":
        img, theme = scenes.call_canvas(show[1], run), "dark"
    elif kind == "tier":
        img = tier.tier_canvas(show[1], s.get("phase", "show"), local, run, s.get("mascot", "hello"))
        theme = "dark" if show[1] in (None, "all") else "face"
    elif kind == "strike":
        img, theme = scenes.strike_canvas(show[1], show[2], run), "red"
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
    scenes.overlay(img, s, local, t)
    if kind not in ("versus", "end") and s["words"] and not s.get("quiet"):
        cap = captions.caption(s["words"], t, theme, top=s.get("cap_top", 300 if kind == "clip" else 40 if theme == "face" else 240))
        if cap:
            img.alpha_composite(cap)
    if s["sticker"] and t < draw.STICK:
        img.alpha_composite(draw.sticker(s["sticker"], t))
    return img.convert("RGB")


def make(name, stills=None, silent=False):
    story = dict(REELS[name], model=None) if silent else REELS[name]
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
    for n in args or REELS:
        make(n, stills, silent)
