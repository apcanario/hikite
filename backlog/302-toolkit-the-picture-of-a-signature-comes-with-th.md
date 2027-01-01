---
id: 302-toolkit-the-picture-of-a-signature-comes-with-th
type: code
size: S
state: inbox
blocked_by: []
touches: toolkit ui parts/signature.js
needs_pedro:
place: C-cloud
model:
done_when: picture() of signature.js does not wait for toBlob, and editor/fill-pdf/ink.ts is gone
claim:
---

# Toolkit: the picture of a signature comes with the press

Found in HK-62. `picture()` asks for the PNG with `canvas.toBlob`. Chromium writes that only when the page rests: on a busy page the answer took 1.0 s or almost 7 s, measured with the processor slowed 6 and 8 times. An app that waits for it loses what a person presses in that time. hikite draws the same picture itself in `editor/fill-pdf/ink.ts` and reads it with `toDataURL` (0 to 3 ms, the same dots). The signature is small, so the page does not feel it.

State on 1 January 2027: open. Row MV-1 of armory repairs it in toolkit, and row MV-11 brings it here; then `editor/fill-pdf/ink.ts` goes.
