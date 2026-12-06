"""The game reels: a quiz, a card pick, a video-call POV, a 20-second clock, the looksmax hook and a tier list.

Same words rules as stories.py (no results, no looks or face-shape claims, free exercises only). The scenes they use
are drawn in scenes.py and tier.py (the tier list ranks how hard a move is to do, never what it does).
"""
from stories import HER, HIM, both, clip


def quiz(n, anim, guide, ex, name):
    """A round: Rep pulls a face while a 3-second timer runs, then a guide shows the move with its name."""
    return [{"say": f"Round {n}.", "show": ("rep", anim), "timer": 3, "ask": True, "min": 2.4},
            {"say": f"{name}!", "show": ("versus", guide, ex, anim), "beep": "done", "min": 2.2}]


def rep(ex, guide):
    """One whole rep of a move against the clock (a clip loop is 119 frames, 3.97 s)."""
    show = both(ex, "loop") if guide == "both" else clip(guide, ex, "loop")
    return {"show": show, "clock": True, "min": 3.97, "cap_top": 300}


CARDS = (("lift", "Brow Lift"), ("pout", "Pout"), ("wide", "Wide Eyes"))   # Rep's pose and the move on each card


def rank(k, name, row):
    """A tier-list move (tier.MOVES[k]): its name while the guide holds it, then its row as its card lands."""
    return [{"say": name, "show": ("tier", k), "beep": "tick", "min": 1.6},
            {"say": row, "show": ("tier", k), "phase": "land", "beep": "done", "beep_at": 0.3, "min": 1.2}]


GAMES = {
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
    "pick-a-card": {"voice": HIM, "model": "gemini-3.8-flash-lite-tts", "shots": [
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
        {"say": "Play it cool.", "show": ("call", "normal"), "min": 1.6},    # Gemini refused "Act normal." twice
        {"say": "Nobody saw that.", "show": ("rep", "no"), "min": 1.8},
        {"say": "FaceRep. Available on the App Store.", "show": ("end",), "min": 3.2},
    ]},
    # A whole face break against the clock: 5 moves, one rep each, him and her taking turns
    "twenty-seconds": {"voice": HIM, "model": "gemini-3.1-flash-tts-preview", "shots": [
        {"say": "Got 20 seconds?", "show": ("rep", "hello"), "min": 1.8},
        {"say": "Brow Lift.", **rep("09-brow-lift", "man")},
        {"say": "Wide Eyes.", **rep("16-wide-eyes", "woman")},
        {"say": "Pout.", **rep("19-pout", "man")},
        {"say": "Cheek Lift.", **rep("06-cheek-lift", "woman")},
        {"say": "Fish Face. Both!", **rep("07-fish-face", "both")},
        {"say": "Done. Face break over.", "show": ("rep", "proud"), "min": 2.2},
        {"say": "FaceRep. Available on the App Store.", "show": ("end",), "min": 3.2},
    ]},
    # Rides the looksmax trend: hacks are struck out, then plain face training (the word is a label, never a promise)
    "skip-the-hacks": {"voice": HIM, "model": "gemini-2.5-flash-preview-tts", "sticker": None, "shots": [
        {"say": "Looksmaxxing?", "show": ("strike", "LOOKS\nMAXXING?", False), "quiet": True, "min": 1.6},
        {"say": "Skip the hacks.", "show": ("strike", "HACKS", True), "min": 2.0, "cap_top": 1500},
        {"say": "Just train your face.", "show": both("09-brow-lift", "in"), "label": "Brow Lift"},
        {"say": "Brows up. Hold.", "show": both("09-brow-lift", "hold"), "label": "Brow Lift", "min": 2.2},
        {"say": "Lips closed. Cheeks up.", "show": both("06-cheek-lift", "in"), "label": "Cheek Lift", "min": 2.0},
        # "Pout. Like a kiss." came back without sound twice
        {"say": "Pout. Lips forward.", "show": both("19-pout", "in"), "label": "Pout", "min": 1.9},
        {"say": "Fish Face. Hold it.", "show": both("07-fish-face", "in"), "label": "Fish Face", "min": 2.1},
        {"say": "No hacks. Just reps.", "show": ("rep", "curl"), "min": 2.2},
        {"say": "FaceRep. Available on the App Store.", "show": ("end",), "min": 3.2},
    ]},
    # A tier list by how hard each move is, with a twist (the last move gets its own row): made for comments. Most lines
    # are keep-up's and eyebrow-test's (same voice and model), so it needs few new speech requests.
    "tier-list": {"voice": HER, "model": "gemini-3.8-flash-lite-tts", "shots": [
        {"say": "Face workout tier list.", "show": ("tier", None), "min": 2.0},
        {"say": "Ranked by how hard they are.", "show": ("tier", None), "min": 2.0},
        *rank(0, "Pout.", "C tier."),
        *rank(1, "Cheek Lift.", "B tier."),
        *rank(2, "Brow Lift.", "A tier."),
        *rank(3, "Fish Face.", "S tier."),
        {"say": "Wide Eyes.", "show": ("tier", 4), "beep": "tick", "min": 1.5},
        {"say": "But your eyebrows can't move.", "show": ("tier", 4), "phase": "stuck", "min": 2.0},
        {"say": "That needs a new tier.", "show": ("tier", 4), "phase": "new", "beep": "done", "beep_at": 0.75,
         "min": 2.0},
        {"say": "Agree? Comment your list.", "show": ("tier", "all"), "mascot": "no", "min": 2.4},
        {"say": "FaceRep. Available on the App Store.", "show": ("end",), "min": 3.2},
    ]},
}
