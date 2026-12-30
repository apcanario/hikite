---
id: 211-zip-from-files-make-the-files-smaller
type: code
size: S
state: ready
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model:
done_when: a ZIP made of text files is smaller, and unzip and python read it
claim:
---

# ZIP from files: make the files smaller

Found by HK-19. The writer in kit/zip.ts stores files as they are, and the page says so. It needs a way to pack (CompressionStream deflate-raw, no library) and, for more than 4 GB or 65,535 files, ZIP64.
