# Three looks for hikite

28 December 2026. Three screens each: choose a file, working, result. HEIC to JPEG, because people come from that search. Where each look comes from: `directions.toml`. Pictures: `pictures/A.jpg`, `B.jpg`, `C.jpg` (390 px dark and light, 1024 light, 1440 dark), `overview.jpg`.

**See it live:** `python3 -m http.server` in the root of the repo, then `/design/directions/live.html`. `A/index.html#working` and `#result` open one screen.

## The same in all three, on purpose
Colours and words (`shared/`), so that one judges the idea and not the palette. Coral stands for pictures; another kind of file gets another colour. The search is a field. No box floats.

## Parts of armory in use
upload, progress, combobox (the search), select (A and B), slider (B), choice (C), button, link. They come from `lib/`, unchanged. The conversion is played: no file is read.

## What armory lacks
| Missing | Needed by |
|---|---|
| Compare: two pictures and one line to slide. Here made from `slider`, two pictures and a mask | B |
| `progress` gives no number to the look, as `slider` does with `--at`. Here the page writes it | B, C |
| Upload for one file: the photo fills the place, and the progress stands where the look wants it. Now it is tied to a row in a list | A, B, C |
| Result: name, size, what was checked, Save, and at most three next steps, as one part | A, B, C |
| A reel: a `choice` that scrolls, and the one in the middle is chosen | C |

## Checks
- 54 screens (three looks, three screens, 390, 1024 and 1440 px, light and dark): nothing wider than the screen, no control under 44 px, no cut control, contrast 4.5 for text and 3 from 24 px. **Words that lie on a photo (B) were judged by eye only.**
- Walked through in Chromium at the size of a phone: search, choose, working, result; B compares, C takes a tap and a swipe.
- **Not run:** `directions.py` and the front check of the toolkit. They want twelve drawn parts for each look; the chosen look gets them before it is locked. Not seen: a real phone, Safari, a screen reader.
- The stage asks for "the usual" as a third look. Left out: Pedro wants only options that follow from his taste.

## The photo
`shared/photo.jpg`: "coffee" by Rachel Michetti, given free (CC0), from the sample pictures of scikit-image. Made larger to 4032 × 2688, written as HEIC and then as JPEG: 2.7 MB and 3.1 MB, measured. The name IMG_4127 is made up.
Fonts: Archivo, DM Sans, Barlow, all SIL Open Font License, with the licence beside each.
