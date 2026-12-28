# Plan: move a create app into this repo, when and if

Not decided, not started. The apps stay in their own repos until a trigger below is true. This page is here so that the move is a job of a day and not a surprise.

## When
One of these, counted and not felt:
- The form in which files pass between tools changes more than twice in three months.
- The same repair goes into three apps or more, two months in a row.
- An agent needs two of these repos open for most jobs on one app.

Not a reason: tidiness, or the number of repos.

## How, one app at a time
1. Take the smallest app first (chords, repo `rdr`). One app live for two weeks before the next one.
2. In a fresh clone of the app: `git filter-repo --to-subdirectory-filter apps/<id>`. Then merge it here with `--allow-unrelated-histories`. Not `git subtree add`: with that, the history of each file is lost to `git log`.
3. The app keeps its own `package.json`, lock, build and tests in `apps/<id>/`. Nothing is rewritten in the same step.
4. The gate of this repo learns to run the tests of the app when its folder changes. Without this step the check is green while the app is broken.
5. Build here and in the old repo, and compare: the files must be the same, byte for byte.
6. **The old repo stays and publishes at the old address.** It builds from this repo. So links, saved work and the installed app go on.
7. The old repo gets one line at the top of its README: work on it here.
8. Way back: for two weeks the old repo can publish its own last version again.

## What never changes
Repo names, addresses, storage names, Android ids and signing keys.

## Rehearsal, 28 December 2026, on a throwaway copy, with chords
| Asked | Found |
|---|---|
| Does the app build in here as before? | Yes: 43 files, the same byte for byte |
| Do its own tests pass in here? | `npm test`: yes. The slower tests in a browser were not run |
| Does this repo stay green? | Yes, but for the missing line in the changelog. It did not run the tests of the app (step 4) |
| Is the history kept? | `main.js`: 18 commits in its repo, 18 with `git filter-repo`, 1 with `git subtree` |
| How much larger? | The history of this repo went from 0.6 MB to 21 MB |

Not rehearsed: step 6, Android, a larger app.

## To be ready, a little at a time
- Do no move work now. When an app is changed for another reason, do not add a new way of its own: use the shared parts, the shared checks, npm.
- A new storage name in an app is written in its README on the same day.
- Before the first real move: rehearse step 6, the largest app, and Android: the same package name and signing key, and an update over the installed app.
