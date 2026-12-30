---
id: 18-xlsx-and-csv
type: code
size: S
state: done
blocked_by: [07-the-result-page]
touches:
needs_pedro:
place: C-cloud
model:
done_when: XLSX and CSV give each other, HTML and Markdown, and a code such as 00123 keeps its zeros
claim:
closed: 2026-12-30
---

# XLSX and CSV

SheetJS (Apache-2.0). One CSV for each sheet. Dates and zeros at the start are the known traps.

HK-18 (30 December 2026): `converter/tables/`. The reader and the writer are our own, not SheetJS: the copy on npm has two known faults, and the repaired one stands only on the site of its maker, which the build machine does not reach (`converter/tables/README.md`). What is left: 180 to 182.
