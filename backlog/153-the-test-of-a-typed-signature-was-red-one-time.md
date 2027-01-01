---
id: 153-the-test-of-a-typed-signature-was-red-one-time
type: code
size: S
state: inbox
blocked_by: []
touches: editor/fill-pdf/
needs_pedro:
place: C-cloud
model:
done_when: the cause is shown, and it is repaired in the page or in the test
claim:
---

# The test of a typed signature was red one time

Found in HK-48. "a typed name is a signature too, all by key" (editor/fill-pdf/fill-pdf.page.mjs) was red one time on GitHub, run 52653483988: after Sign and Enter on "Put it on the page" no box came in 5 s. Then green 30 of 30 on GitHub and 130 of 130 in a session, also with ten workers on two cores. The cause is not known. Look first if the press is lost, or if `putInk` ends with no word because the picture was not made: a person would see a press that does nothing.

State on 1 January 2027: HK-62 repaired a press that was lost while the picture of the signature was made (`editor/fill-pdf/ink.ts`). That this was the cause here is likely, not proved.
