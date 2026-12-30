# fonts: the app fnt in the look of hikite

One app, two themes. The app is `apcanario/fnt`: its letters, its sliders, its page and what it saves stand there, and only there. Here is what hikite puts over it. The approved drawing: `design/tries/apps/`, "Build and deploy them all" (Pedro, 30 December 2026). What the four apps of that drawing share: `kit/app/README.md`; what a theme can say to fnt: its `docs/themes.md`.

| File | What |
|---|---|
| `tool.json` | the address of the app, and `open` |
| `places.js` | which part of the page of fnt is which place of the frame |
| `theme.ts` | the signs, the words, what stands behind a slider |
| `style.css` | what is only of fonts |
| `build.js` | what the build needs beside that: the page about privacy, the icon |
| `fonts.page.mjs` | the tests of the built page |

`npm run apps` builds it into `.apps/fonts/`, `npm run page-create` tests it, `node design/tries/apps/check/built.mjs fonts <folder>` puts each screen beside its drawing. A change of the app: `node tools/apps.mjs --take fnt`, the tests, a pull request.

## What is saved
Under names of its own that begin with `hikite.fonts`. What one saved in fnt stays at the address of fnt; "copy link" there gives a link, and what stands behind its `#` opens the font here too.

With no network the whole app is there, with all shapes and Save: 1.2 MB, kept after the first visit.

## Good to know
- A slider of fnt is no input: name, line and word have fixed shares, so a new word never moves the line under the finger. A test drags over all shapes.
- From 900 by 481 px on fnt opens all controls of a group (`data-wide`); the frame has its three columns from 600 px high. Between the two the column stands beside the words and scrolls.
- The menu and the page behind the eye stay on the page and move in (`data-door`, `data-page`), so `slideAway` and `doors` of the frame are not needed: fnt itself guards the second tap.

## What is not as in the drawing
- Delete leaves the menu open, and the key becomes "Undo delete".
- A decorative form puts its letters in front of the text; the drawing put a new text in.
- Mix says "Mix plain and changed letters in one word", as fnt does. When it is on it says how to use it, and "All plain" stands beside it as soon as a letter is changed.
- A letter that has another form has a small point in the row of the letters.
- With serifs on, Decorative and Letter by letter say that they rest, with a key that sets Serifs to 0.
- What the app has to say, such as "Not drawn yet", stands on a plate at the foot of the words.
- End cut keeps its own names: "Level", "Square to the curve", "Upright".
- The line of a slider is a little shorter, for the room of its word is always the same.
- 0 stands after the capitals in the row of the letters.
- Why a slider or a form rests stands in small letters beside it, such as "rests with Cassiopeia". A shape that is on its way says "loading".
- When the browser gives no copy, the key in the bar says "hold it", and the link stands over the foot of the words.
