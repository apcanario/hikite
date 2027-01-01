---
id: 51-each-tool-takes-the-file-of-the-home-and-writes
type: code
size: S
state: done
blocked_by: []
touches:
needs_pedro:
place:
model:
done_when: each tool that takes a file calls passed() when it opens, and remember() for a file that was opened in the tool itself, and Pedro has read the words on privacy for that list
claim:
closed: 2027-01-01
---

# Each tool takes the file of the home and writes to the last list

Found in HK-28. The homes give the chosen file to the tool (`kit/pass.ts`) and show what a tool writes (`kit/last.ts`). A tool that takes nothing works, but the person chooses the file two times; a file that is opened in the tool itself is then not in the list. The page about privacy says today "this is a list of tools, and it opens no file": that sentence is his, and it changes with the first tool. The create apps can write to the same list from their own repos.

29 December 2026: `converter/pictures/` does both (item 06). Open: the next tools, and the words on privacy (item 43).

Done, looked at on 1 January 2027: each of the 14 tools calls `passed()` and `remember()`, the three on `kit/pages.ts` and `pdf-to-text` by way of it. Pedro said yes to the words on privacy for that list on 29 December 2026 (item 100), and they stand in `src/privacy.html`.
