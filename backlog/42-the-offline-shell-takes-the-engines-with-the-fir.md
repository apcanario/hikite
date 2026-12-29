---
id: 42-the-offline-shell-takes-the-engines-with-the-fir
type: code
size: S
state: done
blocked_by: []
touches: tools/site.mjs, tools/sw.js
needs_pedro:
place: C-cloud
model:
done_when: an engine that tool.json names in load is kept for offline when it is first used, and a first visit does not fetch it
claim:
closed: 2026-12-29
---

# The offline shell takes the engines with the first visit

Found with the first converter (item 06). The page itself never asks for libwebp, but tools/site.mjs puts each file of a tool into the list of its shell, so the first visit fetches 320 kB for the offline store. Small here; for HEIC, PDF or DOCX it is megabytes.
