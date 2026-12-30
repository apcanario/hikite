# Parsers

The reader of Markdown and the reader of HTML, in one file, `parsers.js`. It comes with the first file, never with the page. `parsers.d.ts` names only what hikite uses.

| Inside | Licence |
|---|---|
| markdown-it 15.3.0 | MIT, `LICENSE-markdown-it.txt` |
| markdown-it-footnote 4.2.0 | MIT, `LICENSE-markdown-it-footnote.txt` |
| parse5 8.1.1 | MIT, `LICENSE-parse5.txt` |
| entities 8.1.0 and 9.0.0 | BSD-2-Clause, `LICENSE-entities.txt`: one text for both |
| linkify-it 6.1.3 | MIT, `LICENSE-linkify-it.txt` |
| mdurl 2.1.0 (with code of Node.js, MIT) | MIT, `LICENSE-mdurl.txt` |
| punycode.js 2.3.1 | MIT, `LICENSE-punycode.txt` |
| uc.micro 3.0.0 | MIT, `LICENSE-uc.micro.txt`: the same text as that of punycode.js, so the page info shows it one time |

markdown-it names one package more, `argparse` (PSF licence). Only its command line uses it: it is not in `parsers.js`.
