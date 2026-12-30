# Books
An EPUB or a MOBI book (also AZW3) becomes a PDF, HTML, Markdown or plain text, on the device; a MOBI becomes an EPUB too. Nothing writes MOBI: the page says that Kindle takes EPUB. The screens are those of `converter/markdown/`.

| File | What |
|---|---|
| `book.ts` | the files of an EPUB become one text of `kit/doc.ts`: copy protection, the package, the order of the spine, paths, links between chapters, covers, ruby. The chapters are read by `kit/html-read.ts` |
| `mobi.ts` | a MOBI as the files of an EPUB, and the new EPUB, with what could run or call out taken out |
| `css.ts` | the reader of CSS for the new EPUB: an address stays only when it leads into the book |
| `work.ts` | the worker. It holds the text between the reading and the work |
| `words.ts` | what a person reads |
| `reader/` | the reader of MOBI and the reader of HTML in one file of our own build, with their licences |

**Order.** The spine says it, never the names or the ZIP. What is `linear="no"` comes after the rest; before the first linear page, as a cover, it keeps its place. The list of chapters (`nav`, NCX) is written only when it is a page of the book; else it is named in "Lost".

**Copy protection.** A book with it is refused: an `encryption.xml` with more than a mixed-up font, `sinf.xml`, a file of the ZIP with a password, the mark in a MOBI header, a `DRMION` file. A font that is only mixed up (IDPF or Adobe) is none.

**A file of a stranger:** the ZIP is opened with a limit on what comes out (64 MB for a file, 384 MB for all); 30 MB of text and 600,000 tags at the most; a list of own words in XML (DOCTYPE) is refused. Nothing of the book is run and no address is fetched.

**The new EPUB calls nobody.** CSS is read as CSS (escapes, comments, strings), in style attributes, `<style>`, files and the drawn attributes of SVG. An address stays when it leads to a file of the book or is the data of a picture or typeface; `@import`, `image-set()` and the like go, and "Lost" says it.

**The check.** A new EPUB is opened again by `book.ts`: all letters and all pictures must be there.

**Not right yet:** a PDF of more than about 250 pages is not begun (265). No real book of a shop, no real file with HUFF/CDIC (266). The list of chapters that is no page does not come along (267). Style sheets are not read (268). No phone, Safari or Firefox.

Tests: `books.test.ts` (node), `books.page.mjs` (browser). Samples: `samples/README.md`. `shots/`: the screens at 390 and 1440 px, light and dark.
