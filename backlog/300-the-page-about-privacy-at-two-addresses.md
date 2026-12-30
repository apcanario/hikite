---
id: 300-the-page-about-privacy-at-two-addresses
type: text
size: S
state: waiting
blocked_by: []
touches: src/privacy.html, tests/privacy.test.mjs
needs_pedro: his yes to one sentence of the page about privacy
place: C-cloud
model:
done_when: the last sentence of "What stays on your device" is true at https://hikite.org/ and at https://apcanario.github.io/hikite/, and the page has a new date
claim:
---

# The page about privacy at two addresses

Found by DM-2. The end of "What stays on your device" says: "Careful: that also deletes what you saved in my other apps at this address, such as groove." At https://hikite.org/ no other app stands, so it is not true there.

Proposed, true at both: "Careful: if my other apps, such as groove, are at the same address as this page, that also deletes what you saved in them."

The words stand in `src/privacy.html` and in `tests/privacy.test.mjs`. The page promises a new date for a new text.

## For Pedro
Device: phone or computer.
App: Claude, the conversation of the planner.
Button: none, it is a message.
Paste: "Yes to the sentence of item 300", or your own words.
You see: a small pull request with that sentence and the new date.
Minutes: 2
