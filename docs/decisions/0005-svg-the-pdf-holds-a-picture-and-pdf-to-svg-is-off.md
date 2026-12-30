# SVG: the PDF holds a picture, and PDF to SVG is off

Status: accepted for HK-11, 2026-12-30. Pedro has not read it.

## Context
Item 11 names two parts: svg2pdf.js for the PDF of an SVG, and hayro-svg for PDF to SVG. The rule of the row: only MIT, BSD or Apache, also in all that a package carries.

## Decision
**1. The PDF of an SVG holds a picture, made with the pdf-lib of `kit/`.** svg2pdf.js 2.10.0 is MIT, but it writes only through jsPDF 4.2.1. `jspdf.es.js` is MIT as a package and carries code with other terms:
- MD5 by Joseph Myers: the file says that they give no particular licence.
- A parser of colours by Stoyan Stefanov: "Use it if you like it".
- RC4 from FPDF: "no usage restriction".

So jsPDF does not come in, and with it svg2pdf.js. A picture also shows what the browser shows: each gradient, mask and filter. Lines and words are not kept as such, and the page says so before the work.

**2. PDF to SVG is off.** hayro-svg 0.10.0 was tried for some minutes: it compiles to `wasm32-unknown-unknown` (3.6 MB) with a few lines of Rust, with no system library. It did not go further, because the build holds:
- `yoke` and `zerofrom`: Unicode-3.0 (by `skrifa`, which reads the fonts).
- `foldhash` and `zlib-rs`: Zlib.
- Two colour profiles under CC0-1.0, and CC0 text in `hayro-jpeg2000`.

None of the three is MIT, BSD or Apache. All are permissive, and `kit/pdf-lib` already holds code under Zlib (pako): the word on them is Pedro's (item 230).

## Consequences
- A PDF from an SVG is not sharp at each size, and its text cannot be selected (item 231).
- No Rust and no new package is in the repo.
