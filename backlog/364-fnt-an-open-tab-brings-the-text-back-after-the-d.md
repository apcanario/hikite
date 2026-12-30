---
id: 364-fnt-an-open-tab-brings-the-text-back-after-the-d
type: code
size: S
state: inbox
blocked_by: []
touches:
needs_pedro:
place:
model:
done_when: after the data of the site is cleared, an open tab of fonts does not bring back the text and the fonts at its next reload; or Pedro says that it may
claim:
---

# fnt: an open tab brings the text back after the data is cleared

Found by the review of HK-67. fonts keeps the text that one writes in the memory of its tab (history.state, `src/main.ts` of fnt), not in the storage of the site. The page about privacy ends with "To delete all of this, clear the data of the site." With the tab of fonts still open that is not whole: after the clearing, a reload of that same tab brings the text back and writes the font again. In a new tab all of it is gone. Its place is fnt.
