# docx
A Word document (DOCX) becomes a PDF, HTML, Markdown, plain text or a book (EPUB). The screens are those of `converter/pictures/`.

| File | What |
|---|---|
| `read.ts` | opens the DOCX and gives a text of `kit/doc.ts` and the facts of what is lost. mammoth reads; before it, the parts that it would leave out with no word are put in a form that it knows |
| `kit/doc-picture.ts` | opens each picture. JPEG and PNG go on as they are, a JPEG without its notes (date, place, camera); GIF, BMP and WebP become PNG |
| `kit/doc-write.ts` | HTML, Markdown, plain text, EPUB. The PDF: `kit/pdf-write.ts` |
| `kit/doc-check.ts` | opens the new file by another reader: all letters must be there, and all pictures. If not, it is not kept |
| `work.ts` | the worker. It holds the document between the reading and the work |
| `words.ts` | what a person reads |
| `mammoth/` | mammoth 1.13.1 (BSD-2-Clause), not changed. Inside: JSZip (taken under the MIT licence, not the GPL that it offers too), xmldom, underscore, pako and others, all MIT, BSD or zlib |

**What mammoth alone would lose, and what is done:**
- it comes in: the header and footer that Word shows (one time, before and after the text), the place of a table row that starts some columns in, a label of a list that is only words, formulas in one line, signs of Wingdings and Symbol, ink, the answer of a drop-down, text boxes, large letters (WordArt), small letters over a word (ruby), pictures in a group, lists of nine steps;
- it is counted and said before the work: charts, diagrams, drawn shapes, signs that nobody knows, comments, hidden and struck out text, linked pictures, kinds that no browser draws (EMF, WMF, TIFF), files inside the file, links that are no address of the web, other numbers of lists, words in the labels of lists, a table from right to left, a header or footer that Word does not show;
- the words of the file are counted against what was read: what is missing is said too, also when nobody thought of its reason.

**A file of a stranger:** each part is unpacked with a limit (`kit/zip-read.ts`); own words in XML, a very deep and a very long file are refused; HTML goes out word by word, with no script and no handler, and a line in its head forbids the browser to start or load anything.

**Markdown** with pictures is a ZIP: the text and a folder `pictures`. **Known:** the point of a list that is read from right to left stands left of its words (173).

Tests: `docx.test.ts` (node), `docx.page.mjs` (browser). EPUBCheck found no fault in four of the books (30 December 2026, by hand). `shots/`: the screens, light above, dark below.
