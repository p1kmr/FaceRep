# 036 · You're not relaxed. Check your jaw: how to build it

Read `../DUET.md` first. **The idea:** most people watching are holding their jaw tight right now. The reel catches it, then
lets it go. It starts tight, red and fast, and ends slow, cyan and calm. The pace of the pictures must feel like that.

## Words and timing (19.85 s)

Measured on the finished voice. Copy both exactly. In this guide the seconds in brackets after a `W(...)` or `V[...]`
are only there to check yourself.

```js
const WORDS = {
  'n-1': [["You're", 0.03, 0.15], ["not", 0.15, 0.53], ["relaxed.", 0.53, 1.31], ["Check", 1.59, 1.8], ["your", 1.8, 1.9], ["jaw.", 1.9, 2.15]],
  'n-2': [["Are", 0.03, 0.24], ["you", 0.24, 0.56], ["clenching,", 0.56, 1.32], ["right", 1.74, 1.9], ["now?", 1.9, 2.2]],
  'n-3': [["Let", 0.03, 0.2], ["your", 0.2, 0.3], ["teeth", 0.3, 0.57], ["part.", 0.57, 0.89], ["Lips", 1.21, 1.43], ["closed.", 1.43, 2.13], ["Shoulders", 2.34, 2.71], ["down.", 2.71, 2.93]],
  'n-4': [["Now,", 0.04, 0.41], ["fingertips", 0.41, 1.16], ["on", 1.16, 1.3], ["your", 1.3, 1.41], ["jaw", 1.41, 1.6], ["muscle.", 1.6, 1.97], ["Slow", 2.4, 2.71], ["circles.", 2.71, 3.28], ["Light", 3.67, 3.86], ["pressure.", 3.86, 4.19]],
  'n-5': [["Breathe", 0.03, 0.57], ["out", 0.57, 0.92], ["slowly.", 0.92, 1.4]],
  'n-6': [["That's", 0.03, 0.31], ["Jaw", 0.31, 0.53], ["Release,", 0.53, 1.1], ["in", 1.1, 1.23], ["FaceRep.", 1.23, 1.78], ["Were", 2.17, 2.25], ["you", 2.25, 2.36], ["clenching?", 2.36, 2.73]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-2': 0.6, 'n-3': 0.3, 'n-4': 0.5, 'n-5': 0.5 }, hold: 1.3 });
```

## Shots

**1. hook, 0 to `V['n-2']` (2.48)** · target `1-hook-cover`
- `front`, push z 1.06 to 1.16. Both titles from frame 1. The lenses are open from frame 1, red, the chewing muscle tight: k pulses
  between 0.8 and 1, twice a second.
- CHECK YOUR JAW slams a second time at `W('n-1', 3)` (1.74) (draw it again with that `at`). At that moment the frame shakes for 0.15 s
  (8 px) and the rings glow.

**2. clenching, `V['n-2']` (2.48) to `V['n-3']` (5.46)** · target `2-clenching`
- `low`, z 1.2 to 1.35 in 0.5 s, then slowly to 1.38. **No flash on this cut.** CLENCHING? at `W('n-2', 2)` (3.04), RIGHT NOW? at `W('n-2', 3)` (4.22).
- The tag CHEWING MUSCLE: ON at `V['n-2']` (2.48) + 0.2. The muscle pulses harder and slower than in the hook. The gap after the voice is the
  viewer checking: keep it pulsing.

**3. let go, `V['n-3']` (5.46) to `V['n-4']` (8.87)** · target `3-let-go`
- The camera of `layout.js`, z 1.12 easing out to 1.05. LET IT GO at `W('n-3', 0)` (5.49).
- At `W('n-3', 2)` (5.76) the muscle lets go: k 1 to 0 over 0.7 s with `smooth`, the rings change from red to cyan, and his jaw hangs:
  `bumped(pic, RELAX, q)` with q 0 to 1 over 0.7 s. His shoulders go down with it.
- The ticks: TEETH APART at `W('n-3', 3)` (6.03), LIPS CLOSED at `W('n-3', 5)` (6.89), SHOULDERS DOWN at `W('n-3', 7)` (8.17), each popping in over 0.2 s with a soft tick.

**4. circles, `V['n-4']` (8.87) to `V['n-5']` (13.74)** · targets `4a-slow-circles`, `4b-light-pressure`
- `low`, z 1.24 to 1.32, his jaw still loose (q 1). The fingertips come in at `W('n-4', 1)` (9.28) over 0.3 s and go round slowly: one circle every
  1.6 s, both sides at once, mirrored. They never stop until the shot ends.
- SLOW CIRCLES at `W('n-4', 6)` (11.27), LIGHT PRESSURE at `W('n-4', 8)` (12.54).
- The chip JAW PAIN OR CLICKING? SKIP THIS ONE is on screen for the whole shot, from `V['n-4']` (8.87) + 0.1. It is a safety note: never cover it,
  never cut it.

**5. breathe out, `V['n-5']` (13.74) to `V['n-6']` (15.82)** · target `5-breathe-out`
- `front`, z 1.08 pulling back to 1.0. The calm shot: no beat, no pulsing. BREATHE OUT at `W('n-5', 0)` (13.77).
- The breath rings go down from his mouth: `breath` k 0 to 1 from `W('n-5', 0)` (13.77) to `V['n-6']` (15.82) - 0.1. His jaw stays loose (`RELAX`, q 1).

**6. card, `V['n-6']` (15.82) to the end** · target `6-card`
- `endCard(c, t, img.icon, img['02-straight'], { cardAt: W('n-6', 4), wordsAt: V['n-6'] + 0.1 })`. The first time the app is seen.
  WERE YOU CLENCHING? at `W('n-6', 5)` (17.99).

## Captions

```js
'n-1': ["You're *not*", '*relaxed.*', 'Check your *jaw.*'],
'n-2': ['Are you', '*clenching,*', '*right now?*'],
'n-3': ['Let your *teeth*', '*part.*', 'Lips *closed.*', 'Shoulders *down.*'],
'n-4': ['Now, *fingertips*', 'on your *jaw muscle.*', '*Slow* circles.', '*Light* pressure.'],
'n-5': ['*Breathe out*', 'slowly.'],
'n-6': ["That's *Jaw Release,*", 'in *FaceRep.*', 'Were you *clenching?*'],
```

## Sound

- hits: 0, `W('n-1', 3)` (1.74), `V['n-2']` (2.48), `W('n-2', 3)` (4.22), `V['n-3']` (5.46), `V['n-4']` (8.87), `V['n-6']` (15.82). cuts: `V['n-3']` (5.46), `V['n-4']` (8.87), `V['n-6']` (15.82). quiet: from `V['n-5']` (13.74) to `V['n-6']` (15.82).
- dings: `W('n-3', 3)` (6.03), `W('n-3', 5)` (6.89), `W('n-3', 7)` (8.17), `W('n-6', 4)` (17.05). end: `END('n-6')` (18.55) + 0.6.

## Stills

`stills: [0, 1.0, 1.9, 3.4, 4.9, 5.7, 6.8, 8.6, 9.8, 11.7, 13.3, 14.7, 18.6]`

Compare: 0 with `1-hook-cover`, 4.9 with `2-clenching`, 8.6 with `3-let-go`, 11.7 with `4a-slow-circles`, 13.3 with
`4b-light-pressure`, 14.7 with `5-breathe-out`, 18.6 with `6-card`.

`REEL.screens` is `[]`, `REEL.art` is `['01-front', '02-straight']`.

## Also look for, in this reel

- His mouth opening. The teeth part, the lips stay closed: no gap, no teeth.
- The ticks over his lower lip.
- Fingertips sliding off his cheek or turning fast. Slow is the point.
- The safety note missing, covered or cut off in shot 4.
- Words like "TMJ cure", "pain relief", "slimmer jaw" or "jawline" anywhere.
