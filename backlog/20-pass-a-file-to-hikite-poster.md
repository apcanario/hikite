---
id: 20-pass-a-file-to-hikite-poster
type: code
size: M
state: ready
blocked_by: [07-the-result-page]
touches:
needs_pedro:
place: C-cloud
model:
done_when: a converted picture opens on a poster of rstr with no save by hand, and comes back as PNG or PDF
claim:
---

# Pass a file to hikite poster

The form is in kit/README.md. Since HK-42.1 poster stands at https://hikite.org/poster/ too, so the storage of the browser can pass the file as it does between the tools; no other way is needed. What is missing: `create/poster/tool.json` has no `takes`, and poster does not ask `passed()` (kit/pass.ts). It may need a change in the repo rstr as well. This is the picture of the case study: convert, make, and back again.
