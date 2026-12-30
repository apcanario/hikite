---
id: 321-7z-more-than-one-processor-for-a-large-one
type: code
size: S
state: inbox
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model:
done_when:
claim:
---

# 7Z: more than one processor for a large one

Found by HK-56. A 7Z is packed by one worker: see converter/zip/README.md for the speed. Its blocks do not know each other, so two or more workers can pack them side by side, with 65 MB of memory for each.
