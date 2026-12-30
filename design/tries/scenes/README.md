# Eleven scenes in lines

The six scenes of escape (tide, rings, light, wind, ink, drift) and the five living pictures (wave, aurora, sun, river, whirl), in one folder with one way of drawing. Pedro, 30 December 2026, 00:54 UTC: "All of the living pictures go into escape and eventually into video too, they're gorgeous." **The code stands in `kit/scenes/`** since escape is built (HK-42.5); here are the numbers and the pictures. escape uses it, and two tries, `../escape/` and `../living-pictures/`; none has a copy. **The folder can be taken into another app as it is:** plain JavaScript, no build, no page, no colour of its own.

## To take it
```js
import { SCENES, NAMES, STILL } from './scenes/index.js';
SCENES.wave(g, { w: 390, h: 844, t: STILL + seconds, big: '#0b3558', T: ['#14476f', '#2f7fae', '#46a5a9', '#9fe0dd'], sun: '#6df0b8' });
```
- `g`: the 2d context of a canvas. It may be scaled, not turned.
- `t`: the moment, in seconds. The same moment gives the same picture. For a picture that stands still, less motion too: draw once at `STILL`.
- The look: `big` the ground, `T` four steps of tone from quiet to strong, `sun` the strong colour. All are opaque: `#rrggbb`, `#rgb`, `rgb()` or a name. Another form, as `oklch()`, throws.
- When it is needed: `part`, the rectangle that is seen (a clip of the canvas does not hold the pixels, `part` does); `size`, the breath from 0 to 1, for the six; `notes`, for rings; `thick` and `dense`, 1 or more, for the five.
- `NAMES`: the word for people, "Sun" for `mountain`.

## Files
In `kit/scenes/`, but for the last two:

| File | What |
|---|---|
| `index.js` | the whole interface |
| `six.js`, `five.js` | the drawings. Each is a function of the frame |
| `sheet.js` | the one drawer: lines, discs and flat shapes as pixels |
| `hand.js` | what the drawings share: chance that is the same each time, how a mark comes and goes |
| `check/cost.mjs` | the time of a picture |
| `pictures/` | before and after, and the five in escape |

The five use only the words of a canvas (`moveTo`, `arc`, `fill`, `clip` ...). The sheet knows these words, so the drawings are the same code; only the sky of the wave ends at the sea now, where the sea covered it before; `tests/living-pictures.test.mjs` still tries them on a canvas that writes down each call.

## Why it is light
1. **Lines as pixels.** A canvas needs a long time to stroke a frame full of lines. The sheet knows only what the scenes need.
2. **Band by band.** All marks are written down first, then drawn in strips of 120,000 pixels. The pixels of a whole phone do not fit in the fast memory of the processor; a strip does. This made the six quicker too.
3. **What stands still is kept:** the gravel of the river is drawn once.

## The time of a picture
In ms: two pixels for each px, the processor slowed four times, no graphics card, each picture read back; the middle of five series of 20. 33 ms are 30 pictures a second. Before and now were measured one after the other on the same machine, by the same script.

| Scene | 390 x 844, before | 390 x 844, now | 1440 x 900, before | 1440 x 900, now |
|---|---|---|---|---|
| tide | 18 to 24 | **14 to 17** | 127 | 76 |
| rings | 22 to 29 | **19 to 21** | 122 | 77 |
| light | 20 to 24 | **16 to 20** | 90 | 76 |
| wind | 21 to 27 | **19 to 20** | 130 | 78 |
| ink | 22 to 28 | **12 to 15** | 122 | 57 |
| drift | 17 to 20 | **13** | 125 | 53 |
| wave | 101 to 106 | **42 to 44** | 210 | 89 |
| aurora | 56 to 75 | **26 to 27** | 152 | 70 |
| sun | 36 to 39 | **16 to 19** | 107 | 50 |
| river | 28 to 31 | **17 to 18** | 73 | 43 |
| whirl | 82 to 84 | **30 to 35** | 213 | 62 |

At 390 px the numbers are the middles of three runs, at 1440 px of one. **Nine scenes hold 33 ms with room. The whirl is around the limit: two runs under it, one at 35. The wave misses it: 42 to 44 ms, which is about 23 pictures a second on this slowed machine.** What is left in the wave is the drawing itself: 28 lines, the swells that run on them, 14 hands of three claws with their outlines, and about 30 discs of foam with rings. Fewer of them, or fewer dots, would be quicker, and would be another picture. So the look stays (item 142).

HK-45 measured 41 to 47 for rings and 36 to 38 for wind on its machine; here the same old code took 22 to 29 and 21 to 27. So numbers of two machines are not to be compared, only a before and a now of the same one. A wide screen with twice the pixels misses 33 ms in all scenes on the slowed machine (item 112).

## The same to the eye
Each scene was drawn by the old code and by the new one at the moments 40 and 73.4, at 390 x 844 (two pixels for a px) and 1440 x 900, with a light and a dark look: 88 pairs. The middle difference of a pixel is 1.4 of 255 or less. In the worst pair 0.21 percent of the pixels differ by more than 48 of 255, the ones looked at lie at soft edges and at the points of the claws; in the six scenes of escape 0.06 percent at most. There the new one is better: where a thick ring turns from level to upright it had a small notch. Looked at side by side and at two times the size: no difference in the drawing. `pictures/same-light.jpg`, `same-dark.jpg` and `same-six.jpg` show the same moment by the old code and by the new one.

`tests/scenes.test.mjs` holds the rest: eleven scenes, one drawer, no word of a page in the folder, the same picture for the same moment, a part is the whole picture cut out.

Not seen: a real phone, Safari, Firefox.
