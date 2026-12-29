# libwebp, for a browser that cannot write WebP
Not changed, from the npm package `@jsquash/webp` 1.5.0: `codec/enc/webp_enc.js` and `webp_enc.wasm`. The packing is Apache-2.0 (`LICENSE-jSquash.txt`), libwebp 1.0.2 of Google in it is BSD-3 (`LICENSE-libwebp.txt`).
Chromium and Firefox write WebP themselves and never load it. Safari has given a PNG when one asks for WebP; then `work.ts` of the tool loads this, with the first use.
