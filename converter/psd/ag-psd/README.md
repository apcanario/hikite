# ag-psd

The reader of [ag-psd](https://github.com/Agamnentzar/ag-psd) 34.4.2 (MIT), in one file, `psd.js`. It comes with the first PSD, never with the page. `psd.d.ts` names only what hikite uses.

| Inside | Licence |
|---|---|
| ag-psd, the reader | MIT, `LICENSE-ag-psd-reader.txt` |
| base64-js 1.5.1 | MIT, `LICENSE-base64-js.txt` |
| fflate 0.8.4 | MIT, `LICENSE-fflate.txt` |
| the numbers that turn CMYK into screen colours, from pdf.js | Apache-2.0, `LICENSE-pdf.js-colours.txt`: the copyright line. The whole text stands one time on the page info, under "pdf.js" (`kit/pdfjs/`): two copies made that page too slow for the check |

Two things of the package are left out, so it is a build of our own (`build.mjs`):
- **pako** (MIT and Zlib): `pako.js` gives the same small face on fflate.
- **the JPEG reader**, which ports code of poppler (a GPL program): `jpeg.js` stands in its place. It was only for the small preview in a PSD, which hikite does not read.
