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
done_when: converter/zip, converter/tables and the documents read a ZIP by one module of kit
claim:
---

# One ZIP reader in kit for zip and tables

Found by HK-19. Three readers stand: kit/zip-read.ts (for documents: the whole file in memory, 20,000 files, no ZIP64, no sum), converter/tables/zip-read.ts, and converter/zip/read.ts (ZIP64, a Blob in pieces, sums, names in the old code of DOS). kit/ takes the pieces and the sums of the third one, and the two others go.
