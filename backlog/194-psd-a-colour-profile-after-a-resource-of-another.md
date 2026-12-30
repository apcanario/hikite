---
id: 194-psd-a-colour-profile-after-a-resource-of-another
type: code
size: S
state: inbox
blocked_by: []
touches:
needs_pedro:
place:
model:
done_when:
claim:
---

# PSD: a colour profile after a resource of another signature is lost with no word

Review of HK-10: the loop over the resources in converter/psd/file.ts stops at a signature that is not 8BIM or MeSa, as PHUT. A profile that stands after it is not read, and the page does not say so.
