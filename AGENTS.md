## How work runs here (router, from the vault system/pipeline/router.md)
1. Read `.agent/profile.toml`, then `docs/NEXT.md`. Pedro's `Notes:` line and carried items come first.
2. Before you start, say in one line where the task should run (`system/pipeline/places.md` in the vault). If it can run cheaper with the same quality, say so and give the line to paste there.
3. Class the request: type `code`, `text` or `data` (default: the profile's `type`); size `trivial`, `row`, `bundle` or `product`.
4. Say in one line which stages will run. The list is in the vault's `system/pipeline/manifest.toml`: the type's stages, less the ones its size drops.
5. Open a stage file (`system/pipeline/stages/<stage>.md` in the vault) only when that stage starts. Do not read them all.
6. Ask one question only when the type is unclear. Otherwise decide and write one `Ruling:` line.
7. No "done" without fresh output of the profile's commands. Agents never run `commands.full`.
8. End each session: write `docs/NEXT.md` in the hand-off shape of `stages/record.md`. Every hand-off names the next step, its place and its model.
9. All text for Pedro follows the Minto Pyramid Principle: the main point first, then at most three points that do not overlap, then the proof under each.

The process is defined in the vault, `system/pipeline/`. This repo holds only what is special to it.

# hikite — rules of this repo

Free tools for files, in the browser.

The text above this heading belongs to the shared process (toolkit `template/`). The vault is the private repo with that process: a session that needs a stage file has it attached. Write this product's own rules below; an update keeps them.

## What stands where
| Folder | What |
|---|---|
| `converter/<id>/`, `editor/<id>/` | one tool, whole: page, code, tests, samples. The first one, to look at: `converter/pictures/` |
| `create/<id>/` | the address of an app in another repo. No code of the app: at most the theme of hikite for it, as `create/escape/` |
| `kit/` | what all tools share: `tool.json` and its check, the bar with its menu, the result page, the fonts, and the list of what is planned (`kit/README.md`) |
| `front/` | the look as a theme of armory, its few own rules, and a page of its parts to press (`front/README.md`) |
| `index.html`, `converter.html`, `editor.html`, `create.html`, `src/` | hikiteOS and the three homes. They know no tool by name; what is planned stands in one list, `kit/planned.ts` (`src/README.md`) |
| `lib/` | parts from armory, with a lock. Never edit them |
| `tools/` | the scripts of the build. Not the tools of people |

**To work on one tool, read three things:** this file, `kit/README.md` and the folder of that tool. No more.

## Add a tool
1. Make `converter/<id>/` or `editor/<id>/` with `tool.json`, `index.html`, `main.ts` and a test, `<name>.test.ts`, with a small real sample file in `samples/`. Tests of the built page in the browser: `<id>.page.mjs`, found by `tests/page.spec.mjs`. A converter has `pairs.test.ts` too: its `tool.json` says the pairs that its code does, for each pair gets a page.
2. The page has the mark `tdm-reservation` in its head and the bar of all pages, with its menu and the link to privacy: one line, `<!-- bar ... -->` (`kit/README.md`).
3. Its markup is that of armory (`data-part`, `lib/<part>.json`), and it links `./look.css`. `npm run look` makes that file from the parts that the page names. No colour and no font stands in a tool: names `--a-...` (`front/README.md`).
4. It imports from its own folder, `kit/` and `lib/` only. An engine comes with the first use (`await import`), never with the page. It stands in a folder of its own that `load` names.
5. Look inside each engine for its licence before it comes in: a package can say MIT and hold LGPL. AGPL never comes into this repo.
6. The build writes the tags of a link into its page, from its title and its description (`tools/share.mjs`), with its one address for search machines, and puts the page into `sitemap.xml`. The site is open to search machines (Pedro, 30 December 2026).
7. A line in `docs/CHANGELOG.md`. You change no other tool, no home and no list: its `tool.json` turns it on (`kit/README.md`).
8. A new converter is then found in the home of the converter and by the search, with no change of a number in `tests/page.spec.mjs`. It does not come onto the converter door of hikiteOS: that door is one list, `LINES.converter` in `kit/planned.ts`, after the approved picture.

## Stack
TypeScript, Vite, no framework. Types only (`erasableSyntaxOnly`): no `enum`, no `namespace`. npm, no workspaces.
- `tools/site.mjs` builds the home and then each tool by itself into `dist/<id>/`. `tools/build.mjs` of the template is not used.
- How to take a part of armory: `template/README.md` in `apcanario/toolkit`, "A new app".

## Commands
- `npm run dev`: the home while you work (its list needs a build: `npm run serve`).
- `npx vite converter/<id> --config vite.config.ts`: one tool while you work. The config puts the bar in; the search and the recent files are empty there, for they read the list of the build.
- `npm run look`: the look of each page, made again after a change of `front/`, of `lib/` or of the parts in a page. `npm test` says when one is old.
- `npm run check`: types, tests, build, and the rule pack on the built home.
- `npm run apps`: the apps of create in the look of hikite, into `.apps/`; `npm run page-create` tests them (`create/escape/README.md`).
- `sh scripts/guard/verify.sh`: what the check `gate` runs on a pull request.

## Keep it tidy (Pedro, 28 December 2026: "clean, tidy, and up to date with everything on the changelog, backlog, ideas, etc.")
In the same pull request as the change, each time:
- **Changelog:** one line in `docs/CHANGELOG.md`.
- **Backlog:** the item is done or its text is right again; a new find is a new item (`python3 .agent/board.py add`), then `view` and `check`.
- **An idea,** of Pedro or of an agent: an item with `--state inbox`. It is never lost, and nobody builds it before it is `ready`.
- **Next:** `docs/NEXT.md` names one next step.
- **README** of each folder that changed what it does.
- **Worth telling:** one dated line in `portfolio/notes.md`. The whole story is private, in the vault. This repo becomes public with its history: no raw chat, no employer, no contract.
- A decision that is costly to undo: a page in `docs/decisions/`.

## Product rules
- Files never leave the device. No account, no counter, no call to another address.
- A tool never writes over the original. It checks its result before it says "done", and says what is lost before the work starts.
- All names in small letters: hikite converter, hikite editor, hikite create. Only hikiteOS has capitals.
- Tools are built now, beside the armory slices. Pedro, 29 December 2026: "Let's have the first converter and the baseline app built and more of armory done". It takes the place of his rule of 28 December, to wait for the slices.
