---
id: 93-a-crafted-heic-can-leave-the-page-at-opening-the
type: code
size: S
state: inbox
blocked_by: []
touches: converter/pictures/
needs_pedro:
place: C-cloud
model:
done_when: a crafted HEIC is refused or opened in a few seconds, with a test for each of the two files, and a file that takes too long ends with words
claim:
---

# A crafted HEIC can leave the page at 'Opening the file' with no answer

Found by a reviewer of HK-09, at 9f451ea. The page stays usable in both cases. Seen:
- converter/pictures/heic.ts:86-88: about 30,000 XMP items that each point at the whole file (4.7 MB). Read the first Exif and the first XMP item only, or cap their number.
- converter/pictures/heic.ts:47-50: a property list that names the main picture about 60,000 times (31 MB), with `own.includes` in a loop.
- converter/pictures/main.ts: `ask()` has no time limit.

Read in the code, and not seen: `turn()` in converter/pictures/work.ts still says "could not open the picture" for a file that became unreadable after it was shown.
