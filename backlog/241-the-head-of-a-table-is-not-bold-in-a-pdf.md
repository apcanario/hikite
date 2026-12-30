---
id: 241-the-head-of-a-table-is-not-bold-in-a-pdf
type: code
size: S
state: inbox
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model:
done_when: the words of a head row are bold in a PDF of DOCX, HTML and Markdown
claim:
---

# The head of a table is not bold in a PDF

Found in HK-15 by eye. `kit/pdf-write.ts` sets bold on the cell, and each word sets its own over it. Both document tools have it.
