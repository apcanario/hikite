---
id: 312-a-test-says-when-the-parts-of-page-are-not-the-l
type: code
size: S
state: done
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model:
done_when: npm test or the gate is red when a page test is in no part of package.json, in two parts, or when a part is not in gate.toml
claim:
closed: 2026-12-30
---

# A test says when the parts of page are not the list of page

Found in HK-64 by the review. The gate will run the parts `page-*` in the place of `page` (103). A test that is in no part then goes out of the gate with no sign: the lines of 103 had lost the 17 tests of escape in this way. `playwright test --list` with the filters of each script gives the lists in about 10 s, but it needs `dist/`, which the unit tests do not have.
