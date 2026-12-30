---
id: 303-toblob-in-the-converters-waits-for-a-page-that-r
type: code
size: S
state: inbox
blocked_by: []
touches: editor/fill-pdf/main.ts, converter/svg/main.ts, converter/pdf-to-pictures/main.ts
needs_pedro:
place: C-cloud
model:
done_when: it is measured with the processor slowed what each toBlob of a page costs, and those that cost seconds are repaired
claim:
---

# toBlob in three other places waits for a page that rests

Found in HK-62. Chromium writes a PNG or a JPEG of `canvas.toBlob` on the page only when the page rests: a busy page waits 1 s or almost 7 s for one picture. In the signature that lost a press, and it is repaired there. Three more pages ask with `toBlob`: `editor/fill-pdf/main.ts` for the two pictures of the result, `converter/svg/main.ts` and `converter/pdf-to-pictures/main.ts`. There nothing is lost, for one waits at a progress bar; it can only be slower than it must be. Not measured.
