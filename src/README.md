# src: hikiteOS and the three homes

| File | What |
|---|---|
| `../index.html`, `../converter.html`, `../editor.html`, `../create.html` | the four pages: the bar with the menu, the filled field, the pop-up, the words |
| `planned.ts` | all that the approved pages show, in their order: parts, doors, lines, formats. It is no tool, and it says nothing of what works |
| `tools.ts` | what is on and what is off, from `tools.json` and that list. No page in it: `tools.test.ts` runs it |
| `main.ts` | draws it |
| `home.css` | where things stand. It takes in `look.css`, which `npm run look` makes |
| `privacy.html`, `../info.html`, `app.css` | the page about privacy, the page info, and their places. `tools/licences.mjs` puts each licence into info at the build, whole: a new engine with its `LICENSE-<name>.txt` stands there by itself |

- **Off** is a line with no address: no ground, no sign, quiet words at 4.5:1 or more, and the word "later". For a screen reader it is a link or a button that is not available.
- **No notice stands in a home** (Pedro, 29 December 2026): the panels have the whole width, and below them is one low row with the filled field. A message about what a person just did ("hikite cannot read this file yet") is a plate over the panels, with an X.
- **The menu:** one button at the right end of the bar, the same in the four pages. It is the part `sheet` of armory and comes from the side: the recent files (`kit/last.ts`), Privacy, Info. The X of a file takes it off the list, and then "Go on with ..." in create does not name it either.
- **The pop-up** comes on the first opening on a device, in the home that is opened first. Closed in any way, or left by its link, it never comes again there. The four pages hold the same markup of the menu and the pop-up: change it in all.
- **The doors:** on a phone the part `doors` of armory. On a desk all are open, which that part does not do: `main.ts` gives the pressed one room and each neighbour the room of its own name.
- **From home to home** the new page slides over the old one, and going back the old one slides away (`@view-transition`). A browser without it changes the page at once.
- The approved pages: `design/tries/os-colour/`, `design/tries/file-first/`. The same size of window, beside the built ones: `front/pictures/homes-*.jpg`.
