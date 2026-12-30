---
id: 363-fnt-an-old-link-stays-over-the-words-and-the-ord
type: code
size: S
state: ready
blocked_by: []
touches:
needs_pedro:
place:
model:
done_when: the link that is shown for a finger goes away when the font changes, and on a large screen the Tab key comes to the groups before what they hold
claim:
---

# fnt: an old link stays over the words, and the order of the keys

Found by the review of HK-42.3, in the app itself. (1) When the browser refuses the copy, fnt shows the link to hold it (#address). It stays when a slider moves the same font on, so one can copy the link of an older setting; in hikite it lies over the foot of the words. (2) On a large screen the groups stand at the left and what they hold at the right, but in the page the groups come after it, so the Tab key goes there last (src/ui/rows.ts of fnt).
