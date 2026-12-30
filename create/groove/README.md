# groove: the app groovebox in the look of hikite

One app, two themes. The app is `apcanario/groovebox`: its sound, its engine, its page and what it saves stand there, and only there. Here is what hikite puts over it. The approved pictures: `design/approved/groove-*.png`; the drawing: `design/tries/os/groove.html`. What a theme can say to the app: `docs/for-hikite.md` there.

| File | What |
|---|---|
| `tool.json` | the address of the app, and `open` |
| `places.js` | which part of its page is which place of the frame (`kit/app/frame.css`): the bar, its title, the main action and the row of the views |
| `theme.ts` | the slots, the words and the signs; the arrows of a row that scrolls, the name of the vibe that fits, the notes of a new vibe that slide in, the door that slides away |
| `style.css` | the lanes, the sections, the transport, the panels, the doors, the desktop |
| `build.js` | `over`: the sheets of the app stay under these, in a layer, so what no line here names works too |
| `groove.page.mjs` | the tests of the built page |

`npm run apps` builds it into `.apps/groove/`, `npm run page-create` tests it, `node design/tries/apps/check/built.mjs groove <folder>` puts it beside its approved picture; so it looked when it went live: `design/tries/os/pictures/groove-built-390.jpg`, `-1024` and `-1440` (at 1024 there is no approved picture, only the older drawing). A change of the app: `node tools/apps.mjs --take groovebox`, the tests, a pull request.

## What is saved
All under `hikite.groove`: the songs that a person plays or changes, with the moves of the last recording of each (IndexedDB), and the settings: Simple or Advanced, movement, which vibes came at the last starts. An MP3 is not kept. What one saved in the app at its own address stays there.

## Good to know
- Ruling: the MP3 is written by `@breezystack/lamejs`, which is LGPL-3.0. The app has it as a file of its own, a worker, with its licence in `LICENSES.txt` beside the page. It stays as in the app, as libheif does in `converter/pictures/`; no AGPL is in it.
- The phone goes to 899 px of width and to 599 px of height, as in the other apps; the desktop begins at 900 by 600. The dock of the app for a tablet on its end is not used.
- A panel can draw itself a second time after `drawn`. So the arrows look at the page too, not only at that call.
- `.none` and `.lane` are classes of the app: a place that groove has not is `.no-place`, and the box of our arrows is `.edge.lane`.

## What is not as in the drawing
- The desktop has a row with Harmony, Chords and Mix over the transport, for nothing else leads there. The names of the instruments open the other panels.
- The line that runs is one in each lane; they join to one.
- The row of the vibe stands on Play in Simple. In Advanced one takes another vibe with "new jam".
- A panel has more than the drawing: the switch of the instrument, more sounds, which scroll with an arrow, and the pad for tone and edge. So its rows are a little lower.
- The notes are those that play: a chord of the synth has all its notes, and each section has its own. The bar has its beat, as 3.2, and a panel says which section it changes.
- Before a drop the field fills bar for bar, with the count beside the word, and after it the field goes back.
- The views on a phone have Harmony too, and an arrow at the end of the row.
