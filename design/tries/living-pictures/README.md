# Living pictures: five drawings to press

29 December 2026, on Pedro's order: "Yes yes yes for the hikite. Take inspiration from minimalist japanese line drawings and flowing animations, flat aurora borealis, the wave off okinawa as line art flowing like a river, stuff like that which we can recolor easily and add effects to". By the wave off Okinawa he means, as we read it, "The Great Wave off Kanagawa" of Hokusai, 1831. It is a try: no app changes.

**Open `living-pictures-one-file.html`:** the page in one file, on any device. A press on the picture takes the controls away, a second one brings them back. The address keeps what is chosen, as in `#aurora:indigo:dark:grain,accent`. It is made by `node design/tries/living-pictures/one-file.mjs`; run that after a change. For a phone: `pictures/sheet.jpg`, and `films/`.

## The five
| Picture | What moves | What was taken, and from where |
|---|---|---|
| **wave** | The wave stands, as a wave stands in a river. The water runs through it: out of the trough, up the face, over the crest, into the claws | Hokusai's Great Wave: the hollow face, stripes that follow the water, with fine lines between them, foam that ends in claws, the small mountain low in the hollow, drops that fall towards it like snow. Left out: the boats, the sign, the shaded sky |
| **aurora** | One curtain winds from the horizon to over our heads. Its folds wander, and its back has another tone than its front | "Flat aurora borealis": three flat bands, and rays as even upright lines, as raked. The still sky is that of a print |
| **sun** | Circles grow out of the water and fill the sun; the lines on the water come closer and go apart; flat mist slides by | `converter/pictures/samples/tiles.heic`, which he calls gorgeous: the large sun that touches the water, the plain triangle, the even lines, the same places. New: the mist, from the flat cloud bands of old painted screens, and the lines that fill the sun and the mountain |
| **river** | Only the water. The gravel is still | Raked gravel of dry gardens: even lines, rings round each stone, and the pattern of a stream. Also the rings of escape, "so cool and japanese and calming" |
| **grass** | A gust runs through the grass from the left to the right; rings go out through the moon | The fifth, chosen here: "minimalist japanese line drawings" is most of all grass and moon, one line for each blade. It brings the wind beside three pictures of water |

**Filled with lines.** While this was drawn, Pedro said of the scenes of escape: "I want all as line art like the circles i saw which remind me of japanese patterns", and of the sunset there: "more of a filled line aspect" (the text of pull request 37). So the sun, the mountain, the moon and the body of the wave are filled with lines. The bands of the aurora stay flat, for he asked for that.

**How the models were looked at:** only `tiles.heic` was opened as a picture. The museums (the Met, Wikimedia, Art Institute of Chicago) are closed to this machine. The prints and the gravel come from what is written about them ([the Met on the Great Wave](https://www.metmuseum.org/articles/great-wave), [the National Gallery of Victoria](https://www.ngv.vic.gov.au/essay/hokusai-and-the-great-wave/), [patterns of raked gravel](https://japanesegardens.jp/elements/gravel-patterns/)) and from general knowledge of them. Nothing is traced. Item 141 is the look beside the real print.

**Nothing of another maker is in it.** Each line is code of this folder. The letters of the page are DM Sans, under the SIL Open Font License, `design/directions/B/fonts/OFL-DMSans.txt`.

**Tried and thrown away:** a waterfall with a round basin, after Hokusai's Amida Falls, as the fifth. It read as a bottle.

## Colour: one place
`colour.css`. A picture knows five names and no colour: `paper`, `plane`, `mass`, `line`, `loud`. A palette gives the five for light and dark, and the whole picture changes. `tests/living-pictures.test.mjs` proves it: no colour in any other file, no sixth in a picture, and one name changed is changed everywhere while no line moves.
- **stone:** the tokens of hikite and nothing else, with yellow-orange.
- **indigo:** blues on paper, as a print, with coral.
- **dusk:** the colours of `tiles.heic`.

In the dark, foam and snow take the lighter one of paper and line, so that they stay light. The sun in coral is a large disc in a picture, never a button: the rule about a red circle is for signs.

## Effects, the same in each
Each is off or on: **faster** (twice), **thicker** (1.8 times), **denser** (1.6 times the lines), **grain** (the paper shows through in fine specks, as in a print rubbed by hand), **accent** (off: the loud colour goes quiet). They are said once, in `frame` and `paint` of `living.js`. 

## How it moves
Only edges move. A stroke grows from a point and ends in one, and each stroke has a length of its own, so there is no loop to see: the test looks at ten minutes. A new picture or palette slides over the old one in 0.68 s. With less motion the first frame stands, and a change is there at once.

## What a frame costs
Measured with `make.mjs time`: Chromium with no graphics card, CPU slowed four times, 390 by 844 px at twice the dots. A real phone is not measured.

| Picture | One frame, ms | With all effects, ms | In the page, pictures a second |
|---|---|---|---|
| wave | 76.2 | 97.3 | 22, at 1 dots for a px |
| aurora | 27.2 | 42.0 | 49, at 1.5 dots for a px |
| sun | 11.1 | 20.6 | 60, at 2 dots for a px |
| river | 24.4 | 24.1 | 56, at 2 dots for a px |
| grass | 42.1 | 70.7 | 26, at 1 dots for a px |

The numbers are the middle of 60 frames; between two runs they differ by up to a third.

The player gives a slow device fewer dots (2, then 1.5, then 1 for each px). The gravel stands still, so it is drawn once. On such a slow machine the wave and the grass stay under 30 pictures a second, also with fewer dots: item 142.

## To take one into an app
```js
import { play } from './living.js';
const picture = play(canvas, { picture: 'river', palette: 'stone', grain: true });
picture.set({ palette: 'dusk' }); // and picture.stop()
```
The canvas has the class `lp`, and the page links `colour.css` after the tokens of hikite. `PICTURES` holds plain functions of a frame, built as the scenes of escape are, so escape can take them too. For a still, draw once with `paint` at the moment `STILL`.

**Where they could stand, a proposal and not in this row:**
1. **escape:** the wave, the aurora and the grass as more scenes behind the door. The six scenes stay as they are.
2. **The page after the work is done, or an empty state** (no file yet, no recent file): one still, in the colour of the section. No motion where one works.
3. **poster and video in create:** the pictures as a ground with a palette, and as a film.
Not in the homes: "No need to crowd the homepage with notices" is said of notices, but the reason holds here too.

## Files
`pictures.js` the five drawings, `living.js` the player and the effects, `colour.css` the palettes, `index.html`, `page.css` and `page.js` the page, `one-file.mjs` the one file, `make.mjs` the sheet, the films, the times and the check of the page. If Playwright does not find its browser, name one: `CHROME=/path/to/chromium`.

The films: 10 s, 720 by 1560, 30 pictures a second, each drawn by the same code at its own moment and packed by ffmpeg as H.264, with no sound. The start of the film is the still frame; the end does not meet it.

## Checked
In Chromium at 320 x 560, 390 x 844, 1024 x 540 and 1440 x 900: each button changes the picture, nothing is cut off, targets are 44 px on a phone. Less motion: still. Not seen: a real phone, Safari, Firefox, a screen reader.
