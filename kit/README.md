# kit

What all tools share. A change here touches every tool, so keep it small.

## tool.json
Each tool says what it is. The home, the search and the next step after a result are made from this file. No tool names another one.

| Key | What |
|---|---|
| `id` | The folder name and the address: `/hikite/<id>/`. It never changes after the tool is public |
| `name`, `does` | What people read: the name, and one line |
| `words` | What people type to find it |
| `takes`, `gives` | File types, as `image/heic`. Every pair must work. The same type to itself does not count. If a pair does not work, make two tools |
| `load` | The engines that come with the first use, never with the page |
| `address` | Only in `create/`: the app in its own repo, as `../vdo/` |

`tools.mjs` checks all of this. A fault stops the build.

## look/
The fonts of the look, with their licences. `npm run look` copies them from `front/fonts/`, so a tool finds all that it needs in its own folder, in `kit/` and in `lib/`. The look itself stands in `look.css` beside each page: a new tool brings its own and changes no other.

## Storage
All pages of one GitHub account share one storage. A tool keeps its things under `hikite.<id>`, and nothing else.

## Passing a file (the form is fixed, the code comes with the first tool that needs it)
1. The sender writes the file to the private storage of the browser (OPFS), in `hikite/pass/<random id>/`, beside a note: name, type, sender, time.
2. It opens `<address>#from=<random id>`.
3. The receiver copies the file and deletes the folder. What is older than 24 hours goes.
4. Save is always offered. If the storage is full or not there, Save is the only way.
