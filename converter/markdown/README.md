# Markdown and HTML
Markdown and HTML become each other, a PDF, a Word document (DOCX), a book (EPUB) or plain text, on the device. The screens are those of `converter/docx/`.

| File | What |
|---|---|
| `read.ts` | Markdown becomes HTML. The bytes become text (UTF-8, also with a few bad bytes, UTF-16, Windows-1252, `<meta charset>`, the encoding of an XML file) and HTML becomes a text of `kit/doc.ts`, with the facts of what is lost, by `kit/html-read.ts` |
| `docx.ts` | writes the DOCX, and reads its words again for the check |
| `check.ts` | a DOCX is checked by `docx.ts`, all other types by `kit/doc-check.ts` |
| `work.ts` | the worker. It holds the text between the reading and the work |
| `words.ts` | what a person reads |
| `parsers/` | markdown-it and parse5 in one file of our own build, with their licences |

HTML, Markdown, TXT and EPUB are written by `kit/doc-write.ts`, the PDF by `kit/pdf-write.ts`.

**A file of a stranger:** there is one way in. Only words, addresses of the web, mail or phone, and pictures that are in the file go on; names of places in the file are made anew. No address is fetched. A picture that is only an address is named before the work and stays out. A script, a frame, a style sheet and a part that the file hides do not come along. A tag with no end that would swallow what follows (`<script>`, `<video>`) and a word in `< >` that is no tag (`List<String>`) stand as words in Markdown. Words that go are named in "Lost"; `review.test.ts` holds that with many small files made at random.

**Limits,** said with a sentence before the work: Markdown 4 MB, HTML 20 MB and 150,000 tags, 200 tags open in one another, a table of 200 columns and 50,000 places, 10 tables in one another. A PDF of more than about 250 pages is not begun (`PDF_MOST`, measured: near 600 MB of memory at that size). A text that does not open, or a new file that is not made, in two minutes is stopped.

**Not right yet:** a saved page keeps its menus (240). What a style sheet hides is shown, for only `hidden` and a style on the tag are read. Code in a PDF has no letters of one width. No DOCX was opened in Microsoft Word (243). No phone, Safari or Firefox. The alignment of table columns is lost (285); 286 to 288.

Tests: `markdown.test.ts` and `review.test.ts` (node), `markdown.page.mjs` (browser). Samples: `samples/README.md`. `shots/`: the screens at 390 and 1440 px, light and dark.
