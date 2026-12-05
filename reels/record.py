"""Record the reels' missing voice lines, reel by reel in the order given, as far as today's free speech requests go.

python3 record.py name ... [--fresh name ...]
A reel keeps its own model (one voice model per reel, so the voice sounds the same all through). A reel named after
--fresh (none of its lines recorded yet) takes the first model that still has requests today; set its `model` in
stories.py / games.py to that model afterwards, so the next day goes on with the same one.
Prints DONE / PART / OUT / WAIT. The free tier allows 10 to 15 speech requests a day per model; the count starts again
at midnight Pacific time (08:00 UTC in winter). Each request is made once: lines are cached in audio/lines/.
"""
import hashlib
import os
import sys

from story import REELS
from voice import LINES, line_audio, spoken

# The free speech models, in the order a fresh reel tries them: put first the ones the partly recorded reels need
# least that day. The daily limit differs by model and day (10 to 15 requests have been seen).
MODELS = ["gemini-3.8-flash-lite-tts", "gemini-3.8-flash-tts", "gemini-2.5-flash-preview-tts",
          "gemini-3.1-flash-tts-preview"]


def have(line, speaker, model):
    tag = hashlib.sha1(f"{model}|{speaker}|{spoken(line)}".encode()).hexdigest()[:12]
    return os.path.exists(f"{LINES}/{speaker.lower()}-{tag}.pcm")


def record(names, fresh):
    out = set()                                # models with no requests left today
    for name in names:
        reel = REELS[name]
        lines = list(dict.fromkeys(s["say"] for s in reel["shots"] if s.get("say")))
        for model in MODELS if name in fresh else [reel["model"]]:
            if model in out:
                continue
            stopped, new = None, 0
            for line in lines:
                if have(line, reel["voice"], model):
                    continue
                try:
                    line_audio(line, reel["voice"], model)
                    new += 1
                except SystemExit as e:        # voice.py stops with SystemExit when Gemini refuses
                    stopped = str(e)
                    break
            done = sum(have(line, reel["voice"], model) for line in lines)
            if not stopped:
                print(f"DONE {name} {model}", flush=True)
                break
            if "429" in stopped:
                out.add(model)
                print(f"OUT {model}", flush=True)
            else:
                print(f"ERR {name} {model} {stopped[:200]}", flush=True)
            if new or name not in fresh:
                print(f"PART {name} {model} {done}/{len(lines)}", flush=True)
                break
        else:
            print(f"WAIT {name}", flush=True)
    print("EXIT", flush=True)


if __name__ == "__main__":
    args = sys.argv[1:]
    cut = args.index("--fresh") if "--fresh" in args else len(args)
    record(args[:cut] + args[cut + 1:], set(args[cut + 1:]))
