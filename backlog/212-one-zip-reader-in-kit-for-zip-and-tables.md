---
id: 212-one-zip-reader-in-kit-for-zip-and-tables
type: code
size: S
state: ready
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model:
done_when: converter/zip and converter/tables read a ZIP by one module of kit
claim:
---

# One ZIP reader in kit for zip and tables

Found by HK-19. Two readers stand: converter/zip/read.ts (ZIP64, a Blob in pieces, sums) and converter/tables/zip-read.ts. One of them moves to kit/.
