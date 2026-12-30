---
id: 301-zip-and-7z-keep-the-date-of-each-file
type: code
size: S
state: inbox
blocked_by: []
touches:
needs_pedro:
place: C-cloud
model:
done_when:
claim:
---

# ZIP and 7Z: keep the date of each file

Found by HK-56. A new archive gives each file the time of now, and the page says so. A browser tells the date of a file (File.lastModified), so a ZIP (time of DOS) and a 7Z (kMTime) can hold it. Then the sentence about what is lost gets shorter: only the rights. Taking files out cannot keep it: a page cannot set the date of a file that it writes.
