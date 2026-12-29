---
id: 121-keep-a-signature-on-the-device-the-sentence-of-t
type: code
size: S
state: inbox
blocked_by: []
touches: editor/fill-pdf/kept.ts, src/privacy.html, tests/privacy.test.mjs
needs_pedro: his yes to one sentence of the page about privacy
place: C-cloud
model:
done_when: the sentence stands in the page with a new date, KEEPS is true, and a kept signature is there again after the page is opened anew
claim:
---

# Keep a signature on the device: the sentence of the page about privacy, then the switch

Built and tested in HK-24, and switched off with one line, `KEEPS` in `editor/fill-pdf/kept.ts`: `tests/privacy.test.mjs` is red when it is on and the page does not say it. The sentence that is missing in "What stays on your device", after the one about the last twelve files: "It keeps a signature only when you ask for it, and you can take it away with one press."

#### For Pedro
Device: phone or computer.
App: Claude, the conversation of the planner.
Button: none, it is a message.
Paste: "Yes to the sentence about the signature", or your own words.
You see: "Keep on this device" where one signs, and the sentence in the page about privacy.
Minutes: 2
