# 034 · That's not a smile: how to build it

**Changed on 24 Dec, after the first build:** his two smiles are now generated pictures (`../new-poses.md`, `kit/posed.js`), not pixels moved with
`bumped()` or `lifted()`. Where this guide or `target/` shows the old way, `reel.js` is right.

Read `../DUET.md` first. **The idea:** he smiles with his mouth only, and something looks off. It's his eyes. Then the viewer
fixes it on their own face: cheeks up, and the eyes join in.

Two smiles, both his own moving pixels: `mouthSmile(img, k)` moves the mouth corners only; `realSmile(img, k)` starts from the full
mouth smile (k 0) and pushes the cheeks and lower lids up (k 1).

## Words and timing (17.03 s)

Measured on the finished voice. Copy both exactly. In this guide the seconds in brackets after a `W(...)` or `V[...]`
are only there to check yourself.

```js
const WORDS = {
  'n-1': [["That's", 0.03, 0.23], ["not", 0.23, 0.35], ["a", 0.35, 0.39], ["smile.", 0.39, 0.97]],
  'n-2': [["Your", 0.06, 0.15], ["mouth", 0.15, 0.45], ["is", 0.45, 0.57], ["smiling.", 0.57, 0.94], ["Your", 0.94, 1.1], ["eyes", 1.1, 1.41], ["aren't.", 1.41, 1.62]],
  'n-3': [["Try", 0.07, 0.31], ["it.", 0.31, 0.39], ["Lips", 0.85, 1.11], ["closed.", 1.11, 1.61], ["Smile", 2.09, 2.37], ["wide.", 2.37, 2.61]],
  'n-4': [["Now", 0.06, 0.24], ["push", 0.24, 0.48], ["your", 0.48, 0.59], ["cheeks", 0.59, 0.86], ["up,", 0.86, 1.21], ["toward", 1.5, 1.72], ["your", 1.72, 1.86], ["eyes.", 1.86, 2.11]],
  'n-5': [["Feel", 0.03, 0.23], ["that?", 0.23, 0.49], ["Your", 0.84, 0.99], ["eyes", 0.99, 1.2], ["just", 1.2, 1.36], ["joined", 1.36, 1.59], ["in.", 1.59, 1.8]],
  'n-6': [["Hold", 0.04, 0.31], ["five.", 0.31, 0.78], ["Twelve", 0.78, 1.22], ["reps.", 1.22, 1.59]],
  'n-7': [["That's", 0.03, 0.3], ["Cheek", 0.3, 0.65], ["Lift,", 0.65, 0.99], ["in", 0.99, 1.14], ["FaceRep.", 1.14, 1.65], ["Did", 1.96, 2.09], ["your", 2.09, 2.22], ["eyes", 2.22, 2.38], ["move?", 2.38, 2.6]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-3': 0.5, 'n-4': 0.5, 'n-5': 0.2 }, hold: 1.3 });
```

## Shots

**1. hook, 0 to `V['n-2']` (1.30)** · target `1-hook-cover`
- `front`, a fast push z 1.0 to 1.12 in the first 0.5 s, then slowly to 1.14. `mouthSmile` k 1 from frame 1, both titles from frame 1.
- The red corner brackets are there from frame 1, a little bigger (box + 24 px each side), and close in on his mouth over 0.3 s from
  `W('n-1', 1)` (0.38).

**2. eyes, `V['n-2']` (1.30) to `V['n-3']` (3.10)** · targets `2a-mouth-yes`, `2b-eyes-no`
- `front`, z 1.14 to 1.22. Still the mouth-only smile, held. **No flash on this cut**: it goes on from the hook.
- The brackets round his mouth turn cyan at `W('n-2', 1)` (1.45) with MOUTH: YES. At `W('n-2', 5)` (2.40) the brackets jump to his eyes in 0.12 s and turn red,
  with EYES: NO. They pulse until the end of the shot.

**3. your turn, `V['n-3']` (3.10) to `V['n-4']` (6.39)** · targets `3a-try-it`, `3b-smile-wide`
- `front`, z 1.04 to 1.12, his face neutral. YOUR TURN at `W('n-3', 0)` (3.17), gone at `W('n-3', 4)` (5.19). The chip LIPS CLOSED at `W('n-3', 2)` (3.95), it stays.
- At `W('n-3', 4)` (5.19): SMILE WIDE, `mouthSmile` k 0 to 1 over 0.35 s with `smooth`, the two arrows push outwards (they move 20 px out and back
  while the smile holds). The voice stops for half a second here on purpose. Hold the smile, keep the arrows moving.

**4. cheeks up, `V['n-4']` (6.39) to `V['n-5']` (9.18)** · target `4-cheeks-up`
- `front`, z 1.12 to 1.2. It starts as `realSmile` k 0, which is the mouth-only smile. The lenses open over 0.35 s from `V['n-4']` (6.39) + 0.05 with the smile muscle relaxed,
  the tag SMILE MUSCLE with them.
- From `W('n-4', 3)` (6.98) his cheeks push up: `realSmile` k 0 to 1 over 0.6 s with `smooth`. The lenses and the muscle ride up with
  `movedBy(CHEEKS, p, k)`, and the muscle tightens with the same k.
- CHEEKS UP at `W('n-4', 3)` (6.98), TOWARD YOUR EYES at `W('n-4', 5)` (7.89). After the voice, hold it for half a second: the viewer is trying it.

**5. the eyes join in, `V['n-5']` (9.18) to `V['n-6']` (11.36)** · target `5-eyes-joined`
- A push in on his eyes: `eyes(z)`, z 1.3 to 1.55 in 0.6 s, then slowly to 1.6. `realSmile` k 1.
- YOUR EYES JOINED IN at `W('n-5', 3)` (10.17). The red rings under his eyes light up at `W('n-5', 5)` (10.54) and then pulse (k 0.6 to 1). The tag
  EYE MUSCLE: ON at the same time.

**6. hold, `V['n-6']` (11.36) to `V['n-7']` (13.13)** · targets `6a-hold-five`, `6b-twelve-reps`
- `front`, z 1.06 to 1.1, `realSmile` k 1. HOLD 5 SEC at `W('n-6', 0)` (11.40). The dial at the bottom counts 1, 2, 3, 4, 5 from `W('n-6', 0)` (11.40) to `W('n-6', 2)` (12.14)
  (HOLD, the ring filling).
- 12 REPS at `W('n-6', 2)` (12.14): the dial now runs from 1 to 12 in 0.7 s (REPS). While it runs, his cheeks go down and up three times (k 1 to
  0.55 and back), ending up.

**7. card, `V['n-7']` (13.13) to the end** · target `7-card`
- `endCard(c, t, img.icon, img['02-straight'], { cardAt: W('n-7', 4), wordsAt: V['n-7'] + 0.1 })`. The first time the app is seen.
  DID YOUR EYES MOVE? at `W('n-7', 5)` (15.09).

## Captions

```js
'n-1': ["That's *not*", 'a *smile.*'],
'n-2': ['Your *mouth*', 'is smiling.', 'Your *eyes*', "*aren't.*"],
'n-3': ['*Try it.*', 'Lips *closed.*', 'Smile *wide.*'],
'n-4': ['Now *push*', 'your *cheeks up,*', 'toward your *eyes.*'],
'n-5': ['*Feel* that?', 'Your *eyes*', 'just *joined in.*'],
'n-6': ['*Hold five.*', '*Twelve* reps.'],
'n-7': ["That's *Cheek Lift,*", 'in *FaceRep.*', 'Did your *eyes*', 'move?'],
```

## Sound

- hits: the start of each shot, `W('n-2', 5)` (2.40), `W('n-3', 4)` (5.19). cuts: the start of each shot after the first. scratches: `W('n-2', 5)` (2.40) - 0.03.
- dings: `W('n-5', 5)` (10.54), `W('n-7', 4)` (14.27). end: `END('n-7')` (15.73) + 0.6.

## Stills

`stills: [0, 0.9, 1.9, 2.8, 3.6, 5.8, 6.6, 8.6, 10.7, 11.8, 12.9, 13.6, 15.8]`

Compare: 0 with `1-hook-cover`, 1.9 with `2a-mouth-yes`, 2.8 with `2b-eyes-no`, 5.8 with `3b-smile-wide`, 8.6 with
`4-cheeks-up`, 10.7 with `5-eyes-joined`, 11.8 with `6a-hold-five`, 12.9 with `6b-twelve-reps`, 15.8 with `7-card`.

`REEL.screens` is `[]`, `REEL.art` is `['01-front', '02-straight']`.

## Also look for, in this reel

- A jump in his face where the mouth-only smile turns into the real one.
- The two smiles looking the same. In the real one the cheeks are higher and the lower lids rise.
- An open mouth or teeth. His lips stay closed all the way.
- Arrows, brackets or the dial over his mouth.
