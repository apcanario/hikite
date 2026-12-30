---
id: 232-a-very-thin-svg-picture-loses-its-shape
type: code
size: S
state: inbox
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model:
done_when: a drawing that is far wider than high, or far higher than wide, comes out in its own shape, or the page says why not
claim:
---

# A very thin SVG picture loses its shape

`dots()` in `converter/svg/file.ts` keeps each side at 1 dot or more and at 8,192 or less. A drawing of 1,000,000 to 1 then gets another shape than it has, with no word about it. Found by the review of HK-11.
