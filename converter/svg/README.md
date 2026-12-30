# svg
An SVG becomes a PNG, a JPEG, a WebP or a PDF, on the device, in a width that the person gives.

| File | What |
|---|---|
| `file.ts` | the text of the file, with no DOM: how it is read, its DOCTYPE, its size and units, what in a style goes outside, the limits |
| `count.ts` | how much is drawn when each copy counts, also when a style or a parent names it |
| `clean.ts` | the file made harmless: no script, no event, no page inside, no address outside; what is drawn with each copy is counted |
| `draw.ts` | the drawing as dots, by the browser, at the size of the new file; the size of a file that says none; fonts and letters that are not on this device |
| `words.ts`, `main.ts`, `app.css` | what one reads, and the screens. The last screen is the result page of all tools |
| `work.ts` | libwebp, for a browser that cannot write WebP |
| `*.test.ts`, `svg.page.mjs`, `samples/`, `shots/` | the tests, their files, and the screens |

The file is read by `DOMParser`, which runs nothing, and drawn as a picture, which runs and fetches nothing. It is never put into the page as markup.

Limits: 15 MB, 50,000 elements, 200,000 with each copy, 8,192 dots on a side and 32 million in all.

Known: the PDF holds a picture (`docs/decisions/0005`, item 231). PDF to SVG is not there (item 230). A very thin drawing loses its shape (item 232). A draw that has begun cannot be stopped, so there is no time limit: the copies are counted before. A packed SVG (svgz) does not open. A part that another file holds is not drawn. A drawing with no size is looked for within 10,000 units of its start. A browser draws the picture on the page itself, so a very heavy filter can hold the page for a moment. Not seen yet: Safari, Firefox, a real phone (item 22).
