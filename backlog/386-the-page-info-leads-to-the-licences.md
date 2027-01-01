---
id: 386-the-page-info-leads-to-the-licences
type: text
size: S
state: inbox
blocked_by: []
touches:
needs_pedro:
place:
model:
done_when: a person finds the licence of the MP3 writer of groove from the page info
claim:
---

# The page info leads to the licences

Found by the review of HK-40. The MP3 writer of groove (lamejs) and the HEIC reader (libheif) are LGPL. Their texts are on the site, but no page links to them. One line in the page info would do it; its words are for Pedro, with item 60.

State on 1 January 2027: the HEIC reader is in the list of the page info already (`tools/licences.mjs` reads `converter/`, `editor/` and `kit/`). `create/` is not read, so the MP3 writer of groove is missing.
