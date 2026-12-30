# The numbers of the case, each with its proof

Counted on 30 December 2026, 14:50 to 15:00 UTC, on https://hikite.org/ and on `main` at 89e7b32. Run the commands in the root of the repo, after `npm ci`. Not published.

**Speed**
- **32 h 38 min from the first words to a first tool online.** First words: `portfolio/notes.md`, 13:52. The first deploy that was not skipped, of c733417, ended on 29 December at 22:30:05 UTC, with one tool, `pictures`.
- **The code had a place by a quarter past nine:** 2026-12-28T21:12:28Z.
- **Fourteen tools around seven in the morning:** the deploy of c0f356f ended on 30 December at 07:00:36 UTC, with 14 tools.
- **Ten tests, ten sets of icons, within the hour:** `portfolio/notes.md`, 28 December 15:47, 29 December 00:36 to 01:33. That is 57 min; from the refusal it was 31 min, by the private record.

```sh
runs='repos/apcanario/hikite/actions/workflows/pages.yml/runs?per_page=100'
gh api "$runs" -q '.workflow_runs[] | select(.head_sha | startswith("c733417") or startswith("c0f356f")) | [.head_sha, .updated_at, .id] | @tsv'
gh api repos/apcanario/hikite/actions/runs/<id>/jobs -q '.jobs[] | [.name, .conclusion, .completed_at] | @tsv'
git ls-tree -r --name-only c733417 | grep -E '^(converter|editor)/[^/]+/tool.json'
git ls-tree -r --name-only c0f356f | grep -cE '^(converter|editor)/[^/]+/tool.json'
gh api repos/apcanario/hikite -q .created_at
```

**Breadth**
- **14 tools, six creative apps:** converter 13, editor 1, create 6.
- **77 pairs, each with its page:** 77 in the build, and each of the 77 addresses gives 200.

```sh
curl -s https://hikite.org/tools.json | python3 -c "import json,sys,collections; print(collections.Counter(t['part'] for t in json.load(sys.stdin)))"
npm run build && find dist -mindepth 3 -name index.html | wc -l
```

**One system**
- **Three tools, nothing saved in between:** in a browser on https://hikite.org/: `converter/pictures/samples/tiles.heic` (a drawing in the format of an iPhone) to JPEG, "Turn it into a PDF", "Make one PDF", "Fill it in". The PDF stands open in the form tool, with no download.
- **One app, two looks:** `package.json` takes `esc` at 993b20d; in esc, `git diff --stat 993b20d origin/main` names two texts for agents and no code. Both addresses open and play.
- **All six creative apps take parts from armory:** `lib/lock.json` (`src/lib/lock.json` in groovebox and rstr) in esc, fnt, groovebox, rdr, rstr and vdo, and here. Each names `apcanario/toolkit`, `ui/lib`, from which armory is made.

**Free and local**
- **0 files sent away:** the same browser, all 14 tools, one sample each, from the file to Save, with each request written down. Only GET, none with data, none to another host.
- **A tool that was used once works without a network:** the same 14, the network off, the page loaded again. 14 of 14 save a file of the same size. A second agent did it again behind a proxy that refused every connection: 14 of 14.
- **A form is filled in and signed:** `fields.pdf` with a name in a field, `lines.pdf` with a drawn signature, both saved.
- **Free, no account:** `src/privacy.html` and `docs/idea.md`, 9; no page asks for a name or a password.

## Live, each address opened on that day
https://hikite.org/ with its three homes and 14 tools, https://hikite.org/escape/, and the six apps at https://apcanario.github.io/ (esc, fnt, groovebox, rdr, rstr, vdo): all 200 and with no error on the page. `later` stands on hikite.org beside what is not there, and the case names none of it but EPS (item 12), under what is next.

## His yes
Pedro, 30 December 2026, 15:16 UTC: "Case study good to go". It holds for all 16 texts, word for word: `why`, the quote in `case.md` ("I will never ask money from you to use, and I will never want you to send over stuff to me", 28 December 2026, 19:44, `portfolio/notes.md`) and all others of `case.toml` and `case.md`.

## Before it can be on the site
The portfolio does not know `hikite` yet: a `[[source]]` in its `sources.toml`. This repo is private, so its folder is copied to `content/hikite/` with `private = true` and `local = true` (`docs/CONTRACT.md` there, "A private project"), or it waits until the repo is public (item 26). A ledger is not in this folder, for it would carry his quotes out.
