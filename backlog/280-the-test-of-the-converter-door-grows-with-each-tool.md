---
id: 280-the-test-of-the-converter-door-grows-with-each-tool
type: code
size: S
state: inbox
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model:
done_when: one more tool adds no time to a single test of the converter door, and each tool is still found
claim:
---

# The test of the converter door searches for each tool, so it grows with each one

Seen in HK-53: `tests/page.spec.mjs`, "the door of the converter in hikiteOS", types each tool of the converter into the search, and picks each format, in one test: 9.7 s of 30 on a machine of four cores with 11 converters. The tests of all tools run in groups of four since HK-53 (`inGroups`); this one does not yet.
