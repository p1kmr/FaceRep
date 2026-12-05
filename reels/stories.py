"""The voiced reels. Each line in `say` is spoken (Gemini) and shown as captions; `show` is what is on screen.

Words follow CLAUDE.md's Text and Health rules: move cues from the app (exercises.json), no results, no looks or
face-shape claims, no prices, no "#1". Numbers are digits in captions. Free exercises only. Rep is the logo drawn as a
character (rep.py): a mascot for these videos, not something the app shows, so the words never say he is in the app.
show: ("rep", anim) | ("clip", guide, exercise, in|hold|out|loop|still) | ("split", (ex, mode) him, (ex, mode) her)
      | ("versus", guide, exercise, anim) | ("cards", pick, CARDS) | ("call", off|busted|normal) | ("end",).
"speed" plays a clip faster; "timer", "ask" and "clock" are the game overlays (scenes.py).
"""

END = ["FACE YOGA & JAWLINE", "Available on the App Store"]   # words only: no Apple badge or logo
HER, HIM = "Zephyr", "Puck"
# Each reel's speech model: the free tier allows 10 requests a day per model, and a reel needs up to 10 lines.
# model None: no voice, captions at reading pace and the beat up front (2.5-pro speech has no free tier).


def clip(guide, ex, mode):
    return ("clip", guide, ex, mode)


def both(ex, mode):
    """Him and her side by side, doing the same thing."""
    return ("split", (ex, mode), (ex, mode))


def countdown(show, label):
    return [{"say": f"{n}.", "show": show, "count": n, "label": label, "min": 0.95} for n in (3, 2, 1)]


def quiz(n, anim, guide, ex, name):
    """A round: Rep pulls a face while a 3-second timer runs, then a guide shows the move with its name."""
    return [{"say": f"Round {n}.", "show": ("rep", anim), "timer": 3, "ask": True, "min": 2.4},
            {"say": f"{name}!", "show": ("versus", guide, ex, anim), "beep": "done", "min": 2.2}]


def rep(ex, guide):
    """One whole rep of a move against the clock (a clip loop is 119 frames, 3.97 s)."""
    show = both(ex, "loop") if guide == "both" else clip(guide, ex, "loop")
    return {"show": show, "clock": True, "min": 3.97, "cap_top": 300}


CARDS = (("lift", "Brow Lift"), ("pout", "Pout"), ("wide", "Wide Eyes"))   # Rep's pose and the move on each card


STORIES = {
    # A challenge the viewer tries at once: watch time and comments ("I couldn't!")
    "eyebrow-test": {"voice": HER, "model": "gemini-3.8-flash-lite-tts", "shots": [
        {"say": "Quick test.", "show": clip("woman", "16-wide-eyes", "still"), "zoom": 0.18, "min": 1.1},
        {"say": "Open your eyes as wide as you can.", "show": clip("woman", "16-wide-eyes", "in")},
        {"say": "But your eyebrows can't move.", "show": clip("woman", "09-brow-lift", "in"), "badge": "Not this",
         "min": 2.0},
        {"say": "Harder than it looks, right?", "show": ("rep", "strain"), "min": 1.8},
        {"say": "Keep your forehead still, and open wide.", "show": clip("woman", "16-wide-eyes", "in"),
         "label": "Wide Eyes"},
        {"say": "3.", "show": clip("woman", "16-wide-eyes", "hold"), "count": 3, "label": "Wide Eyes", "min": 0.95},
        {"say": "2.", "show": clip("woman", "16-wide-eyes", "hold"), "count": 2, "label": "Wide Eyes", "min": 0.95},
        {"say": "1.", "show": clip("woman", "16-wide-eyes", "hold"), "count": 1, "label": "Wide Eyes", "min": 0.95},
        {"say": "And relax.", "show": clip("woman", "16-wide-eyes", "out"), "label": "Wide Eyes", "min": 1.3},
        {"say": "That's Wide Eyes. Try it in FaceRep.", "show": ("end",), "min": 3.2},
    ]},
    # The mascot: a character people remember, then the real guides doing the same move
    "meet-rep": {"voice": HIM, "model": None, "shots": [
        {"say": "This is Rep.", "show": ("rep", "hello"), "min": 1.5},
        {"say": "Rep never skips a workout.", "show": ("rep", "curl"), "min": 2.0},
        {"say": "Not arms. Not legs.", "show": ("rep", "no"), "min": 1.6},
        {"say": "His face.", "show": ("rep", "proud"), "min": 1.2},
        {"say": "Brow Lift.", "show": ("versus", "man", "09-brow-lift", "lift"), "min": 2.6},
        {"say": "Wide Eyes.", "show": ("versus", "woman", "16-wide-eyes", "wide"), "min": 2.6},
        {"say": "Pout.", "show": ("versus", "woman", "19-pout", "pout"), "min": 2.6},
        {"say": "Cheek Lift.", "show": ("versus", "man", "06-cheek-lift", "smile"), "min": 2.6},
        {"say": "Your turn. FaceRep. Face workouts for him and her.", "show": ("end",), "min": 3.4},
    ]},
    # Follow along: the viewer does it with the video, with the player's countdown
    "do-it-with-me": {"voice": HER, "model": "gemini-2.5-flash-preview-tts", "shots": [
        {"say": "Stop scrolling. Do this with me.", "show": clip("woman", "06-cheek-lift", "still"), "zoom": 0.12},
        {"say": "Lips closed. Smile wide, and lift your cheeks.", "show": clip("woman", "06-cheek-lift", "in"),
         "label": "Cheek Lift"},
        {"say": "3.", "show": clip("woman", "06-cheek-lift", "hold"), "count": 3, "label": "Cheek Lift", "min": 0.95},
        {"say": "2.", "show": clip("woman", "06-cheek-lift", "hold"), "count": 2, "label": "Cheek Lift", "min": 0.95},
        {"say": "1.", "show": clip("woman", "06-cheek-lift", "hold"), "count": 1, "label": "Cheek Lift", "min": 0.95},
        {"say": "And relax.", "show": clip("woman", "06-cheek-lift", "out"), "label": "Cheek Lift", "min": 1.3},
        {"say": "Now suck your cheeks in, and pucker your lips.", "show": clip("woman", "07-fish-face", "in"),
         "label": "Fish Face"},
        {"say": "3.", "show": clip("woman", "07-fish-face", "hold"), "count": 3, "label": "Fish Face", "min": 0.95},
        {"say": "2.", "show": clip("woman", "07-fish-face", "hold"), "count": 2, "label": "Fish Face", "min": 0.95},
        {"say": "1.", "show": clip("woman", "07-fish-face", "hold"), "count": 1, "label": "Fish Face", "min": 0.95},
        {"say": "Relax. Nice work!", "show": clip("woman", "07-fish-face", "out"), "label": "Fish Face", "min": 1.4},
        {"say": "Want a workout every day? FaceRep.", "show": ("end",), "min": 3.2},
    ]},
    # Relatable POV, then a calm massage: the mascot carries the joke, the guide shows the move
    "screen-day": {"voice": HIM, "model": "gemini-3.1-flash-tts-preview", "shots": [
        {"say": "POV: you've been staring at screens all day.", "show": ("rep", "tired"), "min": 2.2},
        {"say": "Your face did overtime too.", "show": ("rep", "tired"), "min": 1.6},
        {"say": "Fingertips on your temples.", "show": clip("man", "27-temple-circles", "loop"),
         "label": "Temple Circles", "min": 2.2},
        {"say": "Slow, gentle circles. Breathe out.", "show": clip("man", "27-temple-circles", "loop"),
         "label": "Temple Circles", "min": 3.0},
        {"say": "Now raise your brows high.", "show": clip("man", "09-brow-lift", "in"), "label": "Brow Lift"},
        {"say": "Hold.", "show": clip("man", "09-brow-lift", "hold"), "label": "Brow Lift", "min": 1.4},
        {"say": "And let them drop.", "show": clip("man", "09-brow-lift", "out"), "label": "Brow Lift", "min": 1.3},
        {"say": "That's your face break. FaceRep.", "show": ("end",), "min": 3.2},
    ]},
    # A battle: him vs her, same move, the viewer picks a side in the comments
    "him-vs-her": {"voice": HIM, "model": "gemini-3.8-flash-tts", "shots": [
        {"say": "Him versus her.", "show": both("09-brow-lift", "still"), "min": 1.4},
        {"say": "Same move. Who holds it longer?", "show": both("09-brow-lift", "still")},
        {"say": "Brow Lift. Go!", "show": both("09-brow-lift", "in"), "label": "Brow Lift"},
        *countdown(both("09-brow-lift", "hold"), "Brow Lift"),
        {"say": "Now Wide Eyes. Go!", "show": both("16-wide-eyes", "in"), "label": "Wide Eyes"},
        *countdown(both("16-wide-eyes", "hold"), "Wide Eyes"),
        {"say": "Who won? Comment him or her.", "show": ("rep", "no"), "min": 2.4},
        {"say": "FaceRep. Available on the App Store.", "show": ("end",), "min": 3.2},
    ]},
    # A speed round: every move faster than the last, him and her taking turns
    "keep-up": {"voice": HER, "model": "gemini-3.8-flash-lite-tts", "shots": [
        {"say": "Copy every move.", "show": clip("woman", "09-brow-lift", "loop"), "min": 1.6},
        {"say": "It gets faster.", "show": ("rep", "strain"), "min": 1.4},
        {"say": "Brow Lift.", "show": clip("man", "09-brow-lift", "loop"), "speed": 1.3, "pill": "Speed 1.3x",
         "min": 3.0},
        {"say": "Pout.", "show": clip("woman", "19-pout", "loop"), "speed": 1.6, "pill": "Speed 1.6x", "min": 2.5},
        {"say": "Wide Eyes.", "show": clip("man", "16-wide-eyes", "loop"), "speed": 2.0, "pill": "Speed 2x",
         "min": 2.0},
        {"say": "Cheek Lift.", "show": clip("woman", "06-cheek-lift", "loop"), "speed": 2.4, "pill": "Speed 2.4x",
         "min": 1.7},
        {"say": "Fish Face.", "show": clip("man", "07-fish-face", "loop"), "speed": 2.8, "pill": "Speed 2.8x",
         "min": 1.45},
        {"say": "Faster!", "show": both("09-brow-lift", "loop"), "speed": 3.5, "pill": "Speed 3.5x", "min": 2.3},
        {"say": "FaceRep. Available on the App Store.", "show": ("end",), "min": 3.2},
    ]},
    # A challenge with a laugh: Fish Face looks funny, and that is the hook
    "dont-laugh": {"voice": HIM, "model": "gemini-2.5-flash-preview-tts", "shots": [
        {"say": "Try this without laughing.", "show": clip("woman", "07-fish-face", "still"), "zoom": 0.15},
        {"say": "Suck your cheeks in.", "show": clip("woman", "07-fish-face", "in"), "label": "Fish Face"},
        {"say": "Pucker your lips.", "show": clip("woman", "07-fish-face", "hold"), "label": "Fish Face", "min": 1.6},
        {"say": "Now look at him.", "show": clip("man", "07-fish-face", "in"), "label": "Fish Face"},
        {"say": "Hold it.", "show": clip("man", "07-fish-face", "hold"), "label": "Fish Face", "min": 1.6},
        {"say": "Don't laugh.", "show": both("07-fish-face", "hold"), "label": "Fish Face", "min": 1.8},
        {"say": "Rep didn't make it.", "show": ("rep", "laugh"), "min": 2.0},
        {"say": "Tag someone who laughed.", "show": both("07-fish-face", "out"), "min": 2.0},
        {"say": "FaceRep. Available on the App Store.", "show": ("end",), "min": 3.2},
    ]},
    # A couple POV: relatable and shareable, with both guides on screen
    "she-walks-in": {"voice": HER, "model": "gemini-3.1-flash-tts-preview", "shots": [
        {"say": "POV: she walks in on his face workout.", "show": ("split", ("07-fish-face", "in"),
                                                                    ("07-fish-face", "still")), "min": 2.4},
        {"say": "Fish Face. Full commitment.", "show": ("split", ("07-fish-face", "hold"), ("07-fish-face", "still")),
         "min": 2.0},
        {"say": "She doesn't laugh.", "show": ("split", ("07-fish-face", "hold"), ("07-fish-face", "still")),
         "min": 1.4},
        {"say": "She joins in.", "show": ("split", ("07-fish-face", "hold"), ("07-fish-face", "in")), "min": 1.8},
        {"say": "Brow Lift. Together.", "show": both("09-brow-lift", "in"), "label": "Brow Lift"},
        {"say": "Hold.", "show": both("09-brow-lift", "hold"), "label": "Brow Lift", "min": 1.5},
        {"say": "And relax.", "show": both("09-brow-lift", "out"), "label": "Brow Lift", "min": 1.3},
        {"say": "Couples who train together...", "show": ("rep", "proud"), "min": 2.0},
        {"say": "FaceRep. Available on the App Store.", "show": ("end",), "min": 3.2},
    ]},
    # A quiz: Rep pulls a face, the viewer names the move before the timer runs out, then a guide shows it
    "guess-the-move": {"voice": HER, "model": "gemini-3.8-flash-tts", "shots": [
        {"say": "Guess the move.", "show": ("rep", "hello"), "min": 1.6},
        *quiz(1, "lift", "man", "09-brow-lift", "Brow Lift"),
        *quiz(2, "pout", "woman", "19-pout", "Pout"),
        *quiz(3, "wide", "man", "16-wide-eyes", "Wide Eyes"),
        *quiz(4, "smile", "woman", "06-cheek-lift", "Cheek Lift"),
        {"say": "Your score? Comment it.", "show": ("rep", "proud"), "min": 2.2},
        {"say": "FaceRep. Available on the App Store.", "show": ("end",), "min": 3.2},
    ]},
    # Pick a card: the viewer chooses before the reveal, then does that move with him, her or both
    "pick-a-card": {"voice": HIM, "model": "gemini-2.5-flash-preview-tts", "shots": [
        {"say": "Pick a card.", "show": ("cards", None, CARDS), "min": 2.0},
        {"say": "Don't change it.", "show": ("cards", None, CARDS), "min": 1.6},
        {"say": "That's your move.", "show": ("cards", None, CARDS), "min": 1.6},
        {"say": "Card 1.", "show": ("cards", 0, CARDS), "min": 1.6},
        {"say": "Brow Lift. Raise your brows high.", "show": clip("man", "09-brow-lift", "in"), "label": "Card 1"},
        {"say": "Card 2.", "show": ("cards", 1, CARDS), "min": 1.6},
        {"say": "Pout. Lips forward, like a kiss.", "show": clip("woman", "19-pout", "in"), "label": "Card 2"},
        {"say": "Card 3.", "show": ("cards", 2, CARDS), "min": 1.6},
        {"say": "Wide Eyes. Keep your brows still.", "show": both("16-wide-eyes", "in"), "label": "Card 3"},
        {"say": "Which card did you get?", "show": ("cards", "all", CARDS), "min": 2.4},
        {"say": "FaceRep. Available on the App Store.", "show": ("end",), "min": 3.2},
    ]},
    # A POV everyone knows: camera off in a meeting means a face workout, until the camera comes on
    "camera-off": {"voice": HER, "model": "gemini-3.1-flash-tts-preview", "shots": [
        {"say": "POV: your camera is off in the meeting.", "show": ("call", "off"), "min": 2.4},
        {"say": "So you sneak in a face workout.", "show": both("07-fish-face", "in"), "label": "Fish Face"},
        {"say": "Fish Face.", "show": both("07-fish-face", "hold"), "label": "Fish Face", "min": 1.6},
        {"say": "Brow Lift.", "show": both("09-brow-lift", "in"), "label": "Brow Lift", "min": 1.8},
        {"say": "Pout.", "show": both("19-pout", "in"), "label": "Pout", "min": 1.8},
        {"say": "Cheek Lift.", "show": both("06-cheek-lift", "in"), "label": "Cheek Lift", "min": 1.8},
        {"say": "Wait. Your camera's on!", "show": ("call", "busted"), "beep": "count", "min": 2.2},
        {"say": "Act normal.", "show": ("call", "normal"), "min": 1.6},
        {"say": "Nobody saw that.", "show": ("rep", "no"), "min": 1.8},
        {"say": "FaceRep. Available on the App Store.", "show": ("end",), "min": 3.2},
    ]},
    # A whole face break against the clock: 5 moves, one rep each, him and her taking turns
    "twenty-seconds": {"voice": HIM, "model": "gemini-3.8-flash-lite-tts", "shots": [
        {"say": "Got 20 seconds?", "show": ("rep", "hello"), "min": 1.8},
        {"say": "Brow Lift.", **rep("09-brow-lift", "man")},
        {"say": "Wide Eyes.", **rep("16-wide-eyes", "woman")},
        {"say": "Pout.", **rep("19-pout", "man")},
        {"say": "Cheek Lift.", **rep("06-cheek-lift", "woman")},
        {"say": "Fish Face. Both!", **rep("07-fish-face", "both")},
        {"say": "Done. Face break over.", "show": ("rep", "proud"), "min": 2.2},
        {"say": "FaceRep. Available on the App Store.", "show": ("end",), "min": 3.2},
    ]},
}
