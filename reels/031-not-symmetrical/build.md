# 031 · Your face isn't symmetrical: how to build it

**Changed on 22 Dec, after the first build:** his brows and smirks are now real pictures (`../blend.py`, `kit/posed.js`), not pixels moved with
`bumped()` or `lifted()`. Where this guide or `target/` shows the old way, `reel.js` is right.

Read `../DUET.md` first. **The idea:** the viewer tries each move on their own face, along with him, and learns that uneven is
normal. Screen left is LEFT: his picture works as the viewer's mirror. Cyan is always left, yellow is always right.

## Words and timing (21.12 s)

Measured on the finished voice. Copy both exactly. In this guide the seconds in brackets after a `W(...)` or `V[...]`
are only there to check yourself.

```js
const WORDS = {
  'n-1': [["Your", 0.06, 0.25], ["face", 0.25, 0.65], ["isn't", 0.65, 1.02], ["symmetrical.", 1.02, 1.74], ["Nobody's", 2.2, 2.71], ["is.", 2.71, 3.02]],
  'n-2': [["Try", 0.08, 0.35], ["it.", 0.35, 0.41], ["Raise", 0.87, 1.31], ["just", 1.31, 1.66], ["your", 1.66, 1.79], ["left", 1.79, 2.67], ["eyebrow.", 2.67, 3.0]],
  'n-3': [["Now", 0.07, 0.33], ["just", 0.33, 0.56], ["your", 0.56, 0.66], ["right.", 0.66, 0.79]],
  'n-4': [["Now", 0.08, 0.42], ["smirk", 0.42, 0.99], ["left.", 0.99, 1.43], ["Smirk", 1.9, 2.56], ["right.", 2.56, 2.77]],
  'n-5': [["One", 0.06, 0.21], ["side's", 0.21, 0.43], ["easier,", 0.43, 0.74], ["right?", 0.74, 0.95], ["That's", 1.37, 1.55], ["normal.", 1.55, 1.86]],
  'n-6': [["FaceRep's", 0.18, 0.73], ["face", 0.73, 1.08], ["scan", 1.08, 1.43], ["checks", 1.43, 1.94], ["that:", 1.94, 2.14], ["how", 2.56, 2.82], ["evenly", 2.82, 3.31], ["both", 3.31, 3.53], ["sides", 3.53, 3.82], ["move.", 3.82, 4.06]],
  'n-7': [["Which", 0.07, 0.25], ["side", 0.25, 0.46], ["won:", 0.46, 0.66], ["left", 1.13, 1.4], ["or", 1.4, 1.48], ["right?", 1.48, 1.69]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-2': 0.7, 'n-3': 0.7 }, hold: 1.3 });
```

## Shots

**1. hook, 0 to `V['n-2']` (3.35)** · target `1-hook-cover`
- `front`, push z 1.08 to 1.16. The cover: his right brow and mouth corner are already up (`BOTH_R`, k 1, `over: crease(-1)`).
- The two titles and NOBODY'S IS are there from frame 1 (`at` -1). NOBODY'S IS gives a kick on its word: draw it again with
  `at` = `W('n-1', 4)` (2.35), so it slams a second time.
- The dashed line down the middle is there from frame 1. The four short level lines draw on from the middle outwards in
  0.35 s: the brow pair at `W('n-1', 2)` (0.80), the mouth pair at `W('n-1', 3)` (1.17). On frame 1 they are already drawn (cover), so start them
  full, take them away at 0.2 and draw them on again.
- From `W('n-1', 4)` (2.35) the lines pulse (alpha 0.6 to 1).

**2. left brow, `V['n-2']` (3.35) to `V['n-3']` (7.23)** · target `2-left-brow`
- `brows`, push z 1.45 to 1.52. His face starts neutral. TRY IT (yellow, y 300, size 136) at `W('n-2', 0)` (3.43), replaced by LEFT BROW ONLY
  at `W('n-2', 2)` (4.22).
- The brow goes up from `W('n-2', 5)` (5.14) over 0.25 s with `smooth`: `bumped(pic, BROW_L, k)`. It stays up. The cyan line rides on top of
  the brow (from y 485 to 461 in picture px as k goes 0 to 1) and the arrow comes in with it, bobbing 10 px.
- The round timer (YOU / NOW) comes in at `END('n-2')` (6.35) - 0.5 and empties from 1 to 0 by `V['n-3']` (7.23). That gap has no voice on purpose:
  it is the viewer's turn. Keep the brow up and the arrow bobbing.

**3. right brow, `V['n-3']` (7.23) to `V['n-4']` (8.90)** · target `3-right-brow`
- A hard cut. Same camera, z 1.45 to 1.52. RIGHT BROW ONLY at `W('n-3', 0)` (7.30). The right brow goes up from `W('n-3', 1)` (7.56) over 0.25 s (`BROW_R`),
  the left one is down. Yellow line and arrow, the timer on the left, emptying from `END('n-3')` (8.02) to `V['n-4']` (8.90).
- The chip BOTH MOVE? ALSO NORMAL at `W('n-3', 1)`, so there is time to read it.

**4. smirks, `V['n-4']` (8.90) to `V['n-5']` (11.85)** · targets `4a-smirk-left`, `4b-smirk-right`
- `mouth`, z 1.42 to 1.48. SMIRK LEFT at `W('n-4', 1)` (9.32), the smirk goes 0 to 1 from `W('n-4', 1)` (9.32) over 0.3 s (`SMIRK_L`, `crease(1)`), with the
  cyan arrow. It stays until `W('n-4', 3)` (10.80).
- At `W('n-4', 3)` (10.80) a hard cut with a flash: SMIRK RIGHT, `SMIRK_R` with `crease(-1)` from 0 to 1 over 0.3 s, the yellow arrow. The left
  title, arrow and smirk are gone.

**5. normal, `V['n-5']` (11.85) to `V['n-6']` (13.89)** · target `5-normal`
- `front`, z 1.0 to 1.06, his face relaxed. LEFT? at `W('n-5', 0)` (11.91), RIGHT? at `W('n-5', 2)` (12.28). From then on they bounce in turn, 14 px, like a
  vote.
- The chip SUDDEN DROOP ON ONE SIDE? GET HELP FAST from `V['n-5']` (11.85) + 0.2 to the end of the shot. It must stay readable.
- THAT'S NORMAL at `W('n-5', 4)` (13.22).

**6. scan, `V['n-6']` (13.89) to `V['n-7']` (18.13)** · target `6-scan`
- The blurred picture, z 1.08 to 1.14. The first time the app is in the reel. The two rows are the app's real screen: only
  these two, cropped as in `layout.js`. Never show the top of that screen.
- Row 1 pops in at `W('n-6', 1)` (14.62) over 0.25 s (k 0 to 1), row 2 at `W('n-6', 3)` (15.32).
- The chip MOVEMENT, NOT FACE SHAPE at `W('n-6', 2)` (14.97), NOT A MEDICAL TEST at `W('n-6', 3)` (15.32). Both stay.
- HOW EVENLY at `W('n-6', 5)` (16.45), BOTH SIDES MOVE at `W('n-6', 7)` (17.20).

**7. card, `V['n-7']` (18.13) to the end** · target `7-card`
- `endCard(c, t, img.icon, img['02-straight'], { cardAt: W('n-7', 1), wordsAt: V['n-7'] + 0.1 })`. LEFT OR RIGHT? at `W('n-7', 3)` (19.26).

## Captions

```js
'n-1': ["Your face *isn't*", '*symmetrical.*', "*Nobody's* is."],
'n-2': ['*Try* it.', 'Raise just', 'your *left* eyebrow.'],
'n-3': ['Now just', 'your *right.*'],
'n-4': ['Now *smirk left.*', '*Smirk right.*'],
'n-5': ["One side's", '*easier,* right?', "That's *normal.*"],
'n-6': ["FaceRep's", '*face scan*', 'checks that:', 'how *evenly*', 'both sides *move.*'],
'n-7': ['Which side won:', '*left* or *right?*'],
```

## Sound

- hits: the start of each shot, and `W('n-4', 3)` (10.80). cuts: the same, without 0. No scratches, no quiet.
- dings: `W('n-5', 4)` (13.22), `W('n-7', 1)` (18.38). end: `END('n-7')` (19.82) + 0.6.

## Stills

`stills: [0, 1.0, 2.7, 3.7, 6.6, 7.0, 8.7, 10.3, 11.6, 12.4, 13.6, 14.8, 17.6, 20.4]`

Compare: 0 with `1-hook-cover`, 6.6 with `2-left-brow`, 8.7 with `3-right-brow`, 10.3 with `4a-smirk-left`, 11.6 with
`4b-smirk-right`, 13.6 with `5-normal`, 17.6 with `6-scan`, 20.4 with `7-card`.

`REEL.screens` is `['scan-result']`, `REEL.art` is `['01-front', '02-straight']`.

## Also look for, in this reel

- Both brows going up. Only one may move.
- Left and right swapped: cyan and LEFT are on the left of the screen, always.
- "+3 since Oct 10" or any other part of the scan screen showing.
- The words "symmetry score", "fix" or "improve" anywhere.
