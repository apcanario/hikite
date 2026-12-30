# zip
Pack one file, more files or a folder into a ZIP or a 7Z; or open a ZIP, see what is in it, and take out one file or all. All on the device, in a worker. It takes the file of a home (`kit/pass.ts`; `to=zip` or `to=7z` in the address says that it is to be packed) and writes the name of an opened ZIP to the last list (`kit/last.ts`).

| File | What |
|---|---|
| `come.ts` | how files and folders come in: by a key, or dropped with all that is inside; and which browsers have the key for a folder |
| `pack.ts` | what the two writers share: the pieces of a file, the sum, Deflate by the browser, and whether a large file is worth packing |
| `write.ts` | the writer of ZIP, also ZIP64 |
| `seven.ts` | the writer of 7Z, and the reader that checks what it wrote. The form is our own code |
| `lzma.ts`, `lzma/` | the engine that packs a 7Z (LZMA2), with its licences and how it is built |
| `read.ts` | the list at the end of a ZIP (also ZIP64), and one file at a time out of it. It reads pieces of the file, counts while it unpacks and asks for the length and the sum |
| `names.ts` | a name becomes a safe one: nothing goes above its folder, and no two are the same. A name with no word about its letters is UTF-8 or the old code of DOS |
| `words.ts` | what one reads: what is lost, why a file does not go, the limits |
| `work.ts` | the work, in a worker: list, take out, pack and read back |
| `main.ts`, `app.css` | the screens. The shape is that of `kit/pages.css` |
| `zip.test.ts`, `pack.test.ts`, `zip.page.mjs` | the tests of the logic, and of the built page. What is made is opened by `unzip`, python and `7z` |
| `samples/` | real ZIPs of the programs `zip` and python: folders, ZIP64, a password, BZip2, hard names. `made.7z` is ours: 7-Zip 23.01 and py7zr 1.1.5 opened it with equal bytes, and a test asks for the same bytes again |
| `shots/` | the screens, 30 December 2026 |

**How it packs.** A file over 1 MB is asked first, by three small pieces, if it gets smaller: a photo or a film is stored as it is, and that is quick. In a 7Z the files under 1 MB lie together in blocks of 16 MB, so that what they share is packed one time. Up to 10 MB in all it packs at level 6 (small), above that at level 1 (quick). What has no bytes stands first, as in a 7Z of 7-Zip.

**How long** (Chromium on 4 processors, 30 December 2026): 500 MB of text took 15 s as a ZIP (112 MB) and 51 s as a 7Z (92 MB); 500 MB that do not get smaller 7 s. The page answered all the time, and the browser held about 300 to 700 MB. One file of 4.8 GB went into a ZIP64 and came back equal. On a phone it is slower; not tried.

**Limits.** A new ZIP or 7Z holds 5 GB and 100,000 files. 1 GB is unpacked at one time into the browser and 4 GB into a folder; 100,000 files are listed, 300 at a time. When the files of a ZIP are more than the limit, "Take out all" is off and says why. Stop takes away the file that is being written. "Take out all" writes a new folder where the browser can ask for one (Chrome and Edge on a computer). In another browser it saves up to 20 files as downloads, and folders are lost.

**Known.** With the key for a folder a browser says nothing of an empty folder inside; a folder that is dropped keeps it, and the page says so. The date and the rights of a file are lost (301). A 7Z is not opened yet (210). A password, BZip2, LZMA and other ways to pack in a ZIP do not open, and the page says which file. Not seen yet: Safari, Firefox, a real phone (item 22), and a real folder window.
