# zip
Open a ZIP, see what is in it, take out one file or all; or make a ZIP from files. All on the device. It takes the ZIP of a home (`kit/pass.ts`) and writes the name of an opened ZIP to the last list (`kit/last.ts`).

| File | What |
|---|---|
| `read.ts` | the list at the end of a ZIP (also ZIP64), and one file at a time out of it. It reads pieces of the file, counts while it unpacks and asks for the length and the sum |
| `names.ts` | a name from a ZIP becomes a safe one: nothing goes above its folder, and no two are the same. A name with no word about its letters is UTF-8 or the old code of DOS |
| `words.ts` | what one reads: what is lost, why a file does not go, the limits |
| `work.ts` | the work, in a worker: list, take out, make with `kit/zip.ts` and read back |
| `main.ts`, `app.css` | the screens. The shape is that of `kit/pages.css` |
| `zip.test.ts`, `zip.page.mjs` | the tests of the logic, and of the built page. A made ZIP is read by `unzip` and by python |
| `samples/` | real ZIPs of the programs `zip` and python: folders, ZIP64, a password, BZip2, hard names |
| `shots/` | the screens, 30 December 2026 |

Limits: 1 GB is unpacked at one time into the browser and 4 GB into a folder; a new ZIP holds 2 GB and 65,000 files; 100,000 files are listed, 300 at a time. When the files of a ZIP are more than the limit, "Take out all" is off and says why. Stop takes away the file that is being written. "Take out all" writes a new folder where the browser can ask for one (Chrome and Edge on a computer). In another browser it saves up to 20 files as downloads, and folders are lost.

Known: the files of a new ZIP are not made smaller (item 211). A password, BZip2, LZMA and other ways to pack do not open, and the page says which file. Not seen yet: Safari, Firefox, a real phone (item 22), and a real folder window.
