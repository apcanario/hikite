---
id: 210-7z-and-rar-open-them
type: code
size: M
state: waiting
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model:
done_when: 7z and RAR open and turn into ZIP; no RAR is made
claim:
waits_for: Pedro: the licence (LGPL and the unRAR rule)
---

# 7z and RAR: open them

Split from 19 (HK-19). The engine that was tried is 7z-wasm: LGPL with the unRAR rule, and only MIT, BSD or Apache may come in now. RAR to ZIP was right in 40 of 40 samples. The converter shows both as later. Never make a RAR.

From HK-56 (30 December 2026): `converter/zip/lzma/` packs a 7Z with the crate lzma-rust2 (Apache-2.0). The same crate opens LZMA and LZMA2, and that is what 7-Zip writes when nothing else is chosen: with it `lzma.wasm` grows by 24 KB (8 KB sent), measured. So most 7Z files can open with no LGPL; a password, PPMd, BZip2 and the filters for programs need more code. What is missing is a full reader of the head: `readHead` in `converter/zip/seven.ts` knows only what hikite writes. RAR has no such engine and still waits.
