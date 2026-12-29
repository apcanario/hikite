---
id: 51-each-tool-takes-the-file-of-the-home-and-writes
type: code
size: S
state: inbox
blocked_by: []
touches:
needs_pedro:
place:
model:
done_when: each tool that takes a file calls passed() when it opens and remember() when it has saved, and Pedro has read the words on privacy for that list
claim:
---

# Each tool takes the file of the home and writes to the last list

Found in HK-28. The homes give the chosen file to the tool (`kit/pass.ts`) and show what a tool writes (`kit/last.ts`). A tool that does neither works, but the person chooses the file two times and the list stays empty. The page about privacy says today "this is a list of tools, and it opens no file": that sentence is his, and it changes with the first tool. The create apps can write to the same list from their own repos.
