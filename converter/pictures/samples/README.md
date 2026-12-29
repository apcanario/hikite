# Samples
Drawn by a script for hikite on 29 December 2026: no photo and no person, and the date and the place are made up. MIT, as the code.

| File | What it tests |
|---|---|
| `photo.jpg` | lies on its side with the mark that turns it; has a date, a place and a camera |
| `see-through.png` | see-through parts |
| `thin.png` | a thin line on nothing: an empty result must not pass for it |
| `picture.webp` | a WebP |
| `moves.png`, `moves.webp` | four pictures that move |
| `tiles.heic` | six tiles of 512 dots, on its side with the mark that turns it, with a date, a place and a camera, as an iPhone writes it. Made with pillow-heif 1.9.0 and x265: no real photo of a phone |
| `see-through.heic`, `strong.heic` | see-through parts; the colours of Display P3 |
| `lzw.tif`, `colours.tif`, `packbits.tif`, `cmyk.tif`, `jpeg.tif`, `deep.tif` | the ways of a TIFF: LZW, a list of 16 colours, black and white, print, a JPEG inside, 16 bits in tiles with see-through parts |
| `pages.tif`, `fax.tif` | three pages; a kind that is refused |
| `picture.bmp` | a BMP |

The hard cases are made in the tests from these: a cut file, a wrong name, a wrong kind, a very large picture.
