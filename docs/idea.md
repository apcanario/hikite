# hikite: the idea

The short form. The whole one, with the reasons and the record, is in the vault: `projects/tool-os.md`.

## 1. Idea in one sentence
A free place in the browser where you convert a file, edit it right away and make something with it, with no upload and no account.

## 2. Problem, and who has it
People who need a small tool once. Today it stands behind a pay wall, an account or a limit, on sites that take the file away.

## 3. Why now, why me
Six creative apps exist and pass work to each other. This is first a portfolio piece: one designer builds a whole family of products with AI.

## 4. Smallest version worth shipping
Four parts: hikite converter, hikite editor, hikite create, and at the end hikiteOS. First version:

| From | To |
|---|---|
| JPEG, PNG, WebP, TIFF, BMP | each other, PDF |
| HEIC | JPEG, PNG, WebP, TIFF, BMP, PDF |
| PSD | JPEG, PNG, WebP, TIFF, BMP, PDF, each layer as PNG |
| SVG | PNG, JPEG, WebP, PDF, EPS |
| EPS | SVG, PDF, PNG, JPEG, WebP |
| AI | SVG, EPS, PDF, PNG, JPEG, WebP |
| PDF | JPEG, PNG, WebP, SVG, EPS; text only: DOCX, TXT, Markdown |
| DOCX | PDF, HTML, Markdown, TXT, EPUB |
| PPTX | PDF, HTML, Markdown, TXT |
| Markdown, HTML | each other, PDF, DOCX, EPUB, TXT |
| EPUB, MOBI | PDF, HTML, Markdown, TXT; MOBI also EPUB |
| XLSX | CSV, HTML, Markdown |
| CSV | XLSX, HTML, Markdown |
| any files | ZIP, 7z |
| ZIP, 7z, RAR | opened, or as ZIP or 7z |

And one editor: fill in and sign a PDF, with join, split, order and turn.

## 5. Out of scope
Later: documents, spreadsheets, slides, pictures, vectors; sound, video and fonts at the end. Never needed: an account.

## 6. Appetite
Proposed, not answered: 24 sessions. The date is set when the armory slices are done.

## 7. Riskiest assumption, and the cheapest test of it
Was: DOCX and PPTX to PDF on the device. Tested on 28 December 2026: `docs/decisions/0002-docx-and-pptx-to-pdf.md`. Now: that a person finds the next step on the result page (item 07) and signs a form on a phone with no help.

## 8. Kill criterion
Proposed, not answered: at the limit of heading 6, what passes its test goes live and the rest is left out.

## 9. Locked
Free, no account, no upload. A tool never writes over the original, checks its result, and works with no network once it was used. MIT; the AGPL part apart. Built with the parts of armory.

## 10. Rejected
Tools for companies. YouTube to MP3. PDF to Word with its layout.

## 11. Open questions
None.

## 12. Status
The foundation was ordered on 28 December 2026. The first converter was built on 29 December 2026, on Pedro's word, beside the armory slices. On 1 January 2027 14 tools and the six apps of create are at https://hikite.org/.
