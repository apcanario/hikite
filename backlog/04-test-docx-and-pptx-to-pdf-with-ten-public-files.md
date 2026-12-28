---
id: 04-test-docx-and-pptx-to-pdf-with-ten-public-files
type: code
size: M
state: done
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model:
done_when: docs/decisions/0002 says pass or fail for DOCX and for PPTX, with the ten files named
claim:
closed: 2026-12-28
---

# Test DOCX and PPTX to PDF with ten public files

The riskiest part (docs/idea.md, 7). Light engines, no LibreOffice. A test, no tool: nothing goes into converter/. Pass: in 8 of 10 all text and all pictures are there, in the right order, and nothing hangs.
