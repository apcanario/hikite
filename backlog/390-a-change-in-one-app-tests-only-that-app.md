---
id: 390-a-change-in-one-app-tests-only-that-app
type: code
size: M
state: ready
blocked_by: []
touches: .agent/gate.toml, .github/workflows/full-nightly.yml, .agent/profile.toml, tests/
needs_pedro: the label guard-change on the pull request; the check guard must be in the ruleset first (26)
place: C-cloud
model:
done_when: a change in one tool or app is green in under 5 minutes, a change of shared code runs a short check of each, the whole set runs each night, and the report shows for the last 30 merges and the known faults what the new choice runs and finds
claim:
---

# The checks fit the change: one app, shared code, and the whole set each night

Today `parts` and `force` in `.agent/gate.toml` start the tests of all tools and all apps at each change. Three parts, one pull request:

1. **A change in one tool or app** (`converter/<id>/`, `editor/<id>/`, `create/<id>/`) runs the tests of that one, and the basic ones of the site.
2. **A change of shared code** (`kit/`, `lib/`, `front/`, `src/`) runs a short check of each tool and app: it opens, does its one main thing, and passes the rules of the page. Not all tests of each.
3. **The whole set runs each night,** and a red night opens an issue or is seen in the morning. `python3 node_modules/toolkit/template/tasks.py nightly` writes the file (before: item 02).

**Show it, do not say it:** for the last 30 merges, the tests and seconds before and after. For each fault that a page test found since 26 December 2026: does the new choice find it at the change, or only at night? One that it finds only at night is named.

**The price, said to Pedro on 2 January 2027:** a rare fault of shared code can show up the next morning and not before the merge. More machines (103) come after this, and only if a change still takes over 5 minutes.

## For Pedro
Device: phone or computer.
App: GitHub, the pull request of this item.
Button: Labels, then guard-change. No edit and no merge.
Paste: nothing.
You see: the check guard turns green.
Minutes: 1
