# fill-pdf
Fill in a PDF form, on the device: one with fields, and one with lines only. "Just that, nothing more." It takes the file of a home (`kit/pass.ts`) and writes the name of what is opened here to the last list (`kit/last.ts`).

| File | What |
|---|---|
| `pdf.ts` | reads: the pages, the fields with their places, a picture of a page. By pdf.js, in its own worker |
| `write.ts`, `work.ts` | writes the new file by pdf-lib, in a worker. Each field gets its value and a picture of it, so each reader shows the same |
| `lay.ts` | where each line of a text stands in its box. The screen and the file use the same one |
| `face.ts`, `face/` | the typeface that goes into the file, Liberation Sans 2.1.5 (OFL), with only the letters that are used: Latin, Greek and Cyrillic |
| `words.ts` | what one reads: why a file is refused, what is lost, the name of the new one |
| `main.ts`, `app.css` | the screens. The page lies on `stage` of armory, a text and a mark are its `handles`, the steps its `undo`. The last screen is the result page of all tools |
| `fill-pdf.test.ts`, `fill-pdf.page.mjs` | the tests of the logic, and of the built page in the browser |
| `samples/`, `shots/` | the sample files; pictures of the screens |

**The check:** the new file is opened again by pdf.js, which did not write it. The number of pages, the value of each field and the words of each text must be there, or the file is not kept.

**It says, and does not do:** a PDF with a password or a lock, one with XFA alone, a broken one, a place for a signature (item 24), sums that a form works out by itself, letters that the typeface has not.

Known: the page strip of armory is for moving pages, so the page is turned by its number (`number-field`). A tick in a field has the look that the form gives it, which can differ a little from the one on the screen. Not seen yet: Safari, Firefox, a real phone with its keyboard, Acrobat (item 22).
