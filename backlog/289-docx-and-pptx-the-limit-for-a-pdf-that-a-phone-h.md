---
id: 289-docx-and-pptx-the-limit-for-a-pdf-that-a-phone-h
type: code
size: S
state: inbox
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model:
done_when: the tools of DOCX and PPTX refuse a PDF that a phone cannot hold, as the tool of Markdown does
claim:
---

# DOCX and PPTX: the limit for a PDF that a phone holds

HK-15 measured it: converter/markdown/read.ts, weight and PDF_MOST. About 0.6 MB of memory for 1,000 letters. The other tools on kit/pdf-write.ts have no such limit, and their time limit was not looked at.
