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

The form is in kit/README.md. Since hikite stands at https://hikite.org/ and poster at https://apcanario.github.io/rstr/ (DM-2), the storage of the browser cannot pass the file: it belongs to one address. First choose another way, for example a window that is opened and gets the file by `postMessage`, with a check of the sender. `kit/steps.ts` shows no app at another address until then, and its test says so. It needs a change in the repo rstr as well. This is the picture of the case study: convert, make, and back again.
