# libheif, for a HEIC
No browser but Safari opens a HEIC. `work.ts` loads this with the first one, and never with the page; after that it is kept for offline (`kit/offline.ts`).

- **What:** `libheif.js` is `libheif-wasm/libheif-bundle.mjs` of the npm package `libheif-js` 1.23.7, not changed, with another name. It holds libheif 1.23.7 and libde265, 2 MB (0.7 MB sent). It opens files only: no writer of HEVC is in it.
- **Licence:** LGPL-3.0, both. `LICENSE-libheif.txt` is the licence of the package, with a head that names the source. It goes out with the tool and stands whole in the page info.
- **Source:** https://github.com/strukturag/libheif (tag v1.23.7), https://github.com/strukturag/libde265, and the build at https://github.com/catdad-experiments/libheif-js.
- **Replace it:** the build does not touch the file and does not mix it with the code of hikite. Another build of libheif-js with the same default export goes in its place: here before `npm run build`, or in the built site as `pictures/assets/libheif-<hash>.js`.
