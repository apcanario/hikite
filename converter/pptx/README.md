# pptx
A presentation of PowerPoint (PPTX) becomes a PDF, HTML, Markdown or plain text. The screens are those of `converter/docx/`.

The layout of the slides is not kept, on purpose (`docs/decisions/0002`). The page says so before the work.

| File | What |
|---|---|
| `read.ts` | opens the PPTX and gives a text of `kit/doc.ts` and the facts of what is lost. No library: `kit/zip-read.ts` and `kit/xml.ts` |
| `picture.ts` | cuts a picture as the slide shows it, so that what was cut away does not come out |
| `work.ts` | the worker. It holds the presentation between the reading and the work |
| `words.ts` | what a person reads |

It writes by `kit/doc-write.ts` and `kit/pdf-write.ts`, checks by `kit/doc-check.ts` and opens pictures by `kit/doc-picture.ts`, as `converter/docx/` does.

**What comes, and how:**
- the slides in the order of `presentation.xml`; on a slide the title first, then from the top: what stands side by side is one row, from the left (from the right where a row is all read so), and two clear columns of boxes are read one after the other; a group is one thing;
- bullets and numbers with their levels, also when only the design says that a line has one;
- tables with joined cells; a chart as a table of its numbers; a diagram (SmartArt) as lists, one in the other;
- text in both forms of a box (`mc:AlternateContent`) one time.

**What stays out, and is said before the work:** hidden slides, the notes of the speaker, dates, footers and slide numbers, comments, videos and sounds, drawn shapes, words of the design, pictures inside a diagram, kinds that no browser draws (EMF, WMF), the look of the slides.

**A file of a stranger:** each part is unpacked with a limit, and all parts together, the slides, the pictures, the cells and the points of a chart have one too. A relation to an address is not fetched. A link that is no address of the web goes.

Tests: `pptx.test.ts` (node), `pptx.page.mjs` (browser). `shots/`: the screens, light above, dark below.
