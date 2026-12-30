---
id: 313-a-change-of-only-gate-toml-runs-no-test
type: code
size: S
state: ready
blocked_by: []
touches:
needs_pedro: yes
place: C-cloud
model:
done_when: a pull request that changes only .agent/gate.toml runs the unit tests
claim:
---

# A change of only gate.toml runs no test

Found in HK-64 by the review. In `.agent/gate.toml`, `docs` has `.agent/**`, so a pull request that changes only that file plans no test. If somebody takes `page-create` out of `parts` there, `tests/parts.test.mjs` would be red but does not run, and 17 tests are out of the gate until the next change of code. What holds today: the file needs the label guard-change, so Pedro sees each change of it. The repair: name the files of `.agent/` that are docs, and put `.agent/gate.toml` in `force`; `force` alone does not help, for `docs` wins.

## For Pedro
Device: phone or computer.
App: GitHub, the pull request with this change.
Button: the label guard-change.
Paste: nothing.
You see: the check guard turns green.
Minutes: 2
