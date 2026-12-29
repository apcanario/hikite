# pictures
HEIC, JPEG, PNG, WebP, TIFF and BMP turn into each other or into a PDF of one page, on the device. A HEIC is only read. It takes the file of a home (`kit/pass.ts`) and writes the name of what is opened here to the last list (`kit/last.ts`).

| File | What |
|---|---|
| `file.ts` | what a file says of itself, from its bytes: type, size, see-through, movement, date, place, colours. Its name is not asked |
| `words.ts` | what one reads: what each type is good for, what this file loses in it, why a file is refused, the name of the new one |
| `work.ts` | the work, in a worker: read what the file says, open, draw, write, open again and check |
| `heic.ts` | what a HEIC says of itself, from its boxes: size, turn, tiles, date, place, colours, and if a part of it is missing |
| `tiff.ts` | TIFF, read and written with no engine. Read: 1 to 16 bits, grey, colours, a list of colours, CMYK, in strips or tiles, plain, LZW, Deflate, PackBits or JPEG. The rest is named and refused: a fax, the raw picture of a camera |
| `write.ts` | BMP and PDF, written with no engine, and the picture out of such a PDF again for the check |
| `libheif/` | opens a HEIC. A file of its own that a person can replace, LGPL-3.0; its README has the source |
| `main.ts`, `app.css` | the screens and the door. The last screen is the result page of all tools (`kit/README.md`) |
| `libwebp/` | libwebp, for a browser that cannot write WebP. It has its licences |
| `pictures.test.ts`, `pictures.page.mjs` | the tests of the logic, and of the built page in the browser |
| `samples/`, `shots/` | the sample files; the screens beside the approved ones, 29 December 2026. The result: `result-phone.jpg`, `result-desk.jpg`, where a tool for PDF is played to show a next step. With all six formats and the one bar: `formats-phone.jpg`, `formats-desk.jpg` |

Known: more than 268 million dots do not go, and not more than 128 million for a HEIC or a TIFF, which are opened here and not by the browser. A photo of 48 million dots takes about 2 seconds to open and 3 to turn in Chromium on a machine of 4 cores; of a file with many pictures only the first goes. CMYK is turned with no profile of a printer, and a profile other than sRGB and Display P3 is not used in a HEIC or a TIFF: both are said before the work. WebP holds 16,383 on a side. A picture is written in sRGB with 8 bits. Not seen yet: Safari, Firefox, a real phone (item 22).
