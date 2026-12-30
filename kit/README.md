# kit

What all tools share. A change here touches every tool, so keep it small.

## tool.json
Each tool says what it is. The home, the search and the next step after a result are made from this file. No tool names another one.

| Key | What |
|---|---|
| `id` | The folder name and the address: `https://hikite.org/<id>/`. It never changes after the tool is public |
| `name`, `does` | What people read: the name, and one line |
| `words` | What people type to find it |
| `takes`, `gives` | File types, as `image/heic`. Every pair must work. The same type to itself does not count. If a pair does not work, make two tools |
| `next` | Optional: what a person reads when this tool is a next step after a result, as "Put it on a poster" |
| `lines` | Optional: ids of other lines in `planned.ts` that this tool does too, as `sign-pdf` for `fill-pdf`. The tool keeps its own line |
| `packs` | Optional: what the tool packs any file into, as `application/zip`. Then the homes offer it for each file: the line "Any file" in its door, and "Open a file" asks what the file becomes. The address gets `#from=<id>&to=zip`, and that of the search `#to=zip`. Such a pair has no page of its own. One tool has this key |
| `load` | The engines that come with the first use, never with the page. Each is the name of a folder, of the tool or of `kit/` when two tools use it, with the files as they came and their licences |
| `address` | Only in `create/`: the app in its own repo, in full, as `https://apcanario.github.io/vdo/`. hikite stands at the root of https://hikite.org/, so a way beside it leads nowhere |
| `open` | Only for an app of `create/` with a theme (`theme.ts`). `true`: the site has the app in the look of hikite at `/<id>/`, and the homes lead there. `false`: they lead to `address` |

`tools.mjs` checks all of this. A fault stops the build.

## How a tool turns on
The homes show all that is planned, and what is not built is off: it says "later" and takes no press. A `tool.json` turns it on, and no home changes.
- **The converter:** each format that the tool takes, with what it gives; the formats it does not give yet stand behind "later". A tool that no format there opens (it keeps the format, as `join-pdf`, or another tool takes the file first, as with `pictures-to-pdf`) has a line of its own under the formats: `others()` in `shown.ts`. "Open a file" and "Choose a file" go on with the first converter.
- **The converter door of hikiteOS** is one list, `LINES.converter` in `planned.ts`: the lines of the approved picture, then "All formats", seven at the most. A line stands there when its tool is finished; "HEIC to JPEG" goes on with any tool that does that pair. No other tool comes onto it by itself.
- **The editor:** the line with the same `id` (`text`, `sign-pdf`, `join-pdf`, `sheets`, `slides`), also when the tool stands in `converter/`, as `join-pdf`. A tool that does one more line names it in `lines`: `fill-pdf` signs too, so "Sign a PDF" leads there. Any other id stands in the door of the first file that it takes. "Open a document" goes on too.
- **create:** the line with the same `id`.
- **No line for it?** But for that door, it shows all the same, before the first line that is off, and the search finds it by its `words`. A line in `planned.ts` gives a place, an icon and a short text; no tool needs one.

`planned.ts` is that list: all that the approved pages show, in their order. It is no tool, and it says nothing of what works. `shown.ts` says what is on and what is off, from it and `tools.json`, and answers the search.

## A page for each pair
`pairs(tools)` in `shown.ts`: each pair of formats that a tool of the converter takes and gives, one time. A pair that two tools do belongs to the one that is made for fewer pairs (JPG to PDF: `pictures-to-pdf`). The build writes `dist/<id>/<from>-to-<to>/index.html` from the built page of that tool (`tools/pairs.mjs`): `<base href="../">`, so it is the same code, files and offline shell; its own title, line and headings ("HEIC to JPG", "Turn HEIC into JPG." and the tool's own sentence about where the file stays); and a link to the whole tool. The search and a line of hikiteOS with one pair go there. `pair.ts` reads the pair from `<html>`: of the start only the line of what goes in stays. A tool that wants to be ready asks it (`pages.ts` does so for each tool of pages). A tool writes no address that begins with `#`, for `<base>` would turn it away.

## The bar and its menu
One for the homes and for each tool: the way back, the name, the search, and one button that opens the menu from the side with the recent files, Privacy and Info. Its markup stands one time, in `bar.html`; the build puts it where a page says (`bar.mjs`).

```html
<!-- bar name="converter" as="p" root="../" back="../converter.html" to="converter" -->
```
- `name`: what stands in the bar. `as`: its element, `h1` when the page has no other. `root`: the way to the homes. `back` and `to`: the home of the group, where the arrow goes when nobody came from a home, and its name.
- **The way back** is `back.ts`, one time for the bar and for the apps of create (`kit/app/signs.ts`). Opened from one of the four homes, the arrow does what the back of the browser does: that home comes again with the same door open and at the same place, and the arrow is called after it, as "Back to hikiteOS". Opened by its address, from another site or from any other page, it leads to the home of its group. The home before is read from the browser (`document.referrer`) and is used only when it is one of the four; no address, mark or value from outside is ever where it leads. A tool does nothing for this. A home keeps its door and its place with the step of the browser (`hold` in `src/main.ts`). A browser without the Navigation API, and a new tab, get a link to that home, for hikiteOS with the door of the group open. The tests: `back.test.ts` and `tests/back.page.mjs`.
- The page takes in `bar.css` after `look.css`, and calls `bar(tools, '../')` with the list of `toolsOf('../')` (`bar.ts`). The homes have that list as a script, `tools.js`, for they draw themselves from it. It calls `mount(document)` of `lib/core.js` itself. The search and the menu then work, also for a tool that comes later.
- These ids are of the bar: `need`, `found`, `menu-open`, `menu`, `last`. A tool uses none of them; a test looks at that.
- `lines.ts` draws a line with its icon and its sign, for the menu and the homes.

## Titles
`title.ts`. A title (`h1` to `h3`, the name in the bar, the name of a door, a field of create) has the size of its look, or a smaller one at which its longest word fits, down to 16 px. It works by itself in each page with the bar, also for a title that comes later. The box of a title may not grow with its word: where it lies in a grid or a row, give what holds it `min-width: 0`. `tests/titles.page.mjs` measures all of them.

## Last on this device
`last.ts`. The recent files, in the menu: seen only when there is one. The homes write the file that they give to a tool. A tool calls `remember('<its id>', '<name of the file or the work>')` for a file that a person opens in the tool itself, or a work that is saved. The newest stands first, twelve at the most, and a press opens the tool. The X of a line calls `forget(tool, name)`: the name goes from the device, until it is opened again. The key is `hikite.last`, a list of `{ tool, name, at }`: names only, no content. The name stays on the device, and the page about privacy says so. `hikite.closed` holds `{ free: true }` when the pop-up of the first opening was closed.

## Tests of the built page
`tests/page.spec.mjs` finds `<id>.page.mjs` and gives it `{ test, expect, serve, room, longer, shorter, visit, buildTools }`. Two tests run at the same time, on a machine with 2 cores: the check has 5 minutes for all of them. A check that walks through all tools takes them in groups of four (`inGroups`): a test that takes them all grows with each tool, and goes over its time.
- **Each test has its own** context, and with it its own store and offline shell; `serve` takes a free port. A file that a test writes has a folder of its own.
- **Wait for a sign,** never for a time and never for `networkidle`: that is half a second for each page. `visit(page, url)` opens a page and waits until it stands; with no address it loads it again. `networkidle` stays only where a test asks what the network or the offline shell did.
- **One way through the screens** at each size: `longer(page)` makes the words longer, `shorter(page)` puts them back, so that nothing is made twice.
- **A test that reads a movement within its 0.68 s,** or that opens a very large picture, has `{ tag: '@alone' }` after its title: those run after the others, one by one.

## The result page
`result.ts`, with `result.css`; the choice of the steps is `steps.ts`. The last screen of each tool: the door over the new file and the original, its name and measures, what was lost, Save, the next steps, another file. A second tool uses it with no change here (`result.page.mjs` plants one).

```ts
const page = resultPage(box, { id: 'pictures', another: file => file ? take(file) : choose() });
await page.show({ file, was, size: '1,500 by 1,000', lost: ['A little detail'], seen: true });
page.hide(); // when the next file comes
```
- `box` is the element of the tool that it lies over; the parent of `box` has a height. While the page is open `box` is inert. The tool calls `mount(document)` of `lib/core.js` itself.
- **The tool checks first:** the page says "Opened and checked", so `show` comes only after the tool has opened its own result. `file` is a `File` with its true type and a name that is not that of the original; `was` has its true type too.
- `lost`: what this one file loses, in the words from before the work. Empty: "Nothing is lost."
- `before`: for a file that was made smaller, how many bytes went in. The page then says "672 kB before, 41 kB now".
- `seen`: both are pictures. If this browser cannot draw one of them, the type stands there in large letters and Save works all the same. `show` gives false when `hide` or a newer result came first.
- `look`: for a type that no browser draws (HEIC, TIFF, PDF), a picture of the new file and of the original for the door. Make that of the new file from what you opened to check it.
- `pages`: for a file that is no picture, as a PDF: a picture of the new one and one of the original, with a name for each. The door lies over them, and all of each page is seen; `seen` is false then.
- `back`, beside `another`: a line "Change it again" for a tool where one can go on with the same file. The tool gives the words and what it does.
- `given`: for a tool that takes more than one file, or folders. It gets all that is dropped or pasted, as it came, and `another` then gets no file.
- `another` gets a file that is dropped or pasted, or nothing: then the tool opens its window for files. Until the next file is there, the result stays.
- **The next steps** are read from `tools.json`: at most three tools whose `takes` has the type of the new file. First what the tool itself cannot do, then what takes just this type, then the order of the list. The tool of the result is no step, nor is the way back to the type of the original. A tool with no `takes` cannot get the file and is not shown: today that is so for all of create. An app of create that can take a file says so with `takes`.
- The words: "Turn it into a PDF" for a converter, `next` when the tool has it, else "Open it in <name>". The file goes on by `pass.ts`; when that fails, the page stays and says so.

## Pages
`pages.ts`, with `pages.css`: the whole page of a tool that works on pages. Files come in, their pages stand small beside each other (the part `page-strip` of armory), a person orders, turns and deletes them by key, mouse or finger, reads what is lost, and starts the work. `converter/pictures-to-pdf/`, `converter/pdf-to-pictures/` and `converter/join-pdf/` are made with it: each has its start in `index.html` (`#have`), its words, and its work.
- `pagesPage({ id, accept, many, words, goals, read, about, make, result })`. `read` opens a file or throws `Refused` with words for a person; `about` says what comes out and what is lost, or why the work cannot begin; `make` does the work, checks it, and gives what the result page shows. It throws `Failed` with words for a person. `off` in both is the signal of Stop.
- At most 500 pages at one time. A small picture is drawn when its page is near.
- `pdf-read.ts`: opens a PDF with pdf.js, says its pages and what a copy would lose, draws a page. A file that does not open in a minute is ended. `pdf-source.ts`: the same as a file of `pages.ts`, with the words for a password, a guard and a broken file. `pdf-check.ts`: opens a PDF that was made here, by the other engine: the number and the size of all pages, and how at most 12 of them look (`pdf-same.ts`: the worst cells count, so a line of words that is gone is seen).
- `zip.ts`: a ZIP that packs nothing, for results of more than one file. `pages-words.ts`: what the bytes say a file is, and names for new files.
- Known: while the page is not in sight, a browser draws nothing, so the work waits until a person comes back.

## Documents
What the tools for documents share. One reads a file into a text, others write it.
- `doc.ts`: the text: headings, paragraphs, lists, tables, pictures, notes, and blocks of code (`pre`). `letters` and `missing` count what a new file does not have.
- `doc-write.ts`: that text as HTML, Markdown, plain text and a book (EPUB). `doc-check.ts`: opens a new file by another reader: all letters and all pictures must be there. `doc-picture.ts`: opens the pictures of a document, in a worker. `converter/docx/`, `converter/markdown/` and `converter/pptx/` use them.
- `pdf-write.ts`: that text as a PDF, by pdfmake. `writePdf(doc, await loadPdfEngine(), devicePen())` in a worker (`pdf-engine.ts`); a test gives a pen of its own. A word with a letter that Liberation Sans does not have, and all that is read from right to left, is a picture made with the letters of the device, with the word itself unseen under it (`pdf-blank.ts`), so it is found and copied. `foreign` says which letters these are: tell a person before the work.
- `Pdf.holds()` of `pdf-read.ts` gives the words and the pictures of a PDF, for the check.
- `html-read.ts` reads a tree of HTML (parse5, which the tool brings) into that text, with the facts of what is lost, and turns bytes into text. `converter/markdown/` and `converter/books/` use it.
- `zip-read.ts` opens a ZIP of a stranger with a limit on what comes out; `xml.ts` reads and writes XML in a worker, and refuses what can grow.

## Engines that more than one tool uses
Each with its licences, `LICENSE-<name>.txt`, which the page info shows by itself. Not changed; the `.d.ts` beside each names only what hikite uses. A tool loads them with the first file (`?url` and `await import`), never with the page.
- `pdf-lib/`: pdf-lib 1.17.1 (MIT) writes a PDF. Inside: pako (MIT and Zlib), UPNG (MIT), its standard fonts (MIT), tslib (0BSD). It cannot open a PDF that is locked.
- `pdfjs/`: pdf.js 6.5.438 (Apache-2.0), the build for older browsers, draws and reads a PDF. Inside: core-js and the small part that calls qcms (both MIT). With it: the two decoders for scanned pages (JBIG2, OpenJPEG) two sign fonts of Foxit (BSD), and `cmaps.zip`, the maps of Adobe for letters of East Asia that are not in the file (BSD), 168 files in one, not packed. Left out: the engine of qcms, and its **Liberation fonts, which are GPL** and not of this repo. A font that is not in a PDF is that of the device.
- `pdfmake/`: pdfmake 0.3.16 (MIT) writes a PDF from a text. Inside: pdfkit, fontkit and others (MIT), sax (Blue Oak), ieee754 (BSD), and a decoder of Google under Apache-2.0 in a package that says MIT: no LGPL, no GPL. With it: Liberation Sans 2.1.5 in four styles (OFL). Its own typeface, Roboto, is left out. It lays its names on `self`, which a worker forbids: `pdf-engine.ts` takes it as a module.
- `libwebp/`: as in `converter/pictures/libwebp/`, for a browser that cannot write WebP.

## look/
The fonts of the look, with their licences. `npm run look` copies them from `front/fonts/`, so a tool finds all that it needs in its own folder, in `kit/` and in `lib/`. The look itself stands in `look.css` beside each page: a new tool brings its own and changes no other.

## With no network
`offline.ts`. A page calls `offline()` when its first screen is drawn: its own files are kept, and it opens with no network from then on. The list of tools is kept too, and made fresh with each visit. The files of an engine that `load` names are not in that store. When an engine has done its work the tool calls `keep('<its name in load>')`, and it is kept too; a new build takes it over. The build finds the files of an engine by their bytes, so take them with `?url&no-inline`; it stops when it finds none. The shell itself: `tools/sw.js`, filled by `tools/site.mjs`.

## Storage
All pages of one address share one storage: on https://hikite.org/ those of hikite and no other, on https://apcanario.github.io/ the apps of create. A tool keeps its things under `hikite.<id>`, and nothing else but `hikite.last`, by way of `last.ts`. The homes keep `hikite.closed`.

## Passing a file
`pass.ts`: `pass(file, from, address)` puts it down and gives the address to open; `passed()` takes it, or gives null. The homes pass the file that a person chooses, so each tool calls `passed()` when its page opens. One that does not opens empty, and the person chooses the file again. `passed()` holds the whole file in memory for a moment; when that fails it gives null, so a tool always shows its own way to choose a file.
1. The sender writes the file to the private storage of the browser (OPFS), in `hikite/pass/<random id>/`, beside a note: name, type, sender, time.
2. It opens `<address>#from=<random id>`.
3. The receiver copies the file and deletes the folder. What is older than 24 hours goes.
4. Save is always offered. If the storage is full or not there, Save is the only way.

The storage belongs to one address. So a file goes from the homes to a tool and from tool to tool, but not to an app of create, which stands at another address: `steps.ts` shows no such app as a next step, also when it says `takes`. Item 20 needs another way for it.

## scenes/
The eleven scenes in lines, with one drawer. escape uses them, video takes them next (item 143). How, and what a picture costs: `design/tries/scenes/README.md`.
