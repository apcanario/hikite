# PSD
A PSD gives its picture at full size as a PNG, or each of its layers as a PNG in a ZIP, on the device. It takes the file of a home (`kit/pass.ts`).

| File | What |
|---|---|
| `file.ts` | what a PSD says of itself at its head, before space is taken: size, colours, layers, if it has a flat picture. The limits |
| `psd.ts` | the file opened: the layers with their names, their dots as 8 bits, and what a PNG cannot keep of them |
| `png.ts` | a PNG written by hikite, with each dot as it is and the profile of the colours |
| `words.ts` | what one reads, and the names of the new files. A name of a layer has no path in it, and the number before it keeps two of one name apart |
| `work.ts` | the work, in a worker. Each PNG is opened once by the browser, to check it |
| `main.ts`, `app.css` | the screens, as those of `converter/pictures/` |
| `ag-psd/` | the reader, a build of our own, with its licences |
| `psd.test.ts`, `psd.page.mjs`, `samples/`, `shots/` | the tests, the sample files, and the screens at 390 and 1440 px, light and dark |

Limits: a file of 1 GB; a picture of 400 MB unpacked (100 million dots at 8 bits, 25 million at 32) and 30,000 dots on a side; 500 layers with dots, 2,000 entries with groups and empty layers; 1.6 GB for all layers together. A layer whose colours are not whole is left out and named.

Not right yet: masks, clipping, effects, the way a layer mixes and its strength are not applied to a layer; the place of a layer is lost; 16 and 32 bits become 8; CMYK is turned with no profile of a printer; Lab, duotone and many channels are refused. The page says each of them that the file has. No file of Photoshop itself was tried, nor Safari, Firefox or a real phone.
