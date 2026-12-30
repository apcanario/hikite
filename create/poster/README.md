# poster: the app rstr in the look of hikite

One app, two themes. The app is `apcanario/rstr`: its engine, its page, its files and what it saves stand there, and only there. Here is what hikite puts over it. The approved drawing: `design/tries/apps/`, "Build and deploy them all" (Pedro, 30 December 2026). What the four apps of that drawing share: `kit/app/README.md`.

| File | What |
|---|---|
| `tool.json` | the address of the app, and `open` |
| `places.js` | which part of the page of rstr is which place of the frame |
| `theme.ts` | the order of the places, the signs, the words, the lines of the doors |
| `style.css` | what is only of poster |
| `build.js` | what the build needs beside that: the fonts, the page about privacy, the order of the formats, no call to another address |
| `poster.page.mjs` | the tests of the built page |

`npm run apps` builds it into `.apps/poster/`, `npm run page-create` tests it, `node design/tries/apps/check/built.mjs poster <folder>` puts each screen beside its drawing. A change of the app: `node tools/apps.mjs --take rstr`, the tests, a pull request.

## The fonts
rstr asks Google for a font that is not in its bundle. No page of hikite calls another address, so here the whole bundle lies on the site: 36 MB in about 1700 files. Neither the package nor the git of rstr has it, but its site does, and the build takes it from there, one time for each edition (`node_modules/.cache/hikite`). It stops when a font of the app is missing. The hash of the edition is not in this repo on purpose: a new edition at rstr would then stop each build here. When the site does not answer, a machine that built before takes its last edition; a new one stops. A visitor loads the list and the fonts of the posters that one makes, and these are kept for a time with no network.

## What is saved
Under names of its own that begin with `hikite.poster`: the settings, the posters, the photos and the fonts of a person. What one saved in rstr stays at the address of rstr, for a browser keeps the two apart.

## What is not as in the drawing
- The format is always in sight, in a row at the foot of the sheet: Square, 3:4, A size, 9:16 (Pedro, 30 December 2026). The drawing has it only in Export, which now starts with the chosen one and can take others beside it for one Save; the sheet on the page stays as it is. rstr has the place (`format` in `frame`); the order of the four is changed by `build.js`.
- A press on Shuffle or on a row while a door is open shuts the door first: it is a modal dialog of the app.
- Look has "New" with layout, graphic and type in one row. The drawing has three names.
- The palettes have their colours beside the name: rstr shows them, and a name alone says little.
- On a desktop each layer of words is open, with its own field.
- In Advanced, the words of a layer have their place on the sheet in a second row.
- The whole view is that of the app: it zooms, and a swipe shuffles. It has "done" at the right.
- Print is A alone, as in rstr. The door of Export also says what the app says there: the size in px, and what a phone cannot make. Share is there when the browser can share.
- "Your own fonts" leads to the fonts; there are no palettes of one's own.
