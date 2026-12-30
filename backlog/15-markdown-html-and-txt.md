---
id: 15-markdown-html-and-txt
type: code
size: S
state: done
blocked_by: [13-docx-out-pdf-html-markdown-txt-epub]
touches:
needs_pedro:
place: C-cloud
model:
done_when: Markdown and HTML give each other, PDF, DOCX, EPUB and TXT
claim:
closed: 2026-12-30
---

# Markdown, HTML and TXT

The same PDF writer as DOCX. HTML from a stranger is shown with no script.

HK-15 (30 December 2026): `converter/markdown/`. One reader of HTML for both formats (parse5, after markdown-it for Markdown); the writers of 13 are in `kit/` now (`doc-write.ts`, `doc-check.ts`, `doc-picture.ts`). The DOCX writer is in the folder of the tool. Real texts: two READMEs, two pages of MIT packages (a saved page of Wikipedia was tried by hand, outside the repo), two pages of LibreOffice. No file of Microsoft Word, no phone, no Safari. What is left: 240 to 243.

After a blind review (HK-15, 30 December 2026): the repairs are in `converter/markdown/review.test.ts`, one test for each finding. Left: 285 to 289.
