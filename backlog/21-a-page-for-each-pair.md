---
id: 21-a-page-for-each-pair
type: code
size: S
state: done
blocked_by: [07-the-result-page]
touches:
needs_pedro:
place: C-cloud
model:
done_when: "HEIC to JPG" and every other pair has its own title, line and address, made from tool.json
claim:
closed: 2026-12-30
---

# A page for each pair

People look for the task and not for the suite. No page is written by hand.

Built in HK-21: `pairs()` in `kit/shown.ts` says which pairs there are, `tools/pairs.mjs` writes `<tool>/<from>-to-<to>/index.html` from the built page of the tool, and `kit/pair.ts` gets the tool ready. How it works: `kit/README.md`, "A page for each pair".
