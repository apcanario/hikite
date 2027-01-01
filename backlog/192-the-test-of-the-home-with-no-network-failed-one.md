---
id: 192-the-test-of-the-home-with-no-network-failed-one
type: code
size: S
state: dropped
blocked_by: []
touches:
needs_pedro:
place:
model:
done_when:
claim:
closed: 2027-01-01
---

# The test of the home with no network failed one time in a full run

HK-10, 30 December 2026: tests/page.spec.mjs, 'desk, dark: each file is in the build, and a reload with no network gives the same page' failed at 'with no network' in one full run of 243. It passed in 32 runs alone and in the next full run. The cause is not known: the list of the requests was not kept.

Dropped: the same test as the first one of 311, which has the likely cause and now this run too.
