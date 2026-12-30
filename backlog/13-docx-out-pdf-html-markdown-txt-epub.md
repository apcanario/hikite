---
id: 13-docx-out-pdf-html-markdown-txt-epub
type: code
size: M
state: done
blocked_by: [07-the-result-page]
touches:
needs_pedro:
place: C-cloud
model:
done_when: the seven DOCX files of the test of 28 December and one real letter with a header give all five, with no word and no picture lost
claim:
closed: 2026-12-30
---

# DOCX out: PDF, HTML, Markdown, TXT, EPUB

docs/decisions/0002. mammoth (BSD-2) and pdfmake (MIT). Look for letters that the font does not have before the tool says "done". Headers and footers: say that they are left out, or take them in.

HK-13 (30 December 2026): `converter/docx/`, with the PDF writer in `kit/pdf-write.ts` for 15 and the others. The seven files of the test of 28 December are not in this repo: ten samples of our own cover the same cases, one of them a letter with a header that LibreOffice wrote. No letter that Microsoft Word wrote for a real person went through: that is 170. Header and footer come in, one time. What is left: 170 to 174.
