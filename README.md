# hikite

Free tools for files, in the browser. No account, and your files never leave your device.

| Part | What | Where |
|---|---|---|
| hikite converter | one file format into another | `converter/` |
| hikite editor | fill in and sign a PDF first, then documents | `editor/` |
| hikite create | video, groove, escape, poster, chords, fonts | six repos of their own; addresses in `create/` |
| hikiteOS | all of it in one place, at the end | `src/` |

Today this is the foundation: a home that lists what is there, the look as a theme of armory (`front/`), and the checks that keep one tool from changing another. No converter is in it yet.

How it is built: `AGENTS.md`. Why like this: `docs/decisions/`. What is next: `docs/NEXT.md`.
Licence: MIT, for the code. The design, the icons, the words and the name are not in it: all rights reserved (`src/privacy.html`). Copies in `lib/` come from `apcanario/toolkit`, MIT.

Before this is published, a person checks that each sentence of the page about privacy (`src/privacy.html`) is true here: accounts, analytics, crash reports, what a server sees. The same again with each change that touches one of these. A sentence that is not true: ask the owner, for the words are the owner's.
