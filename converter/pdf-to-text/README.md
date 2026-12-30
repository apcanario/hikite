# pdf-to-text
The text of a PDF as DOCX, TXT or Markdown. Text only, on purpose: the layout is lost, and the page says so before the start. The screens: `kit/pages.ts`. Ticked pages go alone; with none ticked all go.

- `read.ts`: the pieces of text, by pdf.js of `kit/pdfjs/`. At most 500 pages and 2,000,000 signs.
- `text.ts`: the order of reading: columns, lines, paragraphs, words that were cut, right to left (each line for itself), turned pages. A column is a gap that stays open over many lines. Two sides on the same base lines whose lines do not go on are a table or a form: rows stay rows. Where that cannot be told, the page says it.
- A font that gives control codes has no table of Unicode: its pieces go out and the page is named. A font of two bytes whose letters are the numbers of its drawings, with no such code, is only said: "may be wrong".
- `cases.mjs`: pages that the browser test prints, with their fonts in the file.
- `write.ts`: the three files; the DOCX is three parts of XML in a ZIP, with no library. `work.ts`: order and writing, in a worker. `check.ts`: the new file is read again; all letters are in it.
- `words.ts`: what one reads. `app.css`: no button for a turn, which changes nothing in text.

Not done: headings, tables and lists as such; text that runs from top to bottom (East Asia) comes out letter by letter; a simple font with a wrong table gives wrong letters that no code can see; words in the fields of a form.
