"""The voiced reels. Each line in `say` is spoken (Gemini) and shown as captions; `show` is what is on screen.

Words follow CLAUDE.md's Text and Health rules: move cues from the app (exercises.json), no results, no looks or
face-shape claims, no prices, no "#1". Numbers are digits in captions. Free exercises only. Rep is the logo drawn as a
character (rep.py): a mascot for these videos, not something the app shows, so the words never say he is in the app.
show: ("rep", anim) | ("clip", guide, exercise, in|hold|out|loop|still) | ("versus", guide, exercise, anim) | ("end",)
"""

END = ["FACE YOGA & JAWLINE", "Days 1–3 are free", "For iPhone"]
HER, HIM = "Zephyr", "Puck"
# Each reel's speech model: the free tier allows 10 requests a day per model, and a reel needs up to 10 lines.
# model None: no voice, captions at reading pace and the beat up front (2.5-pro speech has no free tier).


def clip(guide, ex, mode):
    return ("clip", guide, ex, mode)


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
        {"say": "That's Wide Eyes. One of the free moves in FaceRep.", "show": ("end",), "min": 3.2},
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
}
