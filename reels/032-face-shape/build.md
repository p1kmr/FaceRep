# 032 · You can't train your face shape: how to build it

**Changed on 24 Dec, after the first build:** his cheek lift is now a generated picture (`../new-poses.md`, `kit/posed.js`), not pixels moved with
`bumped()` or `lifted()`. Where this guide or `target/` shows the old way, `reel.js` is right.

Read `../DUET.md` first. **The idea:** a face app says what exercises can't do, then counts down three things you can train.
Number one is the only one you see right away: posture. His face shape never changes; only outlines on top of him move.

## Words and timing (22.86 s)

Measured on the finished voice. Copy both exactly. In this guide the seconds in brackets after a `W(...)` or `V[...]`
are only there to check yourself.

```js
const WORDS = {
  'n-1': [["You", 0.03, 0.11], ["can't", 0.11, 0.46], ["train", 0.46, 0.84], ["your", 0.84, 0.96], ["face", 0.96, 1.22], ["shape.", 1.22, 1.51], ["Exercises", 1.85, 2.35], ["don't", 2.35, 2.56], ["change", 2.56, 2.87], ["bone.", 2.87, 3.12]],
  'n-2': [["But", 0.03, 0.45], ["you", 0.45, 0.61], ["can", 0.61, 0.98], ["train", 0.98, 1.27], ["these", 1.27, 1.46], ["three.", 1.46, 1.71], ["Number", 1.99, 2.17], ["one", 2.17, 2.41], ["shows", 2.41, 2.65], ["right", 2.65, 2.87], ["away.", 2.87, 3.06]],
  'n-3': [["Three:", 0.03, 0.27], ["smile", 0.27, 0.56], ["muscles.", 0.56, 0.98], ["Lips", 1.21, 1.4], ["closed,", 1.4, 1.85], ["smile", 1.85, 2.16], ["wide,", 2.16, 2.6], ["cheeks", 2.6, 2.87], ["up", 2.97, 3.17], ["toward", 3.17, 3.41], ["your", 3.41, 3.55], ["eyes.", 3.55, 3.79]],
  'n-4': [["Two:", 0.06, 0.37], ["cheeks.", 0.37, 0.78], ["Suck", 0.99, 1.2], ["them", 1.2, 1.32], ["in", 1.32, 1.49], ["and", 1.49, 1.66], ["pucker", 1.66, 1.9], ["like", 1.9, 2.02], ["a", 2.02, 2.06], ["fish.", 2.06, 2.37]],
  'n-5': [["One:", 0.06, 0.43], ["your", 0.43, 0.52], ["posture.", 0.52, 0.95], ["Head", 1.24, 1.4], ["forward,", 1.4, 1.87], ["your", 1.87, 1.96], ["jaw", 1.96, 2.18], ["hides.", 2.18, 2.74], ["Ears", 3.05, 3.23], ["over", 3.23, 3.38], ["shoulders,", 3.38, 3.93], ["there", 4.13, 4.27], ["it", 4.27, 4.43], ["is.", 4.43, 4.51]],
  'n-6': [["Same", 0.04, 0.26], ["bones.", 0.26, 0.59], ["Same", 0.81, 1.02], ["face.", 1.02, 1.32]],
  'n-7': [["All", 0.08, 0.27], ["three", 0.27, 0.46], ["are", 0.46, 0.54], ["in", 0.54, 0.63], ["FaceRep.", 0.63, 1.12], ["Which", 1.44, 1.6], ["one", 1.6, 1.7], ["first?", 1.7, 1.96]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-5': 0.2 }, hold: 1.3 });
```

## Shots

**1. hook, 0 to `V['n-2']` (3.45)** · targets `1-hook-cover`, `1b-hook-bone`
- `front`, push z 1.0 to 1.06. Both titles from frame 1 (`at` -1).
- The four outlines take turns like a slot machine, one bright (alpha 1, width 11) and three faint (0.32, width 6): the next one every
  0.28 s, starting with SQUARE on frame 1.
- At `W('n-1', 9)` (3.02) all four fall out of the frame: y + 2200 × u², each turning up to 12 degrees, u from 0 to 1 over 0.55 s, starting
  0.05 s after each other. At the same moment his own jaw line draws on in white (`jawTrace`, `to` 0 to 1 over 0.45 s) and the chip
  BONE STAYS PUT comes in.

**2. three, `V['n-2']` (3.45) to `W('n-2', 6)` (5.44)** · target `2a-these-three`
- Black behind. TRAIN THESE THREE at `W('n-2', 1)` (3.90). The panels slide in from the right (80 px, 0.2 s, easing out) with their
  numbers: 3 at `W('n-2', 1)` (3.90), 2 at `W('n-2', 3)` (4.43), 1 at `W('n-2', 5)` (4.91). Inside each panel the picture pushes in slowly (scale 1 to 1.05).

**2b. right away, `W('n-2', 6)` (5.44) to `V['n-3']` (6.69)** · target `2b-right-away`
- `numberCard(c, t, W('n-2', 6), '1', 'SHOWS RIGHT AWAY', { dark: true })`. A flash into it.

**3. smile muscles, `V['n-3']` (6.69) to `V['n-4']` (10.66)** · targets `3a-number`, `3b-smile`
- `numberCard(c, t, V['n-3'], '3', 'SMILE MUSCLES')` until `W('n-3', 3)` (7.90).
- Then his face: `front`, z 1.12 to 1.2. The lenses open over 0.35 s, the muscle relaxed. The lift k goes 0 to 1 from `W('n-3', 5)` (8.54) over
  0.6 s with `smooth`, for all of these together: `lifted(pic, k)`, the muscle, and the lens and muscle points through
  `movedBy(CHEEK_LIFT, p, k)`.
- CHEEKS TO EYES at `W('n-3', 7)` (9.29). The chip CHEEK LIFT · ZYGOMATICUS at `W('n-3', 3)` (7.90).

**4. cheeks, `V['n-4']` (10.66) to `V['n-5']` (13.21)** · targets `4a-number`, `4b-fish`
- `numberCard(c, t, V['n-4'], '2', 'CHEEKS')` until `W('n-4', 2)` (11.65).
- Then `01-front`, `front` z 1.12 to 1.2, and a hard cut to `02-fish` at `W('n-4', 4)` (11.98) with the same camera: the two pictures line up, so only
  his cheeks and lips change. The lenses open from `W('n-4', 4)` (11.98) over 0.3 s; the muscle goes from 0 to 1 over 0.4 s.
- LIKE A FISH at `W('n-4', 7)` (12.56). The chip FISH FACE · BUCCINATOR at `W('n-4', 4)` (11.98).

**5. posture, `V['n-5']` (13.21) to `V['n-6']` (18.10)** · targets `5a-number`, `5b-forward`, `5c-back`
- `numberCard(c, t, V['n-5'], '1', 'YOUR POSTURE', { dark: true })` until `W('n-5', 3)` (14.45).
- Then his profile, `side` z 1.3 to 1.34, the head fully forward (amount 1), the red line from ear to shoulder, HEAD FORWARD.
  JAW HIDES at `W('n-5', 6)` (15.17).
- His head glides back, amount 1 to 0, from `W('n-5', 8)` (16.26) to `W('n-5', 10)` (16.59) + 0.4 with `smooth`. The line follows his ear
  (`guy.at([305, 485], amount)`) and turns cyan when the amount passes 0.5; the tag becomes EARS OVER SHOULDERS. JAW HIDES goes
  away at `W('n-5', 8)` (16.26).
- THERE IT IS at `W('n-5', 11)` (17.34), with a ding. The chip CHIN TUCK · DEEP NECK FLEXORS at the same time.

**6. same, `V['n-6']` (18.10) to `V['n-7']` (19.60)** · target `6-same`
- The same profile, `side` z 1.34 to 1.38. The head goes forward and back once: 0 to 1 from `W('n-6', 0)` (18.14) over 0.3 s, 1 to 0 from `W('n-6', 2)` (18.91)
  over 0.4 s. **No flash on this cut.** SAME BONES at `W('n-6', 0)` (18.14), SAME FACE at `W('n-6', 2)` (18.91).

**7. card, `V['n-7']` (19.60) to the end** · target `7-card`
- `endCard(c, t, img.icon, img['02-straight'], { cardAt: W('n-7', 4), wordsAt: V['n-7'] + 0.1 })`. The first time the app is seen.
  WHICH ONE FIRST? at `W('n-7', 5)` (21.04).

## Captions

```js
'n-1': ["You *can't train*", 'your *face shape.*', 'Exercises', "*don't change* bone."],
'n-2': ['But you *can*', 'train *these three.*', '*Number one*', 'shows *right away.*'],
'n-3': ['*Three:*', 'smile *muscles.*', 'Lips closed,', 'smile *wide,*', '*cheeks up*', 'toward your *eyes.*'],
'n-4': ['*Two:* cheeks.', '*Suck them in*', 'and *pucker*', 'like a *fish.*'],
'n-5': ['*One:*', 'your *posture.*', 'Head *forward,*', 'your *jaw hides.*', '*Ears* over', '*shoulders,*', '*there it is.*'],
'n-6': ['*Same* bones.', '*Same* face.'],
'n-7': ['All three', 'are in *FaceRep.*', '*Which one* first?'],
```

No caption while a number card is up: the card's own title says it. (Leave out the caption lines that start before
`W('n-3', 3)` (7.90) in n-3, before `W('n-4', 2)` (11.65) in n-4, before `W('n-5', 3)` (14.45) in n-5 and from `W('n-2', 6)` (5.44) in n-2.)

## Sound

- hits: the start of each shot, each number card, `W('n-1', 9)` (3.02), `W('n-3', 3)` (7.90), `W('n-4', 2)` (11.65), `W('n-5', 3)` (14.45). cuts: the same, without 0 and `W('n-1', 9)` (3.02).
- dings: `W('n-5', 11)` (17.34), `W('n-7', 4)` (20.23). end: `END('n-7')` (21.56) + 0.6.

## Stills

`stills: [0, 1.2, 3.1, 4.9, 5.9, 7.2, 8.4, 10.3, 11.1, 12.9, 13.7, 15.5, 16.6, 17.9, 19.4, 21.6]`

Compare: 0 with `1-hook-cover`, 4.9 with `2a-these-three`, 5.9 with `2b-right-away`, 7.2 with `3a-number`, 10.3 with
`3b-smile`, 11.1 with `4a-number`, 12.9 with `4b-fish`, 13.7 with `5a-number`, 15.5 with `5b-forward`, 17.9 with `5c-back`,
19.4 with `6-same`, 21.6 with `7-card`. At 3.1 the outlines are falling: `1b-hook-bone` is how it ends.

`REEL.screens` is `[]`, `REEL.art` is `['01-front', '02-fish', '02-straight']`.

## Also look for, in this reel

- An outline still on screen after the fall.
- A wider, slimmer or sharper version of him. There is none: only the loose outlines differ.
- The fish picture jumping sideways or in size against the front picture.
- "Change" instead of "train" in any title about face shape.
- The app's name or icon before 19.6 s.
