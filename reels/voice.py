"""The voiceover: one Gemini speech request per reel, cut into its lines by the pauses, cached in audio/.

The key comes from GEMINI_API_KEY in the environment and goes only to Google, in the URL (the session proxy replaces
the x-goog-api-key header with an older saved key that Google refuses). It is never printed or written down.
A reel whose lines have not changed reuses audio/<name>.wav: re-making a voice spends a free Gemini request.
"""
import base64
import json
import os
import urllib.error
import urllib.request

import numpy as np

HERE = os.path.dirname(__file__)
AUDIO = os.path.join(HERE, "audio")
MODEL = "gemini-3.8-flash-tts"
RATE = 24000
# Gemini's own pattern ("Say cheerfully: ..."); a longer note was read aloud. align.py finds the lines either way.
STYLE = "Say in a warm, upbeat, playful coach voice, with a short pause between lines:"


def _request(text, voice):
    key = os.environ.get("GEMINI_API_KEY")
    if not key:
        raise SystemExit("GEMINI_API_KEY is not set: the voice can't be made.")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent?key={key}"
    body = {"contents": [{"parts": [{"text": text}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    req = urllib.request.Request(url, json.dumps(body).encode(), {"content-type": "application/json"})
    try:
        reply = json.load(urllib.request.urlopen(req, timeout=300))
    except urllib.error.HTTPError as e:
        raise SystemExit(f"Gemini speech failed: HTTP {e.code} {e.read()[:300].decode(errors='replace')}")
    for part in reply["candidates"][0]["content"]["parts"]:
        if "inlineData" in part:
            return np.frombuffer(base64.b64decode(part["inlineData"]["data"]), dtype=np.int16)
    raise SystemExit("Gemini's reply had no sound in it.")


def _pauses(pcm, min_gap=0.16):
    """Quiet stretches as (start, end) seconds: 20 ms windows below 3% of the loudest."""
    win = RATE // 50
    n = len(pcm) // win
    rms = np.sqrt((pcm[:n * win].astype(np.float32).reshape(n, win) ** 2).mean(axis=1))
    quiet = rms < rms.max() * 0.03
    gaps, start = [], None
    for i, q in enumerate(list(quiet) + [False]):
        if q and start is None:
            start = i
        elif not q and start is not None:
            if (i - start) / 50 >= min_gap:
                gaps.append((start / 50, i / 50))
            start = None
    return gaps


def _split(pcm, lines):
    """Line spans (start, end) in seconds: each cut is the pause nearest to where the text says it should be."""
    total = len(pcm) / RATE
    gaps = [g for g in _pauses(pcm) if 0.05 < g[0] and g[1] < total - 0.05]
    weights = np.cumsum([len(l) + 6 for l in lines])
    cuts, used = [], set()
    for w in weights[:-1]:
        want = total * w / weights[-1]
        best = min((g for g in gaps if g not in used and (not cuts or g[0] > cuts[-1][1])),
                   key=lambda g: abs((g[0] + g[1]) / 2 - want), default=(want, want))
        used.add(best)
        cuts.append(best)
    lead = _pauses(pcm, 0.01)
    start = lead[0][1] if lead and lead[0][0] == 0 else 0
    spans, s = [], start
    for a, b in cuts:
        spans.append((s, a + 0.06))
        s = max(a + 0.06, b - 0.06)
    spans.append((s, total))
    return spans


def spoken(line):
    """How a line is said: the app's name as two words, so the voice doesn't guess at it."""
    return line.replace("FaceRep", "Face Rep")


def transcript(pcm):
    import align
    return align.transcribe(pcm, RATE)


def find_lines(pcm, lines):
    """Line spans: Gemini's rough times snapped to the speech; the pause guess (_split) if that fails."""
    import align
    try:
        rough = align.ask(pcm, RATE, lines)
        if len(rough) == len(lines):
            return align.snap(rough, align.speech_segments(_pauses(pcm, 0.12), len(pcm) / RATE))
    except (SystemExit, KeyError, ValueError) as e:
        print(f"  alignment failed ({e}); using the pauses")
    return _split(pcm, lines)


def stand_in(lines):
    """Silence timed like speech (about 14 letters a second): to look at the shots before spending a request."""
    spans, t = [], 0.1
    for line in lines:
        d = max(0.45, len(line) / 14)
        spans.append((t, t + d))
        t += d + 0.3
    return np.zeros(int(t * RATE), dtype=np.int16), spans


def voice(name, lines, speaker, preview=False):
    """Returns (pcm int16 at RATE, [(start, end) per line]). Uses the cache when the lines are the same."""
    os.makedirs(AUDIO, exist_ok=True)
    wav, meta = f"{AUDIO}/{name}.pcm", f"{AUDIO}/{name}.json"
    if os.path.exists(meta):
        m = json.load(open(meta))
        if m["lines"] == lines and m["speaker"] == speaker:
            return np.fromfile(wav, dtype=np.int16), [tuple(s) for s in m["spans"]]
    if preview:
        return stand_in(lines)
    text = STYLE + "\n" + "\n".join(spoken(l) for l in lines)
    pcm = _request(text, speaker)
    spans = find_lines(pcm, lines)
    pcm.tofile(wav)
    json.dump({"lines": lines, "speaker": speaker, "model": MODEL, "spans": spans}, open(meta, "w"), indent=1)
    return pcm, spans
