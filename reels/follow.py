"""The follow-along reels: the first four reels (beeps and words only, make.py), now with a voice.

Same words rules as stories.py (the app's cues, no results, no looks or face-shape claims, free exercises only). Each
keeps its old hook, guide and cover, and most of its lines are already recorded in other reels with the same voice and
model (audio/lines/), so the four need 7 new speech requests in all. The silent versions stay in out/silent/.
"""
from stories import HER, HIM, both, clip, countdown


def move(show_in, show_hold, name, say_in=None, say_hold="Hold.", hold=2.2):
    """A move: its name (or cue) as the guide goes into it, then the hold."""
    return [{"say": say_in or f"{name}.", "show": show_in, "label": name, "min": 1.8},
            {"say": say_hold, "show": show_hold, "label": name, "min": hold}]


FOLLOW = {
    # The gym idea on the face: three moves with the player's countdown (the woman guide)
    "train-your-face": {"voice": HER, "model": "gemini-3.8-flash-lite-tts", "shots": [
        {"say": "Train your face like your body.", "show": clip("woman", "06-cheek-lift", "still"), "zoom": 0.12,
         "min": 2.2},
        *[shot for ex, name in (("06-cheek-lift", "Cheek Lift"), ("07-fish-face", "Fish Face"),
                                ("09-brow-lift", "Brow Lift")) for shot in (
            {"say": f"{name}.", "show": clip("woman", ex, "in"), "label": name, "min": 1.6},
            *countdown(clip("woman", ex, "hold"), name),
            {"say": "And relax.", "show": clip("woman", ex, "out"), "label": name, "min": 1.3})],
        {"say": "FaceRep. Available on the App Store.", "show": ("end",), "min": 3.2},
    ]},
    # Him and her side by side, the same four moves
    "for-him-for-her": {"voice": HER, "model": "gemini-3.1-flash-tts-preview", "shots": [
        {"say": "For him. For her.", "show": both("19-pout", "still"), "min": 2.0},
        *move(both("09-brow-lift", "in"), both("09-brow-lift", "hold"), "Brow Lift"),
        *move(both("16-wide-eyes", "in"), both("16-wide-eyes", "hold"), "Wide Eyes"),
        *move(both("19-pout", "in"), both("19-pout", "hold"), "Pout"),
        *move(both("06-cheek-lift", "in"), both("06-cheek-lift", "hold"), "Cheek Lift"),
        {"say": "And relax.", "show": both("06-cheek-lift", "out"), "label": "Cheek Lift", "min": 1.3},
        {"say": "FaceRep. Available on the App Store.", "show": ("end",), "min": 3.2},
    ]},
    # A desk break: temple circles, then brows and cheeks (the man guide)
    "desk-break": {"voice": HIM, "model": "gemini-2.5-flash-preview-tts", "shots": [
        {"say": "Stuck at your desk? Give your face a break too.",
         "show": clip("man", "27-temple-circles", "still"), "zoom": 0.12, "min": 2.6},
        {"say": "Fingertips on your temples. Slow circles.", "show": clip("man", "27-temple-circles", "loop"),
         "label": "Temple Circles", "min": 5.0},
        *move(clip("man", "09-brow-lift", "in"), clip("man", "09-brow-lift", "hold"), "Brow Lift",
              say_in="Brows up. Hold.", say_hold="Hold it."),
        *move(clip("man", "06-cheek-lift", "in"), clip("man", "06-cheek-lift", "hold"), "Cheek Lift",
              say_in="Lips closed. Cheeks up.", say_hold="Hold it."),
        {"say": "Back to work.", "show": clip("man", "06-cheek-lift", "out"), "label": "Cheek Lift", "min": 1.6},
        {"say": "FaceRep. Available on the App Store.", "show": ("end",), "min": 3.2},
    ]},
    # The voice leads, the viewer follows (the woman guide); ends calm with temple circles
    "just-follow": {"voice": HIM, "model": "gemini-3.1-flash-tts-preview", "shots": [
        {"say": "Just listen and follow.", "show": clip("woman", "19-pout", "still"), "zoom": 0.12, "min": 2.0},
        *move(clip("woman", "19-pout", "in"), clip("woman", "19-pout", "hold"), "Pout", hold=2.4),
        *move(clip("woman", "16-wide-eyes", "in"), clip("woman", "16-wide-eyes", "hold"), "Wide Eyes", hold=2.4),
        *move(clip("woman", "06-cheek-lift", "in"), clip("woman", "06-cheek-lift", "hold"), "Cheek Lift", hold=2.4),
        {"say": "Fingertips on your temples.", "show": clip("woman", "27-temple-circles", "loop"),
         "label": "Temple Circles", "min": 2.6},
        {"say": "Slow, gentle circles. Breathe out.", "show": clip("woman", "27-temple-circles", "loop"),
         "label": "Temple Circles", "min": 3.8},
        {"say": "FaceRep. Available on the App Store.", "show": ("end",), "min": 3.2},
    ]},
}
