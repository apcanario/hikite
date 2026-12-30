---
id: 303-fill-pdf-the-signature-tests-are-red-on-a-slow-m
type: code
size: S
state: inbox
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model:
done_when:
claim:
---

# fill-pdf: the signature tests are red on a slow machine

Found by HK-56, on a slow machine of GitHub. `editor/fill-pdf/fill-pdf.page.mjs`, "a signature that a field would cover is not called done": after "Make the PDF" it waits 5 s for the sentence in `#notes`, and in that time two PDF engines come and work. It took 7.5 s and was red in #63 and #64 on the same day; on the machine of the session it took 2 s, green 5 of 5 times. In #64 two more tests of the same tool were red. No limit is to be made wider without a look at the cause: the test should wait for the end of the work (the state of the page) first, and then ask for the sentence.
