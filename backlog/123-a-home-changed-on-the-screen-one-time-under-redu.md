---
id: 123-a-home-changed-on-the-screen-one-time-under-redu
type: code
size: S
state: inbox
blocked_by: []
touches: tests/page.spec.mjs, create.html
needs_pedro:
place: C-cloud
model:
done_when: the cause is known, and the rule pack on /create.html is green 30 times on the machine of the check gate
claim:
---

# A home changed on the screen one time under reduced motion

Found in HK-24. In one run of the check gate (29 December 2026, commit d548863) the rule pack said for /create.html, light: "the screen changed between two screenshots 600 ms apart under reduced motion". HK-24 changes nothing in that page. Here it did not come again: 12 of 12 runs of the test, and 27 of 27 pairs of pictures, also with the processor 15 times slower. The page draws itself from `tools.js` since HK-09. Keep the two pictures when it is red, for without them nobody sees what moved.
