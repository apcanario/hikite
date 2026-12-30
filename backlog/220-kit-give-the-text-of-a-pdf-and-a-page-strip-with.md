---
id: 220-kit-give-the-text-of-a-pdf-and-a-page-strip-with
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

# kit: give the text of a PDF, and a page strip with no turn buttons

Found in HK-17. `kit/pdf-read.ts` draws pages and gives no text, so `converter/pdf-to-text/read.ts` opens the file a second time with the same engine: twice the memory, and the loader of the maps of letters stands twice. `kit/pages.ts` has no way to leave out the two turn buttons, so the tool hides them in its own `app.css`.
