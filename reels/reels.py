"""The reels: which guide, which free exercises, and the words. Each rep is about 4 s; 6 reps + the 3 s end card ≈ 27 s.

Words follow CLAUDE.md's Text and Health rules and docs/screenshots.md: no results, no looks or face-shape claims, no
prices, no "#1". Cues are the app's own (exercises.json, workout.json). The end card names the App Store in words only
(no Apple badge or logo).
"""

# constants/exercises.ts FREE_EXERCISE_IDS that have a clip (Chin Lift keeps the app's crossfade, no clip)
FREE = {"06-cheek-lift", "07-fish-face", "19-pout", "09-brow-lift", "16-wide-eyes", "27-temple-circles"}

# The end card's line under the name: the owner's chosen label (the store subtitle is to become "Looksmax"). It is a
# label for the kind of app, never a promise: no line in a reel says the moves change how anyone looks.
END = ["LOOKSMAX & JAWLINE", "Available on the App Store"]

CUES = {
    "06-cheek-lift": ("Cheek Lift", "Smile wide.\n*Lift* your cheeks"),
    "07-fish-face": ("Fish Face", "Cheeks in.\n*Pucker* your lips"),
    "09-brow-lift": ("Brow Lift", "Raise your\n*brows* high"),
    "16-wide-eyes": ("Wide Eyes", "Eyes *wide*.\nBrows still"),
    "19-pout": ("Pout", "Lips forward,\nlike a *kiss*"),
    "27-temple-circles": ("Temple Circles", "Slow, *gentle*\ncircles"),
}


def seg(ex, reps=2, text=None, split=False):
    label, cue = CUES[ex]
    return {"ex": ex, "reps": reps, "label": label, "text": text or cue, "split": split}


REELS = {
    # a hook has no small label: the LOOKSMAX sticker sits there for the first 3 s
    "train-your-face": {
        "guide": "woman",
        "hook": ("", "Train your *face*\nlike your body"),
        "segments": [seg("06-cheek-lift"), seg("07-fish-face"), seg("09-brow-lift")],
        "end": END,
    },
    "for-him-for-her": {
        "guide": None,
        "hook": ("", "For *him*.\nFor *her*."),
        "segments": [seg(e, split=True) for e in ("09-brow-lift", "16-wide-eyes", "19-pout")],
        "end": END,
    },
    "desk-break": {
        "guide": "man",
        "hook": ("", "Give your *face*\na break too"),
        "segments": [seg("27-temple-circles"), seg("09-brow-lift"), seg("06-cheek-lift")],
        "end": END,
    },
    "just-follow": {
        "guide": "woman",
        "hook": ("", "Just *listen*\nand follow"),
        "segments": [seg("19-pout"), seg("16-wide-eyes"), seg("27-temple-circles")],
        "end": END,
    },
}
