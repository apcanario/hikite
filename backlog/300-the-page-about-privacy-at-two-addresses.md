---
id: 300-the-page-about-privacy-at-two-addresses
type: text
size: S
state: waiting
blocked_by: []
touches: src/privacy.html, tests/privacy.test.mjs
needs_pedro: his own word that one sentence of the page about privacy goes out
place: C-cloud
model:
done_when: the last sentence of "What stays on your device" is out, no other word is changed, and the page has a new date
claim:
---

# The page about privacy at two addresses

Found by DM-2. The end of "What stays on your device" says: "Careful: that also deletes what you saved in my other apps at this address, such as groove." At https://hikite.org/ no other app stands, so it is not true there.

The conductor passed on Pedro's answer of 30 December 2026: "Take the sentence out". DM-2 did not take a promise off the page on a message of another session, so it is a part of its own. No new words come in its place.

The words stand in `src/privacy.html` and in `tests/privacy.test.mjs`. The page promises a new date for a new text.

## For Pedro
Device: phone or computer.
App: Claude, the conversation of the planner.
Button: none, it is a message.
Paste: "Item 300: take the sentence out".
You see: a small pull request without that sentence, with the new date.
Minutes: 2
