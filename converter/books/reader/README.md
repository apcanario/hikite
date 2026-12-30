# Readers

The reader of MOBI and AZW3 books and the reader of HTML, in one file, `reader.js`. It comes with the first file, never with the page. `reader.d.ts` names only what hikite uses.

| Inside | Licence |
|---|---|
| @prose-reader/mobi-to-epub 53.0.0 | MIT, `LICENSE-mobi-to-epub.txt`. No packages inside |
| its reading of the MOBI format follows foliate-js | MIT, `LICENSE-foliate.js.txt`: the notice stands at the end of the package's own LICENSE |
| parse5 8.1.1 | MIT, `LICENSE-parse5.txt` |
| entities 9.0.0 | BSD-2-Clause, `LICENSE-entities.txt` |

The package was looked at inside on 30 December 2026: the source map names its own 37 files and no other one, and its only other notice is that of foliate-js. The page MobileRead is named for the format, no code is taken from it.

**One change,** made by `build.mjs`: the reader of HUFF/CDIC gets a limit, 64 KB for a record or a phrase and 512 MB for all. Without it, a small book of a stranger could fill all memory. `build.mjs` stops when the code is not as it was.

parse5 is also in `converter/markdown/parsers/`, with markdown-it. A tool loads only engines of its own folder or of `kit/`.
