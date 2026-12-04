"""Where each script line is in a voice: Gemini listens and gives rough line times, then each edge is snapped to the
nearest real start or end of speech in the sound. (TTS may also read a style note aloud; that part is never used.)
"""
import base64
import io
import json
import os
import urllib.error
import urllib.request
import time
import wave

MODEL = "gemini-3-flash-preview"
PROMPT = ("This audio is a voiceover that reads the numbered script lines below, in order (it may first say something "
          "that is not in the script: skip that). For each line, give the timestamp where its first word starts and "
          "where its last word ends, as MM:SS.ss. Reply with JSON only: "
          '[{"n": int, "start": "MM:SS.ss", "end": "MM:SS.ss"}]\n\n')


def _sec(x):
    m, s = str(x).split(":")
    return int(m) * 60 + float(s)


def ask(pcm, rate, lines):
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes(pcm.tobytes())
    text = PROMPT + "\n".join(f"{i + 1}. {line}" for i, line in enumerate(lines))
    body = {"contents": [{"parts": [{"inlineData": {"mimeType": "audio/wav",
                                                    "data": base64.b64encode(buf.getvalue()).decode()}},
                                    {"text": text}]}],
            "generationConfig": {"responseMimeType": "application/json", "temperature": 0}}
    url = (f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent?key="
           + os.environ["GEMINI_API_KEY"])
    req = urllib.request.Request(url, json.dumps(body).encode(), {"content-type": "application/json"})
    for attempt in range(3):
        try:
            reply = json.load(urllib.request.urlopen(req, timeout=240))
            break
        except urllib.error.HTTPError as e:
            if e.code != 503 or attempt == 2:
                raise SystemExit(f"Gemini alignment failed: HTTP {e.code} {e.read()[:200].decode(errors='replace')}")
            time.sleep(20)
    rows = json.loads(reply["candidates"][0]["content"]["parts"][0]["text"])
    rows = rows if isinstance(rows, list) else rows.get("lines", [])
    return [(_sec(r["start"]), _sec(r["end"])) for r in sorted(rows, key=lambda r: r["n"])]


def _post(parts, timeout=240):
    body = {"contents": [{"parts": parts}], "generationConfig": {"temperature": 0}}
    url = (f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent?key="
           + os.environ["GEMINI_API_KEY"])
    req = urllib.request.Request(url, json.dumps(body).encode(), {"content-type": "application/json"})
    for attempt in range(3):
        try:
            return json.load(urllib.request.urlopen(req, timeout=timeout))["candidates"][0]["content"]["parts"][0]["text"]
        except urllib.error.HTTPError as e:
            if e.code != 503 or attempt == 2:
                raise SystemExit(f"Gemini failed: HTTP {e.code}")
            time.sleep(20)


def transcribe(pcm, rate):
    """Word for word, to check that the voice says the script and nothing else (TTS can improvise)."""
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes(pcm.tobytes())
    return _post([{"inlineData": {"mimeType": "audio/wav", "data": base64.b64encode(buf.getvalue()).decode()}},
                  {"text": "Transcribe this audio exactly, word for word. Plain text only."}]).strip()


def snap(rough, speech):
    """Move each rough (start, end) onto the nearest edges of the speech segments, keeping the lines in order."""
    starts, ends = [a for a, _ in speech], [b for _, b in speech]
    out, floor = [], 0.0
    for a, b in rough:
        sa = min((s for s in starts if s >= floor - 0.01), key=lambda s: abs(s - a), default=a)
        eb = min((e for e in ends if e > sa), key=lambda e: abs(e - b), default=b)
        out.append([max(0.0, sa - 0.04), eb + 0.06])
        floor = eb
    for i, (a, b) in enumerate(out):
        nxt = out[i + 1][0] if i + 1 < len(out) else 1e9
        tail = [e for s, e in speech if a < s < nxt - 0.05]
        if tail:
            out[i][1] = max(b, max(tail) + 0.06)
    return [tuple(x) for x in out]


def speech_segments(pauses, total):
    segs, s = [], 0.0
    for a, b in pauses:
        if a - s > 0.06:
            segs.append((s, a))
        s = b
    if total - s > 0.06:
        segs.append((s, total))
    return segs
