"""Where each script line is in a voice made from a whole script, and a check of what the voice says.

The voice is cut at its real pauses into phrases; Gemini transcribes every phrase (one request), and the phrases are
matched to the script by their words. A phrase that is not in the script (Gemini speech once read its style note
aloud, once opened with "Alright team") is left out, and the edges are the pauses themselves, so they are exact.
"""
import base64
import difflib
import io
import json
import os
import re
import time
import urllib.error
import urllib.request
import wave

MODEL = "gemini-3.5-flash-lite"
NUM = {"1": "one", "2": "two", "3": "three", "10": "ten", "20": "twenty"}


def _wav(pcm, rate):
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes(pcm.tobytes())
    return {"inlineData": {"mimeType": "audio/wav", "data": base64.b64encode(buf.getvalue()).decode()}}


def _post(parts, json_reply=False):
    config = {"temperature": 0, **({"responseMimeType": "application/json"} if json_reply else {})}
    body = {"contents": [{"parts": parts}], "generationConfig": config}
    url = (f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent?key="
           + os.environ["GEMINI_API_KEY"])
    req = urllib.request.Request(url, json.dumps(body).encode(), {"content-type": "application/json"})
    for attempt in range(3):
        try:
            return json.load(urllib.request.urlopen(req, timeout=240))["candidates"][0]["content"]["parts"][0]["text"]
        except urllib.error.HTTPError as e:
            if e.code != 503 or attempt == 2:
                raise SystemExit(f"Gemini failed: HTTP {e.code}")
            time.sleep(20)


def transcribe(pcm, rate):
    """Word for word: to check a finished reel's sound against its script."""
    return _post([_wav(pcm, rate), {"text": "Transcribe this audio exactly, word for word. Plain text only."}]).strip()


def phrases(pauses, total, min_len=0.35):
    """Speech between pauses, short bits joined to the phrase before them (a lone 0.1 s bit is mislabeled)."""
    out, s = [], 0.0
    for a, b in pauses + [(total, total)]:
        if a - s > 0.06:
            if out and (a - s < min_len) and s - out[-1][1] < 0.5:
                out[-1] = (out[-1][0], a)
            else:
                out.append((s, a))
        s = b
    return out


def words(text):
    text = text.lower().replace("facerep", "face rep")
    return [NUM.get(w, w.replace("'", "")) for w in re.sub(r"[^a-z0-9' ]", " ", text).split()]


def find(pcm, rate, lines, pauses):
    pieces = phrases(pauses, len(pcm) / rate)
    parts = [{"text": "Transcribe each numbered audio clip exactly, word for word. Reply with JSON only: "
                      '[{"n": int, "text": str}]'}]
    for i, (a, b) in enumerate(pieces):
        parts += [{"text": f"Clip {i + 1}:"}, _wav(pcm[int(a * rate):int(b * rate)], rate)]
    got = {r["n"]: r["text"] for r in json.loads(_post(parts, json_reply=True))}
    return match(lines, pieces, [got.get(i + 1, "") for i in range(len(pieces))])


def match(lines, pieces, texts):
    """Line spans from the phrases whose words follow the script. A phrase over two lines is split by its words."""
    script = [(w, i) for i, line in enumerate(lines) for w in words(line)]
    flat = [w for w, _ in script]
    spans, p = [[None, None] for _ in lines], 0
    for (a, b), text in zip(pieces, texts):
        ws = words(text)
        if not ws:
            continue
        best = max(((difflib.SequenceMatcher(None, ws, flat[q:q + len(ws)]).ratio(), q)
                    for q in range(p, min(len(flat), p + 15))), default=(0, None))
        if best[0] < 0.5:
            continue
        q = best[1]
        owners = [script[k][1] for k in range(q, min(len(flat), q + len(ws)))]
        step = (b - a) / len(owners)
        for j, line in enumerate(owners):
            if spans[line][0] is None:
                spans[line][0] = a + j * step
            spans[line][1] = a + (j + 1) * step
        p = q + len(ws)
    return [tuple(s) if s[0] is not None else None for s in spans]
