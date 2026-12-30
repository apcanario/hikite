---
id: 102-a-door-slides-by-itself-in-some-loads-and-its-te
type: code
size: S
state: done
blocked_by: []
touches:
needs_pedro:
place:
model:
done_when: the test waits for the slide of the load, or that slide does not come, and 60 runs in a row are green
claim:
closed: 2026-12-30
---

# A door slides by itself in some loads, and its test is red by chance

Found by HK-44: "a door slides as DESIGN.md says" (tests/page.spec.mjs) was red one time in the whole suite, with 676.67 ms and not 680, and green in 8 runs alone and in 40 on the commit before.

The cause, shown on 4d9c011: in some loads (2 of 60) `front/example/` slides its doors by itself, when the style is drawn before the code has set the open door. A press just before that slide ends turns it round, and Chromium then makes the new slide a little shorter (679.4 ms was measured). A person sees nothing of the difference, but may see the slide at the load. Look also if the homes do it.
