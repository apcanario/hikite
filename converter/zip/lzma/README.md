# lzma, for a 7Z
No browser packs LZMA2. `work.ts` loads this with the first 7Z that a person makes, and never with the page; after that it is kept for offline (`kit/offline.ts`).

- **What:** `lzma.wasm`, 120 KB (41 KB sent): the crate `lzma-rust2` 0.27.0, not changed, behind the few lines of `lib.rs`, which are ours. It packs and opens LZMA2. The unsafe parts of the crate (`optimization`) are off. The form of the file 7z is not in it: that is `../seven.ts`, our own.
- **Licence:** `lzma-rust2` is Apache-2.0, read in its package at crates.io (`LICENSE-lzma-rust2.txt`). With it come the standard library of Rust (MIT or Apache-2.0, taken as MIT) and in that dlmalloc 0.2.14 (the same). No LGPL, no GPL, nothing of unRAR.
- **Where it comes from:** the crate is a port of XZ for Java, which is 0BSD from 1.10 (its file at Maven Central says so) and was public domain before. That one grew from the LZMA SDK of Igor Pavlov. So the SDK is an ancestor of this engine. Pedro said yes to that, 30 December 2026 (HK-56).
- **The LZMA SDK itself:** public domain. `DOC/readme.txt` in the source of 7-Zip 23.01: "LZMA SDK is written and placed in the public domain by Igor Pavlov." That is not MIT, BSD or Apache, so hikite took no file of it.
- **Make it again:** `sh build.sh`, with Rust 1.100.1. The versions stand in `Cargo.lock`. sha256 `e0f2a9273450a849d3224249b29fed05b123e787c389c5136feb23f5ef3e3d9b`.
