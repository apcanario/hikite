# hikite

Free tools for files, in the browser. No account, and your files never leave your device.

| Part | What | Where |
|---|---|---|
| hikite converter | one file format into another | `converter/` |
| hikite editor | fill in and sign a PDF first, then documents | `editor/` |
| hikite create | video, groove, escape, poster, chords, fonts | six repos of their own; themes in `create/`, and the look of hikite for all six |
| hikiteOS | all of it in one place | `index.html`, `src/` |

Today: hikiteOS and the homes of converter, editor and create, with all that is planned. The six apps of create are on. Thirteen converters are in: pictures, PSD, SVG, many pictures to PDF, PDF to pictures, PDF to text, join and split a PDF, Word, PowerPoint, Markdown and HTML, books, tables, and archives. The first editor is in: fill in and sign a PDF. The rest says "later" until its tool is in. Below that, the look as a theme of armory (`front/`), and the checks that keep one tool from changing another.

The address: https://hikite.org/. The old one, https://apcanario.github.io/hikite/, leads there. Each merge into `main` publishes there, but not one that changes only files in the list `paths-ignore` of `.github/workflows/pages.yml`. The site is open to search machines since 30 December 2026, and the repo is public since that day.

How it is built: `AGENTS.md`. Why like this: `docs/decisions/`. What is next: `docs/NEXT.md`.
Licence: MIT, for the code. The design, the icons, the words and the name are not in it: all rights reserved (`src/privacy.html`). Copies in `lib/` come from `apcanario/toolkit`, MIT.

Before this is published, a person checks that each sentence of the page about privacy (`src/privacy.html`) is true here: accounts, analytics, crash reports, what a server sees. The same again with each change that touches one of these. A sentence that is not true: ask the owner, for the words are the owner's.
