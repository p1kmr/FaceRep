"""The voiceover: each line is its own Gemini speech request, cached in audio/lines/, so its edges are exact.

A whole script in one request was tried first: Gemini read its style note aloud, improvised an opening ("Alright
team"), and the lines could not be found reliably in the sound. Line by line there is nothing to find.
The free tier allows 10 speech requests a day per model, so each reel names its model (stories.py). A cached line
(same model, voice and words) is never asked for again; a repeated line ("3.") is asked for once.
The key comes from GEMINI_API_KEY and goes only to Google, in the URL (the session proxy swaps the x-goog-api-key
header for an older saved key that Google refuses). It is never printed or written down.
"""
import base64
import hashlib
import json
import os
import time
import urllib.error
import urllib.request

import numpy as np

HERE = os.path.dirname(__file__)
LINES = os.path.join(HERE, "audio", "lines")
RATE = 24000
GAP = 0.3                       # silence between lines in the joined voice
WAIT = 22                       # seconds between requests: the free tier allows a few a minute


def spoken(line):
    """How a line is said: a lone digit as a word, the app's name as two words so the voice doesn't guess at it."""
    return {"3.": "Three.", "2.": "Two.", "1.": "One."}.get(line, line.replace("FaceRep", "Face Rep"))


def _request(text, speaker, model):
    key = os.environ.get("GEMINI_API_KEY")
    if not key:
        raise SystemExit("GEMINI_API_KEY is not set: the voice can't be made.")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}"
    body = {"contents": [{"parts": [{"text": text}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": speaker}}}}}
    req = urllib.request.Request(url, json.dumps(body).encode(), {"content-type": "application/json"})
    empty = False
    for attempt in range(4):
        try:
            reply = json.load(urllib.request.urlopen(req, timeout=180))
        except urllib.error.HTTPError as e:
            said = e.read()[:600].decode(errors="replace")
            if e.code in (429, 500, 503) and attempt < 2 and "PerDay" not in said:
                time.sleep(60)
                continue
            raise SystemExit(f"Gemini speech failed ({model}): HTTP {e.code} {said[:300]}")
        cand = (reply.get("candidates") or [{}])[0]
        for part in cand.get("content", {}).get("parts", []):
            if "inlineData" in part:
                return np.frombuffer(base64.b64decode(part["inlineData"]["data"]), dtype=np.int16)
        why = cand.get("finishReason") or reply.get("promptFeedback", {}).get("blockReason") or "no reason given"
        if not empty:            # a short line sometimes comes back with no sound: ask once more
            empty = True
            time.sleep(WAIT)
            continue
        raise SystemExit(f"Gemini's reply had no sound in it ({model}: {why}).")
    raise SystemExit(f"Gemini speech failed ({model}): no reply.")


def trim(pcm, keep=0.04):
    """Cut the silence before and after the words (20 ms windows under 3% of the loudest)."""
    win = RATE // 50
    n = len(pcm) // win
    rms = np.sqrt((pcm[:n * win].astype(np.float32).reshape(n, win) ** 2).mean(axis=1)) if n else np.zeros(0)
    loud = np.nonzero(rms > rms.max() * 0.03)[0] if n else []
    if not len(loud):
        return pcm
    return pcm[max(0, loud[0] * win - int(keep * RATE)):min(len(pcm), (loud[-1] + 1) * win + int(keep * RATE))]


def line_audio(line, speaker, model):
    os.makedirs(LINES, exist_ok=True)
    text = spoken(line)
    tag = hashlib.sha1(f"{model}|{speaker}|{text}".encode()).hexdigest()[:12]
    path = f"{LINES}/{speaker.lower()}-{tag}.pcm"
    if not os.path.exists(path):
        print(f"  voice ({model}, {speaker}): {text!r}", flush=True)
        trim(_request(text, speaker, model)).tofile(path)
        with open(f"{LINES}/index.json", "a") as f:
            f.write(json.dumps({"file": os.path.basename(path), "model": model, "speaker": speaker, "text": text}) + "\n")
        time.sleep(WAIT)
    return np.fromfile(path, dtype=np.int16)


def stand_in(lines, pace=14):
    """Silence timed like speech (about 14 letters a second): to look at the shots before spending a request.
    A reel with no voice uses a slower pace, so its captions can be read."""
    spans, t = [], 0.0
    for line in lines:
        d = max(0.45, len(line) / pace)
        spans.append((t, t + d))
        t += d + GAP
    return np.zeros(int(t * RATE), dtype=np.int16), spans


def voice(lines, speaker, model, preview=False):
    """Returns (pcm int16 at RATE, [(start, end) per line]): the lines joined with short gaps."""
    if preview:
        return stand_in(lines, 14 if model else 9)
    parts, spans, t = [], [], 0.0
    gap = np.zeros(int(GAP * RATE), dtype=np.int16)
    for line in lines:
        a = line_audio(line, speaker, model)
        spans.append((t, t + len(a) / RATE))
        parts += [a, gap]
        t += (len(a) + len(gap)) / RATE
    return np.concatenate(parts), spans


def transcript(pcm):
    import align
    return align.transcribe(pcm, RATE)
