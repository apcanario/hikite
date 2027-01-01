---
id: 122-a-test-of-the-converter-misses-a-short-state-whe
type: code
size: S
state: inbox
blocked_by: []
touches: converter/pictures/pictures.page.mjs
needs_pedro:
place: C-cloud
model:
done_when: the test passes 20 times beside three other parts of the suite
claim:
---

# A test of the converter misses a short state when the machine is busy

Found in HK-24. "while a new file is read nothing can be done with the old one, and Stop does not bring it back" was red one time while four parts of the suite ran beside each other: the state "working" was over before the test looked. Alone it passes 6 of 6. One more time on 30 December, with HK-08 in main, again beside three other parts.

State on 1 January 2027: the test has the tag `@alone` now and runs with one worker, after the others. That it stays green was not shown: no 20 runs were made.
