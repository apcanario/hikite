# chords: the app rdr in the look of hikite

One app, two themes. The app is `apcanario/rdr`: its sound, its engines, its page and what it saves stand there, and only there. Here is what hikite puts over it. The approved drawing: `design/tries/apps/`, "Build and deploy them all" (Pedro, 30 December 2026). What the four apps of that drawing share: `kit/app/README.md`. What a theme can say to rdr: `docs/themes.md` there.

| File | What |
|---|---|
| `tool.json` | the address of the app, and `open` |
| `places.js` | which part of the page of rdr is which place of the frame |
| `theme.ts` | the signs, the words, what stands behind a slider |
| `style.css` | what is only of chords: the colours of the six voices, the door over the lines, Start over Stop, the menu |
| `build.js` | from which height on the desktop stands, and the page about privacy |
| `chords.page.mjs` | the tests of the built page |

`npm run apps` builds it into `.apps/chords/`, `npm run page-create` tests it, `node design/tries/apps/check/built.mjs chords <folder>` puts each screen beside its drawing. A change of the app: `node tools/apps.mjs --take rdr`, the tests, a pull request.

## What is saved
The progressions that a person edits, under `hikite.chords.mine`. What one saved in rdr stays at the address of rdr, for a browser keeps the two apart. There are no recordings: the app makes each sound itself, so all of it is there with no network after the first visit.

## Good to know
- rdr has its own rows (`rows.css`) under the frame, and its own guard against a double tap. `theme.ts` gives its rows the names that the frame knows (`run`, `more`).
- rdr opens all of a group from 900 by 481 px on. The frame would begin its desktop at 600 px of height, so `build.js` changes those two lines for chords.
- rdr registers no offline shell, for its own site has none. `theme.ts` does it here, as each tool of hikite.
- The menu is always on the page and slides by itself: it is no dialog that comes and goes, as in poster.

## What is not as in the drawing
- A phone on its side has the picture at the left and the rows at the right. The drawing has none.
- An edited progression is "Mine · Line cliché · A minor", as in rdr. The drawing has "Mine 1".
- The scale "chromatic" is not offered, as in rdr.
- The first values are those of rdr: Order is "largest leap last", "Unison start" is on, so Bloom opens from one line, and the free tempo and the drum's own effects begin where rdr has them.
