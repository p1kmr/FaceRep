# 035 · You're not mewing: how to build it

Read `../DUET.md` first. **The idea:** an X-ray lens over his mouth shows what the viewer can't see: the tongue. Down is red and
wrong, up is cyan and right. The viewer copies it, step by step.

The whole reel is his profile, `02-straight`, and one lens: `mouthLens(c, pic, cam, t, open, { tip, body, front, back }, ring)`.
`tip` and `body` go from 0 (down) to 1 (up).

## Words and timing (18.86 s)

Measured on the finished voice. Copy both exactly. In this guide the seconds in brackets after a `W(...)` or `V[...]`
are only there to check yourself.

```js
const WORDS = {
  'n-1': [["You're", 0.03, 0.24], ["not", 0.24, 0.56], ["mewing.", 0.56, 1.5], ["You're", 1.5, 1.59], ["just", 1.59, 2.04], ["closing", 2.04, 2.54], ["your", 2.54, 2.64], ["mouth.", 2.64, 3.09]],
  'n-2': [["Say", 0.05, 0.3], ["N,", 0.3, 0.66], ["and", 0.86, 1.15], ["freeze.", 1.15, 1.71], ["That's", 2.08, 2.47], ["where", 2.47, 2.65], ["your", 2.65, 2.78], ["tongue", 2.78, 3.08], ["tip", 3.08, 3.26], ["goes.", 3.26, 3.64]],
  'n-3': [["Now", 0.04, 0.19], ["the", 0.19, 0.26], ["back.", 0.26, 0.66], ["Lift", 0.86, 1.1], ["it", 1.1, 1.19], ["too,", 1.19, 1.55], ["flat", 1.72, 2.11], ["against", 2.11, 2.35], ["the", 2.35, 2.41], ["roof.", 2.41, 2.58]],
  'n-4': [["Light", 0.05, 0.53], ["and", 0.53, 0.67], ["even.", 0.67, 1.12], ["Not", 1.33, 1.52], ["a", 1.52, 1.57], ["hard", 1.57, 1.78], ["press.", 1.78, 2.12]],
  'n-5': [["Breathe", 0.03, 0.22], ["through", 0.22, 0.33], ["your", 0.33, 0.45], ["nose.", 0.45, 0.8], ["Hold", 1.07, 1.33], ["for", 1.33, 1.47], ["twenty.", 1.47, 1.79]],
  'n-6': [["That's", 0.03, 0.28], ["mewing,", 0.28, 0.83], ["in", 0.83, 0.92], ["FaceRep.", 0.92, 1.4], ["Pass,", 1.4, 1.96], ["or", 1.96, 2.03], ["fail?", 2.03, 2.29]],
};
const { V, W, END, seconds: REEL_SECONDS } = timing(WORDS, { after: { 'n-2': 0.6, 'n-5': 0.4 }, hold: 1.3 });
```

## Shots

**1. hook, 0 to `V['n-2']` (3.42)** · targets `1-hook-cover`, `1b-just-closing`
- `side`, push z 1.35 to 1.5. The lens is open from frame 1, the ring red (`RED_RGB`), the tongue down, breathing a little
  (`tip` and `body` between 0 and 0.06, slowly).
- YOU'RE NOT and MEWING from frame 1. At `W('n-1', 3)` (1.65) both go away and JUST CLOSING comes in; YOUR MOUTH at `W('n-1', 6)` (2.69). Draw one pair or the
  other, never both.
- The tag TONGUE DOWN at `W('n-1', 4)` (1.74).

**2. say N, `V['n-2']` (3.42) to `V['n-3']` (7.84)** · targets `2a-say-n`, `2b-freeze`
- `near`, z 1.7 to 1.9 in the first 0.6 s, then slowly to 1.93. The lens stays open through the cut, now cyan. The tongue
  starts down.
- SAY "N" at `W('n-2', 0)` (3.47). On `W('n-2', 1)` (3.72) the tip goes up: `tip` 0 to 1 over 0.25 s with `smooth`, `body` stays 0, `front` 0 to 1.
- At `W('n-2', 3)` (4.57) everything freezes: FREEZE replaces SAY "N", the camera stops, and there is no beat until `W('n-2', 4)` (5.50). This is the one
  still moment, on purpose.
- TIP GOES HERE at `W('n-2', 5)` (5.89), and the yellow ring `spot` on the place behind his teeth, beating, from `W('n-2', 5)` (5.89) to the end of the
  shot. The camera moves again. The gap after the voice is for the viewer: keep the ring beating.

**3. the back, `V['n-3']` (7.84) to `V['n-4']` (10.60)** · target `3-now-the-back`
- `near`, z 1.86 to 1.94. **No flash on this cut**: the tongue goes on from where it was.
- NOW THE BACK at `W('n-3', 0)` (7.88). From `W('n-3', 3)` (8.70) the rest of the tongue rises: `body` 0 to 1 over 0.6 s with `smooth`, `back` 0 to 1 with it, then
  pulsing. FLAT ON THE ROOF at `W('n-3', 6)` (9.56).

**4. light, `V['n-4']` (10.60) to `V['n-5']` (12.90)** · target `4-light`
- `near`, z 1.72 to 1.78, the tongue up. LIGHT AND EVEN at `W('n-4', 0)` (10.65). The pressure bar comes up from below over 0.25 s at `V['n-4']` (10.60) + 0.05, the
  needle at 0.24, trembling a little (0.01).
- NOT A HARD PRESS at `W('n-4', 3)` (11.93): the needle swings to 0.8 over 0.2 s, the tongue's edge turns red (`edge: RED_LINE`), and from
  `W('n-4', 6)` (12.38) it goes back to 0.24 over 0.3 s and turns cyan again.

**5. breathe, `V['n-5']` (12.90) to `V['n-6']` (15.27)** · target `5-breathe-hold`
- `side`, z 1.36 to 1.3 (pulling back), the tongue up. The air flows into his nose from `W('n-5', 0)` (12.93) over 0.2 s, and never stops.
- BREATHE THROUGH at `W('n-5', 0)` (12.93), YOUR NOSE at `W('n-5', 3)` (13.35).
- The dial at `W('n-5', 4)` (13.97): it runs from 0 to 20 by `V['n-6']` (15.27), the ring filling with it, small word SEC.

**6. card, `V['n-6']` (15.27) to the end** · target `6-card`
- `endCard(c, t, img.icon, img['02-straight'], { cardAt: W('n-6', 3), wordsAt: V['n-6'] + 0.1 })`. The first time the app is seen.
  PASS OR FAIL? at `W('n-6', 4)` (16.67).

## Captions

```js
'n-1': ["You're *not*", '*mewing.*', "You're *just closing*", 'your *mouth.*'],
'n-2': ['*Say N,*', 'and *freeze.*', "That's where", 'your *tongue tip*', '*goes.*'],
'n-3': ['Now the *back.*', '*Lift* it too,', '*flat* against', 'the *roof.*'],
'n-4': ['*Light* and even.', '*Not* a', '*hard press.*'],
'n-5': ['*Breathe* through', 'your *nose.*', '*Hold* for', '*twenty.*'],
'n-6': ["That's *mewing,*", 'in *FaceRep.*', '*Pass,* or *fail?*'],
```

## Sound

- hits: the start of each shot, `W('n-1', 3)` (1.65), `W('n-2', 3)` (4.57). cuts: the start of each shot after the first. quiet: from `W('n-2', 3)` (4.57) to `W('n-2', 4)` (5.50).
- dings: `W('n-2', 5)` (5.89), `W('n-3', 9)` (10.25), `W('n-6', 3)` (16.19). end: `END('n-6')` (17.56) + 0.6.

## Stills

`stills: [0, 0.9, 2.9, 3.9, 4.8, 5.4, 6.9, 7.6, 8.9, 10.3, 11.2, 12.2, 13.4, 15.1, 17.6]`

Compare: 0 with `1-hook-cover`, 2.9 with `1b-just-closing`, 3.9 with `2a-say-n`, 6.9 with `2b-freeze`, 10.3 with
`3-now-the-back`, 11.2 with `4-light`, 15.1 with `5-breathe-hold`, 17.6 with `6-card`.

`REEL.screens` is `[]`, `REEL.art` is `['02-straight']`. Face boxes: `PROFILE_SPOTS`. The lens covers his mouth on purpose; leave
`mouth` out of `face` so the checker doesn't mind.

## Also look for, in this reel

- The tongue jumping between two places. It always glides.
- The tongue going down again between shots 2, 3, 4 and 5. Once up, it stays up.
- A letter N drawn on his face or tongue. It is only in the title.
- Any words about jaw, bone or face shape. This reel only shows how to do it.
