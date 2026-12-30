# pictures-to-pdf
JPEG, PNG and WebP become the pages of one PDF, in the order and the turn that a person gives them. The screens: `kit/pages.ts`.

| File | What |
|---|---|
| `picture.ts` | what a picture says of itself, and a JPEG with nothing in it but the picture |
| `paper.ts` | where a picture stands on its page: its own shape, or A4; the marks that turn a photo |
| `work.ts` | the work, in a worker, with pdf-lib |
| `words.ts`, `main.ts` | what one reads; the check of the result |
| `*.test.ts`, `*.page.mjs`, `samples/` | the tests and their files |

- A JPEG goes in as it is, so nothing new is lost. Its notes (date, place, camera) and what a phone puts behind it stay out. Colours stronger than sRGB keep their profile.
- A PNG goes in dot for dot, and a WebP that is a photo as a JPEG. See-through parts turn white.
- Known: with four print colours a browser and a reader of PDF mix them in their own way, so the check allows more there.
