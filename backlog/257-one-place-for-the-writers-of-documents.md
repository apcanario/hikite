---
id: 257-one-place-for-the-writers-of-documents
type: code
size: S
state: inbox
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model:
done_when: write.ts, check.ts and picture.ts stand in kit/, and no tool imports another one
claim:
---

# The writers, the check and the picture reader of documents in kit/

Found in HK-14: `converter/pptx/` imports these three from `converter/docx/`, against the rule that a tool imports from its own folder, kit/ and lib/ only.
