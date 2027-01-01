# src: hikiteOS and the three homes

| File | What |
|---|---|
| `../index.html`, `../converter.html`, `../editor.html`, `../create.html` | the four pages: the doors, the filled field, the note of the first visit, the words. The bar with the menu comes from `kit/`, by one line in the page |
| `main.ts` | draws it. What is on and what is off comes from `kit/shown.ts`, and what is planned from `kit/planned.ts` |
| `home.css` | where things stand. It takes in `look.css`, which `npm run look` makes |
| `privacy.html`, `../info.html`, `app.css` | the page about privacy, the page info, and their places. `tools/licences.mjs` puts each licence into info at the build, whole: a new engine with its `LICENSE-<name>.txt` stands there by itself |

- **Off** is a line with no address: no ground, no sign, quiet words at 4.5:1 or more, and the word "later". For a screen reader it is a link or a button that is not available.
- **No notice stands in a home** (Pedro, 29 December 2026): the panels have the whole width, and below them is one low row with the filled field. A message about what a person just did ("hikite cannot read this file yet") is a plate over the panels, with an X.
- **What a file becomes:** "Open a file" and "Choose a file" take each file and then ask when two tools take it, or when a tool packs any file (`packs`, `kit/README.md`): a sheet with the name of the file, one line for each tool, and one line for each way to pack. A format that is pressed asks when two tools take that format. Each choice opens its own tool. With one tool and no pack, the file goes to it, or a plate says that hikite cannot read it.
- **The bar and the menu** are those of all pages (`kit/README.md`). The X of a recent file takes it off the list, and then "Go on with ..." in create does not name it either.
- **The converter door of hikiteOS** holds the lines of the approved picture that have a finished tool, and "All formats" (`LINES.converter` in `kit/planned.ts`). A new tool does not come onto it: it stands in the home of the converter, under its formats or in a line of its own.
- **The last line of each door of hikiteOS** ("All formats") is bold. The size of a name of a door: `kit/title.ts`.
- **The note of the first visit** (`#note`) stands in the place of the filled field in the home that is opened first, and dims nothing. Closed by its X or Escape, or left by its link, it never comes again on that device (`free` in `hikite.closed`). The four pages hold the same markup of it: change it in all.
- **The doors of hikiteOS** start closed (`closable` in `main.ts`): beside them is the room of the logo, which stands in `../index.html`. The part `doors` of armory keeps one open, so here the app draws the state (`data-controlled`) and the part only moves the focus with the arrows. `/#converter`, `/#editor` and `/#create` open a door. The drawing: `design/tries/closed/`.
- **The doors of the converter and the editor** (`doorsOf`): on a phone the part `doors` of armory, one open. On a desk all are open, which that part does not do: `main.ts` gives the pressed one room and each neighbour the room of its own name.
- **From home to home** the new page slides over the old one, and going back the old one slides away (`@view-transition`). A browser without it changes the page at once.
- **The logo is Half** (Pedro, 30 December 2026). The one in hikiteOS is made from `../public/icon.svg` at the build (`tools/logo.mjs`): no second drawing. The files in `../public/`: `icon.svg`, `favicon.ico`, `apple-touch-icon.png` and three PNG files, one of them with room for a round mask. The drawing and the script that makes all sizes are private, in the vault. Do not run `npm run icons`: it comes from the template and writes over two of the approved files. A tool keeps its own small icon in the tab, in the colour of its section.
- **What a link shows** in a chat: `../public/link*.png` and the title and description of the page. `tools/share.mjs` writes the tags into each page at the build. The titles, descriptions and pictures are approved: `tests/share.test.mjs` has the words.
- The approved pages: `design/tries/os-colour/`, `design/tries/file-first/`. The same size of window, beside the built ones: `front/pictures/homes-*.jpg`.
