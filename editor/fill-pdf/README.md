# fill-pdf
Fill in, date and sign a PDF form in one go, on the device: one with fields, and one with lines only. "Just that, nothing more." It takes the file of a home (`kit/pass.ts`) and writes the name of what is opened here to the last list (`kit/last.ts`).

| File | What |
|---|---|
| `pdf.ts` | reads: the pages, the fields with their places, a picture of a page. By pdf.js, in its own worker |
| `write.ts`, `work.ts` | writes the new file by pdf-lib, in a worker. Each field gets its value and a picture of it, so each reader shows the same |
| `lay.ts` | where each line of a text stands in its box. The screen and the file use the same one |
| `face.ts`, `face/` | the typeface that goes into the file, Liberation Sans 2.1.5 (OFL), with only the letters that are used: Latin, Greek and Cyrillic |
| `words.ts` | what one reads: why a file is refused, what is lost, the name of the new one |
| `main.ts`, `app.css` | the screens. The page lies on `stage` of armory, a text, a mark and a signature are its `handles`, the steps its `undo`, and one signs on its `signature`. The last screen is the result page of all tools |
| `ink.ts` | the picture of a signature, there with the press. The library asks for it with `toBlob`, and on a busy page Chromium answers after 1 s or almost 7 s (item 302) |
| `kept.ts` | the signatures that a person keeps under `hikite.fill-pdf`, four at the most. **Switched off** by its one line `KEEPS`, until the page about privacy says it (item 121) |
| `fill-pdf.test.ts`, `fill-pdf.page.mjs` | the tests of the logic, and of the built page in the browser |
| `samples/`, `shots/` | the sample files; pictures of the screens |

**Under the page, on a phone, at most three rows:** one face (the file, a field, a text, a mark), one row of keys for it, the main action. Undo and Redo always stand at the right end. A finger moves the page; the keys for that lie folded at its foot, come with the keyboard, and stand open with the number of the page. While one signs, the paper lies over the page. A test counts the rows in each state. On a desk they stand beside the page, and the tools stay in sight.

**Date** is today as the device writes it, a text that one can change. On a field it goes into the field. **Sign** puts a picture (PNG) of what one drew or typed on the page. It is no certified signature, and the page says so. It goes with the file, and nothing of it is kept.

**The check:** the new file is opened again by pdf.js, which did not write it. The number of pages, the value of each field and the words of each text must be there, and each signature must be seen in the picture of its page, or the file is not kept.

**It says, and does not do:** a PDF with a password or a lock, one with XFA alone, a broken one, a certified signature, sums that a form works out by itself, letters that the typeface has not.

Known: the page strip of armory is for moving pages, so the page is turned by its number (`number-field`). A tick in a field has the look that the form gives it, which can differ a little from the one on the screen. Not seen yet: Safari, Firefox, a real phone with its keyboard, Acrobat (item 22).
