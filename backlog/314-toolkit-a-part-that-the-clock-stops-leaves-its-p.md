---
id: 314-toolkit-a-part-that-the-clock-stops-leaves-its-p
type: code
size: S
state: ready
blocked_by: []
touches:
needs_pedro:
place:
model:
done_when: after a part is stopped by the clock, no process of it is left when the next part starts
claim:
---

# Toolkit: a part that the clock stops leaves its processes

Found in HK-64 by the review, from reading `.agent/gate.py` (about line 398), not tried. When the clock stops a part, only `release.py` is stopped, not npm, Playwright and Chromium under it. They can still work while the next part builds `dist/` again, so later parts can be red with no fault of their own. The gate is red already then, so nothing false gets in. The file comes from apcanario/toolkit: the repair is there.
