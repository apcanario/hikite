# src: hikiteOS and the three homes

| File | What |
|---|---|
| `../index.html`, `../converter.html`, `../editor.html`, `../create.html` | the four pages: the bar, the side, the words |
| `planned.ts` | all that the approved pages show, in their order: parts, doors, lines, formats. It is no tool, and it says nothing of what works |
| `tools.ts` | what is on and what is off, from `tools.json` and that list. No page in it: `tools.test.ts` runs it |
| `main.ts` | draws it |
| `home.css` | where things stand. It takes in `look.css`, which `npm run look` makes |
| `privacy.html`, `app.css` | the page about privacy and its places |

- **Off** is a line with no address: no ground, no sign, quiet words at 4.5:1 or more, and the word "later". For a screen reader it is a link or a button that is not available.
- **Two notices** in hikiteOS, each with an X (Pedro, 29 December 2026): the line "Free, no account ..." from the start, and the last file, only after one was opened. A closed line stays closed on that device; a closed file comes back with a newer one. Ruling: in the home of create the filled field still says "Go on with ..." after the X, for it is the action of that home and no notice. The homes of the three parts show the last file on a desk only. The link to the page about privacy goes with the closed line, and then stands at the end of the bar; it stands in the three homes too.
- **The doors:** on a phone the part `doors` of armory. On a desk all are open, which that part does not do: `main.ts` gives the pressed one room and each neighbour the room of its own name.
- **From home to home** the new page slides over the old one, and going back the old one slides away (`@view-transition`). A browser without it changes the page at once.
- The approved pages: `design/tries/os-colour/`, `design/tries/file-first/`. The same size of window, beside the built ones: `front/pictures/homes-*.jpg`.
