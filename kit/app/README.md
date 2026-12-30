# The frame of the apps of create in the look of hikite

One app, two themes: the app stands in its own repo, and hikite puts a theme over it (`create/escape/README.md`). What poster, video, fonts, chords and groove share in the approved drawing (`design/tries/apps/`) stands here, one time.

| File | What |
|---|---|
| `frame.css` | the places, the rows with their arrows, the slider, the foot, the doors; phone, phone on its side, desktop; notch, low window, less motion, high contrast |
| `frame.ts` | what a sheet cannot say: `rooms` (words of a row, and the chosen one in sight; an app says how it marks that one), `arrows` (the arrows of a row, for an app that has none itself), `slideOver` and `rise` (a new picture, from the right or from the foot), `slideAway` and `doors` (a door), `says` (the word at the right of a line), `called` (a button is called what stands on it), `edge` (the colour of the browser's bar), `keepUsed` (files for a time with no network) |
| `signs.ts` | the signs, and the way back to hikiteOS with the door of create open |

escape was built before it and has a frame of its own.

## The next app
1. The app gets its places and its `--theme` in its own repo, as rstr has (`docs/plans/hk-57/README.md` there). `package.json` of hikite names its commit; `files` in its own keeps the download small.
2. `create/<id>/places.js` says which part of its page is which place. In `frame.css` a place is a `%name`; the build puts the selector in, and stops when a name is missing or not known. An app that needs a place that is not there adds it to the frame, and each `places.js` names it.
3. `create/<id>/theme.ts` gives the app its slots, signs and words, and calls `frame.ts`. `style.css` has only what is of this app; it comes after the frame.
4. `create/<id>/build.js`, when it is needed: `over` (the sheets of the app stay under ours, `create/groove/`), `tool` (the file of the app that builds it, when it is not `tools/build.mjs`), `words` (what the built app says otherwise here), `out` (files with no use), `bring` (what lies elsewhere) and `used` (folders whose files are kept one by one, from their first use on). `create/poster/build.js` has all four.
5. `design/tries/apps/check/built.mjs`: a line for each screen in `SCREENS`. It keeps the pictures of the drawing in its folder, so the second run is quicker. From the first hour on it puts the built page beside the drawing.
6. `create/<id>/<id>.page.mjs`: the tests, after `create/poster/poster.page.mjs`. In `tests/page.spec.mjs` the app stands in `APPS`, with a list of what the rule pack finds and the drawing has on purpose.
7. `"open": true` in `tool.json`.

## Good to know
- The parts `%foot` and what stands between the panel and its rows can be no box (`display: contents`). Group places with `:where()`: one place with a long selector makes the whole `:is()` strong.
- `--line-row` on the app: a row that needs more height than one line.
- A door with an end (`%finish`, as Save) goes down over the foot, so that its field lies where the main action was. The black square at its foot is a picture; `doors` hears the press.
- An app with rows and arrows of its own gives them the names of the frame, `run` and `more` with `data-to`: `create/chords/theme.ts`. A place that an app has not is a selector that meets nothing.
- The home of hikite has a shell for all below it. A page of an app is first under that one, then under its own: `keepUsed` counts only its own.
